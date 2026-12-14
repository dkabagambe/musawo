import { auth } from "@/lib/auth/server";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { teachingCourseWhere } from "@/lib/teaching/scope";
import { can } from "@/lib/rbac";
import InstructorResultsPublicationForm from "./ResultsPublicationForm";
import PageHeader from "@/components/ui/PageHeader";
import Container from "@/components/ui/Container";
import Badge from "@/components/ui/Badge";
import EmptyState from "@/components/ui/EmptyState";
import { ClipboardList, Download } from "lucide-react";
import { getButtonClasses } from "@/components/ui/Button";
export const dynamic = "force-dynamic";

export const metadata = { title: "Marks and Results - Teaching Portal" };

function fmtDate(d: Date | string | null) {
  if (!d) return "-";
  return new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

const statusVariant: Record<string, "warning" | "info" | "success" | "danger"> = {
  SUBMITTED: "warning",
  IN_REVIEW: "info",
  APPROVED: "success",
  REJECTED: "danger",
};

export default async function TutorResultsPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");
  if (!can(session.user.role, "exams.mark")) redirect("/403");

  const exams = await db.exam.findMany({
    where: { course: teachingCourseWhere(session.user.id) },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      title: true,
      status: true,
      course: { select: { title: true } },
      attempts: {
        where: { status: "SUBMITTED" },
        select: {
          id: true,
          score: true,
          maxScore: true,
          passed: true,
          submittedAt: true,
          user: { select: { name: true, studentNumber: true } },
          shortAnswerReviews: { select: { score: true } },
        },
        orderBy: { submittedAt: "desc" },
      },
      _count: { select: { attempts: true } },
    },
  });

  const pendingApprovals = await db.approvalRequest.findMany({
    where: {
      type: "RESULTS_PUBLICATION",
      initiatorId: session.user.id,
      status: { in: ["SUBMITTED", "IN_REVIEW", "APPROVED", "REJECTED"] },
    },
    orderBy: { createdAt: "desc" },
    take: 10,
  });

  const examsForPublication = exams
    .filter((e) => e._count.attempts > 0 && e.status !== "PUBLISHED")
    .map((e) => ({
      examId:          e.id,
      examTitle:       e.title,
      courseName:      e.course.title,
      submissionCount: e._count.attempts,
    }));

  return (
    <Container maxWidth="wide">
      <PageHeader
        title="Marks and Results"
        subtitle="Submit marks for Admin processing, then Principal and Director approval before results are published to students"
        count={exams.length}
        countLabel={`${exams.length} exams`}
        actions={
          <div className="flex gap-2 flex-wrap">
            <InstructorResultsPublicationForm exams={examsForPublication} />
            <a
              href="/api/results/export"
              className={getButtonClasses({ variant: "secondary", size: "small" }) + " no-underline"}
              download
            >
              <Download className="w-4 h-4" />
              All marks CSV
            </a>
          </div>
        }
      />

      {pendingApprovals.length > 0 && (
        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-border shadow-card p-5">
          <h2 className="text-sm font-bold text-gray-900 dark:text-gray-100 mb-3">Publication requests</h2>
          <div className="space-y-2">
            {pendingApprovals.map((r) => (
              <div key={r.id} className="flex items-center justify-between gap-3 text-sm">
                <span className="text-gray-700 dark:text-gray-300 truncate">
                  {r.reason?.slice(0, 80) ?? "Results publication"}
                </span>
                <Badge variant={statusVariant[r.status] ?? "info"}>
                  {r.status.replace(/_/g, " ").charAt(0) + r.status.replace(/_/g, " ").slice(1).toLowerCase()}
                </Badge>
              </div>
            ))}
          </div>
        </div>
      )}

      {exams.length === 0 ? (
        <EmptyState
          icon={<ClipboardList className="w-16 h-16" />}
          title="No exams yet"
          description="Exam results will appear here once you create and students attempt exams"
        />
      ) : (
        <div className="space-y-5">
          {exams.map((exam) => {
            const graded = exam.attempts.filter((a) => a.passed !== null);
            const passed = graded.filter((a) => a.passed).length;
            const passRate = graded.length > 0 ? Math.round((passed / graded.length) * 100) : null;

            return (
              <div key={exam.id} className="bg-white dark:bg-gray-900 rounded-2xl border border-border shadow-card overflow-hidden">
                <div className={`h-1.5 w-full ${exam.status === "PUBLISHED" ? "bg-success" : "bg-warning"}`} />
                <div className="p-5">
                  <div className="flex items-start justify-between gap-4 flex-wrap mb-4">
                    <div>
                      <h2 className="font-bold text-gray-900 dark:text-gray-100">{exam.title}</h2>
                      <p className="text-xs text-gray-500 mt-0.5">{exam.course.title}</p>
                    </div>
                    <div className="flex items-center gap-3 flex-wrap">
                      {passRate !== null && (
                        <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                          {passed}/{graded.length} passed ({passRate}%)
                        </span>
                      )}
                      <span className="text-xs text-gray-400">{exam._count.attempts} submissions</span>
                      <a
                        href={`/api/results/export?examId=${exam.id}`}
                        className={getButtonClasses({ variant: "ghost", size: "small" }) + " no-underline"}
                        download
                      >
                        <Download className="w-3.5 h-3.5" />
                        CSV
                      </a>
                    </div>
                  </div>

                  {exam.attempts.length > 0 ? (
                    <div className="overflow-x-auto -mx-5">
                      <table className="w-full text-sm min-w-[560px]">
                        <thead>
                          <tr className="text-left text-xs font-bold text-gray-500 uppercase tracking-wider border-t border-border bg-surface">
                            <th className="px-5 py-2.5">Student</th>
                            <th className="px-4 py-2.5">Student no.</th>
                            <th className="px-4 py-2.5">Score</th>
                            <th className="px-4 py-2.5">Result</th>
                            <th className="px-4 py-2.5">Submitted</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-border">
                          {exam.attempts.map((att) => {
                            const pct =
                              att.score != null && att.maxScore && att.maxScore > 0
                                ? Math.round((att.score / att.maxScore) * 100)
                                : null;
                            return (
                              <tr key={att.id} className="hover:bg-surface/40">
                                <td className="px-5 py-3 font-medium text-gray-900 dark:text-gray-100 whitespace-nowrap">{att.user.name}</td>
                                <td className="px-4 py-3 font-mono text-xs text-gray-500 whitespace-nowrap">{att.user.studentNumber ?? "-"}</td>
                                <td className="px-4 py-3 font-semibold">{pct != null ? `${pct}%` : "Pending"}</td>
                                <td className="px-4 py-3">
                                  {att.passed === true && <Badge variant="success">Pass</Badge>}
                                  {att.passed === false && <Badge variant="danger">Fail</Badge>}
                                  {att.passed === null && <Badge variant="warning">Pending</Badge>}
                                </td>
                                <td className="px-4 py-3 text-xs text-gray-400 whitespace-nowrap">{fmtDate(att.submittedAt)}</td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <p className="text-xs text-gray-400 text-center py-4">No submissions for this exam yet.</p>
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
