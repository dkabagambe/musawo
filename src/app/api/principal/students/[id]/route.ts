import { auth } from "@/lib/auth/server";
import { db } from "@/lib/db";
import { can } from "@/lib/rbac";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

const updateStudentSchema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.string().email().optional().or(z.literal("")),
  phone: z.string().optional().or(z.literal("")),
  studentNumber: z.string().optional().or(z.literal("")),
  dateOfBirth: z.string().optional().or(z.literal("")).nullable(),
  gender: z.string().optional().or(z.literal("")),
  district: z.string().optional().or(z.literal("")),
  emergencyContact: z.string().optional().or(z.literal("")),
  status: z.enum([
    "ACTIVE",
    "SUSPENDED",
    "PENDING_VERIFICATION",
    "PENDING_ACCEPTANCE",
    "DETAILS_DISPUTED",
  ]),
});

/**
 * DELETE /api/principal/students/[id]
 * Permanently delete a student and all related data
 */
export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await auth();
  if (!session?.user || !can(session.user.role, "students.edit")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    // Check student exists
    const student = await db.user.findUnique({
      where: { id: params.id, role: "STUDENT" },
      select: { 
        id: true, 
        name: true, 
        studentNumber: true, 
        email: true,
        status: true,
      },
    });

    if (!student) {
      return NextResponse.json({ error: "Student not found" }, { status: 404 });
    }

    // Get summary of related data before deletion
    const relatedData = await db.$transaction([
      db.enrolment.count({ where: { userId: student.id } }),
      db.payment.count({ where: { enrolment: { userId: student.id } } }),
      db.studentDocument.count({ where: { userId: student.id } }),
      db.attendance.count({ where: { userId: student.id } }),
    ]);

    const [enrolmentCount, paymentCount, documentCount, attendanceCount] = relatedData;

    // Create audit log BEFORE deletion
    await db.auditLog.create({
      data: {
        actorId: session.user.id,
        action: "DELETE",
        entityType: "User",
        entityId: student.id,
        metadata: {
          action: "delete",
          studentName: student.name,
          studentNumber: student.studentNumber,
          studentEmail: student.email,
          previousStatus: student.status,
          warning: "PERMANENT DELETION - All related data removed",
          relatedDataDeleted: {
            enrolments: enrolmentCount,
            payments: paymentCount,
            documents: documentCount,
            attendance: attendanceCount,
          },
        },
        before: {
          id: student.id,
          name: student.name,
          studentNumber: student.studentNumber,
          email: student.email,
          status: student.status,
        },
        after: null,
      },
    });

    // Delete all related data in a transaction (manual cascade delete)
    await db.$transaction(async (tx) => {
      // 1. Delete attendance records
      await tx.attendance.deleteMany({ where: { userId: student.id } });

      // 2. Delete group work submissions
      await tx.groupWorkSubmission.deleteMany({ where: { userId: student.id } });

      // 3. Delete group members
      await tx.groupMember.deleteMany({ where: { userId: student.id } });

      // 4. Delete exam attempts
      await tx.attempt.deleteMany({ where: { userId: student.id } });

      // 5. Delete student documents
      await tx.studentDocument.deleteMany({ where: { userId: student.id } });

      // 6. Delete certificates
      await tx.certificate.deleteMany({ where: { userId: student.id } });

      // 7. Delete payments (must be before enrolments)
      await tx.payment.deleteMany({ where: { enrolment: { userId: student.id } } });

      // 8. Delete enrolments
      await tx.enrolment.deleteMany({ where: { userId: student.id } });

      // 9. Delete forum posts
      await tx.forumPost.deleteMany({ where: { authorId: student.id } });

      // 10. Delete forum threads
      await tx.forumThread.deleteMany({ where: { authorId: student.id } });

      // 11. Delete announcements read records
      await tx.announcementRead.deleteMany({ where: { userId: student.id } });

      // 12. Delete platform presence
      await tx.platformPresence.deleteMany({ where: { userId: student.id } });

      // 13. Delete approval requests (as initiator)
      await tx.approvalRequest.deleteMany({ where: { initiatorId: student.id } });

      // 14. Delete approval requests (as student)
      await tx.approvalRequest.deleteMany({ where: { studentId: student.id } });

      // 15. Delete applications (if any)
      await tx.application.deleteMany({ where: { createdUserId: student.id } });

      // 16. Finally, delete the user
      await tx.user.delete({ where: { id: student.id } });
    });

    return NextResponse.json({ 
      success: true, 
      message: `${student.name} has been permanently deleted from the system`,
    });
  } catch (error) {
    console.error("Failed to delete student:", error);
    
    // Check if it's a foreign key constraint error
    if (error instanceof Error && error.message.includes("foreign key constraint")) {
      return NextResponse.json(
        { 
          error: "Cannot delete student", 
          details: "Student has related data that must be removed first. Please contact support if this persists." 
        },
        { status: 409 }
      );
    }
    
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

/**
 * PATCH /api/principal/students/[id]
 * Update student details
 */
export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await auth();
  if (!session?.user || !can(session.user.role, "students.edit")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const body = await req.json();
    const validated = updateStudentSchema.parse(body);

    // Check student exists
    const existing = await db.user.findUnique({
      where: { id: params.id, role: "STUDENT" },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        studentNumber: true,
        dateOfBirth: true,
        gender: true,
        district: true,
        emergencyContact: true,
        status: true,
      },
    });

    if (!existing) {
      return NextResponse.json({ error: "Student not found" }, { status: 404 });
    }

    // Check if studentNumber is being changed to a value that already exists
    if (validated.studentNumber && validated.studentNumber !== existing.studentNumber) {
      const duplicateStudent = await db.user.findUnique({
        where: { studentNumber: validated.studentNumber },
        select: { id: true, name: true },
      });

      if (duplicateStudent) {
        return NextResponse.json(
          { 
            error: "Student number already exists", 
            details: `Student number ${validated.studentNumber} is already assigned to ${duplicateStudent.name}` 
          },
          { status: 409 }
        );
      }
    }

    // Check if email is being changed to a value that already exists
    if (validated.email && validated.email !== existing.email) {
      const duplicateEmail = await db.user.findUnique({
        where: { email: validated.email },
        select: { id: true, name: true },
      });

      if (duplicateEmail) {
        return NextResponse.json(
          { 
            error: "Email already exists", 
            details: `Email ${validated.email} is already in use by ${duplicateEmail.name}` 
          },
          { status: 409 }
        );
      }
    }

    // Update student
    const updated = await db.user.update({
      where: { id: params.id },
      data: {
        name: validated.name,
        email: validated.email || null,
        phone: validated.phone || null,
        studentNumber: validated.studentNumber || null,
        dateOfBirth: validated.dateOfBirth ? new Date(validated.dateOfBirth) : null,
        gender: validated.gender || null,
        district: validated.district || null,
        emergencyContact: validated.emergencyContact || null,
        status: validated.status,
        updatedAt: new Date(),
      },
    });

    // Create audit log
    await db.auditLog.create({
      data: {
        actorId: session.user.id,
        action: "UPDATE",
        entityType: "User",
        entityId: updated.id,
        metadata: {
          studentName: updated.name,
          studentNumber: updated.studentNumber,
          changedFields: Object.keys(validated),
        },
        before: existing,
        after: {
          name: validated.name,
          email: validated.email || null,
          phone: validated.phone || null,
          studentNumber: validated.studentNumber || null,
          dateOfBirth: validated.dateOfBirth,
          gender: validated.gender || null,
          district: validated.district || null,
          emergencyContact: validated.emergencyContact || null,
          status: validated.status,
        },
      },
    });

    return NextResponse.json({ success: true, student: updated });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Validation error", details: error.errors },
        { status: 400 }
      );
    }
    console.error("Failed to update student:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
