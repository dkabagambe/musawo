import { auth } from "@/lib/auth/server";
import { can } from "@/lib/rbac";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { MAX_DIRECTOR_ACCOUNTS, STAFF_ROLES } from "@/lib/rbac";
import SuspendRequestButton from "./SuspendRequestButton";
export const dynamic = "force-dynamic";


export const metadata = { title: "Staff Accounts - Director" };

export default async function DirectorStaffPage() {
  const session = await auth();
  if (!session?.user || can(session.user.role, "staff.create.approve") === false) redirect("/login");

  const staff = await db.user.findMany({
    where: { role: { in: STAFF_ROLES } },
    orderBy: [{ role: "asc" }, { name: "asc" }],
    select: {
      id: true, name: true, email: true, phone: true,
      role: true, status: true,
      createdAt: true, lastAccessReviewAt: true,
    },
  });

  const directorCount = staff.filter((s) => s.role === "DIRECTOR").length;

  const ROLE_COLORS: Record<string, string> = {
    DIRECTOR:           "badge-danger",
    SYSTEM_IT:         "badge-warning",
    INSTRUCTOR:        "badge-success",
    ADMIN:             "badge-info",
    PRINCIPAL:         "badge-info",
  };

  return (
    <div className="max-w-6xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl">Staff Accounts</h1>
        <p className="text-xs text-gray-400">
          Director slots: {directorCount}/{MAX_DIRECTOR_ACCOUNTS}
        </p>
      </div>

      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-xs text-gray-400 border-b border-border">
              <th className="pb-2 font-medium pr-4">Name</th>
              <th className="pb-2 font-medium pr-4">Email</th>
              <th className="pb-2 font-medium pr-4">Role</th>
              <th className="pb-2 font-medium pr-4">Status</th>
              <th className="pb-2 font-medium pr-4">Last review</th>
              <th className="pb-2 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {staff.map((s) => (
              <tr key={s.id}>
                <td className="py-2 pr-4 font-medium">{s.name}</td>
                <td className="py-2 pr-4 text-gray-500">{s.email ?? "-"}</td>
                <td className="py-2 pr-4">
                  <span className={`badge text-xs ${ROLE_COLORS[s.role] ?? "badge-info"}`}>
                    {s.role.replace("_", " ")}
                  </span>
                </td>
                <td className="py-2 pr-4">
                  {s.status === "ACTIVE"
                    ? <span className="badge badge-success text-xs">Active</span>
                    : <span className="badge badge-danger text-xs">{s.status}</span>}
                </td>
                <td className="py-2 pr-4 text-xs text-gray-400">
                  {s.lastAccessReviewAt
                    ? new Date(s.lastAccessReviewAt).toLocaleDateString("en-UG")
                    : "Never"}
                </td>
                <td className="py-2">
                  {/* Suspension requires an approval request, not a direct button */}
                  {s.role !== "DIRECTOR" && s.status === "ACTIVE" && (
                    <SuspendRequestButton userId={s.id} userName={s.name} />
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
