import { NextRequest, NextResponse } from "next/server";
import { randomBytes } from "crypto";
import { auth } from "@/lib/auth/server";
import { db } from "@/lib/db";
import { can } from "@/lib/rbac";
import { audit } from "@/lib/audit";
import { sendEmail } from "@/lib/email";
import { z } from "zod";

const Schema = z.object({
  studentId: z.string().cuid(),
});

/**
 * POST /api/admin/accounts/resend
 *
 * Sends a fresh activation link to a student whose account was created but not
 * yet accepted. The old link is invalidated (deleted) so only the newest link works.
 */
export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user || !can(session.user.role, "invites.resend")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const parsed = Schema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  }

  const ip = req.headers.get("x-forwarded-for") ?? undefined;

  const student = await db.user.findUnique({
    where: { id: parsed.data.studentId },
    select: {
      id: true, name: true, email: true, status: true, role: true, studentNumber: true,
    },
  });

  if (!student || student.role !== "STUDENT") {
    return NextResponse.json({ error: "Student not found" }, { status: 404 });
  }
  if (student.status === "ACTIVE") {
    return NextResponse.json({ error: "This student has already activated their account." }, { status: 409 });
  }
  if (!student.email) {
    return NextResponse.json({ error: "This student has no email address on file." }, { status: 422 });
  }

  // Rate limit: one resend per 5 minutes per student
  const recent = await db.staffInvite.findFirst({
    where: {
      email: student.email,
      role: "STUDENT",
      acceptedAt: null,
      createdAt: { gt: new Date(Date.now() - 5 * 60 * 1000) },
    },
    select: { id: true },
  });
  if (recent) {
    return NextResponse.json(
      { error: "A link was sent recently. Try again in five minutes." },
      { status: 429 },
    );
  }

  // Invalidate every unaccepted invite for this student
  await db.staffInvite.deleteMany({
    where: { email: student.email, role: "STUDENT", acceptedAt: null },
  });

  // Find the course/intake for this student from their application or enrolment
  const application = await db.application.findFirst({
    where: { createdUserId: student.id },
    select: { courseId: true, intakeId: true, course: { select: { title: true } } },
  });

  const token = randomBytes(32).toString("hex");
  await db.staffInvite.create({
    data: {
      email: student.email,
      role: "STUDENT",
      token,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      createdById: session.user.id,
      userId: student.id,
      ...(application ? { courseId: application.courseId, intakeId: application.intakeId } : {}),
    },
  });

  const siteUrl = process.env.NEXTAUTH_URL ?? "http://localhost:3000";
  const inviteUrl = `${siteUrl}/invite/${token}`;

  void sendEmail({
    to: student.email,
    subject: `Your Musawo Training Center account is ready - ${application?.course?.title ?? ""}`,
    template: "student-invite",
    variables: {
      name: student.name,
      studentNumber: student.studentNumber ?? "pending",
      courseName: application?.course?.title ?? "your course",
      inviteUrl,
    },
  });

  await audit({
    actorId: session.user.id,
    action: "UPDATE",
    entityType: "User",
    entityId: student.id,
    metadata: { event: "invitation_resent", studentEmail: student.email },
    ip,
  });

  return NextResponse.json({
    ok: true,
    message: `A new activation link was sent to ${student.email}. The previous link no longer works.`,
  });
}
