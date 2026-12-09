import { auth } from "@/lib/auth/server";
import { db } from "@/lib/db";
import { can } from "@/lib/rbac";
import { NextRequest, NextResponse } from "next/server";

/**
 * POST /api/director/approvals/[id]/apply-instructor-changes
 * Apply approved instructor changes after Director approval
 * This is called after the approval is marked APPROVED
 */
export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await auth();
  if (!session?.user || !can(session.user.role, "approvals.decide")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    // Get the approval request
    const approval = await db.approvalRequest.findUnique({
      where: { id: params.id },
      select: {
        id: true,
        type: true,
        status: true,
        staffUserId: true,
        after: true,
        metadata: true,
      },
    });

    if (!approval) {
      return NextResponse.json(
        { error: "Approval request not found" },
        { status: 404 }
      );
    }

    if (approval.type !== "STAFF_ACCOUNT_ROLE_CHANGE") {
      return NextResponse.json(
        { error: "Invalid approval type for this endpoint" },
        { status: 400 }
      );
    }

    if (approval.status !== "APPROVED") {
      return NextResponse.json(
        { error: "Approval request must be approved first" },
        { status: 400 }
      );
    }

    if (!approval.staffUserId) {
      return NextResponse.json(
        { error: "No staff user ID in approval request" },
        { status: 400 }
      );
    }

    // Extract the proposed changes from the 'after' field
    const changes = approval.after as any;
    if (!changes) {
      return NextResponse.json(
        { error: "No change data found" },
        { status: 400 }
      );
    }

    // Apply the instructor profile updates
    await db.user.update({
      where: { id: approval.staffUserId },
      data: {
        name: changes.name,
        email: changes.email || null,
        phone: changes.phone || null,
        professionalTitle: changes.professionalTitle || null,
        registrationNumber: changes.registrationNumber || null,
        dateOfBirth: changes.dateOfBirth ? new Date(changes.dateOfBirth) : null,
        gender: changes.gender || null,
        status: changes.status,
        updatedAt: new Date(),
      },
    });

    // Handle course assignments
    // Remove all current course assignments
    await db.course.updateMany({
      where: { mainTutorId: approval.staffUserId },
      data: { mainTutorId: null },
    });

    // Assign new courses
    if (changes.courseIds && Array.isArray(changes.courseIds)) {
      await db.course.updateMany({
        where: { id: { in: changes.courseIds } },
        data: { mainTutorId: approval.staffUserId },
      });
    }

    // Update approval status to APPLIED
    await db.approvalRequest.update({
      where: { id: params.id },
      data: { status: "APPLIED" },
    });

    // Create audit log
    await db.auditLog.create({
      data: {
        actorId: session.user.id,
        action: "UPDATE",
        entityType: "User",
        entityId: approval.staffUserId,
        metadata: {
          action: "apply_instructor_changes",
          approvalRequestId: approval.id,
          changesApplied: approval.metadata,
        },
      },
    });

    return NextResponse.json({
      success: true,
      message: "Instructor changes applied successfully",
    });
  } catch (error) {
    console.error("Failed to apply instructor changes:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
