import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { hashPassword } from "@/lib/auth/password";
import { audit } from "@/lib/audit";
import { z } from "zod";

export const runtime = "nodejs";

const ActivateSchema = z.object({
  studentId: z.string().min(1),
  password: z.string().min(8).max(128),
});

/**
 * POST /api/admin/accounts/activate
 *
 * Manually activate a pending student account by setting password
 * and changing status from PENDING_ACCEPTANCE to ACTIVE.
 * Only accessible by ADMIN or PRINCIPAL roles.
 */
export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  if (session.user.role !== "ADMIN" && session.user.role !== "PRINCIPAL") {
    return NextResponse.json({ error: "Forbidden: Admin or Principal access required" }, { status: 403 });
  }

  const parsed = ActivateSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid input", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const { studentId, password } = parsed.data;

  // Find the student
  const student = await db.user.findUnique({
    where: { id: studentId },
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      studentNumber: true,
      status: true,
      role: true,
    },
  });

  if (!student) {
    return NextResponse.json({ error: "Student not found" }, { status: 404 });
  }

  if (student.role !== "STUDENT") {
    return NextResponse.json({ error: "User is not a student" }, { status: 400 });
  }

  if (student.status === "ACTIVE") {
    return NextResponse.json(
      { error: "Student account is already active" },
      { status: 409 }
    );
  }

  // Hash the password
  const passwordHash = await hashPassword(password);

  // Update the user to ACTIVE status with password
  await db.user.update({
    where: { id: student.id },
    data: {
      passwordHash,
      status: "ACTIVE",
      emailVerified: student.email ? new Date() : undefined,
      dataConsentAt: new Date(),
    },
  });

  // Handle enrolment setup similar to accept-invite flow
  const application = await db.application.findFirst({
    where: { createdUserId: student.id },
    include: { course: { select: { id: true, fullFeeUgx: true, title: true } } },
  });

  const course = application?.course;
  const intakeId = application?.intakeId ?? null;

  if (course) {
    const provisionalUntil = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);

    await db.enrolment.upsert({
      where: { userId_courseId: { userId: student.id, courseId: course.id } },
      update: {},
      create: {
        userId: student.id,
        courseId: course.id,
        intakeId,
        totalAmountUgx: course.fullFeeUgx ?? 0,
        status: "PENDING_PAYMENT",
        provisionalUntil,
      },
    });

    // Grant provisional window if not set
    await db.enrolment.updateMany({
      where: { userId: student.id, courseId: course.id, provisionalUntil: null },
      data: { provisionalUntil },
    });

    // Auto-assign to IntakeGroup
    if (intakeId) {
      let defaultGroup = await db.intakeGroup.findFirst({
        where: { intakeId, name: "Default" },
      });

      if (!defaultGroup) {
        defaultGroup = await db.intakeGroup.create({
          data: {
            intakeId,
            name: "Default",
          },
        });
      }

      const existingMembership = await db.intakeGroupMember.findFirst({
        where: { groupId: defaultGroup.id, userId: student.id },
      });

      if (!existingMembership) {
        await db.intakeGroupMember.create({
          data: {
            groupId: defaultGroup.id,
            userId: student.id,
          },
        });
      }
    }
  }

  // Mark any pending invite as accepted
  await db.staffInvite.updateMany({
    where: {
      userId: student.id,
      acceptedAt: null,
    },
    data: {
      acceptedAt: new Date(),
    },
  });

  // Audit log
  await audit({
    actorId: session.user.id,
    action: "UPDATE",
    entityType: "User",
    entityId: student.id,
    metadata: {
      event: "student_manually_activated",
      studentNumber: student.studentNumber,
      activatedBy: session.user.name,
      activatedByRole: session.user.role,
    },
    ip: req.headers.get("x-forwarded-for") ?? undefined,
  });

  return NextResponse.json({
    ok: true,
    message: `Student ${student.name} (${student.studentNumber}) has been activated successfully.`,
  });
}
