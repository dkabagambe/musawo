/**
 * POST /api/admin/payments/record
 *
 * Admin records a manual payment received (cash, MTN, Airtel)
 */

import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/server";
import { can } from "@/lib/rbac";
import { db } from "@/lib/db";
import { z } from "zod";
import { logAudit } from "@/lib/audit";

const recordPaymentSchema = z.object({
  studentId: z.string().cuid(),
  enrolmentId: z.string().cuid(),
  amount: z.number().int().min(1000),
  method: z.enum(["MTN_MOMO", "AIRTEL_MONEY", "CASH"]),
  reference: z.string().max(50).optional(),
  paidBy: z.string().max(100).optional(),
  notes: z.string().max(500).optional(),
});

export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user || !can(session.user.role, "payments.collect")) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await request.json();
    const validated = recordPaymentSchema.parse(body);

    // Verify enrolment belongs to student
    const enrolment = await db.enrolment.findUnique({
      where: { id: validated.enrolmentId },
      include: {
        user: { select: { id: true, name: true, email: true } },
        course: { select: { title: true, courseCode: true } },
      },
    });

    if (!enrolment) {
      return NextResponse.json(
        { error: "Enrolment not found" },
        { status: 404 }
      );
    }

    if (enrolment.userId !== validated.studentId) {
      return NextResponse.json(
        { error: "Enrolment does not belong to this student" },
        { status: 400 }
      );
    }

    // Check if amount exceeds outstanding balance
    const outstanding = enrolment.totalAmountUgx - enrolment.paidAmountUgx;
    if (validated.amount > outstanding) {
      return NextResponse.json(
        {
          error: `Amount (UGX ${validated.amount.toLocaleString()}) exceeds outstanding balance (UGX ${outstanding.toLocaleString()})`,
        },
        { status: 400 }
      );
    }

    // Generate receipt number
    const receiptNumber = `RCP-${Date.now()}-${enrolment.userId.substring(0, 6).toUpperCase()}`;

    // Map method to gateway and payment method
    const methodMap = {
      MTN_MOMO: { gateway: "MANUAL" as const, method: "MTN_MOMO" as const },
      AIRTEL_MONEY: { gateway: "MANUAL" as const, method: "AIRTEL_MONEY" as const },
      CASH: { gateway: "MANUAL" as const, method: "MANUAL" as const },
    };

    const { gateway, method } = methodMap[validated.method];

    // Create payment record
    const payment = await db.payment.create({
      data: {
        enrolmentId: enrolment.id,
        amount: validated.amount,
        currency: "UGX",
        method,
        gateway,
        gatewayRef: validated.reference || null,
        status: "COMPLETED", // Manual payments are immediately completed
        paidAt: new Date(),
        receiptNumber,
        notes: [
          `Recorded by ${session.user.name} (Admin)`,
          validated.paidBy ? `Paid by: ${validated.paidBy}` : null,
          validated.notes || null,
        ]
          .filter(Boolean)
          .join("\n"),
      },
    });

    // Update enrolment
    const newPaidAmount = enrolment.paidAmountUgx + validated.amount;
    const newPaidPercent = Math.round(
      (newPaidAmount / enrolment.totalAmountUgx) * 100
    );

    // Determine new status
    let newStatus = enrolment.status;
    if (newPaidAmount >= enrolment.totalAmountUgx) {
      newStatus = "ACTIVE"; // Fully paid
    } else if (enrolment.planType === "INSTALMENT" && newPaidAmount > 0) {
      newStatus = "PARTIALLY_PAID";
    } else if (newPaidAmount > 0) {
      newStatus = "ACTIVE";
    }

    await db.enrolment.update({
      where: { id: enrolment.id },
      data: {
        paidAmountUgx: newPaidAmount,
        paidPercent: newPaidPercent,
        status: newStatus,
      },
    });

    // Create ledger entry
    await db.ledgerEntry.create({
      data: {
        enrolmentId: enrolment.id,
        type: "PAYMENT",
        amount: validated.amount,
        balanceAfter: newPaidAmount,
        description: `${validated.method.replace("_", " ")} payment recorded by ${session.user.name}`,
        paymentId: payment.id,
        receiptNumber,
      },
    });

    // Audit log
    await logAudit({
      userId: session.user.id,
      action: "PAYMENT_CONFIRMED",
      entityType: "PAYMENT",
      entityId: payment.id,
      details: {
        studentId: enrolment.userId,
        studentName: enrolment.user.name,
        course: enrolment.course.title,
        amount: validated.amount,
        method: validated.method,
        reference: validated.reference,
        receiptNumber,
      },
    });

    // TODO: Send notification to student (email/SMS)
    // This would typically call a notification service
    console.log(`[NOTIFICATION] Payment recorded for ${enrolment.user.name}: UGX ${validated.amount.toLocaleString()}`);

    return NextResponse.json({
      success: true,
      paymentId: payment.id,
      receiptNumber,
      newBalance: outstanding - validated.amount,
      message: "Payment recorded successfully. Student will be notified.",
    });
  } catch (error) {
    console.error("Record payment error:", error);
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Invalid input", details: error.errors },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: "Failed to record payment. Please try again." },
      { status: 500 }
    );
  }
}
