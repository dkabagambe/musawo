import { auth } from "@/lib/auth/server";
import { db } from "@/lib/db";
import { can } from "@/lib/rbac";
import { z } from "zod";
import { NextRequest, NextResponse } from "next/server";

const questionSchema = z.object({
  id: z.string(),
  type: z.enum(["MCQ", "TRUE_FALSE", "SHORT_ANSWER"]),
  question: z.string().min(1),
  points: z.number().min(1),
  options: z.array(z.any()).optional(),
  correctAnswer: z.string().optional(),
}).refine((data) => {
  // MCQ questions must have options array
  if (data.type === 'MCQ' && (!data.options || !Array.isArray(data.options) || data.options.length === 0)) {
    return false;
  }
  return true;
}, {
  message: "MCQ questions must have at least one option",
});

const updateExamSchema = z.object({
  courseId: z.string().optional(),
  blockId: z.string().nullable().optional(),
  title: z.string().min(1).optional(),
  instructions: z.string().optional(),
  timeLimitMin: z.number().nullable().optional(),
  perQuestionSec: z.number().nullable().optional(),
  attemptLimit: z.number().min(1).max(5).optional(),
  passPercent: z.number().min(0).max(100).optional(),
  shuffleQuestions: z.boolean().optional(),
  startWindowAt: z.string().nullable().optional(),
  status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]).optional(),
  questions: z.array(questionSchema).optional(),
});

/**
 * PATCH /api/principal/examinations/[examId]
 * Update exam and questions
 */
export async function PATCH(
  req: NextRequest,
  { params }: { params: { examId: string } }
) {
  const session = await auth();
  if (!session?.user || !can(session.user.role, "exams.mark")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const body = await req.json();
    console.log("[EXAM UPDATE] Exam ID:", params.examId);
    console.log("[EXAM UPDATE] Request body:", JSON.stringify(body, null, 2));
    
    const validated = updateExamSchema.parse(body);
    console.log("[EXAM UPDATE] Validation passed");

    const existing = await db.exam.findUnique({
      where: { id: params.examId },
      include: { questions: true },
    });

    if (!existing) {
      console.log("[EXAM UPDATE] Exam not found:", params.examId);
      return NextResponse.json({ error: "Exam not found" }, { status: 404 });
    }

    console.log("[EXAM UPDATE] Found existing exam:", existing.title);

    // Update exam
    const updateData: any = {};
    if (validated.courseId) updateData.courseId = validated.courseId;
    if (validated.blockId !== undefined) updateData.blockId = validated.blockId;
    if (validated.title) updateData.title = validated.title;
    if (validated.instructions !== undefined) updateData.instructions = validated.instructions;
    if (validated.timeLimitMin !== undefined) updateData.timeLimitMin = validated.timeLimitMin;
    if (validated.perQuestionSec !== undefined) updateData.perQuestionSec = validated.perQuestionSec;
    if (validated.attemptLimit) updateData.attemptLimit = validated.attemptLimit;
    if (validated.passPercent !== undefined) updateData.passPercent = validated.passPercent;
    if (validated.shuffleQuestions !== undefined) updateData.shuffleQuestions = validated.shuffleQuestions;
    if (validated.startWindowAt !== undefined) {
      updateData.startWindowAt = validated.startWindowAt ? new Date(validated.startWindowAt) : null;
    }
    if (validated.status) updateData.status = validated.status;

    // Handle questions if provided
    if (validated.questions) {
      console.log("[EXAM UPDATE] Updating questions, count:", validated.questions.length);
      
      // Delete all existing questions and recreate
      await db.quizQuestion.deleteMany({
        where: { examId: params.examId },
      });
      console.log("[EXAM UPDATE] Deleted existing questions");

      updateData.questions = {
        create: validated.questions.map((q) => {
          console.log("[EXAM UPDATE] Creating question:", q.type, q.question?.substring(0, 50));
          return {
            type: q.type,
            text: q.question, // Field is 'text' not 'question' in the schema
            points: q.points,
            options: q.options || null, // Store as JSON (already in correct format)
            correctAnswer: q.correctAnswer,
          };
        }),
      };
    }

    console.log("[EXAM UPDATE] Calling db.exam.update");
    const exam = await db.exam.update({
      where: { id: params.examId },
      data: updateData,
      include: {
        questions: true,
        course: { select: { title: true } },
      },
    });
    console.log("[EXAM UPDATE] Update successful, questions created:", exam.questions.length);

    // Audit log
    await db.auditLog.create({
      data: {
        actorId: session.user.id,
        action: "UPDATE",
        entityType: "Exam",
        entityId: exam.id,
        metadata: {
          title: exam.title,
          courseTitle: exam.course.title,
          questionCount: exam.questions.length,
        },
      },
    });

    return NextResponse.json(exam);
  } catch (error) {
    if (error instanceof z.ZodError) {
      console.error("[EXAM UPDATE] Validation error:", JSON.stringify(error.errors, null, 2));
      return NextResponse.json({ 
        error: error.errors,
        message: "Validation failed: " + error.errors.map(e => `${e.path.join('.')}: ${e.message}`).join(', ')
      }, { status: 400 });
    }
    console.error("[EXAM UPDATE] Exception:", error);
    return NextResponse.json({ 
      error: error instanceof Error ? error.message : "Internal server error" 
    }, { status: 500 });
  }
}
