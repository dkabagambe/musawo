/**
 * GET /api/files/download?key=...
 *
 * Serves assignment submission files. Authorises:
 *  - The student who submitted the file (owns the submission)
 *  - Any tutor who teaches the course the assignment belongs to
 *  - Admin / Principal / Director roles (grades.view permission)
 */
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/server";
import { db } from "@/lib/db";
import { can } from "@/lib/rbac";
import { getPresignedDownloadUrl, getInlineObject } from "@/lib/s3";

export const runtime = "nodejs";

/** Serve a file: S3 redirect, local-disk stream, or DB-blob fallback. */
async function serveFile(key: string, _req: NextRequest): Promise<NextResponse> {
  const url = await getPresignedDownloadUrl(key, 300);

  // Absolute URL → redirect to signed S3 URL (production path)
  if (url.startsWith("http://") || url.startsWith("https://")) {
    return NextResponse.redirect(url);
  }

  // No S3 configured — try to stream from local/tmp disk first
  try {
    const { body, contentType, contentLength } = await getInlineObject(key);
    const headers: Record<string, string> = {
      "Content-Type": contentType,
      "Content-Disposition": `inline; filename="${key.split("/").pop() ?? "file"}"`,
    };
    if (contentLength) headers["Content-Length"] = String(contentLength);
    return new NextResponse(body as ReadableStream, { headers });
  } catch {
    // File not on disk (e.g. Vercel container restarted — /tmp was wiped).
    // Fall through to DB blob fallback below.
  }

  // DB blob fallback: look up fileData stored in the submission record
  const isFree = key.startsWith("free-submissions/");
  let fileData: Buffer | null = null;
  let fileMimeType: string | null = null;

  if (key.startsWith("assignment-attachments/")) {
    const a = await db.assignment.findFirst({
      where: { attachmentS3Key: key },
      select: { attachmentData: true, attachmentMimeType: true },
    });
    if (a?.attachmentData) {
      fileData = a.attachmentData as Buffer;
      fileMimeType = a.attachmentMimeType;
    }
  } else if (isFree) {
    const sub = await db.freeSubmission.findFirst({
      where: { fileS3Key: key },
      select: { fileData: true, fileMimeType: true },
    });
    if (sub?.fileData) {
      fileData = sub.fileData as Buffer;
      fileMimeType = sub.fileMimeType;
    }
  } else {
    const sub = await db.assignmentSubmission.findFirst({
      where: { fileS3Key: key },
      select: { fileData: true, fileMimeType: true },
    });
    if (sub?.fileData) {
      fileData = sub.fileData as Buffer;
      fileMimeType = sub.fileMimeType;
    }
  }

  if (fileData) {
    const contentType = fileMimeType ?? "application/octet-stream";
    return new NextResponse(fileData, {
      headers: {
        "Content-Type": contentType,
        "Content-Disposition": `inline; filename="${key.split("/").pop() ?? "file"}"`,
        "Content-Length": String(fileData.byteLength),
      },
    });
  }

  // Nothing found anywhere
  return NextResponse.json(
    { error: "File not found. The file may have been lost. Please ask the student to re-upload." },
    { status: 404 },
  );
}

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const key = new URL(req.url).searchParams.get("key");
  if (!key) return NextResponse.json({ error: "key is required" }, { status: 400 });

  const userId = session.user.id;
  const role   = session.user.role;

  // Admins / directors with grades.view can access everything
  if (can(role, "grades.view")) {
    return serveFile(key, req);
  }

  // ── Tutor reference attachment ─────────────────────────────────────────────
  // Key pattern: assignment-attachments/{tutorId}/{timestamp}.{ext}
  if (key.startsWith("assignment-attachments/")) {
    // Find the assignment that uses this attachment key — any tutor of that
    // course or the attachment's uploader may access it.
    const assignment = await db.assignment.findFirst({
      where: { attachmentS3Key: key },
      select: {
        tutorId: true,
        course: { select: { tutorId: true, coTutors: { select: { tutorId: true } } } },
      },
    });
    if (!assignment) {
      // Key uploaded but not yet saved to an assignment — allow the uploader
      const uploaderMatch = key.match(/^assignment-attachments\/([^/]+)\//);
      if (uploaderMatch?.[1] === userId) return serveFile(key, req);
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    const isTutor =
      assignment.tutorId === userId ||
      assignment.course.tutorId === userId ||
      assignment.course.coTutors.some((ct) => ct.tutorId === userId);

    // Also allow enrolled students to download the reference file
    if (!isTutor && role === "STUDENT") {
      const enrolled = await db.enrolment.findFirst({
        where: {
          userId,
          course: { assignments: { some: { attachmentS3Key: key } } },
          status: { in: ["ACTIVE", "PARTIALLY_PAID", "COMPLETED"] },
        },
      });
      if (!enrolled) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    } else if (!isTutor) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    return serveFile(key, req);
  }

  // ── Submission files ───────────────────────────────────────────────────────
  // Keys follow two patterns:
  //   assignment-submissions/{userId}/{assignmentId}/file.{ext}
  //   free-submissions/{userId}/{courseId}/{timestamp}.{ext}
  const isFree = key.startsWith("free-submissions/");
  const match  = isFree
    ? key.match(/^free-submissions\/([^/]+)\//)
    : key.match(/^assignment-submissions\/([^/]+)\/([^/]+)\//);

  if (!match) return NextResponse.json({ error: "Invalid file key" }, { status: 400 });

  const ownerId      = match[1];
  const assignmentId = isFree ? null : match[2];

  // Student: can only download their own submission
  if (role === "STUDENT") {
    if (ownerId !== userId)
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    return serveFile(key, req);
  }

  // Tutor: must be the assignment creator, or teach the course this submission belongs to
  if (assignmentId) {
    const assignment = await db.assignment.findUnique({
      where:  { id: assignmentId },
      select: {
        tutorId: true,
        course: { select: { tutorId: true, coTutors: { select: { tutorId: true } } } },
      },
    });
    if (!assignment) return NextResponse.json({ error: "Assignment not found" }, { status: 404 });
    const { tutorId: courseTutorId, coTutors } = assignment.course;
    const isTutor =
      assignment.tutorId === userId ||
      courseTutorId === userId ||
      coTutors.some((ct) => ct.tutorId === userId);
    if (!isTutor) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  } else {
    // Free submission — derive courseId from the key path
    const freeMatch = key.match(/^free-submissions\/[^/]+\/([^/]+)\//);
    const courseId  = freeMatch?.[1] ?? null;
    if (!courseId) return NextResponse.json({ error: "Invalid file key" }, { status: 400 });
    const course = await db.course.findFirst({
      where: {
        id: courseId,
        OR: [{ tutorId: userId }, { coTutors: { some: { tutorId: userId } } }],
      },
      select: { id: true },
    });
    if (!course) return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  return serveFile(key, req);
}
