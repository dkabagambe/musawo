import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/server";
import { can } from "@/lib/rbac";
import { db } from "@/lib/db";
import { z } from "zod";
import { audit } from "@/lib/audit";

const RecordPaymentSchema = z.object({
  enrolmentId: z.string().cuid(),
  amount: z.number().int().positive(),
  method: z.enum(["MTN_MOMO", "AIRTEL_MONEY", "CARD", "BANK_TRANSFER", "MANUAL"]),
  referenceNumber: z.string().optional(),
  bankName: z.string().optional(),
  notes: z.string().optional(),
});

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user || !can(session.user.role, "payments.collect")) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await req.json();
    const data = RecordPaymentSchema.parse(body);

    // Get the enrolment with student info
    const enrolment = await db.enrolment.findUnique({
      where: { id: data.enrolmentId },
      include: {
        course: { select: { id: true, title: true, courseCode: true, fees: true } },
        user: { select: { id: true, name: true, email: true } },
      },
    });

    if (!enrolment) {
      return NextResponse.json({ error: "Enrolment not found" }, { status: 404 });
    }

    // Calculate total paid and balance
    const existingPayments = await db.payment.findMany({
      where: {
        enrolmentId: data.enrolmentId,
        status: "COMPLETED",
      },
      select: { amount: true },
    });

    const totalPaid = existingPayments.reduce((sum, p) => sum + p.amount, 0) + data.amount;
    const courseFees = enrolment.course.fees || 0;
    const balance = courseFees - totalPaid;

    // Create the payment record
    const payment = await db.payment.create({
      data: {
        enrolmentId: data.enrolmentId,
        amount: data.amount,
        method: data.method,
        gateway: "MANUAL",
        status: "COMPLETED",
        paidAt: new Date(),
        bankTransferRef: data.referenceNumber,
        bankName: data.bankName,
        bankApprovedBy: session.user.id,
        bankApprovedAt: new Date(),
        notes: data.notes,
      },
    });

    // Update enrolment status based on payment
    let newStatus = enrolment.status;
    if (balance <= 0) {
      // Fully paid - activate the enrolment
      newStatus = "ACTIVE";
    } else if (totalPaid > 0 && balance > 0) {
      // Partial payment - mark as partially paid
      newStatus = "PARTIALLY_PAID";
    }

    if (newStatus !== enrolment.status) {
      await db.enrolment.update({
        where: { id: data.enrolmentId },
        data: { status: newStatus },
      });
    }

    // Create notification for the student
    await db.notification.create({
      data: {
        userId: enrolment.user.id,
        subject: "Payment Recorded",
        body: `Your payment of UGX ${data.amount.toLocaleString()} for ${enrolment.course.title} has been recorded. ${
          balance > 0
            ? `Your remaining balance is UGX ${balance.toLocaleString()}.`
            : "Your account is now fully paid."
        }`,
        type: "PAYMENT",
      },
    });

    // Send email notification
    if (enrolment.user.email) {
      const { sendEmail } = await import("@/lib/email");
      void sendEmail({
        to: enrolment.user.email,
        subject: "Payment Recorded - Musawo Training Center",
        template: "payment-receipt",
        variables: {
          name: enrolment.user.name,
          amount: `UGX ${data.amount.toLocaleString()}`,
          courseName: enrolment.course.title,
          date: new Date().toLocaleDateString("en-UG", { dateStyle: "long" }),
          paymentRef: data.referenceNumber || payment.id,
          portalUrl: `${process.env.NEXT_PUBLIC_SITE_URL || "https://www.musawo.ug"}/student/dashboard`,
          balance: balance > 0 ? `UGX ${balance.toLocaleString()}` : "UGX 0",
          totalPaid: `UGX ${totalPaid.toLocaleString()}`,
          courseFees: `UGX ${courseFees.toLocaleString()}`,
        },
      });
    }

    // Audit log
    await audit({
      actorId: session.user.id,
      action: "PAYMENT_CONFIRMED",
      entityType: "Payment",
      entityId: payment.id,
      metadata: {
        enrolmentId: data.enrolmentId,
        studentId: enrolment.user.id,
        amount: data.amount,
        method: data.method,
        totalPaid,
        balance,
        recordedBy: session.user.name,
      },
    });

    return NextResponse.json({
      success: true,
      payment: {
        id: payment.id,
        amount: data.amount,
        totalPaid,
        balance,
        status: newStatus,
      },
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Invalid input", details: error.errors },
        { status: 400 }
      );
    }
    console.error("Error recording payment:", error);
    return NextResponse.json(
      { error: "Failed to record payment" },
      { status: 500 }
    );
  }
}
