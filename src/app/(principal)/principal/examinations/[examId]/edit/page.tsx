import { auth } from "@/lib/auth/server";
import { redirect, notFound } from "next/navigation";
import { db } from "@/lib/db";
import { can } from "@/lib/rbac";
import ExamBuilder from "../../ExamBuilder";
export const dynamic = "force-dynamic";

export const metadata = { title: "Edit Exam - Principal" };

interface Props {
  params: { examId: string };
}

export default async function EditExamPage({ params }: Props) {
  const session = await auth();
  if (!session?.user || !can(session.user.role, "exams.mark")) redirect("/403");

  const [exam, courses] = await Promise.all([
    db.exam.findUnique({
      where: { id: params.examId },
      include: {
        questions: {
          orderBy: { createdAt: "asc" },
        },
      },
    }),
    db.course.findMany({
      where: { status: "PUBLISHED" },
      select: {
        id: true,
        title: true,
        courseCode: true,
        blocks: {
          select: {
            id: true,
            title: true,
            order: true,
          },
          orderBy: { order: "asc" },
        },
      },
      orderBy: { title: "asc" },
    }),
  ]);

  if (!exam) {
    notFound();
  }

  // Parse JSON fields before passing to client component
  const examWithParsedQuestions = {
    ...exam,
    questions: exam.questions.map((q) => {
      let parsedOptions = q.options;
      
      // Parse JSON string options for MCQ questions
      if (q.type === 'MCQ' && q.options) {
        try {
          parsedOptions = typeof q.options === 'string' 
            ? JSON.parse(q.options) 
            : q.options;
        } catch (e) {
          console.error(`Failed to parse options for question ${q.id}:`, e);
          parsedOptions = [];
        }
      } else {
        // For non-MCQ questions, don't include options at all
        parsedOptions = undefined;
      }
      
      return {
        id: q.id,
        type: q.type,
        question: q.text, // Map 'text' field to 'question' for the form
        points: q.points,
        options: parsedOptions,
        correctAnswer: q.correctAnswer || undefined, // Convert null to undefined
        createdAt: q.createdAt,
      };
    }),
  };

  return (
    <ExamBuilder
      mode="edit"
      courses={courses}
      exam={examWithParsedQuestions}
      userId={session.user.id}
    />
  );
}
