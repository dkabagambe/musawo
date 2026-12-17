import { auth } from "@/lib/auth/server";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { can } from "@/lib/rbac";
import Link from "next/link";
import ResultsPublicationForm from "./ResultsPublicationForm";
export const dynamic = "force-dynamic";


export const metadata = { title: "Results - Admin" };

interface Props {
  searchParams: { tab?: string };
}

export default async function AdminResultsPage({ searchParams }: Props) {
  const session = await auth();
  if (!session?.user || !can(session.user.role, "exams.mark")) redirect("/403");

  const tab = searchParams.tab ?? "pending";

  const [pendingAttempts, pendingPublicationApprovals] = await Promise.all([
    db.examAttempt.findMany({
      where: { status: "SUBMITTED" },
      orderBy: { submittedAt: "desc" },
      take: 30,
      include: {
        user: { select: { name: true, studentNumber: true } },
        exam: {
          select: {
            id: true,
            title: true,
            passPercent: true,
            course: { select: { title: true } },
          },
        },
      },
    }),
    db.approvalRequest.findMany({
      where: { type: "RESULTS_PUBLICATION", status: { in: ["SUBMITTED", "IN_REVIEW"] } },
      orderBy: { createdAt: "desc" },
      take: 10,
      include: { initiator: { select: { name: true } } },
    }),
  ]);

  const TABS = [
    { value: "pending",   label: `Pending Results (${pendingAttempts.length})` },
    { value: "approvals", label: `Publication Requests (${pendingPublicationApprovals.length})` },
    { value: "submit",    label: "Submit for Publication" },
  ];

  return (
    <div className="p-8">
      <div className="mb-8">
        <div className="flex items-start justify-between gap-6 flex-wrap">
          <div>
            <h1 className="text-2xl font-semibold text-portal-text mb-2">Results &amp; Grading</h1>
            <p className="text-[14px] text-portal-muted">
              Process submitted exam results and request publication
            </p>
          </div>
          <a
            href="/api/results/export"
            className="inline-flex items-center px-4 py-2 rounded-lg text-[14px] font-medium bg-white border border-portal-card-border text-portal-text hover:border-portal-sidebar transition-colors no-underline"
            download
          >
            Download all marks (CSV)
          </a>
        </div>
      </div>

      <div className="flex gap-2 mb-8 border-b border-portal-card-border pb-2 flex-wrap">
        {TABS.map((t) => (
          <Link
            key={t.value}
            href={`/admin/results?tab=${t.value}`}
            className={`px-4 py-2 rounded-lg text-[14px] font-medium no-underline transition-colors ${
              tab === t.value
                ? "bg-portal-sidebar text-white"
                : "text-portal-muted hover:bg-portal-primary-light"
            }`}
          >
            {t.label}
          </Link>
        ))}
      </div>

      {tab === "pending" && (
        <>
          {pendingAttempts.length === 0 ? (
            <div className="bg-white rounded-xl border border-portal-card-border shadow-sm p-16 text-center">
              <p className="text-3xl mb-3">✅</p>
              <p className="text-[14px] text-portal-muted">No exam results pending processing.</p>
            </div>
          ) : (
            <div className="bg-white rounded-xl border border-portal-card-border shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50">
                    <tr className="text-left text-xs text-portal-muted border-b border-portal-card-border">
                      <th className="py-3 px-4 font-semibold">Student</th>
                      <th className="py-3 px-4 font-semibold">Exam</th>
                      <th className="py-3 px-4 font-semibold">Course</th>
                      <th className="py-3 px-4 font-semibold text-center">Score</th>
                      <th className="py-3 px-4 font-semibold">Submitted</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-portal-card-border">
                    {pendingAttempts.map((a) => {
                      const pct = a.maxScore ? Math.round(((a.score ?? 0) / a.maxScore) * 100) : null;
                      return (
                        <tr key={a.id} className="hover:bg-gray-50 transition-colors">
                          <td className="py-3 px-4">
                            <p className="font-medium text-[14px] text-portal-text">{a.user.name}</p>
                            <p className="text-xs font-mono text-portal-muted">{a.user.studentNumber ?? "-"}</p>
                          </td>
                          <td className="py-3 px-4 text-[14px] text-portal-text">{a.exam.title}</td>
                          <td className="py-3 px-4 text-[14px] text-portal-muted">{a.exam.course.title}</td>
                          <td className="py-3 px-4 text-center font-medium text-[14px] text-portal-text">
                            {pct !== null ? `${pct}%` : "-"}
                          </td>
                          <td className="py-3 px-4 text-[13px] text-portal-muted">
                            {a.submittedAt ? new Date(a.submittedAt).toLocaleDateString("en-UG") : "-"}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}

      {tab === "approvals" && (
        <>
          {pendingPublicationApprovals.length === 0 ? (
            <div className="bg-white rounded-xl border border-portal-card-border shadow-sm p-16 text-center">
              <p className="text-3xl mb-3">✅</p>
              <p className="text-[14px] text-portal-muted">No publication requests pending.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {pendingPublicationApprovals.map((r) => (
                <div key={r.id} className="bg-white rounded-xl border border-portal-card-border shadow-sm p-6 hover:shadow-md transition-shadow">
                  <div className="flex items-center justify-between mb-3">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                      {r.status.replace(/_/g, " ")}
                    </span>
                    <span className="text-[13px] text-portal-muted">
                      {new Date(r.createdAt).toLocaleDateString("en-UG")}
                    </span>
                  </div>
                  <p className="text-[14px] text-portal-text whitespace-pre-wrap mb-2">{r.reason}</p>
                  <p className="text-[13px] text-portal-muted">Submitted by {r.initiator.name}</p>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {tab === "submit" && (
        <ResultsPublicationForm
          examsWithResults={pendingAttempts.map((a) => ({
            examId: a.exam.id,
            examTitle: a.exam.title,
            courseName: a.exam.course.title,
          })).filter((v, i, arr) => arr.findIndex((x) => x.examId === v.examId) === i)}
        />
      )}
    </div>
  );
}
