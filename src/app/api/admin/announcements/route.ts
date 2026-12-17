import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/server";
import { db } from "@/lib/db";
import { can, canVia } from "@/lib/rbac";
import { audit } from "@/lib/audit";
import { z } from "zod";

const CreateAnnouncementSchema = z.object({
  title: z.string().min(5).max(200),
  body: z.string().min(10).max(2000),
  audienceType: z.enum(["STAFF", "STUDENTS", "COURSE", "INTAKE", "CLASS", "ALL"]),
  targetCourseId: z.string().cuid().nullable().optional(),
  targetIntakeId: z.string().cuid().nullable().optional(),
  targetClassId: z.string().cuid().nullable().optional(),
  channel: z.enum(["IN_APP", "EMAIL"]),
});

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user)
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    if (!can(session.user.role, "announcements.manage"))
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });

    const parsed = CreateAnnouncementSchema.safeParse(await req.json());
    if (!parsed.success)
      return NextResponse.json({ error: "Invalid input", details: parsed.error.issues }, { status: 400 });

    const { title, body, audienceType, targetCourseId, targetIntakeId, targetClassId, channel } = parsed.data;

  // Institution-wide announcements require Principal approval
  const needsApproval = audienceType === "ALL";
  const status = needsApproval ? "PENDING_APPROVAL" : "PUBLISHED";

  // Create announcement
  const announcement = await db.announcement.create({
    data: {
      title,
      body,
      audienceType,
      courseId: targetCourseId ?? null,        // Schema uses courseId, not targetCourseId
      liveClassId: targetClassId ?? null,      // Schema uses liveClassId, not targetClassId
      targetIntakeId: targetIntakeId ?? null,  // This matches schema
      status,
      authorId: session.user.id,               // Required: who authored the announcement
      createdById: session.user.id,            // Optional: who created it (for approval workflow)
      publishedAt: needsApproval ? null : new Date(),
    },
  });

  // Audit log
  await audit({
    actorId: session.user.id,
    action: "CREATE",
    entityType: "Announcement",
    entityId: announcement.id,
    metadata: {
      audienceType,
      status,
      via: canVia(session.user.role, "announcements.manage"),
    },
    ip: req.headers.get("x-forwarded-for") ?? undefined,
    userAgent: req.headers.get("user-agent") ?? undefined,
  });

  if (needsApproval) {
    // Create approval request for Principal
    const principals = await db.user.findMany({
      where: { role: "PRINCIPAL", status: "ACTIVE" },
      select: { id: true },
    });

    if (principals.length > 0) {
      await db.approvalRequest.create({
        data: {
          type: "INSTITUTION_ANNOUNCEMENT",
          initiatorId: session.user.id,
          reason: `Institution-wide announcement: "${title}"\n\nAudience: ALL (every active user)\nDelivery: ${channel === "EMAIL" ? "In-app notification + Email" : "In-app notification only"}\n\nMessage:\n${body}`,
          evidence: announcement.id, // Store announcement ID in evidence field
          status: "SUBMITTED",
        },
      });

      // Notify Principal
      await db.notification.createMany({
        data: principals.map((principal) => ({
          userId: principal.id,
          channel: "IN_APP",
          type: "APPROVAL_REQUIRED",
          subject: "Institution-wide announcement awaits approval",
          body: `Admin has submitted: ${title}`,
          metadata: { announcementId: announcement.id, approvalType: "INSTITUTION_ANNOUNCEMENT" },
        })),
      });
    }

    return NextResponse.json(
      { id: announcement.id, status: "PENDING_APPROVAL", message: "Submitted for Principal approval" },
      { status: 201 }
    );
  }

  // Send immediately for non-institution-wide announcements
  try {
    await sendAnnouncement(announcement.id, audienceType, targetCourseId, targetIntakeId, targetClassId, channel, title, body);
  } catch (error) {
    console.error("Failed to send announcement notifications:", error);
    // Announcement is created but notifications failed
    return NextResponse.json(
      { 
        id: announcement.id, 
        status: "PUBLISHED", 
        message: "Announcement created but notifications failed to send",
        warning: error instanceof Error ? error.message : "Unknown error"
      },
      { status: 201 }
    );
  }

  return NextResponse.json(
    { id: announcement.id, status: "PUBLISHED", message: "Announcement sent" },
    { status: 201 }
  );
  } catch (error) {
    console.error("Error creating announcement:", error);
    return NextResponse.json(
      { 
        error: "Failed to create announcement", 
        message: error instanceof Error ? error.message : "Unknown error"
      },
      { status: 500 }
    );
  }
}

