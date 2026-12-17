import { auth } from "@/lib/auth/server";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { can } from "@/lib/rbac";
import PageHeader from "@/components/ui/PageHeader";
import Breadcrumb from "@/components/ui/Breadcrumb";
export const dynamic = "force-dynamic";


export const metadata = { title: "Audit Log - Principal" };

interface Props {
  searchParams: { page?: string; action?: string };
}

export default async function PrincipalAuditPage({ searchParams }: Props) {
  const session = await auth();
  if (!session?.user || !can(session.user.role, "audit.view")) redirect("/403");

  const page = Math.max(1, Number(searchParams.page ?? 1));
  const take = 30;
  const skip = (page - 1) * take;
  const actionFilter = searchParams.action ?? "";

  const where: Record<string, unknown> = {};
  if (actionFilter) where.action = { contains: actionFilter, mode: "insensitive" };

  const [entries, total] = await Promise.all([
    db.auditLog.findMany({
      where,
      orderBy: { createdAt: "desc" },
      take,
      skip,
      include: {
        actor: { select: { name: true, role: true } },
      },
    }),
    db.auditLog.count({ where }),
  ]);

  const totalPages = Math.ceil(total / take);

  return (
    <div className="max-w-[1200px] mx-auto px-8 py-6">
      <Breadcrumb
        items={[
          { label: "Overview", href: "/principal" },
          { label: "Audit Logs" },
        ]}
        className="mb-4"
      />
      
      <PageHeader
        title="Audit Logs"
        subtitle="System activity log"
        count={total}
        countLabel={`${total.toLocaleString()} entries`}
      />

      <form method="GET" className="flex gap-3 mb-6 flex-wrap">
        <input
          name="action"
          type="search"
          defaultValue={actionFilter}
          placeholder="Filter by action (e.g. APPROVAL)..."
          className="h-11 min-h-[44px] px-4 rounded-control border border-border focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary flex-1 max-w-md"
        />
        <button type="submit" className="btn-primary">Filter</button>
        {actionFilter && <a href="/principal/audit" className="btn-ghost no-underline">Clear</a>}
      </form>

      <div className="card overflow-x-auto">
        {entries.length === 0 ? (
          <p className="text-gray-400 dark:text-gray-500 py-12 text-center">No audit entries found.</p>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide border-b border-border">
                <th className="pb-3 font-semibold pr-4">Time</th>
                <th className="pb-3 font-semibold pr-4">Actor</th>
                <th className="pb-3 font-semibold pr-4">Action</th>
                <th className="pb-3 font-semibold pr-4">Entity</th>
                <th className="pb-3 font-semibold">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {entries.map((e) => (
                <tr key={e.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50">
                  <td className="py-3 pr-4 text-gray-500 dark:text-gray-400 whitespace-nowrap text-xs">
                    {new Date(e.createdAt).toLocaleString("en-UG")}
                  </td>
                  <td className="py-3 pr-4">
                    <p className="font-medium text-gray-900 dark:text-gray-100 text-sm">{e.actor?.name ?? "System"}</p>
                    {e.actor?.role && (
                      <p className="text-xs text-gray-500 dark:text-gray-400">{e.actor.role.replace(/_/g, " ")}</p>
                    )}
                  </td>
                  <td className="py-3 pr-4 font-mono text-xs text-gray-700 dark:text-gray-300">{e.action}</td>
                  <td className="py-3 pr-4 text-gray-600 dark:text-gray-400 text-sm">
                    {e.entityType}
                    {e.entityId && (
                      <span className="text-gray-400 dark:text-gray-500 font-mono block text-xs">
                        {e.entityId.slice(0, 8)}...
                      </span>
                    )}
                  </td>
                  <td className="py-3 text-gray-500 dark:text-gray-400 max-w-xs truncate text-xs">
                    {e.metadata ? JSON.stringify(e.metadata) : "-"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        {totalPages > 1 && (
          <div className="flex items-center justify-between mt-4 pt-4 border-t border-border px-6">
            <p className="text-sm text-gray-500 dark:text-gray-400">Page {page} of {totalPages}</p>
            <div className="flex gap-2">
              {page > 1 && (
                <a href={`/principal/audit?page=${page - 1}&action=${actionFilter}`} className="btn-secondary no-underline">Previous</a>
              )}
              {page < totalPages && (
                <a href={`/principal/audit?page=${page + 1}&action=${actionFilter}`} className="btn-primary no-underline">Next</a>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
