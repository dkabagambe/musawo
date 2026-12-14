import { auth } from "@/lib/auth/server";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { can } from "@/lib/rbac";
import Link from "next/link";
import { format } from "date-fns";
import PageHeader from "@/components/ui/PageHeader";
import Breadcrumb from "@/components/ui/Breadcrumb";
import Badge from "@/components/ui/Badge";
import EmptyState from "@/components/ui/EmptyState";
import { Users } from "lucide-react";

export const dynamic = "force-dynamic";
export const metadata = { title: "Instructors - Principal" };

interface Props {
  searchParams: { q?: string };
}

export default async function PrincipalInstructorsPage({ searchParams }: Props) {
  const session = await auth();
  if (!session?.user || !can(session.user.role, "staff.view")) redirect("/403");

  const q = searchParams.q?.trim() ?? "";

  const instructors = await db.user.findMany({
    where: {
      role: "INSTRUCTOR",
      ...(q ? { name: { contains: q, mode: "insensitive" } } : {}),
    },
    orderBy: { name: "asc" },
    include: {
      taughtCourses: {
        select: { id: true, title: true, status: true },
        where: { status: "PUBLISHED" },
      },
      liveClasses: {
        select: { id: true, title: true, scheduledAt: true, status: true },
        where: { status: { in: ["SCHEDULED", "LIVE"] } },
        orderBy: { scheduledAt: "asc" },
        take: 3,
      },
    },
  });

  return (
    <div className="max-w-[1200px] mx-auto px-8 py-6">
      <Breadcrumb
        items={[
          { label: "People", href: "/principal" },
          { label: "Instructors" },
        ]}
        className="mb-4"
      />

      <PageHeader
        title="Instructors"
        subtitle="View and manage teaching staff"
        count={instructors.length}
        countLabel={`${instructors.length} ${instructors.length === 1 ? "instructor" : "instructors"}`}
        action={
          can(session.user.role, "staff.invite") ? (
            <Link href="/principal/invite-instructor" className="btn-primary no-underline">
              + Invite Instructor
            </Link>
          ) : undefined
        }
      />

      <form method="GET" className="flex gap-3 mb-6 flex-wrap">
        <input
          name="q"
          type="search"
          defaultValue={q}
          placeholder="Search by name..."
          className="h-11 min-h-[44px] px-4 rounded-control border border-border focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary flex-1 max-w-md"
        />
        <button type="submit" className="btn-secondary">Search</button>
        {q && (
          <Link href="/principal/instructors" className="btn-ghost no-underline">
            Clear
          </Link>
        )}
      </form>

      {instructors.length === 0 ? (
        <EmptyState
          icon={<Users className="w-16 h-16" />}
          title="No instructors found"
          description={q ? `No instructors match "${q}"` : "No instructors have been added yet"}
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {instructors.map((i) => (
            <div key={i.id} className="card p-5 hover:shadow-md transition-shadow">
              <div className="flex items-start gap-3 mb-4">
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-base flex-shrink-0">
                  {i.name.charAt(0).toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <h2 className="font-semibold text-base text-gray-900 dark:text-gray-100">{i.name}</h2>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{i.email ?? "-"}</p>
                </div>
                <Badge variant={i.status === "ACTIVE" ? "success" : "warning"}>
                  {i.status === "ACTIVE" ? "Active" : i.status}
                </Badge>
              </div>

              <div className="text-sm text-gray-600 dark:text-gray-400 space-y-2 mb-4">
                {i.taughtCourses.length > 0 && (
                  <p>
                    <span className="font-medium text-gray-700 dark:text-gray-300">Courses: </span>
                    {i.taughtCourses.map((c) => c.title).join(", ")}
                  </p>
                )}
                {i.liveClasses.length > 0 && (
                  <p>
                    <span className="font-medium text-gray-700 dark:text-gray-300">Upcoming: </span>
                    {i.liveClasses
                      .map((c) => `${c.title} (${format(new Date(c.scheduledAt), "d MMM yyyy")})`)
                      .join(", ")}
                  </p>
                )}
                {i.taughtCourses.length === 0 && i.liveClasses.length === 0 && (
                  <p className="text-gray-400 italic text-xs">No active courses or scheduled classes</p>
                )}
              </div>

              <Link
                href={`/principal/instructors/${i.id}`}
                className="btn-secondary w-full text-center no-underline"
              >
                View Details
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
