import { auth } from "@/lib/auth/server";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import Link from "next/link";
import { CheckCircle2, XCircle, Clock } from "lucide-react";
import PageHeader from "@/components/ui/PageHeader";
import Container from "@/components/ui/Container";
import EmptyState from "@/components/ui/EmptyState";
export const dynamic = "force-dynamic";

export const metadata = { title: "My Results" };

export default async function MyResultsPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const attempts = await db.examAttempt.findMany({
    where: { userId: session.user.id },
    include: {
      exam: {
        select: {
          id: true,
          title: true,
          course: { select: { title: true } },
          block: { select: { order: true, title: true } },
        },
      },
    },
    orderBy: { submittedAt: "desc" },
  });

  const results = attempts.map((attempt) => ({
    id: attempt.id,
    examId: attempt.exam.id,
    examTitle: attempt.exam.title,
    courseTitle: attempt.exam.course?.title || "Unknown Course",
    blockOrder: attempt.exam.block?.order || 0,
    blockTitle: attempt.exam.block?.title || "Unknown Block",
    attemptNumber: attempt.number,
    score: attempt.score,
    maxScore: attempt.maxScore,
    percentage: attempt.score && attempt.maxScore ? Math.round((attempt.score / attempt.maxScore) * 100) : 0,
    status: attempt.status,
    passed: attempt.passed,
    submittedAt: attempt.submittedAt,
  }));

  return (
    <Container>
      <PageHeader
        title="My Results"
        subtitle="Your exam results and performance"
        count={results.length}
        countLabel={`${results.length} results`}
      />

      {results.length === 0 ? (
        <EmptyState
          icon={<CheckCircle2 className="w-16 h-16" />}
          title="No exam results yet"
          description="Complete an exam to see your results here"
        />
      ) : (
        <div className="space-y-4">
          {results.map((result) => (
            <div
              key={result.id}
              className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-5 hover:border-primary/40 transition-all"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-2">
                    <h3 className="card-title text-text-primary">{result.examTitle}</h3>
                    {result.status === "MARKED" && result.passed && (
                      <span className="inline-flex items-center gap-1 caption px-2 py-0.5 rounded-full bg-success/10 text-success border border-success/20">
                        <CheckCircle2 className="w-3 h-3" /> PASSED
                      </span>
                    )}
                    {result.status === "MARKED" && !result.passed && (
                      <span className="inline-flex items-center gap-1 caption px-2 py-0.5 rounded-full bg-danger/10 text-danger border border-danger/20">
                        <XCircle className="w-3 h-3" /> FAILED
                      </span>
                    )}
                    {result.status === "SUBMITTED" && (
                      <span className="inline-flex items-center gap-1 caption px-2 py-0.5 rounded-full bg-warning/10 text-warning border border-warning/20">
                        <Clock className="w-3 h-3" /> PENDING REVIEW
                      </span>
                    )}
                  </div>
                  <p className="small-text-secondary mt-1">
                    {result.courseTitle} • Block {result.blockOrder}: {result.blockTitle}
                  </p>
                  <p className="caption mt-1">Attempt {result.attemptNumber}</p>
                  {result.submittedAt && (
                    <p className="caption mt-1">
                      Submitted: {new Date(result.submittedAt).toLocaleDateString()} at{" "}
                      {new Date(result.submittedAt).toLocaleTimeString()}
                    </p>
                  )}
                </div>

                <div className="flex flex-col items-end gap-2">
                  {result.status === "MARKED" && (
                    <>
                      <div className="text-2xl font-bold text-primary">{result.percentage}%</div>
                        {result.percentage}%
                      </div>
                      <div className="text-sm text-gray-600 dark:text-gray-400">
                        {result.score}/{result.maxScore}
                      </div>
                    </>
                  )}
                  <Link
                    href={`/dashboard/results/${result.examId}`}
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition-colors"
                  >
                    View Details
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
