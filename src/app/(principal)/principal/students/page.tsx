import { auth } from "@/lib/auth/server";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { can } from "@/lib/rbac";
import Link from "next/link";
import PageHeader from "@/components/ui/PageHeader";
import { formatDate, formatStudentNumber } from "@/lib/format";

export const dynamic = "force-dynamic";
export const metadata = { title: "Students - Principal" };

interface Props {
  searchParams: { q?: string; page?: string };
}

export default async function PrincipalStudentsPage({ searchParams }: Props) {
  const session = await auth();
  if (!session?.user || !can(session.user.role, "students.view")) redirect("/dashboard");

  const q = searchParams.q?.trim() ?? "";
  const page = Math.max(1, Number(searchParams.page ?? 1));
  const take = 25;
  const skip = (page - 1) * take;

  const where = {
    role: "STUDENT" as const,
    ...(q ? {
      OR: [
        { name: { contains: q, mode: "insensitive" as const } },
        { studentNumber: { contains: q, mode: "insensitive" as const } },
      ],
    } : {}),
  };

  const [students, total] = await Promise.all([
    db.user.findMany({
      where,
      orderBy: { createdAt: "desc" },
      take,
      skip,
      include: {
        enrolments: {
          select: { status: true, course: { select: { title: true } } },
          orderBy: { createdAt: "desc" },
          take: 1,
        },
      },
    }),
    db.user.count({ where }),
  ]);

  const totalPages = Math.ceil(total / take);

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <PageHeader
        title="Students"
        count={total}
        action={
          <Link
            href="/principal/students/new"
            className="btn-primary text-sm no-underline"
          >
            + New Student
          </Link>
        }
      />

      <form method="GET" className="flex gap-3">
        <input
          name="q"
          type="search"
          defaultValue={q}
          placeholder="Search name or student number..."
          className="input max-w-xs"
        />
        <button type="submit" className="btn-primary text-sm">Search</button>
        {q && <a href="/principal/students" className="btn-ghost text-sm no-underline">Clear</a>}
      </form>

      <div className="card overflow-x-auto">
        {students.length === 0 ? (
          <p className="text-gray-400 text-sm py-8 text-center">No students found.</p>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-gray-400 border-b border-border">
                <th className="pb-3 pt-2 font-semibold pr-4 whitespace-nowrap">Student #</th>
                <th className="pb-3 pt-2 font-semibold pr-4 whitespace-nowrap">Name</th>
                <th className="pb-3 pt-2 font-semibold pr-4 whitespace-nowrap">Email</th>
                <th className="pb-3 pt-2 font-semibold pr-4 whitespace-nowrap">Status</th>
                <th className="pb-3 pt-2 font-semibold pr-4 whitespace-nowrap">Enrolment</th>
                <th className="pb-3 pt-2 font-semibold text-right whitespace-nowrap">Actions</th>
              </tr>
            </thead>
            <tbody>
              {students.map((s) => (
                <tr key={s.id} className="border-b border-border last:border-0 hover:bg-surface/40 transition-colors">
                  <td className="py-3.5 pr-4 align-middle">
                    <Link
                      href={`/principal/students/${s.id}`}
                      className="text-primary hover:underline no-underline font-mono text-xs font-semibold whitespace-nowrap"
                    >
                      {formatStudentNumber(s.studentNumber)}
                    </Link>
                  </td>
                  <td className="py-3.5 pr-4 font-semibold text-gray-900 align-middle whitespace-nowrap">{s.name}</td>
                  <td className="py-3.5 pr-4 text-gray-600 align-middle">
                    <span className="block max-w-[240px] truncate" title={s.email || undefined}>
                      {s.email ?? "-"}
                    </span>
                  </td>
                  <td className="py-3.5 pr-4 align-middle">
                    <span
                      className={`badge text-xs whitespace-nowrap ${
                        s.status === "ACTIVE"
                          ? "badge-success"
                          : s.status === "SUSPENDED"
                          ? "badge-danger"
                          : "badge-warning"
                      }`}
                    >
                      {s.status.replace(/_/g, " ")}
                    </span>
                  </td>
                  <td className="py-3.5 pr-4 text-gray-600 align-middle">
                    <span className="block max-w-[280px] truncate" title={s.enrolments[0]?.course.title || undefined}>
                      {s.enrolments[0]?.course.title ?? "None"}
                    </span>
                  </td>
                  <td className="py-3.5 text-right align-middle">
                    <Link
                      href={`/principal/students/${s.id}`}
                      className="btn-action-primary"
                    >
                      <span>View</span>
                      <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                      </svg>
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {totalPages > 1 && (
          <div className="flex items-center justify-between mt-4 pt-4 border-t border-border">
            <p className="text-xs text-gray-400">
              Page {page} of {totalPages}
            </p>
            <div className="flex gap-2">
              {page > 1 && (
                <a
                  href={`/principal/students?q=${q}&page=${page - 1}`}
                  className="btn-outline text-xs px-3 py-1.5 no-underline"
                >
                  Previous
                </a>
              )}
              {page < totalPages && (
                <a
                  href={`/principal/students?q=${q}&page=${page + 1}`}
                  className="btn-primary text-xs px-3 py-1.5 no-underline"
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
