/**
 * GET    /api/tutor/assignments/[id]  - fetch a single assignment
 * PATCH  /api/tutor/assignments/[id]  - edit title / instructions / dueDate / maxPoints / status / attachment
 * DELETE /api/tutor/assignments/[id]  - delete the assignment (and cascade submissions)
 */
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/server";
import { db } from "@/lib/db";
import { can } from "@/lib/rbac";
import { readFileFromLocalStorage } from "@/lib/s3";
import { z } from "zod";

const EditSchema = z.object({
  title:            z.string().min(3).max(300).optional(),
  body:             z.string().min(10).max(10000).optional(),
  dueDate:          z.string().datetime().nullable().optional(),
  maxPoints:        z.number().int().min(1).max(100).optional(),
  status:           z.enum(["DRAFT", "PUBLISHED", "CLOSED"]).optional(),
  attachmentS3Key:  z.string().max(500).nullable().optional(),
});

async function getOwnedAssignment(id: string, tutorId: string) {
  return db.assignment.findFirst({
    where: {
      id,
      OR: [
        { tutorId },
        { course: { OR: [{ tutorId }, { coTutors: { some: { tutorId } } }] } },
      ],
    },
    select: { id: true, courseId: true, title: true, instructions: true, dueDate: true, maxPoints: true, status: true },
  });
}

export async function GET(
  _req: NextRequest,
  { params }: { params: { id: string } },
) {
  const session = await auth();
  if (!session?.user || !can(session.user.role, "content.upload"))
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const assignment = await getOwnedAssignment(params.id, session.user.id);
  if (!assignment)
    return NextResponse.json({ error: "Assignment not found" }, { status: 404 });

  return NextResponse.json({ assignment });
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } },
) {
  const session = await auth();
  if (!session?.user || !can(session.user.role, "content.upload"))
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const assignment = await getOwnedAssignment(params.id, session.user.id);
  if (!assignment)
    return NextResponse.json({ error: "Assignment not found" }, { status: 404 });

  const parsed = EditSchema.safeParse(await req.json());
  if (!parsed.success)
    return NextResponse.json({ error: "Invalid input", details: parsed.error.flatten() }, { status: 400 });

  const { title, body, dueDate, maxPoints, status, attachmentS3Key } = parsed.data;

  // Persist attachment bytes in DB if no S3 configured
  let attachmentData: Buffer | undefined;
  let attachmentMimeType: string | undefined;
  if (attachmentS3Key && !process.env.S3_ENDPOINT) {
    const result = await readFileFromLocalStorage(attachmentS3Key);
    if (result) {
      attachmentData = result.buffer;
      attachmentMimeType = result.contentType;
    }
  }

  const updated = await db.assignment.update({
    where: { id: params.id },
    data: {
      ...(title             !== undefined && { title }),
      ...(body              !== undefined && { instructions: body }),
      ...(dueDate           !== undefined && { dueDate: dueDate ? new Date(dueDate) : null }),
      ...(maxPoints         !== undefined && { maxPoints }),
      ...(status            !== undefined && { status }),
      ...(attachmentS3Key   !== undefined && { attachmentS3Key }),
      ...(attachmentData    !== undefined && { attachmentData, attachmentMimeType }),
    },
  });

  return NextResponse.json({ assignment: updated });
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: { id: string } },
) {
  const session = await auth();
  if (!session?.user || !can(session.user.role, "content.upload"))
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const assignment = await getOwnedAssignment(params.id, session.user.id);
  if (!assignment)
    return NextResponse.json({ error: "Assignment not found" }, { status: 404 });

  await db.assignment.delete({ where: { id: params.id } });

  return NextResponse.json({ ok: true });
}
