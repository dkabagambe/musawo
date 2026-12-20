import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/server";
import { db } from "@/lib/db";
import { requirePermission, ForbiddenError } from "@/lib/rbac";
import { z } from "zod";
import { canAccessTeachingCourse, teachingCourseWhere } from "@/lib/teaching/scope";
import { can } from "@/lib/rbac";
import { randomUUID } from "crypto";

export const dynamic = "force-dynamic";

// ─── Helper: Notify Admin and Principal about overlaps ──────────────────────

async function notifyOverlap(
  courseId: string,
  scheduledAt: Date,
  conflicts: Array<{ id: string; title: string; scheduledAt: Date }>,
  tutorId: string
) {
  // Find Admin and Principal users (using status field, not isActive)
  const recipients = await db.user.findMany({
    where: { 
      role: { in: ["ADMIN", "PRINCIPAL"] },
      status: "ACTIVE"
    },
    select: { id: true }
  });

  if (recipients.length === 0) return;

  // Get tutor and course names for the notification
  const [tutor, course] = await Promise.all([
    db.user.findUnique({ where: { id: tutorId }, select: { name: true } }),
    db.course.findUnique({ where: { id: courseId }, select: { title: true } })
  ]);

  const scheduledLocal = scheduledAt.toLocaleString("en-UG", {
    timeZone: "Africa/Kampala",
    dateStyle: "medium",
    timeStyle: "short",
  });

  const conflictList = conflicts.slice(0, 3).map(c => `"${c.title}"`).join(", ");
  const moreText = conflicts.length > 3 ? ` and ${conflicts.length - 3} more` : "";

  // Create notifications
  await db.notification.createMany({
    data: recipients.map(r => ({
      userId: r.id,
      channel: "IN_APP" as const,
      type: "SCHEDULING_OVERLAP" as const,
      subject: "Class scheduling overlap detected",
      body: `${tutor?.name || "An instructor"} scheduled a class for ${course?.title || "a course"} at ${scheduledLocal} that overlaps with ${conflictList}${moreText}. This is allowed but may require attention.`,
      metadata: { 
        courseId, 
        tutorId,
        scheduledAt: scheduledAt.toISOString(), 
        conflicts: conflicts.map(c => ({ id: c.id, title: c.title }))
      }
    }))
  });
}

// ─── Schemas ─────────────────────────────────────────────────────────────────

const CreateClassSchema = z.object({
  courseId: z.string().cuid(),
  blockName: z.string().max(200).optional(), // Changed from blockId to blockName
  title: z.string().min(3).max(200),
  description: z.string().max(1000).optional(),
  scheduledAt: z.string().datetime(),
  durationMin: z.number().int().min(15).max(480).default(60),
  joinUrl: z.string().url().optional(),
  platform: z.enum(["link", "bbb", "jitsi", "google_meet", "zoom"]).default("link"),
  selfCheckIn: z.boolean().default(false),
  venue: z.string().max(200).optional(),
  repeatWeeklyUntil: z.string().datetime().optional(),
});

const ClassActionSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("start"),
    classId: z.string().cuid(),
  }),
  z.object({
    action: z.literal("stop"),
    classId: z.string().cuid(),
  }),
  z.object({
    action: z.literal("students_may_speak"),
    classId: z.string().cuid(),
    studentsMaySpeak: z.boolean(),
  }),
  z.object({
    action: z.literal("recording"),
    classId: z.string().cuid(),
    recordingUrl: z.string().url().refine((v) => v.startsWith("https://"), "Use an HTTPS replay link."),
  }),
  z.object({
    action: z.literal("edit"),
    classId: z.string().cuid(),
    title: z.string().min(3).max(200).optional(),
    description: z.string().max(1000).optional(),
    joinUrl: z.string().url().optional(),
    venue: z.string().max(200).optional(),
    durationMin: z.number().int().min(15).max(480).optional(),
  }),
  z.object({
    action: z.literal("reschedule"),
    classId: z.string().cuid(),
    newScheduledAt: z.string().datetime(),
    reason: z.string().min(3).max(500),
  }),
  z.object({
    action: z.literal("cancel"),
    classId: z.string().cuid(),
    reason: z.string().min(3).max(500),
  }),
]);

// ─── Conflict detection ───────────────────────────────────────────────────────

/**
 * Returns any SCHEDULED or LIVE classes for the same instructor (or same non-null
 * venue) that overlap with the requested time window.
 * excludeId: skip the class itself (for reschedule).
 * 
 * Two time ranges overlap if: startA < endB AND endA > startB
 */
