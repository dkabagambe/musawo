import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/server";
import { db } from "@/lib/db";
import { requirePermission, ForbiddenError } from "@/lib/rbac";
import { z } from "zod";
import { canAccessTeachingCourse } from "@/lib/teaching/scope";
import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

// Initialize S3 client - will be used if credentials are configured
const s3Client = new S3Client({
  region: process.env.AWS_REGION || process.env.S3_REGION || "us-east-1",
  credentials: process.env.AWS_ACCESS_KEY_ID && process.env.AWS_SECRET_ACCESS_KEY ? {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  } : undefined,
});

// ─── Schemas ─────────────────────────────────────────────────────────────────

const CreateMaterialSchema = z.object({
  fileName: z.string().min(1),
  contentType: z.string(),
  fileSize: z.number().int().min(1).max(50 * 1024 * 1024).optional(), // 50MB max
  courseId: z.string().cuid(),
  blockId: z.string().cuid().optional(),
  lessonTitle: z.string().min(3).max(200),
  lessonType: z.enum(["NOTES", "VIDEO", "QUIZ"]),
});

const UpdateMaterialSchema = z.object({
  lessonId: z.string().cuid(),
  s3Key: z.string().optional(),
  bunnyVideoId: z.string().optional(),
  durationSec: z.number().int().min(1).optional(),
  isFreePreview: z.boolean().optional(),
  archivedAt: z.string().datetime().nullable().optional(),
});

// ─── POST: Create material (prepare upload) ──────────────────────────────────

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  
  try {
    requirePermission(session.user.role, "materials.upload");
  } catch (e) {
    if (e instanceof ForbiddenError) return NextResponse.json({ error: e.message }, { status: 403 });
    throw e;
  }

  const parsed = CreateMaterialSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid input", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const { fileName, contentType, courseId, blockId, lessonTitle, lessonType } = parsed.data;

  // Verify tutor has access to this course
  if (!(await canAccessTeachingCourse(courseId, session.user.id))) {
    return NextResponse.json({ error: "You are not assigned to this course." }, { status: 403 });
  }

  let finalBlockId = blockId;

  // If no block specified, create a new one
  if (!finalBlockId) {
    const course = await db.course.findUnique({
      where: { id: courseId },
      include: { blocks: { select: { order: true } } },
    });

    if (!course) {
      return NextResponse.json({ error: "Course not found" }, { status: 404 });
    }

    const maxOrder = Math.max(0, ...course.blocks.map((b) => b.order));
    const newBlock = await db.block.create({
      data: {
        courseId,
        order: maxOrder + 1,
        title: `Block ${maxOrder + 1}`,
        description: "Auto-created for learning materials",
      },
    });
    finalBlockId = newBlock.id;
  }

  // Verify block belongs to course
  const block = await db.block.findFirst({
    where: { id: finalBlockId, courseId },
    select: { id: true, lessons: { orderBy: { order: "desc" }, take: 1, select: { order: true } } },
  });

  if (!block) {
    return NextResponse.json({ error: "Block not found in this course" }, { status: 404 });
  }

  const nextOrder = (block.lessons[0]?.order ?? 0) + 1;

  // Create lesson
  const lesson = await db.lesson.create({
    data: {
      blockId: finalBlockId,
      order: nextOrder,
      title: lessonTitle,
      type: lessonType,
      isFree: false,
      isFreePreview: false,
      visibleScope: "ENROLLED",
    },
  });

  // For NOTES, generate presigned upload URL
  if (lessonType === "NOTES") {
    const ext = fileName.split(".").pop()?.toLowerCase() || "pdf";
    const s3Key = `materials/${courseId}/${lesson.id}.${ext}`;

    // Check if S3 is configured
    const bucket = process.env.AWS_S3_BUCKET || process.env.S3_BUCKET;
    if (!bucket) {
      return NextResponse.json(
        { 
          error: "File upload not configured. Please contact IT to set up S3 storage.",
          details: "AWS_S3_BUCKET environment variable is not set"
        },
        { status: 503 }
      );
    }

    try {
      const command = new PutObjectCommand({
        Bucket: bucket,
        Key: s3Key,
        ContentType: contentType,
      });

      const uploadUrl = await getSignedUrl(s3Client, command, { expiresIn: 3600 });

      return NextResponse.json({
        lessonId: lesson.id,
        uploadUrl,
        s3Key,
        message: "Upload URL generated. Upload your file, then confirm.",
      });
    } catch (error) {
      console.error("S3 presigned URL error:", error);
      return NextResponse.json(
        { 
          error: "Failed to generate upload URL. Please contact IT to check AWS configuration.",
          details: error instanceof Error ? error.message : "Unknown error"
        },
        { status: 500 }
      );
    }
  }

  // For VIDEO, just return the lesson ID
  return NextResponse.json({
    lessonId: lesson.id,
    message: "Video lesson created. Update with Bunny video ID.",
  });
}

// ─── PATCH: Update material ──────────────────────────────────────────────────

export async function PATCH(req: NextRequest) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    requirePermission(session.user.role, "materials.manage");
  } catch (e) {
    if (e instanceof ForbiddenError) return NextResponse.json({ error: e.message }, { status: 403 });
    throw e;
  }

  const parsed = UpdateMaterialSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid input", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const { lessonId, s3Key, bunnyVideoId, durationSec, isFreePreview, archivedAt } = parsed.data;

  // Verify tutor has access to this lesson's course
  const lesson = await db.lesson.findUnique({
    where: { id: lessonId },
    include: { block: { select: { courseId: true } } },
  });

  if (!lesson) {
    return NextResponse.json({ error: "Lesson not found" }, { status: 404 });
  }

  if (!(await canAccessTeachingCourse(lesson.block.courseId, session.user.id))) {
    return NextResponse.json({ error: "You are not assigned to this course." }, { status: 403 });
  }

  // Update lesson
  const updated = await db.lesson.update({
    where: { id: lessonId },
    data: {
      ...(s3Key !== undefined && { notesS3Key: s3Key }),
      ...(bunnyVideoId !== undefined && { bunnyVideoId }),
      ...(durationSec !== undefined && { durationSec }),
      ...(isFreePreview !== undefined && { isFreePreview }),
      ...(archivedAt !== undefined && { archivedAt: archivedAt ? new Date(archivedAt) : null }),
    },
  });

  return NextResponse.json({
    lesson: updated,
    message: "Material updated successfully",
  });
}
