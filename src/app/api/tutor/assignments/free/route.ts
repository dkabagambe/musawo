/**
 * GET    /api/tutor/assignments/free?courseId=  - list free submissions for a course
 * PATCH  /api/tutor/assignments/free            - grade a free submission
 * DELETE /api/tutor/assignments/free            - delete a free submission
 */
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/server";
import { db } from "@/lib/db";
import { can } from "@/lib/rbac";
import { z } from "zod";

const GradeSchema = z.object({
  submissionId: z.string().cuid(),
  grade:        z.number().int().min(0).max(100),
  feedback:     z.string().max(2000).optional().nullable(),
});

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session?.user || !can(session.user.role, "exams.mark"))
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const courseId = new URL(req.url).searchParams.get("courseId");
  if (!courseId)
    return NextResponse.json({ error: "courseId is required" }, { status: 400 });

  // Verify the tutor teaches this course
  const course = await db.course.findFirst({
    where: {
      id: courseId,
      OR: [
        { tutorId: session.user.id },
        { coTutors: { some: { tutorId: session.user.id } } },
      ],
    },
    select: { id: true },
  });
  if (!course)
    return NextResponse.json({ error: "Course not found" }, { status: 404 });

  const submissions = await db.freeSubmission.findMany({
    where:   { courseId, tutorId: session.user.id },
    orderBy: { submittedAt: "asc" },
    include: { user: { select: { id: true, name: true, studentNumber: true } } },
  });

  return NextResponse.json({ submissions });
}

export async function PATCH(req: NextRequest) {
  const session = await auth();
  if (!session?.user || !can(session.user.role, "exams.mark"))
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const parsed = GradeSchema.safeParse(await req.json());
  if (!parsed.success)
    return NextResponse.json({ error: "Invalid input", details: parsed.error.flatten() }, { status: 400 });

  const { submissionId, grade, feedback } = parsed.data;

  // Load submission and verify the tutor teaches its course
  const sub = await db.freeSubmission.findUnique({
    where:  { id: submissionId },
    select: { id: true, userId: true, courseId: true, tutorId: true, title: true },
  });
  if (!sub)
    return NextResponse.json({ error: "Submission not found" }, { status: 404 });

  // Must be the tutor this submission was directed to
  if (sub.tutorId && sub.tutorId !== session.user.id)
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const course = await db.course.findFirst({
    where: {
      id: sub.courseId,
      OR: [
        { tutorId: session.user.id },
        { coTutors: { some: { tutorId: session.user.id } } },
      ],
    },
    select: { id: true },
  });
  if (!course)
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const updated = await db.freeSubmission.update({
    where: { id: submissionId },
    data:  { grade, feedback: feedback ?? null, gradedAt: new Date(), gradedBy: session.user.id, status: "GRADED" },
  });

  // Notify the student
  await db.notification.create({
    data: {
      userId:   sub.userId,
      channel:  "IN_APP",
      type:     "EXAM_RESULT",
      subject:  `Work graded: ${sub.title}`,
      body:     `Your submission "${sub.title}" has been graded. Score: ${grade}/100.${feedback ? ` Feedback: ${feedback}` : ""}`,
      metadata: { freeSubmissionId: submissionId, grade },
    },
  }).catch(() => {});

  return NextResponse.json({ submission: updated });
}

export async function DELETE(req: NextRequest) {
  const session = await auth();
  if (!session?.user || !can(session.user.role, "exams.mark"))
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const submissionId = new URL(req.url).searchParams.get("id");
  if (!submissionId)
    return NextResponse.json({ error: "id is required" }, { status: 400 });

  // Load submission and verify this tutor is associated with it
  const sub = await db.freeSubmission.findUnique({
    where:  { id: submissionId },
    select: { id: true, tutorId: true, courseId: true },
  });
  if (!sub)
    return NextResponse.json({ error: "Submission not found" }, { status: 404 });

  // Must be the tutor the submission was directed to, OR a tutor of the course
  const course = await db.course.findFirst({
    where: {
      id: sub.courseId,
      OR: [
        { tutorId: session.user.id },
        { coTutors: { some: { tutorId: session.user.id } } },
      ],
    },
    select: { id: true },
  });
  if (!course)
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  await db.freeSubmission.delete({ where: { id: submissionId } });

  return NextResponse.json({ ok: true });
}
