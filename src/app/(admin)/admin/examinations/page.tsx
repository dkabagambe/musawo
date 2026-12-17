import { auth } from "@/lib/auth/server";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { can } from "@/lib/rbac";
export const dynamic = "force-dynamic";


export const metadata = { title: "Examinations - Admin" };

export default async function AdminExaminationsPage() {
  const session = await auth();
  if (!session?.user || !can(session.user.role, "exams.mark")) redirect("/403");

  const exams = await db.exam.findMany({
    orderBy: { createdAt: "desc" },
    take: 30,
    include: {
      course: { select: { title: true } },
      _count: { select: { attempts: true, questions: true } },
    },
  });

  const STATUS_BADGE: Record<string, string> = {
    DRAFT:     "badge-warning",
    PUBLISHED: "badge-success",
    ARCHIVED:  "badge-danger",
  };

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold text-portal-text mb-2">Examinations</h1>
        <p className="text-[14px] text-portal-muted">
          All exams across programmes. Results are processed in{" "}
          <a href="/admin/results" className="text-portal-sidebar underline hover:text-opacity-80">Results &amp; Grading</a>.
        </p>
      </div>

      {exams.length === 0 ? (
        <div className="bg-white rounded-xl border border-portal-card-border shadow-sm p-16 text-center">
          <p className="text-3xl mb-3">📝</p>
          <p className="text-[14px] text-portal-muted">No exams created yet.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {exams.map((e) => (
            <div key={e.id} className="bg-white rounded-xl border border-portal-card-border shadow-sm p-6 hover:shadow-md hover:border-portal-sidebar transition-all">
              <div className="flex items-start justify-between gap-6">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h2 className="text-[15px] font-semibold text-portal-text">{e.title}</h2>
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${STATUS_BADGE[e.status] ?? "badge-info"}`}>
                      {e.status}
                    </span>
                  </div>
                  <p className="text-[14px] text-portal-muted mb-1">{e.course.title}</p>
                  <div className="flex items-center gap-4 text-[13px] text-portal-muted">
                    <span>Pass mark: <span className="font-medium text-portal-text">{e.passPercent}%</span></span>
                    <span>•</span>
                    <span>{e._count.questions} questions</span>
                    <span>•</span>
                    <span>{e._count.attempts} attempts</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
