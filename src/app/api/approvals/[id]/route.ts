import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/server";
import { db } from "@/lib/db";
import { requirePermission, assertNotSelfApproval, ForbiddenError, can } from "@/lib/rbac";
import { audit } from "@/lib/audit";
import { sendEmail } from "@/lib/email";
import { requireRecentTotp } from "@/lib/auth/require-recent-totp";
import { z } from "zod";
import { resolveApprovalNotifications } from "@/lib/notifications/approval-notifications";

// Requests are "actionable" when in these states
const ACTIONABLE = new Set(["SUBMITTED", "IN_REVIEW"]);

// High-risk types that require re-authentication before decision
const HIGH_RISK_TYPES = new Set([
  "PAYMENT_PROOF",
  "FEE_CHANGE",
  "WAIVER",
  "REFUND",
  "ROLE_ASSIGNMENT",
  "RESULTS_PUBLICATION",
  "CERTIFICATE_ISSUANCE",
]);

const DecideSchema = z.object({
  decision:     z.enum(["APPROVED", "REJECTED"]),
  decisionNote: z.string().min(5).max(2000),
});

const SendBackSchema = z.object({
  action:     z.literal("SEND_BACK"),
  decisionNote: z.string().min(5).max(2000),
});

const ForwardSchema = z.object({
  action:     z.literal("FORWARD"),
  reviewNote: z.string().max(2000).optional(),
});

/** GET /api/approvals/[id] */
export async function GET(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const request = await db.approvalRequest.findUnique({
    where: { id: params.id },
    include: {
      initiator: { select: { name: true, role: true, email: true } },
      decidedBy: { select: { name: true } },
      reviewer:  { select: { name: true } },
    },
  });

  if (!request) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const { role, id: userId } = session.user;
  const canDecide     = can(role, "approvals.decide");
  const canView       = can(role, "approvals.view");
  const isInitiator   = request.initiatorId === userId;
  const canMarkChange = request.type === "MARKS_CHANGE" && can(role, "marks.change.approve");

  if (!canDecide && !canView && !isInitiator && !canMarkChange) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  return NextResponse.json({ request });
}

