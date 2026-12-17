import { auth } from "@/lib/auth/server";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { can } from "@/lib/rbac";
import Link from "next/link";
import PageHeader from "@/components/ui/PageHeader";
import Breadcrumb from "@/components/ui/Breadcrumb";
export const dynamic = "force-dynamic";


export const metadata = { title: "User Management - Principal" };

interface Props {
  searchParams: { role?: string; q?: string };
}

const ROLE_LABELS: Record<string, string> = {
  DIRECTOR:            "Director",
  PRINCIPAL:           "Principal",
  ADMIN:               "Admin",
  INSTRUCTOR:          "Instructor",
  STUDENT:             "Student",
  SYSTEM_IT:           "IT Admin",
};

const ROLE_BADGE: Record<string, string> = {
  DIRECTOR:   "bg-purple-100 text-purple-800",
  PRINCIPAL:  "bg-blue-100 text-blue-800",
  ADMIN:      "bg-amber-100 text-amber-800",
  INSTRUCTOR: "bg-green-100 text-green-800",
  STUDENT:    "bg-gray-100 text-gray-600",
  SYSTEM_IT:  "bg-slate-100 text-slate-700",
};

export default async function PrincipalUserManagementPage({ searchParams }: Props) {
  const session = await auth();
  if (!session?.user || !can(session.user.role, "staff.view")) redirect("/403");

  const roleFilter = searchParams.role ?? "ALL";
  const q = searchParams.q?.trim() ?? "";

  const where: Record<string, unknown> = {
    ...(roleFilter !== "ALL" ? { role: roleFilter } : {}),
    ...(q ? {
      OR: [
        { name: { contains: q, mode: "insensitive" } },
        { email: { contains: q, mode: "insensitive" } },
      ],
    } : {}),
  };

  const [users, counts] = await Promise.all([
    db.user.findMany({
      where,
      orderBy: [{ role: "asc" }, { name: "asc" }],
      take: 100,
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        status: true,
        createdAt: true,
        studentNumber: true,
      },
    }),
    db.user.groupBy({ by: ["role"], _count: { _all: true } }),
  ]);

  const countMap = Object.fromEntries(counts.map((c) => [c.role, c._count._all]));

  const roles = ["ALL", "DIRECTOR", "PRINCIPAL", "ADMIN", "INSTRUCTOR", "STUDENT", "SYSTEM_IT"];

  return (
    <div className="max-w-[1200px] mx-auto px-8 py-6">
      <Breadcrumb
        items={[
          { label: "People", href: "/principal" },
          { label: "User Management" },
        ]}
        className="mb-4"
      />
      
      <PageHeader
        title="User Management"
        subtitle="All accounts across the platform"
        count={users.length}
        countLabel={`${users.length} ${users.length === 1 ? "user" : "users"}`}
      />

      {/* Role filter */}
      <div className="flex gap-2 mb-6 flex-wrap">
        {roles.map((r) => (
          <Link
            key={r}
            href={`/principal/user-management?role=${r}${q ? `&q=${q}` : ""}`}
            className={`px-4 py-2 rounded-lg text-sm font-medium no-underline transition-colors ${
              roleFilter === r
                ? "bg-primary text-white"
                : "bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700"
            }`}
          >
            {r === "ALL" ? "All" : (ROLE_LABELS[r] ?? r)}{" "}
            {r !== "ALL" && countMap[r] ? `(${countMap[r]})` : ""}
          </Link>
        ))}
      </div>

      <form method="GET" className="flex gap-3 mb-6 flex-wrap">
        <input type="hidden" name="role" value={roleFilter} />
        <input
          name="q"
          type="search"
          defaultValue={q}
          placeholder="Search name or email..."
          className="h-11 min-h-[44px] px-4 rounded-control border border-border focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary flex-1 max-w-md"
        />
        <button type="submit" className="btn-primary">Search</button>
        {q && (
          <Link href={`/principal/user-management?role=${roleFilter}`} className="btn-ghost no-underline">
            Clear
          </Link>
        )}
      </form>

      <div className="card overflow-x-auto">
        {users.length === 0 ? (
          <p className="text-gray-400 dark:text-gray-500 py-12 text-center">No users found.</p>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide border-b border-border">
                <th className="pb-3 font-semibold pr-4">Name</th>
                <th className="pb-3 font-semibold pr-4">Email</th>
                <th className="pb-3 font-semibold pr-4">Role</th>
                <th className="pb-3 font-semibold pr-4">Status</th>
                <th className="pb-3 font-semibold">Joined</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {users.map((u) => (
                <tr key={u.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50">
                  <td className="py-3 pr-4">
                    <p className="font-medium text-gray-900 dark:text-gray-100">{u.name}</p>
                    {u.studentNumber && (
                      <p className="text-xs font-mono text-gray-500 dark:text-gray-400">{u.studentNumber}</p>
                    )}
                  </td>
                  <td className="py-3 pr-4 text-sm text-gray-600 dark:text-gray-400">{u.email ?? "-"}</td>
                  <td className="py-3 pr-4">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${ROLE_BADGE[u.role] ?? "bg-gray-100 text-gray-800"}`}>
                      {ROLE_LABELS[u.role] ?? u.role}
                    </span>
                  </td>
                  <td className="py-3 pr-4">
                    {u.status === "ACTIVE" ? (
                      <span className="badge badge-success">Active</span>
                    ) : u.status === "SUSPENDED" ? (
                      <span className="badge badge-danger">Suspended</span>
                    ) : (
                      <span className="badge badge-warning">
                        {u.status.replace(/_/g, " ")}
                      </span>
                    )}
                  </td>
                  <td className="py-3 text-xs text-gray-500 dark:text-gray-400">
                    {new Date(u.createdAt).toLocaleDateString("en-UG")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <p className="text-xs text-gray-500 dark:text-gray-400 mt-4">
        Role assignments for Director and Principal require Director approval.
        Staff invitations are managed by the Admin, who sends setup links to new users.
      </p>
    </div>
  );
}
