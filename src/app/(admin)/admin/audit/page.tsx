import { auth } from "@/lib/auth/server";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { can } from "@/lib/rbac";
export const dynamic = "force-dynamic";


export const metadata = { title: "Audit Log - Admin" };

interface Props {
  searchParams: { action?: string; page?: string };
}

export default async function AdminAuditPage({ searchParams }: Props) {
  const session = await auth();
  // Full audit log is Principal+ only; Admin (operations) does not have audit.view.full
  if (!session?.user || !can(session.user.role, "audit.view.full")) redirect("/403");

  const actionFilter = searchParams.action ?? "";
  const page = Math.max(1, Number(searchParams.page ?? 1));
  const take = 50;
  const skip = (page - 1) * take;

  const where = actionFilter ? { action: actionFilter as never } : {};

  const [logs, total] = await Promise.all([
    db.auditLog.findMany({
      where,
      orderBy: { createdAt: "desc" },
      take,
      skip,
      include: { actor: { select: { name: true, role: true } } },
    }),
    db.auditLog.count({ where }),
  ]);

  const totalPages = Math.ceil(total / take);

  const ACTION_OPTIONS = [
    "CREATE",
    "UPDATE",
    "DELETE",
    "LOGIN",
    "LOGOUT",
    "PAYMENT_INITIATED",
    "PAYMENT_CONFIRMED",
    "PAYMENT_REFUNDED",
    "CERTIFICATE_ISSUED",
    "CERTIFICATE_REVOKED",
    "ENROLMENT_CREATED",
    "EXAM_STARTED",
    "EXAM_SUBMITTED",
    "SETTINGS_CHANGED",
  ];

  return (
    <div className="p-8">
      <h1 className="text-2xl font-semibold text-portal-text mb-8">Audit Log</h1>

      <form method="GET" className="mb-8 flex gap-3 flex-wrap">
        <select
          name="action"
          defaultValue={actionFilter}
          className="px-3 py-2 border border-portal-card-border rounded-lg bg-white text-[14px] focus:ring-2 focus:ring-portal-sidebar focus:border-portal-sidebar w-auto min-w-[200px]"
        >
          <option value="">All actions</option>
          {ACTION_OPTIONS.map((a) => (
            <option key={a} value={a}>
              {a.replace(/_/g, " ")}
            </option>
          ))}
        </select>
        <button type="submit" className="inline-flex items-center px-4 py-2 rounded-lg text-[14px] font-medium bg-portal-sidebar text-white hover:bg-opacity-90 transition-colors">
          Filter
        </button>
        {actionFilter && (
          <a href="/admin/audit" className="inline-flex items-center px-4 py-2 rounded-lg text-[14px] font-medium bg-white border border-portal-card-border text-portal-text hover:border-portal-sidebar transition-colors no-underline">
            Clear
          </a>
        )}
      </form>

      <div className="bg-white rounded-xl border border-portal-card-border shadow-sm overflow-hidden">
        <div className="p-6 border-b border-portal-card-border">
          <p className="text-[14px] text-portal-muted">
            {total.toLocaleString()} entries
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm min-w-[700px]">
            <thead>
              <tr className="text-left text-xs text-portal-muted border-b border-portal-card-border bg-gray-50">
                <th className="py-3 px-4 font-semibold">Action</th>
                <th className="py-3 px-4 font-semibold">Actor</th>
                <th className="py-3 px-4 font-semibold">Entity</th>
                <th className="py-3 px-4 font-semibold">IP</th>
                <th className="py-3 px-4 font-semibold">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-portal-card-border">
              {logs.map((log) => (
                <tr key={log.id} className="hover:bg-gray-50 transition-colors">
                  <td className="py-3 px-4">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                      {log.action.replace(/_/g, " ")}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-[14px] text-portal-text">
                    {log.actor?.name ?? (
                      <span className="text-portal-muted">System</span>
                    )}
                  </td>
                  <td className="py-3 px-4 text-portal-muted text-[13px]">
                    {log.entityType
                      ? `${log.entityType} ${log.entityId?.slice(0, 8) ?? ""}`
                      : "-"}
                  </td>
                  <td className="py-3 px-4 text-portal-muted text-[13px] font-mono">
                    {log.ip ?? "-"}
                  </td>
                  <td className="py-3 px-4 text-portal-muted text-[13px]">
                    {new Date(log.createdAt).toLocaleString("en-UG")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {totalPages > 1 && (
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 p-6 border-t border-portal-card-border bg-gray-50">
            <p className="text-[13px] text-portal-muted">
              Page {page} of {totalPages}
            </p>
            <div className="flex gap-2">
              {page > 1 && (
                <a
                  href={`/admin/audit?action=${actionFilter}&page=${page - 1}`}
                  className="inline-flex items-center px-4 py-2 rounded-lg text-[14px] font-medium bg-white border border-portal-card-border text-portal-text hover:border-portal-sidebar transition-colors no-underline"
                >
                  Previous
                </a>
              )}
              {page < totalPages && (
                <a
                  href={`/admin/audit?action=${actionFilter}&page=${page + 1}`}
                  className="inline-flex items-center px-4 py-2 rounded-lg text-[14px] font-medium bg-portal-sidebar text-white hover:bg-opacity-90 transition-colors no-underline"
                >
                  Next
                </a>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