async function detectConflicts(
  tutorId: string,
  startAt: Date,
  durationMin: number,
  venue: string | null | undefined,
  excludeId?: string,
) {
  const endAt = new Date(startAt.getTime() + durationMin * 60_000);

  // Fetch all potentially conflicting classes
  // We'll filter more precisely in memory since Prisma can't compute end times
  const candidates = await db.liveClass.findMany({
    where: {
      id: excludeId ? { not: excludeId } : undefined,
      status: { in: ["SCHEDULED", "LIVE", "RESCHEDULED"] }, // Include RESCHEDULED
      OR: [
        // same instructor
        { tutorId },
        // same venue (if venue is specified and non-empty)
        ...(venue ? [{ venue }] : []),
      ],
    },
    select: {
      id: true,
      title: true,
      scheduledAt: true,
      durationMin: true,
      tutorId: true,
      venue: true,
    },
  });

  // Filter to only those that actually overlap
  // Overlap condition: startA < endB AND endA > startB
  return candidates.filter((c) => {
    const cStart = c.scheduledAt.getTime();
    const cEnd = cStart + c.durationMin * 60_000;
    const newStart = startAt.getTime();
    const newEnd = endAt.getTime();
    
    // Check if they overlap: startA < endB AND endA > startB
    const overlaps = newStart < cEnd && newEnd > cStart;
    
    // For venue conflicts, only report if it's actually the same venue
    if (overlaps && venue && c.venue === venue) return true;
    
    // For instructor conflicts, only report if it's the same instructor
    if (overlaps && c.tutorId === tutorId) return true;
    
    return false;
  });
}

// ─── GET ──────────────────────────────────────────────────────────────────────

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!can(session.user.role, "classes.view")) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const url = new URL(req.url);
  const format = url.searchParams.get("format");

  // ICS calendar export
  if (format === "ics") {
    return handleICSExport(session.user.id, session.user.name ?? "Instructor");
  }

  // Show all classes from teaching courses (matches Timetable data source)
  // No date filter here - client will filter to next 7 days for upcoming section
  const classes = await db.liveClass.findMany({
    where: { 
      course: teachingCourseWhere(session.user.id), // Same as Timetable: main tutor OR co-tutor
      deletedAt: null, // Exclude soft-deleted classes
    },
    orderBy: { scheduledAt: "asc" }, // Earliest first
    include: {
      course: { select: { id: true, title: true } },
      block: { select: { id: true, title: true } },
      _count: { select: { attendance: true } },
    },
  });

  // Merge extra raw columns (studentsMaySpeak, recordingStatus, recordingEnabled)
  const { Prisma } = await import("@prisma/client");
  const settings = classes.length
    ? await db.$queryRaw<
        Array<{ id: string; studentsMaySpeak: boolean; recordingStatus: string; recordingEnabled: boolean }>
      >`SELECT id, "studentsMaySpeak", "recordingStatus", "recordingEnabled" FROM live_classes WHERE id IN (${Prisma.join(classes.map((item) => item.id))})`
    : [];
  const byId = new Map(settings.map((item) => [item.id, item]));

  return NextResponse.json({
    classes: classes.map((item) => ({
      ...item,
      studentCount: item._count.attendance,
      ...(byId.get(item.id) ?? {}),
    })),
  });
}

