/**
 * GET /api/assignments/free/tutors?courseId=...
 * Returns the main tutor and any co-tutors for a course the student is enrolled in.
 */
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/server";
import { db } from "@/lib/db";

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const courseId = new URL(req.url).searchParams.get("courseId");
  if (!courseId) return NextResponse.json({ error: "courseId is required" }, { status: 400 });

  // Verify enrolment
  const enrolled = await db.enrolment.findFirst({
    where: { userId: session.user.id, courseId, status: { in: ["ACTIVE", "PARTIALLY_PAID", "COMPLETED"] } },
  });
  if (!enrolled) return NextResponse.json({ error: "Not enrolled" }, { status: 403 });

  const course = await db.course.findUnique({
    where: { id: courseId },
    select: {
      tutor:    { select: { id: true, name: true } },
      coTutors: { select: { tutor: { select: { id: true, name: true } } } },
    },
  });
  if (!course) return NextResponse.json({ error: "Course not found" }, { status: 404 });

  const tutors = [
    course.tutor,
    ...course.coTutors.map((ct) => ct.tutor),
  ];

  return NextResponse.json({ tutors });
}
