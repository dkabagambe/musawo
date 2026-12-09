import { auth } from "@/lib/auth/server";
import { db } from "@/lib/db";
import { can } from "@/lib/rbac";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

const suspendSchema = z.object({
  reason: z.string().min(10, "Reason must be at least 10 characters"),
});

/**
 * POST /api/principal/students/[id]/suspend
 * Suspend a student (change status to SUSPENDED)
 */
export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await auth();
  if (!session?.user || !can(session.user.role, "students.edit")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const body = await req.json();
    const validated = suspendSchema.parse(body);

    // Check student exists and is not already suspended
    const student = await db.user.findUnique({
      where: { id: params.id, role: "STUDENT" },
      select: { id: true, name: true, studentNumber: true, status: true },
    });

    if (!student) {
      return NextResponse.json({ error: "Student not found" }, { status: 404 });
    }

    if (student.status === "SUSPENDED") {
      return NextResponse.json(
        { error: "Student is already suspended" },
        { status: 400 }
      );
    }

    // Store the previous status before suspending
    const previousStatus = student.status;

    // Update student status to SUSPENDED
    const updated = await db.user.update({
      where: { id: params.id },
      data: {
        status: "SUSPENDED",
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
          action: "suspend",
          studentName: student.name,
          studentNumber: student.studentNumber,
          reason: validated.reason,
          previousStatus,
        },
        before: { status: previousStatus },
        after: { status: "SUSPENDED" },
      },
    });

    return NextResponse.json({ 
      success: true, 
      message: `${student.name} has been suspended`,
      student: updated 
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Validation error", details: error.errors },
        { status: 400 }
      );
    }
    console.error("Failed to suspend student:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