// ─── POST: create class ───────────────────────────────────────────────────────

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    requirePermission(session.user.role, "classes.manage");
  } catch (e) {
    if (e instanceof ForbiddenError) return NextResponse.json({ error: (e as Error).message }, { status: 403 });
    throw e;
  }

  const parsed = CreateClassSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid input", details: parsed.error.flatten() }, { status: 400 });
  }

  const { courseId, blockName, title, description, scheduledAt, durationMin, selfCheckIn, venue, repeatWeeklyUntil } =
    parsed.data;
  const platform =
    parsed.data.platform === "google_meet" || parsed.data.platform === "zoom"
      ? "link"
      : parsed.data.platform;
  const joinUrl = parsed.data.joinUrl;

  // joinUrl can be omitted at scheduling time — tutor pastes it when starting the class
  if (platform === "bbb" && (!process.env.BBB_URL || !process.env.BBB_SECRET))
    return NextResponse.json(
      { error: "BigBlueButton is not configured. Use a meeting link or ask IT to configure it." },
      { status: 503 },
    );
  if (platform === "jitsi" && process.env.JITSI_ENABLED !== "true")
    return NextResponse.json(
      { error: "Jitsi is disabled. Use a meeting link or ask IT to enable it." },
      { status: 503 },
    );

  if (!(await canAccessTeachingCourse(courseId, session.user.id)))
    return NextResponse.json({ error: "You are not assigned to this course." }, { status: 403 });

  // Extract userId once so nested functions can use it without null narrowing issues
  const tutorId = session.user.id;

  // Try to find matching block by name (case-insensitive)
  let blockId: string | null = null;
  if (blockName) {
    const matchingBlock = await db.block.findFirst({
      where: {
        courseId,
        title: { contains: blockName, mode: 'insensitive' }
      },
      select: { id: true }
    });
    blockId = matchingBlock?.id ?? null;
  }

  const startAt = new Date(scheduledAt);

  // Validate: don't allow creating classes in past days (before today in EAT timezone)
  const nowEAT = new Date(new Date().toLocaleString("en-US", { timeZone: "Africa/Kampala" }));
  const startOfTodayEAT = new Date(nowEAT.getFullYear(), nowEAT.getMonth(), nowEAT.getDate());
  
  if (startAt < startOfTodayEAT) {
    return NextResponse.json(
      { error: "Cannot create a class in the past. Please choose today or a future date." },
      { status: 400 }
    );
  }

  // Conflict detection - check for overlaps but don't block
  const conflicts = await detectConflicts(tutorId, startAt, durationMin, venue);
  let overlapWarning = null;
  
  if (conflicts.length > 0) {
    // Create a warning message
    overlapWarning = `This class overlaps with: ${conflicts.slice(0, 3).map(c => c.title).join(", ")}${conflicts.length > 3 ? ` and ${conflicts.length - 3} more` : ""}`;
    
    // Notify Admin and Principal about the overlap
    await notifyOverlap(courseId, startAt, conflicts, tutorId);
  }

  // Helper to create one class
  async function createOne(at: Date) {
    // Ensure joinUrl is always provided (required field in Prisma schema)
    const finalJoinUrl = joinUrl?.trim() || `https://meet.google.com/placeholder-${Math.random().toString(36).substring(2, 15)}`;
    
    const lc = await db.liveClass.create({
      data: {
        courseId,
        blockId: blockId ?? null,
        tutorId,
        title,
        description: description ?? null,
        scheduledAt: at,
        durationMin,
        joinUrl: finalJoinUrl,
        platform,
        status: "SCHEDULED",
        venue: venue ?? null,
      },
      include: { course: { select: { id: true, title: true } } },
    });
    const checkinOpensAt = selfCheckIn ? new Date(at.getTime() - 15 * 60_000) : null;
    const checkinClosesAt = selfCheckIn ? new Date(at.getTime() + 30 * 60_000) : null;
    await db.$executeRaw`UPDATE live_classes SET
      "recordingEnabled" = false,
      "minimumAttendancePercent" = (SELECT "minimumAttendancePercent" FROM courses WHERE id = ${courseId}),
      "selfCheckInOpensAt" = ${checkinOpensAt},
      "selfCheckInClosesAt" = ${checkinClosesAt}
    WHERE id = ${lc.id}`;

    const reminderChannels = [
      "EMAIL",
      ...(process.env.AT_API_KEY ? ["SMS"] : []),
      ...(process.env.WHATSAPP_ACCESS_TOKEN && process.env.WHATSAPP_CLASS_REMINDER_TEMPLATE ? ["WHATSAPP"] : []),
    ];
    for (const minutes of [1440, 30]) {
      const remindAt = new Date(at.getTime() - minutes * 60_000);
      if (remindAt <= new Date()) continue;
      for (const channel of reminderChannels) {
        const id = randomUUID();
        await db.$executeRaw`INSERT INTO live_class_reminders (id, "liveClassId", channel, "remindAt")
          VALUES (${id}, ${lc.id}, ${channel}, ${remindAt})
          ON CONFLICT ("liveClassId", channel, "remindAt") DO NOTHING`;
      }
    }

    // Notify enrolled students immediately so the class appears on their timetable
    const enrolledStudents = await db.enrolment.findMany({
      where: {
        courseId,
        status: { in: ["ACTIVE", "PARTIALLY_PAID", "COMPLETED"] },
        user: { role: "STUDENT" },
      },
      select: { userId: true },
    });
    if (enrolledStudents.length > 0) {
      const scheduledLocal = at.toLocaleString("en-UG", {
        timeZone: "Africa/Kampala",
        dateStyle: "medium",
        timeStyle: "short",
      });
      await db.notification.createMany({
        data: enrolledStudents.map(({ userId }) => ({
          userId,
          channel: "IN_APP" as const,
          type: "CLASS_SCHEDULED",
          subject: `New class scheduled: ${title}`,
          body: `${lc.course.title} — "${title}" has been scheduled for ${scheduledLocal} EAT. Check your timetable to see the details.`,
          metadata: { liveClassId: lc.id, courseId, scheduledAt: at.toISOString() },
        })),
      });
    }

    return lc;
  }

  const firstClass = await createOne(startAt);

  // Weekly repeat
  const created = [firstClass];
  if (repeatWeeklyUntil) {
    const until = new Date(repeatWeeklyUntil);
    let next = new Date(startAt.getTime() + 7 * 24 * 60 * 60_000);
    while (next <= until) {
      const weekConflicts = await detectConflicts(tutorId, next, durationMin, venue);
      if (weekConflicts.length === 0) {
        created.push(await createOne(new Date(next)));
      }
      next = new Date(next.getTime() + 7 * 24 * 60 * 60_000);
    }
  }

  return NextResponse.json({ 
    created, 
    count: created.length,
    ...(overlapWarning && { warning: overlapWarning })
  }, { status: 201 });
}

