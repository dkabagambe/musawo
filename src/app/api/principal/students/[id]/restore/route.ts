import { auth } from "@/lib/auth/server";
import { db } from "@/lib/db";
import { can } from "@/lib/rbac";
import { NextRequest, NextResponse } from "next/server";

/**
 * POST /api/principal/students/[id]/restore
 * Restore a suspended student (change status to ACTIVE)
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
    // Check student exists and is suspended
    const student = await db.user.findUnique({
      where: { id: params.id, role: "STUDENT" },
      select: { id: true, name: true, studentNumber: true, status: true },
    });

    if (!student) {
      return NextResponse.json({ error: "Student not found" }, { status: 404 });
    }

    if (student.status !== "SUSPENDED") {
      return NextResponse.json(
        { error: "Student is not suspended" },
        { status: 400 }
      );
    }

    // Update student status to ACTIVE
    const updated = await db.user.update({
      where: { id: params.id },
      data: {
        status: "ACTIVE",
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
          action: "restore",
          studentName: student.name,
          studentNumber: student.studentNumber,
        },
        before: { status: "SUSPENDED" },
        after: { status: "ACTIVE" },
      },
    });

    return NextResponse.json({ 
      success: true, 
      message: `${student.name} has been restored`,
      student: updated 
    });
  } catch (error) {
    console.error("Failed to restore student:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
