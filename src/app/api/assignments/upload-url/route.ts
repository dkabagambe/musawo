/**
 * GET /api/assignments/upload-url?assignmentId=...&contentType=...
 *
 * Returns a presigned S3 PUT URL for a student to upload a file
 * attachment to an assignment submission.
 */
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/server";
import { db } from "@/lib/db";
import { getPresignedUploadUrl } from "@/lib/s3";

const ALLOWED_TYPES: Record<string, string> = {
  "application/pdf":    "pdf",
  "application/msword": "doc",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "docx",
  "image/jpeg": "jpg",
  "image/png":  "png",
};

const MAX_SIZE_MB = 20;

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const assignmentId = searchParams.get("assignmentId");
  const contentType  = searchParams.get("contentType") ?? "";

  if (!assignmentId) return NextResponse.json({ error: "assignmentId is required" }, { status: 400 });

  const ext = ALLOWED_TYPES[contentType];
  if (!ext)
    return NextResponse.json(
      { error: `File type not allowed. Accepted: PDF, DOC, DOCX, JPG, PNG (max ${MAX_SIZE_MB} MB).` },
      { status: 400 },
    );

  // Verify the assignment is published and the student is enrolled
  const assignment = await db.assignment.findUnique({
    where: { id: assignmentId, status: "PUBLISHED" },
    select: { courseId: true },
  });
  if (!assignment) return NextResponse.json({ error: "Assignment not found" }, { status: 404 });

  const enrolled = await db.enrolment.findFirst({
    where: {
      userId:   session.user.id,
      courseId: assignment.courseId,
      status:   { in: ["ACTIVE", "PARTIALLY_PAID", "COMPLETED"] },
    },
  });
  if (!enrolled) return NextResponse.json({ error: "Not enrolled in this course" }, { status: 403 });

  const s3Key = `assignment-submissions/${session.user.id}/${assignmentId}/file.${ext}`;
  const uploadUrl = await getPresignedUploadUrl(s3Key, contentType, 900);

  return NextResponse.json({ uploadUrl, s3Key });
}
