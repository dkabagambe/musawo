import { auth } from "@/lib/auth/server";
import { teachingCourseWhere } from "@/lib/teaching/scope";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { ClipboardList, CheckCircle2, Clock, AlertCircle, Users, Download } from "lucide-react";
import { can } from "@/lib/rbac";
import ReviewAttempt from "./ReviewAttempt";
import CreateExamForm from "./CreateExamForm";
import ExamPublishButton from "./ExamPublishButton";
import PageHeader from "@/components/ui/PageHeader";
import Container from "@/components/ui/Container";
import { getButtonClasses } from "@/components/ui/Button";
export const dynamic = "force-dynamic";

export const metadata = { title: "Exams - Tutor" };

export default async function TutorExamsPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");
  if (!can(session.user.role, "exams.mark") && !can(session.user.role, "exams.create")) redirect("/403");

  const canCreate = can(session.user.role, "exams.create");

  const [exams, courses] = await Promise.all([
    db.exam.findMany({
      where: { course: teachingCourseWhere(session.user.id) },
      orderBy: { createdAt: "desc" },
      include: {
        course: { select: { title: true } },
        block: { select: { title: true, order: true } },
        questions: { select: { id: true, text: true, points: true, type: true } },
        _count: { select: { attempts: true } },
        attempts: {
          where: { status: "SUBMITTED" },
          include: {
            user: { select: { name: true, studentNumber: true } },
            shortAnswerReviews: { select: { questionId: true, score: true, feedback: true } },
          },
          orderBy: { submittedAt: "asc" },
        },
      },
    }),
    canCreate
      ? db.course.findMany({
          where: teachingCourseWhere(session.user.id),
          select: {
            id: true,
            title: true,
            blocks: { orderBy: { order: "asc" }, select: { id: true, title: true, order: true } },
          },
          orderBy: { title: "asc" },
        })
      : Promise.resolve([]),
  ]);

  // Live / in-progress monitoring per exam
  const liveAttemptCounts = await db.examAttempt.groupBy({
    by: ["examId"],
    where: {
      status: "IN_PROGRESS",
      exam: { course: teachingCourseWhere(session.user.id) },
    },
    _count: { id: true },
  });
  const liveMap = new Map(liveAttemptCounts.map((r) => [r.examId, r._count.id]));

  const shortAnswerQuestionsByExam = new Map(
    exams.map((e) => [e.id, e.questions.filter((q) => q.type === "SHORT_ANSWER")])
  );

  const totalPending = exams.reduce((s, e) => s + e.attempts.length, 0);

  return (
    <Container maxWidth="wide">
      <PageHeader
        title="Examinations"
        subtitle={
          totalPending > 0
            ? `${totalPending} submission${totalPending !== 1 ? "s" : ""} awaiting review`
            : "All submissions reviewed"
        }
        count={exams.length}
        countLabel={`${exams.length} total`}
        action={
          <a
            href="/api/results/export"
            className={getButtonClasses({ variant: "secondary", size: "small" }) + " no-underline"}
            download
          >
            <Download className="w-4 h-4" />
            All results CSV
          </a>
        }
      />

      {/* Create exam form */}
      {canCreate && <CreateExamForm courses={courses} />}

      {exams.length === 0 ? (
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-border p-12 text-center">
          <div className="w-14 h-14 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <ClipboardList className="w-7 h-7 text-primary/40" />
          </div>
          <p className="text-gray-500 text-sm">No exams for your courses yet. Create one above.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {exams.map((exam) => {
            const liveCount = liveMap.get(exam.id) ?? 0;
            const shortAnswerQs = shortAnswerQuestionsByExam.get(exam.id) ?? [];
            const totalPoints = exam.questions.reduce((s, q) => s + q.points, 0);

            return (
              <div
                key={exam.id}
                className={`bg-white dark:bg-gray-800 rounded-2xl border shadow-sm overflow-hidden ${
                  exam.attempts.length > 0 ? "border-warning/40" : "border-border"
                }`}
              >
                {exam.attempts.length > 0 && <div className="h-1 bg-warning" />}
                <div className="p-5">
                  {/* Exam header */}
                  <div className="flex items-start justify-between gap-4 mb-4">
                    <div>
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <h2 className="font-bold text-primary">{exam.title}</h2>
                        <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                          exam.status === "PUBLISHED" ? "bg-success/10 text-success"
                          : exam.status === "ARCHIVED" ? "bg-gray-100 text-gray-500"
                          : "bg-warning/10 text-amber-700"
                        }`}>
                          {exam.status}
                        </span>
                        {liveCount > 0 && (
                          <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-primary/10 text-primary flex items-center gap-1">
                            <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
                            {liveCount} in progress
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-gray-500">
                        {exam.course.title}
                        {exam.block && ` - Block ${exam.block.order}: ${exam.block.title}`}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0 flex-wrap justify-end">
                      {exam.attempts.length > 0 && (
                        <div className="flex items-center gap-1.5 bg-warning/10 text-amber-700 text-sm font-bold px-3 py-1.5 rounded-xl">
                          <AlertCircle className="w-4 h-4" />
                          {exam.attempts.length} to review
                        </div>
                      )}
                      <a
                        href={`/api/results/export?examId=${exam.id}`}
                        className="btn-outline text-xs no-underline flex items-center gap-1"
                        download
                      >
                        <Download className="w-3 h-3" /> CSV
                      </a>
                      {canCreate && exam.status === "DRAFT" && (
                        <ExamPublishButton examId={exam.id} />
                      )}
                    </div>
                  </div>

                  {/* Exam meta */}
                  <div className="flex flex-wrap gap-4 text-xs text-gray-500 mb-4 pb-4 border-b border-border">
                    <span className="flex items-center gap-1">
                      <ClipboardList className="w-3.5 h-3.5" />
                      {exam.questions.length} questions ({totalPoints} pts)
                    </span>
                    {exam.timeLimitMin && (
                      <span className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />{exam.timeLimitMin} min
                      </span>
                    )}
                    <span>{exam.attemptLimit} attempt{exam.attemptLimit !== 1 ? "s" : ""} allowed</span>
                    <span>
                      <CheckCircle2 className="w-3.5 h-3.5 inline mr-0.5 text-success" />
                      Pass: {exam.passPercent}%
                    </span>
                    <span className="flex items-center gap-1">
                      <Users className="w-3.5 h-3.5" />
                      {exam._count.attempts} total submission{exam._count.attempts !== 1 ? "s" : ""}
                    </span>
                    {shortAnswerQs.length > 0 && (
                      <span className="text-amber-600">{shortAnswerQs.length} manual mark question{shortAnswerQs.length !== 1 ? "s" : ""}</span>
                    )}
                  </div>

                  {/* Pending reviews - SHORT_ANSWER only */}
                  {exam.attempts.length > 0 && (
                    <div>
                      <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Awaiting Review</p>
                      <div className="space-y-2">
                        {exam.attempts.map((att) => (
                          <div key={att.id} className="rounded-xl border border-warning/20 bg-warning/5 p-3">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 bg-warning/15 rounded-lg flex items-center justify-center text-amber-700 text-xs font-bold flex-shrink-0">
                                {att.user.name.charAt(0)}
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium text-primary">{att.user.name}</p>
                                <p className="text-xs text-gray-400">
                                  {att.user.studentNumber ?? ""} · Submitted{" "}
                                  {att.submittedAt ? new Date(att.submittedAt).toLocaleDateString("en-UG") : "-"}
                                </p>
                              </div>
                              <span className="text-xs font-semibold text-amber-700 bg-warning/10 px-2.5 py-1 rounded-full flex-shrink-0">
                                Review
                              </span>
                            </div>
                            <ReviewAttempt
                              attemptId={att.id}
                              questions={shortAnswerQs}
                              answers={att.answers as Record<string, string>}
                              reviews={att.shortAnswerReviews}
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {exam.attempts.length === 0 && (
                    <p className="text-xs text-gray-400 flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-success" /> All submissions reviewed
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </Container>
  );
}