// ─── PATCH: class actions ─────────────────────────────────────────────────────

export async function PATCH(req: NextRequest) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    requirePermission(session.user.role, "classes.manage");
  } catch (error) {
    if (error instanceof ForbiddenError) return NextResponse.json({ error: error.message }, { status: 403 });
    throw error;
  }

  const body = await req.json().catch(() => null);
  const parsed = ClassActionSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid class action", details: parsed.error.flatten() }, { status: 400 });

  const liveClass = await db.liveClass.findFirst({
    where: { id: parsed.data.classId, tutorId: session.user.id },
    include: { course: { select: { title: true } } },
  });
  if (!liveClass) return NextResponse.json({ error: "Class not found" }, { status: 404 });

  // ── edit ──────────────────────────────────────────────────────────────────
  if (parsed.data.action === "edit") {
    if (liveClass.status === "COMPLETED" || liveClass.status === "CANCELLED")
      return NextResponse.json({ error: "Cannot edit a completed or cancelled class." }, { status: 409 });
    const { title, description, joinUrl, venue, durationMin } = parsed.data;
    const updated = await db.liveClass.update({
      where: { id: liveClass.id },
      data: {
        ...(title != null && { title }),
        ...(description != null && { description }),
        ...(joinUrl != null && { joinUrl }),
        ...(venue != null && { venue }),
        ...(durationMin != null && { durationMin }),
      },
    });
    return NextResponse.json({ ok: true, class: updated });
  }

  // ── reschedule ────────────────────────────────────────────────────────────
  if (parsed.data.action === "reschedule") {
    if (liveClass.status === "COMPLETED" || liveClass.status === "CANCELLED" || liveClass.status === "LIVE")
      return NextResponse.json({ error: "Cannot reschedule a completed, cancelled, or live class." }, { status: 409 });

    const newAt = new Date(parsed.data.newScheduledAt);
    if (newAt <= new Date())
      return NextResponse.json({ error: "New date must be in the future." }, { status: 400 });

    // Conflict detection (exclude current class) - warn but don't block
    const conflicts = await detectConflicts(session.user.id, newAt, liveClass.durationMin, liveClass.venue, liveClass.id);
    let overlapWarning = null;
    
    if (conflicts.length > 0) {
      overlapWarning = `This class overlaps with: ${conflicts.slice(0, 3).map(c => c.title).join(", ")}${conflicts.length > 3 ? ` and ${conflicts.length - 3} more` : ""}`;
      
      // Notify Admin and Principal about the overlap
      await notifyOverlap(liveClass.courseId, newAt, conflicts, session.user.id);
    }

    const originalScheduledAt = liveClass.originalScheduledAt ?? liveClass.scheduledAt;

    const updated = await db.liveClass.update({
      where: { id: liveClass.id },
      data: {
        scheduledAt: newAt,
        status: "RESCHEDULED",
        rescheduleReason: parsed.data.reason,
        originalScheduledAt,
      },
    });

    // Notify enrolled students
    await notifyEnrolledStudents(liveClass.courseId, liveClass.id, session.user.id, {
      type: "CLASS_RESCHEDULED",
      subject: `Class rescheduled: ${liveClass.title}`,
      body: `Your class "${liveClass.title}" (${liveClass.course.title}) has been rescheduled to ${newAt.toLocaleString("en-UG", { timeZone: "Africa/Kampala" })} EAT. Reason: ${parsed.data.reason}`,
    });

    return NextResponse.json({ 
      ok: true, 
      class: updated,
      ...(overlapWarning && { warning: overlapWarning })
    });
  }

  // ── cancel ────────────────────────────────────────────────────────────────
  if (parsed.data.action === "cancel") {
    if (liveClass.status === "COMPLETED" || liveClass.status === "CANCELLED")
      return NextResponse.json({ error: "Class is already completed or cancelled." }, { status: 409 });

    const updated = await db.liveClass.update({
      where: { id: liveClass.id },
      data: {
        status: "CANCELLED",
        cancelReason: parsed.data.reason,
      },
    });

    // Notify enrolled students
    await notifyEnrolledStudents(liveClass.courseId, liveClass.id, session.user.id, {
      type: "CLASS_CANCELLED",
      subject: `Class cancelled: ${liveClass.title}`,
      body: `Your class "${liveClass.title}" (${liveClass.course.title}) scheduled for ${liveClass.scheduledAt.toLocaleString("en-UG", { timeZone: "Africa/Kampala" })} EAT has been cancelled. Reason: ${parsed.data.reason}`,
    });

    return NextResponse.json({ ok: true, class: updated });
  }

  // ── students_may_speak ────────────────────────────────────────────────────
  if (parsed.data.action === "students_may_speak") {
    await db.$executeRaw`UPDATE live_classes SET "studentsMaySpeak" = ${parsed.data.studentsMaySpeak} WHERE id = ${liveClass.id}`;
    return NextResponse.json({
      studentsMaySpeak: parsed.data.studentsMaySpeak,
      providerSupport:
        liveClass.platform === "bbb"
          ? "BigBlueButton room controls apply after the instructor opens the room."
          : "The external meeting provider controls microphone permissions.",
    });
  }

  // ── recording ─────────────────────────────────────────────────────────────
  if (parsed.data.action === "recording") {
    if (liveClass.status !== "COMPLETED")
      return NextResponse.json({ error: "Add the replay link after the class has ended." }, { status: 400 });
    await db.liveClass.update({ where: { id: liveClass.id }, data: { recordingUrl: parsed.data.recordingUrl } });
    await db.$executeRaw`UPDATE live_classes SET "recordingStatus" = 'AVAILABLE' WHERE id = ${liveClass.id}`;
    await (
      await import("@/lib/audit")
    ).audit({
      actorId: session.user.id,
      action: "UPDATE",
      entityType: "LiveClassRecording",
      entityId: liveClass.id,
      metadata: { provider: liveClass.platform },
    });
    return NextResponse.json({ recordingStatus: "AVAILABLE" });
  }

  // ── start / stop ──────────────────────────────────────────────────────────
  if (parsed.data.action === "start" && liveClass.status === "CANCELLED")
    return NextResponse.json({ error: "A cancelled class cannot be started." }, { status: 409 });
  if (parsed.data.action === "stop" && liveClass.status !== "LIVE")
    return NextResponse.json({ error: "Only live classes can be stopped." }, { status: 409 });

  if (parsed.data.action === "start") {
    const started = await import("@/lib/live/provider").then(({ startProviderMeeting }) =>
      startProviderMeeting({
        classId: liveClass.id,
        title: liveClass.title,
        moderatorName: session.user.name ?? "Instructor",
        recording: false, // Recording disabled
        provider:
          liveClass.platform === "bbb" ? "bbb" : liveClass.platform === "jitsi" ? "jitsi" : "link",
      }),
    );
    await db.$executeRaw`UPDATE live_classes SET
      "providerMeetingId" = ${started.meetingId},
      "joinUrl" = CASE WHEN ${started.moderatorUrl}::text IS NULL THEN "joinUrl" ELSE ${started.moderatorUrl} END
    WHERE id = ${liveClass.id}`;
  } else {
    await (
      await import("@/lib/live/provider")
    ).endProviderMeeting({
      classId: liveClass.id,
      provider: liveClass.platform === "bbb" ? "bbb" : liveClass.platform === "jitsi" ? "jitsi" : "link",
    });
  }

  const status = parsed.data.action === "start" ? "LIVE" : "COMPLETED";
  const updated = await db.liveClass.update({ where: { id: liveClass.id }, data: { status } });
  
  // When starting a class, automatically enable self-check-in window if not already set
  if (parsed.data.action === "start") {
    const now = new Date();
    const checkinOpensAt = new Date(now.getTime() - 15 * 60_000); // 15 min ago
    const checkinClosesAt = new Date(liveClass.scheduledAt.getTime() + liveClass.durationMin * 60_000 + 30 * 60_000); // scheduled end + 30 min
    
    await db.$executeRaw`UPDATE live_classes SET
      "selfCheckInOpensAt" = COALESCE("selfCheckInOpensAt", ${checkinOpensAt}),
      "selfCheckInClosesAt" = COALESCE("selfCheckInClosesAt", ${checkinClosesAt})
    WHERE id = ${liveClass.id}`;
  }
  
  // Recording disabled - no status updates or reminders needed

  return NextResponse.json({
    id: updated.id,
    status: updated.status,
    provider: liveClass.platform,
    joinUrl: updated.joinUrl,
    recordingPending: false,
  });
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