/** PATCH /api/approvals/[id] - decide (APPROVED/REJECTED) or forward (Principal -> Director) */
export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const { role } = session.user;

  const request = await db.approvalRequest.findUnique({ where: { id: params.id } });
  if (!request) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (!ACTIONABLE.has(request.status)) {
    return NextResponse.json({ error: "Request already decided." }, { status: 409 });
  }

  // ── FORWARD action (Principal marks IN_REVIEW and forwards to Director) ───
  if (body.action === "FORWARD") {
    const parsed = ForwardSchema.safeParse(body);
    if (!parsed.success) return NextResponse.json({ error: "Invalid input" }, { status: 400 });

    // Only PRINCIPAL (or higher) may forward
    if (!can(role, "marks.change.approve") && !can(role, "approvals.decide") && !can(role, "refunds.initiate")) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // Cannot forward your own request
    try { assertNotSelfApproval(request.initiatorId, session.user.id); }
    catch (e) {
      if (e instanceof ForbiddenError) return NextResponse.json({ error: e.message }, { status: 403 });
      throw e;
    }

    const updated = await db.approvalRequest.update({
      where: { id: params.id },
      data: {
        status:     "IN_REVIEW",
        reviewerId: session.user.id,
        reviewedAt: new Date(),
        reviewNote: parsed.data.reviewNote ?? null,
      },
    });

    await audit({
      actorId:    session.user.id,
      action:     "APPROVAL_FORWARDED",
      entityType: "ApprovalRequest",
      entityId:   params.id,
      metadata:   { type: request.type, note: parsed.data.reviewNote },
      ip:         req.headers.get("x-forwarded-for") ?? undefined,
    });

    // Notify Director
    const directors = await db.user.findMany({
      where: { role: "DIRECTOR", status: "ACTIVE" },
      select: { email: true, name: true },
    });
    for (const d of directors) {
      if (!d.email) continue;
      void sendEmail({
        to: d.email,
        subject: `Forwarded for your approval: ${request.type.replace(/_/g, " ")}`,
        template: "approval-request",
        variables: {
          name:        d.name,
          requester:   session.user.name ?? "Staff",
          type:        request.type.replace(/_/g, " "),
          reason:      parsed.data.reviewNote ?? request.reason,
          amount:      request.amount ? `UGX ${request.amount.toLocaleString()}` : "N/A",
          approvalUrl: `${process.env.NEXTAUTH_URL}/director/approvals/${params.id}`,
          expiresIn:   "none",
        },
      });
    }

    return NextResponse.json({ request: updated });
  }

  // ── SEND_BACK action (Director returns to initiator for changes) ──────────
  if (body.action === "SEND_BACK") {
    const parsed = SendBackSchema.safeParse(body);
    if (!parsed.success) return NextResponse.json({ error: "A comment is required (minimum 5 characters)." }, { status: 400 });

    // Only someone with decide or forward permissions can send back
    if (!can(role, "approvals.decide") && !can(role, "marks.change.approve") && !can(role, "refunds.initiate")) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const updated = await db.approvalRequest.update({
      where: { id: params.id },
      data: {
        status:       "REJECTED",
        decidedById:  session.user.id,
        decidedAt:    new Date(),
        decisionNote: `[Sent back for changes] ${parsed.data.decisionNote}`,
      },
    });

    await audit({
      actorId:    session.user.id,
      action:     "APPROVAL_REJECTED",
      entityType: "ApprovalRequest",
      entityId:   params.id,
      metadata:   { type: request.type, sentBack: true, note: parsed.data.decisionNote },
      ip:         req.headers.get("x-forwarded-for") ?? undefined,
    });

    // Notify initiator
    const initiator = await db.user.findUnique({
      where: { id: request.initiatorId },
      select: { email: true, name: true },
    });
    if (initiator?.email) {
      void sendEmail({
        to:      initiator.email,
        subject: `Your request has been sent back for changes: ${request.type.replace(/_/g, " ")}`,
        template: "approval-decision",
        variables: {
          name:         initiator.name,
          type:         request.type.replace(/_/g, " "),
          decision:     "SENT_BACK",
          decisionNote: parsed.data.decisionNote,
          decidedBy:    session.user.name ?? "Director",
        },
      });
    }

    // In-app notification to initiator
    await db.notification.create({
      data: {
        userId:  request.initiatorId,
        channel: "IN_APP",
        type:    "APPROVAL_SENT_BACK",
        subject: `Request sent back for changes: ${request.type.replace(/_/g, " ")}`,
        body:    `Your ${request.type.replace(/_/g, " ")} request was sent back. Reason: ${parsed.data.decisionNote}`,
        metadata: { approvalId: params.id },
      },
    });

    return NextResponse.json({ request: updated });
  }

  // ── DECIDE action (APPROVED / REJECTED) ───────────────────────────────────
  const parsed = DecideSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid input" }, { status: 400 });

  // MARKS_CHANGE: Principal or Director may decide
  if (request.type === "MARKS_CHANGE") {
    if (!can(role, "marks.change.approve") && !can(role, "approvals.decide")) {
      return NextResponse.json(
        { error: "Only the Principal or Director may approve marks changes." },
        { status: 403 }
      );
    }
  } else if (request.type === "ADMISSION") {
    // ADMISSION: Principal is the final approver
    if (!can(role, "applications.process") && !can(role, "approvals.decide")) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
  } else if (request.type === "EQUIPMENT_REQUEST") {
    // EQUIPMENT_REQUEST: Principal (if available) or Director -- either can approve
    if (!can(role, "content.approve") && !can(role, "approvals.decide")) {
      return NextResponse.json(
        { error: "Only the Principal or Director may approve equipment requests." },
        { status: 403 }
      );
    }
  } else if (request.type === "STORAGE_CLEARING") {
    // STORAGE_CLEARING: Principal confirms, Director is notified
    if (!can(role, "storage.manage") && !can(role, "approvals.decide")) {
      return NextResponse.json(
        { error: "Only the Principal or Director may approve storage clearing." },
        { status: 403 }
      );
    }
  } else {
    try { requirePermission(role, "approvals.decide"); }
    catch (e) {
      if (e instanceof ForbiddenError) return NextResponse.json({ error: e.message }, { status: 403 });
      throw e;
    }
  }

  // Separation of duties: no self-approval
  try { assertNotSelfApproval(request.initiatorId, session.user.id); }
  catch (e) {
    if (e instanceof ForbiddenError) return NextResponse.json({ error: e.message }, { status: 403 });
    throw e;
  }

  // Re-authentication required for high-risk types when decided by the Director
  if (can(role, "approvals.decide") && HIGH_RISK_TYPES.has(request.type)) {
    const reauthCheck = await requireRecentTotp(session.user.id);
    if (!reauthCheck.ok) {
      return NextResponse.json(
        { error: reauthCheck.error, code: "REAUTH_REQUIRED" },
        { status: 403 }
      );
    }
  }

  const updated = await db.approvalRequest.update({
    where: { id: params.id },
    data: {
      status:       parsed.data.decision,
      decidedById:  session.user.id,
      decidedAt:    new Date(),
      decisionNote: parsed.data.decisionNote,
    },
  });

  // Resolve all related notifications and notify requester
  await resolveApprovalNotifications(
    params.id,
    parsed.data.decision,
    session.user.id
  );

  // ── Side-effects on APPROVED ──────────────────────────────────────────────
  if (parsed.data.decision === "APPROVED") {
    // PAYMENT_PROOF: mark payment COMPLETED and recalculate enrolment access
    if (request.type === "PAYMENT_PROOF" && request.paymentId) {
      const payment = await db.payment.findUnique({
        where: { id: request.paymentId },
        include: { enrolment: true },
      });
      if (payment) {
        await db.payment.update({
          where: { id: request.paymentId },
          data: { status: "COMPLETED", paidAt: new Date() },
        });
        const enrolment = payment.enrolment;
        const allPayments = await db.payment.findMany({
          where: { enrolmentId: enrolment.id, status: { in: ["COMPLETED"] } },
          select: { amount: true },
        });
        const totalPaid = allPayments.reduce((sum, p) => sum + p.amount, 0);
        const paidPercent = (enrolment as { totalFeeUgx?: number | null }).totalFeeUgx && (enrolment as { totalFeeUgx?: number | null }).totalFeeUgx! > 0
          ? Math.min(100, Math.round((totalPaid / (enrolment as { totalFeeUgx?: number | null }).totalFeeUgx!) * 100))
          : 0;
        const newStatus = paidPercent >= 100
          ? "ACTIVE" as const
          : paidPercent >= 50
          ? "PARTIALLY_PAID" as const
          : "PENDING_PAYMENT" as const;
        await db.enrolment.update({
          where: { id: enrolment.id },
          data: { paidPercent, status: newStatus },
        });
        await audit({
          actorId: session.user.id, action: "PAYMENT_CLAIM_VERIFIED",
          entityType: "Payment", entityId: request.paymentId,
          metadata: { approvalId: request.id, paidPercent, newStatus },
          ip: req.headers.get("x-forwarded-for") ?? undefined,
        });
      }
    }

    // ADMISSION: create student account and send set-password email
    const appId = (request as unknown as { applicationId?: string | null }).applicationId;
    if (request.type === "ADMISSION" && appId) {
      const application = await db.application.findUnique({
        where: { id: appId },
        include: { course: { select: { courseCode: true, title: true } } },
      });
      if (application && (application.status === "SUBMITTED" || application.status === "UNDER_REVIEW") && application.email) {
        const existingUser = await db.user.findUnique({ where: { email: application.email } });
        if (!existingUser) {
          const { createStudentWithNumber } = await import("@/lib/students");
          const { saveStudentProfile } = await import("@/lib/students/profile");
          const { user: student, studentNumber } = await createStudentWithNumber(
            { name: application.fullName, email: application.email, phone: application.phone, role: "STUDENT", status: "PENDING_ACCEPTANCE" },
            application.course?.courseCode ?? "GEN"
          );
          await saveStudentProfile(student.id, {
            professionalTitle: application.professionalTitle,
            registrationNumber: application.registrationNumber,
            dateOfBirth: application.dateOfBirth,
            gender: application.gender,
            district: application.district,
            highestQualification: application.highestQualification,
          });
          await db.staffInvite.deleteMany({ where: { email: application.email, acceptedAt: null } });
          const { randomBytes } = await import("crypto");
          const token = randomBytes(32).toString("hex");
          const studentInvite = await db.staffInvite.create({
            data: { email: application.email, role: "STUDENT", token, expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), createdById: session.user.id, userId: student.id },
          });
          await db.$executeRaw`UPDATE staff_invites SET "courseId" = ${application.courseId} WHERE id = ${studentInvite.id}`;
          const siteUrl = process.env.NEXTAUTH_URL ?? "http://localhost:3000";
          try {
            void sendEmail({
              to: application.email,
              subject: `Your Musawo Training Center account is ready - ${application.course?.title ?? ""}`,
              template: "student-invite",
              variables: { name: application.fullName, studentNumber, courseName: application.course?.title ?? "your course", inviteUrl: `${siteUrl}/invite/${token}` },
            });
          } catch (emailErr) {
            console.error("[approvals PATCH ADMISSION] invite email failed:", emailErr);
          }
          await db.application.update({
            where: { id: appId },
            data: { status: "ACCEPTED", createdUserId: student.id, reviewedById: session.user.id, reviewedAt: new Date() },
          });
          await audit({
            actorId: session.user.id, action: "CREATE",
            entityType: "Application", entityId: appId,
            metadata: { action: "ADMISSION_APPROVED", applicant: application.fullName, email: application.email },
            ip: req.headers.get("x-forwarded-for") ?? undefined,
          });
        }
      }
    }

    // ADMISSION (walk-in): the student record already exists; send the activation email
    if (request.type === "ADMISSION" && request.studentId && !appId) {
      const student = await db.user.findUnique({
        where: { id: request.studentId },
        select: { id: true, name: true, email: true, status: true, studentNumber: true, role: true },
      });
      if (student && student.role === "STUDENT" && student.status === "PENDING_ACCEPTANCE" && student.email) {
        const existingInvite = await db.staffInvite.findFirst({
          where: { userId: student.id, role: "STUDENT", acceptedAt: null },
          select: { id: true },
        });
        if (!existingInvite) {
          const course = request.courseId
            ? await db.course.findUnique({ where: { id: request.courseId }, select: { id: true, title: true } })
            : null;
          await db.staffInvite.deleteMany({ where: { email: student.email, acceptedAt: null } });
          const { randomBytes } = await import("crypto");
          const token = randomBytes(32).toString("hex");
          await db.staffInvite.create({
            data: {
              email: student.email, role: "STUDENT", token,
              expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
              createdById: session.user.id, userId: student.id,
              ...(course ? { courseId: course.id } : {}),
            },
          });
          const siteUrl = process.env.NEXTAUTH_URL ?? "http://localhost:3000";
          try {
            void sendEmail({
              to: student.email,
              subject: `Your Musawo Training Center account is ready - ${course?.title ?? ""}`,
              template: "student-invite",
              variables: { name: student.name, studentNumber: student.studentNumber ?? "pending", courseName: course?.title ?? "your course", inviteUrl: `${siteUrl}/invite/${token}` },
            });
          } catch (emailErr) {
            console.error("[approvals PATCH ADMISSION walk-in] invite email failed:", emailErr);
          }
          await audit({
            actorId: session.user.id, action: "UPDATE",
            entityType: "User", entityId: student.id,
            metadata: { action: "WALK_IN_ADMISSION_APPROVED", email: student.email },
            ip: req.headers.get("x-forwarded-for") ?? undefined,
          });
        }
      }
    }

    // MARKS_CHANGE: apply the grade update
    if (request.type === "MARKS_CHANGE" && request.gradeEntryId) {
      const entry = await db.gradeEntry.findUnique({ where: { id: request.gradeEntryId } });
      if (entry && request.proposedScore != null) {
        const newScore   = request.proposedScore;
        const maxScore   = entry.maxScore ?? 100;
        const percentage = maxScore > 0 ? (newScore / maxScore) * 100 : 0;
        await db.gradeEntry.update({
          where: { id: request.gradeEntryId },
          data: { score: newScore, percentage, changeReason: request.reason, changeApprovalId: request.id },
        });
        await audit({
          actorId: session.user.id, action: "GRADE_CHANGE_APPROVED",
          entityType: "GradeEntry", entityId: request.gradeEntryId,
          metadata: { approvalId: request.id, newScore, reason: request.reason, via: role },
          ip: req.headers.get("x-forwarded-for") ?? undefined,
        });
      }
    }

    // RESULTS_PUBLICATION: publish the GradeEntry rows so students can see results
    if (request.type === "RESULTS_PUBLICATION" && request.courseId) {
      // courseId on this type stores the examId (see ResultsPublicationForm)
      const exam = await db.exam.findUnique({ where: { id: request.courseId } });
      if (exam && exam.status !== "PUBLISHED") {
        await db.exam.update({
          where: { id: request.courseId },
          data: { status: "PUBLISHED" },
        });
        await audit({
          actorId: session.user.id, action: "GRADE_RELEASED",
          entityType: "Exam", entityId: request.courseId,
          metadata: { approvalId: request.id, examTitle: exam.title },
          ip: req.headers.get("x-forwarded-for") ?? undefined,
        });
      }
      // Also release GradeEntry rows for this exam so the student results page shows them
      const { count: gradeCount } = await db.gradeEntry.updateMany({
        where: { courseId: exam?.courseId ?? request.courseId, itemType: "EXAM", itemId: request.courseId, releasedAt: null },
        data: { releasedAt: new Date() },
      });
      // Notify affected students
      if (exam) {
        const affectedAttempts = await db.examAttempt.findMany({
          where: { examId: request.courseId, status: "MARKED" },
          select: { userId: true },
        });
        const uniqueStudentIds = Array.from(new Set(affectedAttempts.map((a) => a.userId)));
        for (const studentId of uniqueStudentIds) {
          await db.notification.create({
            data: {
              userId: studentId,
              channel: "IN_APP",
              type: "RESULTS_PUBLISHED",
              subject: `Results published: ${exam.title}`,
              body: `Your results for "${exam.title}" have been published. Visit My Results to see your score.`,
              metadata: { examId: request.courseId, approvalId: request.id },
            },
          });
        }
      }
    }

    // CERTIFICATE_ISSUANCE: create the Certificate record
    if (request.type === "CERTIFICATE_ISSUANCE" && request.studentId && request.courseId) {
      const existing = await db.certificate.findFirst({
        where: { userId: request.studentId, courseId: request.courseId, revokedAt: null },
      });
      if (!existing) {
        const { generateCertificateId } = await import("@/lib/cert");
        const course = await db.course.findUnique({ where: { id: request.courseId }, select: { slug: true, title: true } });
        const uniqueId = course ? await generateCertificateId(course.slug) : `MTC-${new Date().getFullYear()}-${String(await db.certificate.count() + 1).padStart(5, "0")}`;
        const cert = await db.certificate.create({
          data: {
            userId:    request.studentId,
            courseId:  request.courseId,
            uniqueId,
            issuedAt:  new Date(),
          },
        });
        await audit({
          actorId: session.user.id, action: "CERTIFICATE_ISSUED",
          entityType: "Certificate", entityId: cert.id,
          metadata: { approvalId: request.id, studentId: request.studentId, courseId: request.courseId },
          ip: req.headers.get("x-forwarded-for") ?? undefined,
        });
        // Notify the student
        await db.notification.create({
          data: {
            userId: request.studentId,
            channel: "IN_APP",
            type: "CERTIFICATE_READY",
            subject: `Your certificate is ready: ${course?.title ?? ""}`,
            body: `Congratulations! Your certificate for "${course?.title ?? "your course"}" has been approved and is ready to download. Visit My Certificates to get it.`,
            metadata: { certificateId: cert.id, uniqueId, courseId: request.courseId },
          },
        });
      }
    }

    // STORAGE_CLEARING: notify Directors that Principal has confirmed
    if (request.type === "STORAGE_CLEARING") {
      try {
        const directors = await db.user.findMany({
          where:  { role: "DIRECTOR", status: "ACTIVE" },
          select: { id: true, email: true, name: true },
        });
        for (const director of directors) {
          await db.notification.create({
            data: {
              userId:   director.id,
              channel:  "IN_APP",
              type:     "APPROVAL_REQUESTED",
              subject:  "Storage clearing confirmed by Principal",
              body:     `The Principal has confirmed a storage clearing request. Review in Audit Logs.`,
              metadata: { approvalId: params.id },
            },
          });
          if (director.email) {
            void sendEmail({
              to:       director.email,
              subject:  "Storage clearing confirmed",
              template: "approval-request",
              variables: {
                name:        director.name,
                requester:   session.user.name ?? "Principal",
                type:        "Storage Clearing",
                reason:      request.reason,
                amount:      "N/A",
                approvalUrl: `${process.env.NEXTAUTH_URL}/director/audit`,
                expiresIn:   "none",
              },
            });
          }
        }
      } catch (e) {
        console.error("[approvals] Failed to notify director of storage clearing:", e);
      }
    }

    // INSTITUTION_ANNOUNCEMENT: publish the announcement so it reaches all users
    if (request.type === "INSTITUTION_ANNOUNCEMENT" && request.evidence) {
      try {
        // evidence holds the announcement id
        const announcementId = request.evidence;
        const announcement = await db.announcement.findUnique({
          where: { id: announcementId },
          select: { id: true, title: true, body: true, audienceType: true, status: true },
        });
        if (announcement && announcement.status !== "PUBLISHED") {
          await db.announcement.update({
            where: { id: announcementId },
            data:  { status: "PUBLISHED", publishedAt: new Date() },
          });
          // Notify all active users
          const recipients = await db.user.findMany({
            where:  { status: "ACTIVE" },
            select: { id: true },
          });
          if (recipients.length > 0) {
            await db.notification.createMany({
              data: recipients.map((r) => ({
                userId:   r.id,
                channel:  "IN_APP" as const,
                type:     "ANNOUNCEMENT",
                subject:  announcement.title,
                body:     announcement.body,
                metadata: { announcementId },
              })),
              skipDuplicates: true,
            });
          }
          await audit({
            actorId:    session.user.id,
            action:     "UPDATE",
            entityType: "Announcement",
            entityId:   announcementId,
            metadata:   { action: "announcement_published", approvalId: request.id },
            ip:         req.headers.get("x-forwarded-for") ?? undefined,
          });
        }
      } catch (e) {
        console.error("[approvals] Failed to publish announcement:", e);
      }
    }

    // STAFF_ACCOUNT_ROLE_CHANGE: apply instructor profile + course assignment changes
    if (request.type === "STAFF_ACCOUNT_ROLE_CHANGE" && request.staffUserId && request.evidence) {
      try {
        const proposedChanges = JSON.parse(request.evidence);
        const changes = proposedChanges.after;
        if (changes) {
          // Update instructor profile
          await db.user.update({
            where: { id: request.staffUserId },
            data: {
              name:               changes.name,
              email:              changes.email || null,
              phone:              changes.phone || null,
              professionalTitle:  changes.professionalTitle || null,
              registrationNumber: changes.registrationNumber || null,
              dateOfBirth:        changes.dateOfBirth ? new Date(changes.dateOfBirth) : null,
              gender:             changes.gender || null,
              status:             changes.status,
              updatedAt:          new Date(),
              // Reassign courses via relation — set replaces all existing assignments
              taughtCourses: {
                set: Array.isArray(changes.courseIds)
                  ? changes.courseIds.map((id: string) => ({ id }))
                  : [],
              },
            },
          });
          await audit({
            actorId:    session.user.id,
            action:     "UPDATE",
            entityType: "User",
            entityId:   request.staffUserId,
            metadata:   {
              action:              "instructor_changes_applied",
              approvalRequestId:   request.id,
              changesApplied:      proposedChanges.changes,
              coursesAdded:        proposedChanges.coursesAdded?.length ?? 0,
              coursesRemoved:      proposedChanges.coursesRemoved?.length ?? 0,
            },
            ip: req.headers.get("x-forwarded-for") ?? undefined,
          });
        }
      } catch (e) {
        console.error("[approvals] Failed to apply instructor changes:", e);
      }
    }

    // Mark request as APPLIED after side-effect
    await db.approvalRequest.update({
      where: { id: params.id },
      data: { status: "APPLIED" },
    });
    await audit({
      actorId: session.user.id, action: "APPROVAL_APPLIED",
      entityType: "ApprovalRequest", entityId: params.id,
      metadata: { type: request.type },
      ip: req.headers.get("x-forwarded-for") ?? undefined,
    });
  }

  await audit({
    actorId:    session.user.id,
    action:     parsed.data.decision === "APPROVED" ? "APPROVAL_APPROVED" : "APPROVAL_REJECTED",
    entityType: "ApprovalRequest",
    entityId:   params.id,
    metadata:   { type: request.type, note: parsed.data.decisionNote },
    ip:         req.headers.get("x-forwarded-for") ?? undefined,
  });

  // Notify initiator of decision
  const initiator = await db.user.findUnique({
    where: { id: request.initiatorId },
    select: { email: true, name: true },
  });
  if (initiator?.email) {
    void sendEmail({
      to:      initiator.email,
      subject: `Your request has been ${parsed.data.decision.toLowerCase()}: ${request.type.replace(/_/g, " ")}`,
      template: "approval-decision",
      variables: {
        name:       initiator.name,
        type:       request.type.replace(/_/g, " "),
        decision:   parsed.data.decision,
        decisionNote: parsed.data.decisionNote,
        decidedBy:  session.user.name ?? "Director",
      },
    });
  }

  return NextResponse.json({ request: updated });
}
