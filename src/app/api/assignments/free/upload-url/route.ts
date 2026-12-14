/**
 * GET /api/assignments/free/upload-url?courseId=...&contentType=...
 * Returns a presigned S3 PUT URL for attaching a file to a free submission.
 */
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/server";
import { db } from "@/lib/db";
import { getPresignedUploadUrl } from "@/lib/s3";

const ALLOWED: Record<string, string> = {
  "application/pdf": "pdf",
  "application/msword": "doc",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "docx",
  "image/jpeg": "jpg",
  "image/png":  "png",
};

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const courseId    = searchParams.get("courseId") ?? "";
  const contentType = searchParams.get("contentType") ?? "";

  const ext = ALLOWED[contentType];
  if (!ext)
    return NextResponse.json({ error: "File type not allowed. Use PDF, Word, JPG, or PNG (max 20 MB)." }, { status: 400 });

  const enrolled = await db.enrolment.findFirst({
    where: { userId: session.user.id, courseId, status: { in: ["ACTIVE", "PARTIALLY_PAID", "COMPLETED"] } },
  });
  if (!enrolled)
    return NextResponse.json({ error: "Not enrolled in this course" }, { status: 403 });

  const s3Key = `free-submissions/${session.user.id}/${courseId}/${Date.now()}.${ext}`;
  const uploadUrl = await getPresignedUploadUrl(s3Key, contentType, 900);

  return NextResponse.json({ uploadUrl, s3Key });
}
