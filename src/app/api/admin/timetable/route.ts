import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/server";
import { db } from "@/lib/db";
import { can } from "@/lib/rbac";
import { audit } from "@/lib/audit";
import { z } from "zod";

const CreateTimetableSessionSchema = z.object({
  courseId: z.string().cuid(),
  blockId: z.string().cuid().nullable().optional(),
  title: z.string().min(5).max(200),
  instructorId: z.string().cuid(),
  scheduledAt: z.string().datetime(),
  durationMinutes: z.number().int().min(30).max(480),
  venue: z.string().max(100).nullable().optional(),
  meetLink: z.string().max(500).nullable().optional(),
});

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user)
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    
    if (!can(session.user.role, "bookings.manage"))
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });

    const parsed = CreateTimetableSessionSchema.safeParse(await req.json());
    if (!parsed.success)
      return NextResponse.json(
        { error: "Invalid input", details: parsed.error.issues },
        { status: 400 }
      );

    const {
      courseId,
      blockId,
      title,
      instructorId,
      scheduledAt,
      durationMinutes,
      venue,
      meetLink,
    } = parsed.data;

    // Verify course and block exist
    const [course, block, instructor] = await Promise.all([
      db.course.findUnique({ where: { id: courseId }, select: { id: true, title: true } }),
      db.block.findUnique({ where: { id: blockId }, select: { id: true, title: true } }),
      db.user.findUnique({
        where: { id: instructorId, role: "INSTRUCTOR" },
        select: { id: true, name: true },
      }),
    ]);

    if (!course) {
      return NextResponse.json({ error: "Course not found" }, { status: 404 });
    }

    if (!block) {
      return NextResponse.json({ error: "Block not found" }, { status: 404 });
    }

    if (!instructor) {
      return NextResponse.json({ error: "Instructor not found" }, { status: 404 });
    }

    // Check for scheduling conflicts (same instructor, overlapping time) - warn but don't block
    const scheduledDate = new Date(scheduledAt);
    const endDate = new Date(scheduledDate.getTime() + durationMinutes * 60 * 1000);

    // First, get all classes for this instructor
    const existingClasses = await db.liveClass.findMany({
      where: {
        tutorId: instructorId,
        status: { in: ["SCHEDULED", "LIVE"] },
      },
      select: {
        id: true,
        title: true,
        scheduledAt: true,
        durationMin: true,
      },
    });

    // Check for overlaps manually (two time ranges overlap if one starts before the other ends)
    const conflicts = existingClasses.filter((existing) => {
      const existingEnd = new Date(
        existing.scheduledAt.getTime() + existing.durationMin * 60 * 1000
      );
      
      // Two time ranges [A, B] and [C, D] overlap if A < D and C < B
      // In our case: scheduledDate < existingEnd AND existing.scheduledAt < endDate
      return scheduledDate < existingEnd && existing.scheduledAt < endDate;
    });

    let overlapWarning = null;
    if (conflicts.length > 0) {
      overlapWarning = `Overlaps with: ${conflicts.slice(0, 3).map(c => c.title).join(", ")}${conflicts.length > 3 ? ` and ${conflicts.length - 3} more` : ""}`;
      
      // Note: Admin created this, so they're already aware. Just include warning in response.
    }

    // Create the live class
    // Ensure joinUrl is always provided (required field in schema)
    const finalJoinUrl = meetLink?.trim() || `https://meet.google.com/placeholder-${Math.random().toString(36).substring(2, 15)}`;
    
    const liveClass = await db.liveClass.create({
      data: {
        title,
        courseId,
        blockId,
        tutorId: instructorId,
        scheduledAt: scheduledDate,
        durationMin: durationMinutes,
        joinUrl: finalJoinUrl,
        venue: venue || null,
        status: "SCHEDULED",
      },
    });

    // Audit log
    await audit({
      actorId: session.user.id,
      action: "CREATE",
      entityType: "LiveClass",
      entityId: liveClass.id,
      metadata: {
        title,
        courseId,
        instructorId,
        scheduledAt: scheduledDate.toISOString(),
      },
      ip: req.headers.get("x-forwarded-for") ?? undefined,
      userAgent: req.headers.get("user-agent") ?? undefined,
    });

    return NextResponse.json(
      {
        id: liveClass.id,
        message: "Timetable session created successfully",
        ...(overlapWarning && { warning: overlapWarning })
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error creating timetable session:", error);
    return NextResponse.json(
      {
        error: "Failed to create session",
        message: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
