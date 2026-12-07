import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/server";
import { db } from "@/lib/db";
import { can } from "@/lib/rbac";
import { audit } from "@/lib/audit";
import { sendEmail } from "@/lib/email";
import { z } from "zod";

const PatchSchema = z.object({
  action: z.enum(["UNDER_REVIEW", "REJECT"]),
  reason: z.string().min(5).max(1000).optional(),
});

/**
 * PATCH /api/admin/applications/[id]
 *
 * Admin actions on an application:
 *  UNDER_REVIEW - mark the application as opened/reviewed
 *  REJECT       - reject with a reason (applicant is notified)
 *
 * Accepting (account creation) is handled by
 * POST /api/admin/accounts/create-from-application (no-approval mode) or by the
 * Principal's ADMISSION approval (approval mode).
 */
export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } },
) {
  const session = await auth();
  if (!session?.user || !can(session.user.role, "applications.process")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const parsed = PatchSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid input", details: parsed.error.flatten() },
      { status: 400 },
    );
  }

  const { action, reason } = parsed.data;
  const ip = req.headers.get("x-forwarded-for") ?? undefined;

  const application = await db.application.findUnique({
    where: { id: params.id },
    include: {
      course: { select: { title: true } },
    },
  });
  if (!application) {
    return NextResponse.json({ error: "Application not found" }, { status: 404 });
  }
  if (application.createdUserId) {
    return NextResponse.json(
      { error: "An account has already been created for this application." },
      { status: 409 },
    );
  }
  if (application.status !== "SUBMITTED" && application.status !== "UNDER_REVIEW") {
    return NextResponse.json(
      { error: `Application is already ${application.status}.` },
      { status: 409 },
    );
  }

  if (action === "UNDER_REVIEW") {
    await db.application.update({
      where: { id: params.id },
      data: { status: "UNDER_REVIEW", reviewedAt: new Date(), reviewedById: session.user.id },
    });
    await audit({
      actorId: session.user.id,
      action: "UPDATE",
      entityType: "Application",
      entityId: params.id,
      metadata: { event: "application_under_review" },
      ip,
    });
    return NextResponse.json({ ok: true });
  }

  // REJECT
  if (!reason) {
    return NextResponse.json({ error: "A rejection reason is required." }, { status: 400 });
  }

  await db.application.update({
    where: { id: params.id },
    data: {
      status: "REJECTED",
      rejectionReason: reason,
      reviewedAt: new Date(),
      reviewedById: session.user.id,
    },
  });

  if (application.email) {
    void sendEmail({
      to: application.email,
      subject: `Application update - ${application.course?.title ?? "Musawo Training Center"}`,
      template: "application-rejected",
      variables: {
        name: application.fullName,
        courseName: application.course?.title ?? "your course",
        reason,
      },
    });
  }

  await audit({
    actorId: session.user.id,
    action: "UPDATE",
    entityType: "Application",
    entityId: params.id,
    metadata: { event: "application_rejected", reason },
    ip,
  });

  return NextResponse.json({ ok: true });
}
