import { auth } from "@/lib/auth/server";
import { can } from "@/lib/rbac";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { STAFF_ROLES } from "@/lib/rbac";
import PageHeader from "@/components/ui/PageHeader";
import Breadcrumb from "@/components/ui/Breadcrumb";
import Badge, { formatStatusText } from "@/components/ui/Badge";
import { formatDate } from "@/lib/format";
import CompleteReviewForm from "./CompleteReviewForm";

export const dynamic = "force-dynamic";
export const metadata = { title: "Access Review - Director" };

function currentQuarter(): string {
  const now = new Date();
  const q = Math.ceil((now.getMonth() + 1) / 3);
  return `${now.getFullYear()}-Q${q}`;
}

export default async function AccessReviewPage() {
  const session = await auth();
  if (!session?.user || can(session.user.role, "access_review.complete") === false) redirect("/login");

  const quarter = currentQuarter();

  const [reviews, staffAccounts] = await Promise.all([
    db.accessReview.findMany({ orderBy: { completedAt: "desc" }, take: 8 }),
    db.user.findMany({
      where: { role: { in: STAFF_ROLES } },
      select: { id: true, name: true, role: true, status: true, lastAccessReviewAt: true, createdAt: true },
      orderBy: { role: "asc" },
    }),
  ]);

  const thisQuarterDone = reviews.some((r) => r.quarter === quarter);

  // Flag accounts that need attention
  const staleThreshold = new Date(Date.now() - 90 * 24 * 60 * 60 * 1000); // 90 days
  const flagged = staffAccounts.filter(
    (s) => !s.lastAccessReviewAt || s.lastAccessReviewAt < staleThreshold
  );

  return (
    <div className="max-w-[1200px] mx-auto px-8 py-6">
      <Breadcrumb
        items={[
          { label: "Overview", href: "/director" },
          { label: "Access Review" },
        ]}
        className="mb-4"
      />
      
      <PageHeader
        title="Quarterly Access Review"
        subtitle="Review all staff roles every quarter. Confirm accounts are still appropriate or initiate changes."
      />

      {/* Current quarter status */}
      <div className={`bg-white dark:bg-gray-800 rounded-lg border p-6 mb-6 ${thisQuarterDone ? "border-green-200 bg-green-50 dark:border-green-800 dark:bg-green-900/20" : "border-amber-200 bg-amber-50 dark:border-amber-800 dark:bg-amber-900/20"}`}>
        <div className="flex items-center justify-between mb-4">
          <div>
            <p className="font-bold text-lg text-gray-900 dark:text-gray-100">{quarter} Review</p>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
              {thisQuarterDone ? "✅ Completed" : "⚠️ Not yet completed"}
            </p>
          </div>
          <Badge variant={thisQuarterDone ? "success" : "warning"}>
            {thisQuarterDone ? "Done" : "Due"}
          </Badge>
        </div>
        {!thisQuarterDone && <CompleteReviewForm quarter={quarter} />}
      </div>

      {/* Flagged accounts */}
      {flagged.length > 0 && (
        <div className="bg-white dark:bg-gray-800 rounded-lg border border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-900/20 p-6 mb-6">
          <h2 className="font-bold text-lg text-red-900 dark:text-red-100 mb-4">⚠️ Accounts not reviewed in 90+ days ({flagged.length})</h2>
          <div className="space-y-3">
            {flagged.map((s) => (
              <div key={s.id} className="flex items-center justify-between gap-4 text-sm bg-white dark:bg-gray-800 rounded p-3 border border-border">
                <span className="font-semibold text-gray-900 dark:text-gray-100">{s.name}</span>
                <Badge variant="info">{formatStatusText(s.role)}</Badge>
                <span className="text-sm text-gray-500 dark:text-gray-400 whitespace-nowrap">
                  {s.lastAccessReviewAt ? formatDate(s.lastAccessReviewAt) : "Never reviewed"}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* All staff */}
      <div className="bg-white dark:bg-gray-800 rounded-lg border border-border overflow-hidden mb-6">
        <div className="px-6 py-4 border-b border-border">
          <h2 className="font-bold text-lg text-gray-900 dark:text-gray-100">All staff accounts ({staffAccounts.length})</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 dark:bg-gray-900/50">
              <tr className="text-left text-xs text-gray-500 dark:text-gray-400 border-b border-border">
                <th className="py-3 px-4 font-semibold whitespace-nowrap">Name</th>
                <th className="py-3 px-4 font-semibold whitespace-nowrap">Role</th>
                <th className="py-3 px-4 font-semibold whitespace-nowrap">Status</th>
                <th className="py-3 px-4 font-semibold whitespace-nowrap">Last Reviewed</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {staffAccounts.map((s) => (
                <tr key={s.id} className="hover:bg-gray-50 dark:hover:bg-gray-900/30">
                  <td className="py-3.5 px-4 font-semibold text-gray-900 dark:text-gray-100">{s.name}</td>
                  <td className="py-3.5 px-4">
                    <Badge variant="info">{formatStatusText(s.role)}</Badge>
                  </td>
                  <td className="py-3.5 px-4">
                    <Badge variant={s.status === "ACTIVE" ? "success" : "danger"}>
                      {formatStatusText(s.status)}
                    </Badge>
                  </td>
                  <td className="py-3.5 px-4 text-sm text-gray-600 dark:text-gray-400 whitespace-nowrap">
                    {s.lastAccessReviewAt ? formatDate(s.lastAccessReviewAt) : "Never"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Review history */}
      {reviews.length > 0 && (
        <div className="bg-white dark:bg-gray-800 rounded-lg border border-border p-6">
          <h2 className="font-bold text-lg text-gray-900 dark:text-gray-100 mb-4">Review history</h2>
          <div className="space-y-3">
            {reviews.map((r) => (
              <div key={r.id} className="flex items-center justify-between gap-4 text-sm border-b border-border pb-3 last:border-0 last:pb-0">
                <span className="font-semibold text-gray-900 dark:text-gray-100 whitespace-nowrap">{r.quarter}</span>
                <span className="text-sm text-gray-600 dark:text-gray-400 whitespace-nowrap">{formatDate(r.completedAt)}</span>
                {r.notes && <span className="text-sm text-gray-500 dark:text-gray-400 truncate">{r.notes}</span>}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
