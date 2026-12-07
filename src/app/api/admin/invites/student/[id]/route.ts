import { NextRequest, NextResponse } from "next/server";
import { randomBytes } from "crypto";
import { auth } from "@/lib/auth/server";
import { can } from "@/lib/rbac";
import { db } from "@/lib/db";
import { audit } from "@/lib/audit";
import { sendEmail } from "@/lib/email";

/**
 * POST /api/admin/invites/student/[id]
 *
 * Actions:
 *  resend  - invalidates previous unaccepted invite(s), creates a new one, emails it.
 *  revoke  - invalidates all unaccepted invites (student cannot activate until a new one is sent).
 */
export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } },
) {
  const session = await auth();
  if (!session?.user || !can(session.user.role, "invites.resend")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const ip = req.headers.get("x-forwarded-for") ?? undefined;

  const body = (await req.json()) as { action?: string };
  const { action } = body;

  const student = await db.user.findUnique({
    where: { id: params.id, role: "STUDENT" },
    select: { id: true, name: true, email: true, status: true, studentNumber: true },
  });

  if (!student) {
    return NextResponse.json({ error: "Student not found" }, { status: 404 });
  }

  if (action === "resend") {
    if (!student.email) {
      return NextResponse.json(
        { error: "This student has no email address on file." },
        { status: 422 },
      );
    }

    // Rate limit: one resend per 5 minutes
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

    // Invalidate all existing unaccepted invites for this student
    await db.staffInvite.deleteMany({
      where: { email: student.email, role: "STUDENT", acceptedAt: null },
    });

    // Find linked course/intake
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
      message: "Invitation resent. The previous link no longer works.",
    });
  }

  if (action === "revoke") {
    if (student.email) {
      await db.staffInvite.deleteMany({
        where: { email: student.email, role: "STUDENT", acceptedAt: null },
      });
    }

    await audit({
      actorId: session.user.id,
      action: "UPDATE",
      entityType: "User",
      entityId: student.id,
      metadata: { event: "invitation_revoked", studentEmail: student.email ?? "" },
      ip,
    });

    return NextResponse.json({ message: "Invitation revoked." });
  }

  return NextResponse.json({ error: "Invalid action" }, { status: 400 });
}
