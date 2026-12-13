/**
 * GET /api/lesson/[id]/view
 * Serves a lesson file for in-browser viewing (no download).
 * - Dev / staging (no S3): streams from local filesystem / /tmp
 * - Production (S3 configured): streams via S3 GetObject
 * Access limited to: enrolled students and the course's instructors.
 */
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/server";
import { db } from "@/lib/db";
import { teachingCourseWhere } from "@/lib/teaching/scope";
import { getInlineObject } from "@/lib/s3/index";
import { can } from "@/lib/rbac";

export async function GET(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const lesson = await db.lesson.findUnique({
    where: { id: params.id },
    select: {
      id: true,
      notesS3Key: true,
      block: { select: { courseId: true } },
    },
  });

  if (!lesson || !lesson.notesS3Key) {
    return NextResponse.json({ error: "Lesson not found or has no file." }, { status: 404 });
  }

  // Must be the instructor for this course OR an enrolled student
  const isInstructor = can(session.user.role, "content.upload");
  if (isInstructor) {
    const course = await db.course.findFirst({
      where: { id: lesson.block.courseId, ...teachingCourseWhere(session.user.id) },
      select: { id: true },
    });
    if (!course) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  } else {
    const enrolment = await db.enrolment.findFirst({
      where: {
        userId: session.user.id,
        courseId: lesson.block.courseId,
        status: { in: ["ACTIVE", "COMPLETED", "PARTIALLY_PAID"] },
      },
      select: { id: true },
    });
    if (!enrolment) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const { body, contentType, contentLength } = await getInlineObject(lesson.notesS3Key);
    const headers: Record<string, string> = {
      "Content-Type": contentType,
      "Content-Disposition": "inline",
      "X-Frame-Options": "SAMEORIGIN",
      "Cache-Control": "private, no-store",
    };
    if (contentLength) headers["Content-Length"] = String(contentLength);
    return new NextResponse(body as ReadableStream, { status: 200, headers });
  } catch (err) {
    console.error("[lesson/view]", err);
    return NextResponse.json({ error: "File not available." }, { status: 404 });
  }
}
