/**
 * POST /api/admin/enrolments/apply-bursary
 *
 * Admin applies a bursary/discount to a student's enrolment
 */

import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/server";
import { can } from "@/lib/rbac";
import { db } from "@/lib/db";
import { z } from "zod";
import { audit } from "@/lib/audit";

const applyBursarySchema = z.object({
  enrolmentId: z.string().cuid(),
  discountAmount: z.number().int().min(1),
  discountReason: z.string().min(1).max(100),
  notes: z.string().max(500).optional(),
});

export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user || !can(session.user.role, "students.manage")) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await request.json();
    const validated = applyBursarySchema.parse(body);

    // Get the enrolment with course details
    const enrolment = await db.enrolment.findUnique({
      where: { id: validated.enrolmentId },
      include: {
        user: { select: { id: true, name: true, email: true, studentNumber: true } },
        course: { select: { title: true, courseCode: true, fullFeeUgx: true } },
      },
    });

    if (!enrolment) {
      return NextResponse.json(
        { error: "Enrolment not found" },
        { status: 404 }
      );
    }

    const originalFee = enrolment.course.fullFeeUgx || 0;
    const currentPaid = enrolment.paidAmountUgx;

    // Validate discount amount
    if (validated.discountAmount >= originalFee) {
      return NextResponse.json(
        { error: "Discount amount cannot be equal to or greater than the original course fee" },
        { status: 400 }
      );
    }

    const newTotalFee = originalFee - validated.discountAmount;

    // Ensure new total fee is not less than amount already paid
    if (newTotalFee < currentPaid) {
      return NextResponse.json(
        {
          error: `New total fee (UGX ${newTotalFee.toLocaleString()}) cannot be less than amount already paid (UGX ${currentPaid.toLocaleString()})`,
        },
        { status: 400 }
      );
    }

    // Calculate new paid percentage
    const newPaidPercent = Math.round((currentPaid / newTotalFee) * 100);

    // Determine new status
    let newStatus = enrolment.status;
    if (currentPaid >= newTotalFee) {
      newStatus = "ACTIVE"; // Fully paid after discount
    } else if (currentPaid > 0) {
      newStatus = "PARTIALLY_PAID";
    }

    // Update the enrolment
    await db.enrolment.update({
      where: { id: enrolment.id },
      data: {
        totalAmountUgx: newTotalFee,
        discountAmountUgx: validated.discountAmount,
        discountReason: validated.discountReason,
        bursaryApplied: true,
        paidPercent: newPaidPercent,
        status: newStatus,
      },
    });

    // Create ledger entry for the adjustment
    await db.ledgerEntry.create({
      data: {
        enrolmentId: enrolment.id,
        type: "ADJUSTMENT",
        amount: -validated.discountAmount, // Negative for discount
        balanceAfter: currentPaid,
        description: [
          `${validated.discountReason} applied by ${session.user.name}`,
          `Original fee: UGX ${originalFee.toLocaleString()}`,
          `Discount: UGX ${validated.discountAmount.toLocaleString()}`,
          `New fee: UGX ${newTotalFee.toLocaleString()}`,
          validated.notes || null,
        ]
          .filter(Boolean)
          .join("\n"),
      },
    });

    // Audit log
    await audit({
      actorId: session.user.id,
      action: "BURSARY_APPLIED",
      entityType: "ENROLMENT",
      entityId: enrolment.id,
      metadata: {
        studentId: enrolment.userId,
        studentName: enrolment.user.name,
        studentNumber: enrolment.user.studentNumber,
        course: enrolment.course.title,
        courseCode: enrolment.course.courseCode,
        originalFee,
        discountAmount: validated.discountAmount,
        discountReason: validated.discountReason,
        newTotalFee,
        newBalance: newTotalFee - currentPaid,
        notes: validated.notes,
      },
    });

    // TODO: Send notification to student
    console.log(
      `[BURSARY] ${validated.discountReason} applied for ${enrolment.user.name}: UGX ${validated.discountAmount.toLocaleString()} discount`
    );

    return NextResponse.json({
      success: true,
      originalFee,
      discountAmount: validated.discountAmount,
      newTotalFee,
      newBalance: newTotalFee - currentPaid,
      message: `${validated.discountReason} applied successfully`,
    });
  } catch (error) {
    console.error("Apply bursary error:", error);

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Invalid input", details: error.errors },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: "Failed to apply bursary. Please try again." },
      { status: 500 }
    );
  }
}
