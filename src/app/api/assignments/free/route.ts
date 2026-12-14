/**
 * GET  /api/assignments/free  - list this student's free submissions
 * POST /api/assignments/free  - create a new free submission
 */
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/server";
import { db } from "@/lib/db";
import { z } from "zod";
import { readFileFromLocalStorage } from "@/lib/s3";

const CreateSchema = z.object({
  courseId:    z.string().cuid(),
  tutorId:     z.string().cuid().optional(),
  title:       z.string().min(2).max(300),
  description: z.string().max(2000).optional(),
  textBody:    z.string().max(20000).optional(),
  fileS3Key:   z.string().max(500).optional(),
});

export async function GET(_req: NextRequest) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const submissions = await db.freeSubmission.findMany({
    where: { userId: session.user.id },
    orderBy: { submittedAt: "desc" },
    include: { course: { select: { title: true } } },
  });

  return NextResponse.json({ submissions });
}

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const parsed = CreateSchema.safeParse(await req.json());
  if (!parsed.success)
    return NextResponse.json({ error: "Invalid input", details: parsed.error.flatten() }, { status: 400 });

  const { courseId, tutorId, title, description, textBody, fileS3Key } = parsed.data;

  // Must be enrolled in the course
  const enrolled = await db.enrolment.findFirst({
    where: {
      userId:   session.user.id,
      courseId,
      status:   { in: ["ACTIVE", "PARTIALLY_PAID", "COMPLETED"] },
    },
  });
  if (!enrolled)
    return NextResponse.json({ error: "You are not enrolled in this course" }, { status: 403 });

  if (!textBody?.trim() && !fileS3Key)
    return NextResponse.json({ error: "Please write an answer or attach a file" }, { status: 400 });

  // When S3 is not configured, read the just-uploaded file from local/tmp storage
  // and persist it in the DB so it survives Vercel container restarts.
  let fileData: Buffer | undefined;
  let fileMimeType: string | undefined;
  if (fileS3Key && !process.env.S3_ENDPOINT) {
    const result = await readFileFromLocalStorage(fileS3Key);
    if (result) {
      fileData = result.buffer;
      fileMimeType = result.contentType;
    }
  }

  const submission = await db.freeSubmission.create({
    data: {
      userId:   session.user.id,
      courseId,
      tutorId:  tutorId ?? null,
      title,
      description,
      textBody,
      fileS3Key,
      ...(fileData && { fileData, fileMimeType }),
    },
  });

  return NextResponse.json({ submission }, { status: 201 });
}
