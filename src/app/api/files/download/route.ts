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

/** Redirect to url if absolute, otherwise stream the file (dev / no-S3 mode). */
async function serveFile(key: string, req: NextRequest): Promise<NextResponse> {
  const url = await getPresignedDownloadUrl(key, 300);

  // Absolute URL → redirect (production S3 path)
  if (url.startsWith("http://") || url.startsWith("https://")) {
    return NextResponse.redirect(url);
  }

  // Relative URL → no S3 configured (dev / Vercel without S3 env vars).
  // Stream the file directly so the browser receives it.
  try {
    const { body, contentType, contentLength } = await getInlineObject(key);
    const headers: Record<string, string> = {
      "Content-Type": contentType,
      "Content-Disposition": `inline; filename="${key.split("/").pop() ?? "file"}"`,
    };
    if (contentLength) headers["Content-Length"] = String(contentLength);
    return new NextResponse(body as ReadableStream, { headers });
  } catch {
    // File not found in local storage — fall back to a redirect anyway
    // which will show a 404 from the static file server.
    const origin = new URL(req.url).origin;
    return NextResponse.redirect(`${origin}${url}`);
  }
}

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const key = new URL(req.url).searchParams.get("key");
  if (!key) return NextResponse.json({ error: "key is required" }, { status: 400 });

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
  const userId = session.user.id;
  const role   = session.user.role;

  // Admins / directors with grades.view can access all submissions
  if (can(role, "grades.view")) {
    return serveFile(key, req);
  }

  // Student: can only download their own submission
  if (role === "STUDENT") {
    if (ownerId !== userId)
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    return serveFile(key, req);
  }

  // Tutor: must teach the course this assignment/submission belongs to
  if (assignmentId) {
    const assignment = await db.assignment.findUnique({
      where:  { id: assignmentId },
      select: { course: { select: { tutorId: true, coTutors: { select: { tutorId: true } } } } },
    });
    if (!assignment) return NextResponse.json({ error: "Assignment not found" }, { status: 404 });
    const { tutorId, coTutors } = assignment.course;
    const isTutor = tutorId === userId || coTutors.some((ct) => ct.tutorId === userId);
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
