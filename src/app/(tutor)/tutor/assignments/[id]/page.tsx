import { auth } from "@/lib/auth/server";
import { redirect, notFound } from "next/navigation";
import { db } from "@/lib/db";
import { teachingCourseWhere } from "@/lib/teaching/scope";
import { can } from "@/lib/rbac";
import Link from "next/link";
import GradeSubmissionsClient from "./GradeSubmissionsClient";
import AssignmentStatusButton from "./AssignmentStatusButton";
import { ArrowLeft, Paperclip, CalendarDays, Award, BookOpen, Users } from "lucide-react";
export const dynamic = "force-dynamic";

export const metadata = { title: "Grade Assignment - Teaching Portal" };

export default async function TutorAssignmentDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const session = await auth();
  if (!session?.user) redirect("/login");
  if (!can(session.user.role, "exams.mark")) redirect("/403");

  const assignment = await db.assignment.findFirst({
    where: {
      id: params.id,
      course: teachingCourseWhere(session.user.id),
    },
    include: {
      course: { select: { title: true } },
    },
  });

  if (!assignment) notFound();

  const submissions = await db.assignmentSubmission.findMany({
    where: { assignmentId: params.id },
    orderBy: { submittedAt: "asc" },
    include: {
      user: { select: { id: true, name: true, studentNumber: true } },
    },
  });

  const toGrade  = submissions.filter((s) => s.status === "SUBMITTED" && s.grade === null).length;
  const graded   = submissions.filter((s) => s.grade !== null).length;
  const isOpen   = assignment.status === "PUBLISHED";
  const isClosed = assignment.status === "CLOSED";

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-10">

      {/* ── Back link ─────────────────────────────────────────────── */}
      <Link
        href="/tutor/assignments"
        className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-primary transition-colors no-underline"
      >
        <ArrowLeft className="w-4 h-4" /> Back to all assignments
      </Link>

      {/* ── Page header card ──────────────────────────────────────── */}
      <div className="rounded-2xl border border-border bg-white dark:bg-gray-900 shadow-sm overflow-hidden">
        {/* Accent strip */}
        <div className={`h-2 w-full ${isOpen ? "bg-success" : isClosed ? "bg-gray-300 dark:bg-gray-600" : "bg-warning"}`} />

        <div className="px-6 py-5">
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div className="min-w-0">
              {/* Course label */}
              <p className="text-xs font-semibold text-primary/60 uppercase tracking-widest mb-1">
                {assignment.course.title}
              </p>
              {/* Title */}
              <h1 className="text-2xl font-bold text-primary leading-tight">{assignment.title}</h1>

              {/* Meta row */}
              <div className="flex items-center flex-wrap gap-x-4 gap-y-1 mt-2 text-sm text-gray-500">
                <span className="flex items-center gap-1">
                  <Award className="w-4 h-4 text-gray-400" />
                  Max {assignment.maxPoints} points
                </span>
                {assignment.dueDate && (
                  <span className="flex items-center gap-1">
                    <CalendarDays className="w-4 h-4 text-gray-400" />
                    Due {new Date(assignment.dueDate).toLocaleDateString("en-UG", { day: "numeric", month: "long", year: "numeric" })}
                  </span>
                )}
                <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                  isOpen
                    ? "bg-success/15 text-success"
                    : isClosed
                    ? "bg-gray-100 dark:bg-gray-800 text-gray-500"
                    : "bg-warning/15 text-warning"
                }`}>
                  {assignment.status}
                </span>
              </div>
            </div>

            {/* Close / Reopen button */}
            <AssignmentStatusButton assignmentId={params.id} currentStatus={assignment.status} />
          </div>
        </div>
      </div>

      {/* ── Stats row ─────────────────────────────────────────────── */}
      <div className="grid grid-cols-3 gap-4">
        <div className="rounded-2xl border border-border bg-white dark:bg-gray-900 shadow-sm text-center py-5 px-4">
          <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-2">
            <Users className="w-5 h-5 text-primary" />
          </div>
          <p className="text-3xl font-extrabold text-primary">{submissions.length}</p>
          <p className="text-xs text-gray-500 mt-1 font-medium">Total submissions</p>
        </div>
        <div className="rounded-2xl border border-warning/40 bg-warning/5 text-center py-5 px-4">
          <div className="w-10 h-10 rounded-full bg-warning/15 flex items-center justify-center mx-auto mb-2">
            <BookOpen className="w-5 h-5 text-warning" />
          </div>
          <p className="text-3xl font-extrabold text-warning">{toGrade}</p>
          <p className="text-xs text-gray-500 mt-1 font-medium">Awaiting grades</p>
        </div>
        <div className="rounded-2xl border border-success/40 bg-success/5 text-center py-5 px-4">
          <div className="w-10 h-10 rounded-full bg-success/15 flex items-center justify-center mx-auto mb-2">
            <Award className="w-5 h-5 text-success" />
          </div>
          <p className="text-3xl font-extrabold text-success">{graded}</p>
          <p className="text-xs text-gray-500 mt-1 font-medium">Graded</p>
        </div>
      </div>

      {/* ── Instructions card ─────────────────────────────────────── */}
      <div className="rounded-2xl border border-border bg-white dark:bg-gray-900 shadow-sm px-6 py-5">
        <h2 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">Instructions given to students</h2>
        <p className="text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap leading-relaxed">
          {assignment.instructions}
        </p>
        {assignment.attachmentS3Key && (
          <a
            href={`/api/files/download?key=${encodeURIComponent(assignment.attachmentS3Key)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-primary/10 text-primary text-sm font-semibold hover:bg-primary/20 transition-colors no-underline border border-primary/20"
          >
            <Paperclip className="w-4 h-4" />
            View / Download reference file
          </a>
        )}
      </div>

      {/* ── Submissions list ──────────────────────────────────────── */}
      <GradeSubmissionsClient
        assignmentId={params.id}
        maxPoints={assignment.maxPoints}
        dueDate={assignment.dueDate ? assignment.dueDate.toISOString() : null}
        submissions={submissions.map((s) => ({
          id: s.id,
          userId: s.user.id,
          studentName: s.user.name,
          studentNumber: s.user.studentNumber ?? null,
          textBody: s.textBody,
          fileS3Key: s.fileS3Key ?? null,
          submittedAt: s.submittedAt ? s.submittedAt.toISOString() : null,
          grade: s.grade,
          feedback: s.feedback,
          status: s.status,
        }))}
      />
    </div>
  );
}