/** Create in-app + email (demo) notifications for all students enrolled in this course. */
async function notifyEnrolledStudents(
  courseId: string,
  classId: string,
  fromUserId: string,
  notification: { type: string; subject: string; body: string },
) {
  try {
    const enrolments = await db.enrolment.findMany({
      where: {
        courseId,
        status: { in: ["ACTIVE", "PARTIALLY_PAID", "COMPLETED"] },
        user: { role: "STUDENT" },
      },
      select: { userId: true, user: { select: { email: true, name: true } } },
    });

    for (const enr of enrolments) {
      await db.notification.create({
        data: {
          userId: enr.userId,
          channel: "IN_APP",
          type: notification.type as "NEW_MESSAGE",
          subject: notification.subject,
          body: notification.body,
          metadata: { classId, fromUserId },
        },
      });

      // Demo email (throttled to prevent spamming in dev)
      if (enr.user.email) {
        const { sendEmail } = await import("@/lib/email");
        await sendEmail({
          to: enr.user.email,
          subject: notification.subject,
          template: "plain",
          variables: {
            name: enr.user.name ?? "Student",
            body: notification.body,
          },
        }).catch(() => undefined);
      }
    }
  } catch (err) {
    console.error("[timetable] notification error:", err);
  }
}

/** Generate ICS calendar file for the instructor's upcoming and recent classes. */
async function handleICSExport(userId: string, name: string) {
  const classes = await db.liveClass.findMany({
    where: {
      tutorId: userId,
      status: { in: ["SCHEDULED", "LIVE", "RESCHEDULED"] },
      scheduledAt: { gte: new Date(Date.now() - 30 * 24 * 60 * 60_000) },
    },
    orderBy: { scheduledAt: "asc" },
    include: { course: { select: { title: true } } },
  });

  const lines: string[] = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Musawo Training Center//Timetable//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    `X-WR-CALNAME:${name} Timetable - Musawo TC`,
    "X-WR-TIMEZONE:Africa/Kampala",
  ];

  for (const cls of classes) {
    const start = cls.scheduledAt;
    const end = new Date(start.getTime() + cls.durationMin * 60_000);
    lines.push("BEGIN:VEVENT");
    lines.push(`UID:${cls.id}@musawo.ug`);
    lines.push(`DTSTART:${toICSDate(start)}`);
    lines.push(`DTEND:${toICSDate(end)}`);
    lines.push(`SUMMARY:${icsEscape(cls.title)}`);
    lines.push(`DESCRIPTION:${icsEscape(cls.course.title + (cls.joinUrl ? " | " + cls.joinUrl : ""))}`);
    if (cls.joinUrl) lines.push(`URL:${cls.joinUrl}`);
    if (cls.venue) lines.push(`LOCATION:${icsEscape(cls.venue)}`);
    lines.push("END:VEVENT");
  }

  lines.push("END:VCALENDAR");

  return new NextResponse(lines.join("\r\n"), {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": `attachment; filename="timetable-musawo.ics"`,
    },
  });
}

function toICSDate(d: Date): string {
  return d
    .toISOString()
    .replace(/[-:]/g, "")
    .replace(/\.\d{3}/, "")
    .slice(0, 15) + "Z";
}

function icsEscape(s: string): string {
  return s.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\n/g, "\\n");
}
