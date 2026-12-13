import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/server";
import { db } from "@/lib/db";
import { can } from "@/lib/rbac";
import { audit } from "@/lib/audit";
import { z } from "zod";

const UpdateTimetableSessionSchema = z.object({
  courseId: z.string().cuid().optional(),
  blockId: z.string().cuid().nullable().optional(),
  title: z.string().min(5).max(200).optional(),
  instructorId: z.string().cuid().optional(),
  scheduledAt: z.string().datetime().optional(),
  durationMinutes: z.number().int().min(30).max(480).optional(),
  venue: z.string().max(100).nullable().optional(),
  meetLink: z.string().url().nullable().optional(),
  maxStudents: z.number().int().min(1).max(100).optional(),
});

interface RouteContext {
  params: { id: string };
}

export async function PATCH(req: NextRequest, context: RouteContext) {
  try {
    const session = await auth();
    if (!session?.user)
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    if (!can(session.user.role, "bookings.manage"))
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });

    const { id } = context.params;

    // Check if live class exists
    const existing = await db.liveClass.findUnique({
      where: { id },
      select: { id: true, status: true },
    });

    if (!existing) {
      return NextResponse.json({ error: "Session not found" }, { status: 404 });
    }

    const parsed = UpdateTimetableSessionSchema.safeParse(await req.json());
    if (!parsed.success)
      return NextResponse.json(
        { error: "Invalid input", details: parsed.error.issues },
        { status: 400 }
      );

    const updateData = parsed.data;

    // If instructor or time is being changed, check for conflicts
    if (updateData.instructorId || updateData.scheduledAt) {
      const instructorId = updateData.instructorId;
      const scheduledAt = updateData.scheduledAt
        ? new Date(updateData.scheduledAt)
        : undefined;
      const durationMinutes = updateData.durationMinutes;

      if (instructorId && scheduledAt && durationMinutes) {
        const endDate = new Date(
          scheduledAt.getTime() + durationMinutes * 60 * 1000
        );

        const conflicts = await db.liveClass.findMany({
          where: {
            id: { not: id }, // Exclude current session
            tutorId: instructorId,
            status: { in: ["SCHEDULED", "LIVE"] },
            AND: [
              { scheduledAt: { lte: endDate } },
              {
                OR: [
                  { scheduledAt: { gte: scheduledAt } },
                  {
                    scheduledAt: {
                      lte: scheduledAt,
                    },
                  },
                ],
              },
            ],
          },
          select: {
            id: true,
            title: true,
            scheduledAt: true,
          },
        });

        if (conflicts.length > 0) {
          return NextResponse.json(
            {
              error: "Scheduling conflict detected",
              conflicts: conflicts.map((c) => ({
                title: c.title,
                scheduledAt: c.scheduledAt,
              })),
            },
            { status: 409 }
          );
        }
      }
    }

    // Update the live class
    const updated = await db.liveClass.update({
      where: { id },
      data: {
        ...(updateData.courseId && { 
          course: { connect: { id: updateData.courseId } }
        }),
        ...(updateData.blockId !== undefined && { 
          block: updateData.blockId 
            ? { connect: { id: updateData.blockId } }
            : { disconnect: true }
        }),
        ...(updateData.title && { title: updateData.title }),
        ...(updateData.instructorId && { 
          tutor: { connect: { id: updateData.instructorId } }
        }),
        ...(updateData.scheduledAt && {
          scheduledAt: new Date(updateData.scheduledAt),
        }),
        ...(updateData.durationMinutes && {
          durationMinutes: updateData.durationMinutes,
        }),
        ...(updateData.venue !== undefined && { venue: updateData.venue }),
        ...(updateData.meetLink !== undefined && { meetLink: updateData.meetLink }),
        ...(updateData.maxStudents && { maxStudents: updateData.maxStudents }),
      },
    });

    // Audit log
    await audit({
      actorId: session.user.id,
      action: "UPDATE",
      entityType: "LiveClass",
      entityId: id,
      metadata: {
        changes: updateData,
      },
      ip: req.headers.get("x-forwarded-for") ?? undefined,
      userAgent: req.headers.get("user-agent") ?? undefined,
    });

    return NextResponse.json({
      id: updated.id,
      message: "Session updated successfully",
    });
  } catch (error) {
    console.error("Error updating timetable session:", error);
    return NextResponse.json(
      {
        error: "Failed to update session",
        message: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest, context: RouteContext) {
  try {
    const session = await auth();
    if (!session?.user)
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    if (!can(session.user.role, "bookings.manage"))
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });

    const { id } = context.params;

    // Check if live class exists
    const existing = await db.liveClass.findUnique({
      where: { id },
      select: { id: true, status: true, title: true },
    });

    if (!existing) {
      return NextResponse.json({ error: "Session not found" }, { status: 404 });
    }

    // Don't allow deletion of live or completed classes
    if (existing.status === "LIVE" || existing.status === "COMPLETED") {
      return NextResponse.json(
        {
          error: `Cannot delete ${existing.status.toLowerCase()} session`,
          message: "Only scheduled sessions can be deleted",
        },
        { status: 400 }
      );
    }

    // Delete the live class
    await db.liveClass.delete({
      where: { id },
    });

    // Audit log
    await audit({
      actorId: session.user.id,
      action: "DELETE",
      entityType: "LiveClass",
      entityId: id,
      metadata: {
        title: existing.title,
        status: existing.status,
      },
      ip: req.headers.get("x-forwarded-for") ?? undefined,
      userAgent: req.headers.get("user-agent") ?? undefined,
    });

    return NextResponse.json({
      message: "Session deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting timetable session:", error);
    return NextResponse.json(
      {
        error: "Failed to delete session",
        message: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
