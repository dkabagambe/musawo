import { auth } from "@/lib/auth/server";
import { db } from "@/lib/db";
import { can } from "@/lib/rbac";
import { sendEmail } from "@/lib/email";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

const updateInstructorSchema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.string().email().optional().or(z.literal("")),
  phone: z.string().optional().or(z.literal("")),
  professionalTitle: z.string().optional().or(z.literal("")),
  registrationNumber: z.string().optional().or(z.literal("")),
  dateOfBirth: z.string().optional().or(z.literal("")).nullable(),
  gender: z.string().optional().or(z.literal("")),
  status: z.enum(["ACTIVE", "SUSPENDED", "PENDING_VERIFICATION"]),
  courseIds: z.array(z.string()),
});

/**
 * PATCH /api/principal/instructors/[id]
 * Submit instructor changes for Director approval
 */
export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await auth();
  if (!session?.user || !can(session.user.role, "staff.edit")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const body = await req.json();
    const validated = updateInstructorSchema.parse(body);

    // Check instructor exists
    const instructor = await db.user.findUnique({
      where: { id: params.id, role: "INSTRUCTOR" },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        professionalTitle: true,
        registrationNumber: true,
        dateOfBirth: true,
        gender: true,
        status: true,
        taughtCourses: {
          select: { id: true, title: true },
        },
      },
    });

    if (!instructor) {
      return NextResponse.json({ error: "Instructor not found" }, { status: 404 });
    }

    // Build before state
    const before = {
      name: instructor.name,
      email: instructor.email,
      phone: instructor.phone,
      professionalTitle: instructor.professionalTitle,
      registrationNumber: instructor.registrationNumber,
      dateOfBirth: instructor.dateOfBirth?.toISOString().split("T")[0] || null,
      gender: instructor.gender,
      status: instructor.status,
      courseIds: instructor.taughtCourses.map((c) => c.id),
      courses: instructor.taughtCourses.map((c) => c.title),
    };

    // Get course details for after state
    const afterCourses = await db.course.findMany({
      where: { id: { in: validated.courseIds } },
      select: { id: true, title: true },
    });

    const after = {
      name: validated.name,
      email: validated.email || null,
      phone: validated.phone || null,
      professionalTitle: validated.professionalTitle || null,
      registrationNumber: validated.registrationNumber || null,
      dateOfBirth: validated.dateOfBirth || null,
      gender: validated.gender || null,
      status: validated.status,
      courseIds: validated.courseIds,
      courses: afterCourses.map((c) => c.title),
    };

    // Calculate changes summary
    const changes: string[] = [];
    if (before.name !== after.name) changes.push("name");
    if (before.email !== after.email) changes.push("email");
    if (before.phone !== after.phone) changes.push("phone");
    if (before.professionalTitle !== after.professionalTitle)
      changes.push("professionalTitle");
    if (before.registrationNumber !== after.registrationNumber)
      changes.push("registrationNumber");
    if (before.dateOfBirth !== after.dateOfBirth) changes.push("dateOfBirth");
    if (before.gender !== after.gender) changes.push("gender");
    if (before.status !== after.status) changes.push("status");

    const coursesAdded = validated.courseIds.filter(
      (id) => !before.courseIds.includes(id)
    );
    const coursesRemoved = before.courseIds.filter(
      (id) => !validated.courseIds.includes(id)
    );

    if (coursesAdded.length > 0 || coursesRemoved.length > 0) {
      changes.push("course assignments");
    }

    // Build reason text — focus on what actually changed
    const profileFields: Record<string, string> = {
      name: "name",
      email: "email",
      phone: "phone number",
      professionalTitle: "professional title",
      registrationNumber: "registration number",
      dateOfBirth: "date of birth",
      gender: "gender",
      status: "status",
    };
    const profileChanges = changes.filter((c) => c !== "course assignments");

    const addedCourseNames = afterCourses
      .filter((c) => coursesAdded.includes(c.id))
      .map((c) => c.title);
    const removedCourseNames = instructor.taughtCourses
      .filter((c) => coursesRemoved.includes(c.id))
      .map((c) => c.title);

    const parts: string[] = [];

    if (coursesAdded.length > 0 && coursesRemoved.length === 0 && profileChanges.length === 0) {
      // Pure course assignment
      parts.push(`Assign ${addedCourseNames.join(", ")} to ${instructor.name}`);
    } else if (coursesRemoved.length > 0 && coursesAdded.length === 0 && profileChanges.length === 0) {
      parts.push(`Remove ${removedCourseNames.join(", ")} from ${instructor.name}`);
    } else {
      parts.push(`Update instructor ${instructor.name}`);
      if (profileChanges.length > 0) {
        parts.push(`Profile changes: ${profileChanges.map((c) => profileFields[c] ?? c).join(", ")}`);
      }
      if (addedCourseNames.length > 0) {
        parts.push(`Add course${addedCourseNames.length > 1 ? "s" : ""}: ${addedCourseNames.join(", ")}`);
      }
      if (removedCourseNames.length > 0) {
        parts.push(`Remove course${removedCourseNames.length > 1 ? "s" : ""}: ${removedCourseNames.join(", ")}`);
      }
    }

    const reason = parts.join(". ") + ".";

    // Create approval request
    // Store proposed changes in evidence field as JSON since metadata/before/after don't exist in schema
    const proposedChanges = {
      instructorName: instructor.name,
      changes,
      coursesAdded,
      coursesRemoved,
      before,
      after,
    };

    const approvalRequest = await db.approvalRequest.create({
      data: {
        type: "STAFF_ACCOUNT_ROLE_CHANGE",
        status: "SUBMITTED",
        initiatorId: session.user.id,
        staffUserId: instructor.id,
        reason,
        evidence: JSON.stringify(proposedChanges), // Store structured data here
      },
    });

    // Create audit log
    await db.auditLog.create({
      data: {
        actorId: session.user.id,
        action: "CREATE",
        entityType: "ApprovalRequest",
        entityId: approvalRequest.id,
        metadata: {
          type: "STAFF_ACCOUNT_ROLE_CHANGE",
          instructorId: instructor.id,
          instructorName: instructor.name,
          changes,
          coursesAdded: coursesAdded.length,
          coursesRemoved: coursesRemoved.length,
        },
      },
    });

    // Notify all active Directors
    const directors = await db.user.findMany({
      where: { role: "DIRECTOR", status: "ACTIVE" },
      select: { id: true, email: true, name: true },
    });
    for (const director of directors) {
      // In-app notification
      await db.notification.create({
        data: {
          userId:  director.id,
          channel: "IN_APP",
          type:    "APPROVAL_REQUESTED",
          subject: `Instructor update requires your approval`,
          body:    `${session.user.name ?? "Principal"} has requested changes to instructor ${instructor.name}. Changes: ${changes.join(", ") || "course assignments"}.`,
          metadata: { approvalId: approvalRequest.id },
        },
      });
      // Email notification
      if (director.email) {
        void sendEmail({
          to:       director.email,
          subject:  `Approval required: Instructor update for ${instructor.name}`,
          template: "approval-request",
          variables: {
            name:        director.name,
            requester:   session.user.name ?? "Principal",
            type:        "Instructor Update",
            reason,
            amount:      "N/A",
            approvalUrl: `${process.env.NEXTAUTH_URL}/director/approvals/${approvalRequest.id}`,
            expiresIn:   "none",
          },
        });
      }
    }

    return NextResponse.json({
      success: true,
      message: "Changes submitted for Director approval",
      approvalRequestId: approvalRequest.id,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Validation error", details: error.errors },
        { status: 400 }
      );
    }
    console.error("Failed to submit instructor changes:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