async function sendAnnouncement(
  announcementId: string,
  audienceType: string,
  targetCourseId: string | null | undefined,
  targetIntakeId: string | null | undefined,
  targetClassId: string | null | undefined,
  channel: string,
  title: string,
  body: string
) {
  console.log(`[sendAnnouncement] Starting for audienceType: ${audienceType}`);
  
  // Get announcement with author info
  const announcement = await db.announcement.findUnique({
    where: { id: announcementId },
    select: { 
      id: true, 
      author: { select: { id: true, name: true, role: true } } 
    },
  });
  
  // Determine recipients
  let recipients: { id: string }[] = [];

  if (audienceType === "STAFF") {
    console.log('[sendAnnouncement] Fetching STAFF recipients...');
    recipients = await db.user.findMany({
      where: {
        status: "ACTIVE",
        role: { in: ["DIRECTOR", "PRINCIPAL", "INSTRUCTOR", "ADMIN"] },
      },
      select: { id: true },
    });
    console.log(`[sendAnnouncement] Found ${recipients.length} STAFF recipients`);
  } else if (audienceType === "STUDENTS") {
    console.log('[sendAnnouncement] Fetching STUDENTS recipients...');
    recipients = await db.user.findMany({
      where: { status: "ACTIVE", role: "STUDENT" },
      select: { id: true },
    });
    console.log(`[sendAnnouncement] Found ${recipients.length} STUDENTS recipients`);
  } else if (audienceType === "COURSE" && targetCourseId) {
    // Students enrolled in this course
    const enrolments = await db.enrolment.findMany({
      where: { courseId: targetCourseId, status: "ACTIVE" },
      select: { student: { select: { userId: true } } },
    });
    recipients = enrolments.map((e) => ({ id: e.student.userId }));
  } else if (audienceType === "INTAKE" && targetIntakeId) {
    // Students in this intake
    const students = await db.student.findMany({
      where: { intakeId: targetIntakeId },
      select: { userId: true },
    });
    recipients = students.map((s) => ({ id: s.userId }));
  } else if (audienceType === "CLASS" && targetClassId) {
    // Students in this class
    const members = await db.classStudent.findMany({
      where: { classId: targetClassId },
      select: { student: { select: { userId: true } } },
    });
    recipients = members.map((m) => ({ id: m.student.userId }));
  } else if (audienceType === "ALL") {
    recipients = await db.user.findMany({
      where: { status: "ACTIVE" },
      select: { id: true },
    });
  }

  // Create notifications
  if (recipients.length > 0 && announcement) {
    console.log(`[sendAnnouncement] Creating ${recipients.length} notifications...`);
    console.log(`[sendAnnouncement] Sample recipient:`, recipients[0]);
    console.log(`[sendAnnouncement] Notification data:`, {
      channel,
      type: "ANNOUNCEMENT",
      subject: title,
      bodyLength: body.length,
      author: announcement.author.name,
    });
    
    await db.notification.createMany({
      data: recipients.map((recipient) => ({
        userId: recipient.id,
        channel: channel as "IN_APP" | "EMAIL",
        type: "ANNOUNCEMENT",
        subject: title,
        body,
        metadata: { 
          announcementId,
          authorId: announcement.author.id,
          authorName: announcement.author.name,
          authorRole: announcement.author.role,
        },
      })),
    });
    console.log(`[sendAnnouncement] Successfully created notifications`);
  } else {
    console.log(`[sendAnnouncement] No recipients found for audienceType: ${audienceType}`);
  }
}
