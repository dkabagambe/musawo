/**
 * GET /api/tutor/assignments/upload-url?contentType=...
 *
 * Returns a presigned S3 PUT URL so a tutor can upload a reference file
 * (PDF, Word doc, image) to attach to an assignment they are creating or editing.
 * The key uses a timestamp so multiple attachments don't overwrite each other.
 */
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/server";
import { can } from "@/lib/rbac";
import { getPresignedUploadUrl } from "@/lib/s3";

const ALLOWED_TYPES: Record<string, string> = {
  "application/pdf":    "pdf",
  "application/msword": "doc",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "docx",
  "image/jpeg": "jpg",
  "image/png":  "png",
};

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session?.user || !can(session.user.role, "content.upload"))
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const contentType = new URL(req.url).searchParams.get("contentType") ?? "";
  const ext = ALLOWED_TYPES[contentType];
  if (!ext)
    return NextResponse.json(
      { error: "File type not allowed. Accepted: PDF, DOC, DOCX, JPG, PNG (max 20 MB)." },
      { status: 400 },
    );

  const s3Key = `assignment-attachments/${session.user.id}/${Date.now()}.${ext}`;
  const uploadUrl = await getPresignedUploadUrl(s3Key, contentType, 900);

  return NextResponse.json({ uploadUrl, s3Key });
}
