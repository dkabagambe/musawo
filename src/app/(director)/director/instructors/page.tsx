import { auth } from "@/lib/auth/server";
import { redirect } from "next/navigation";
import { can } from "@/lib/rbac";
import { db } from "@/lib/db";
import Link from "next/link";
import PageHeader from "@/components/ui/PageHeader";
import Breadcrumb from "@/components/ui/Breadcrumb";
import Badge, { formatStatusText } from "@/components/ui/Badge";
import Button, { getButtonClasses } from "@/components/ui/Button";
import EmptyState from "@/components/ui/EmptyState";
import { formatDate, getInitials } from "@/lib/format";
import { Users } from "lucide-react";

export const dynamic = "force-dynamic";
export const metadata = { title: "Instructors - Director" };

interface Props {
  searchParams: { q?: string; page?: string };
}

export default async function DirectorInstructorsPage({ searchParams }: Props) {
  const session = await auth();
  if (!session?.user || !can(session.user.role, "staff.view")) redirect("/login");

  const q    = searchParams.q?.trim() ?? "";
  const page = Math.max(1, Number(searchParams.page ?? 1));
  const take = 20;
  const skip = (page - 1) * take;

  const userWhere: Record<string, unknown> = { role: "INSTRUCTOR" };
  if (q) {
    userWhere.OR = [
      { name:  { contains: q, mode: "insensitive" } },
      { email: { contains: q, mode: "insensitive" } },
    ];
  }

  const [instructors, total] = await Promise.all([
    db.user.findMany({
      where:   userWhere,
      orderBy: { name: "asc" },
      take,
      skip,
      select: {
        id: true, name: true, email: true, phone: true,
        status: true, createdAt: true, avatarUrl: true,
      },
    }),
    db.user.count({ where: userWhere }),
  ]);

  const totalPages = Math.ceil(total / take);

  // Gather per-instructor activity metrics in one query batch
  const ids = instructors.map((i) => i.id);

  const [
    courseAssignments,
    coTaughtCourses,
    liveClassStats,
    submissionGrading,
    examResultStats,
    lastActiveDates,
  ] = await Promise.all([
    // Primary tutor assignments
    db.course.findMany({
      where:  { tutorId: { in: ids } },
      select: { tutorId: true, title: true, status: true, id: true },
    }),
    // Co-tutor assignments
    db.coTutor.findMany({
      where:  { tutorId: { in: ids } },
      select: { tutorId: true, course: { select: { id: true, title: true, status: true } } },
    }),
    // Live class stats: total scheduled/completed and roll calls recorded
    db.liveClass.groupBy({
      by:    ["tutorId"],
      where: { tutorId: { in: ids } },
      _count: { id: true },
    }),
    // Assignment submissions graded by this instructor
    db.assignmentSubmission.groupBy({
      by:    ["gradedBy"],
      where: { gradedBy: { in: ids }, gradedAt: { not: null } },
      _count: { id: true },
    }),
    // Exam results (grade entries) where the exam belongs to their courses
    db.gradeEntry.groupBy({
      by:    ["courseId"],
      where: {
        course: { tutorId: { in: ids } },
        releasedAt: { not: null },
      },
      _count: { id: true },
    }),
    // Last live class start (as a proxy for last activity)
    db.liveClass.findMany({
      where: { tutorId: { in: ids }, status: { in: ["LIVE", "COMPLETED"] } },
      orderBy: { scheduledAt: "desc" },
      select: { tutorId: true, scheduledAt: true },
      distinct: ["tutorId"],
    }),
  ]);

  // Merge course assignments (primary + co-tutor)
  const courseMap: Record<string, { title: string; status: string }[]> = {};
  for (const c of courseAssignments) {
    if (!courseMap[c.tutorId]) courseMap[c.tutorId] = [];
    courseMap[c.tutorId].push({ title: c.title, status: c.status });
  }
  for (const ct of coTaughtCourses) {
    const tid = ct.tutorId;
    if (!courseMap[tid]) courseMap[tid] = [];
    if (!courseMap[tid].some((c) => c.title === ct.course.title)) {
      courseMap[tid].push({ title: ct.course.title, status: ct.course.status });
    }
  }

  const classCountMap: Record<string, number> = {};
  for (const row of liveClassStats) {
    classCountMap[row.tutorId] = row._count.id;
  }

  const gradingCountMap: Record<string, number> = {};
  for (const row of submissionGrading) {
    if (row.gradedBy) gradingCountMap[row.gradedBy] = row._count.id;
  }

  const lastActiveMap: Record<string, Date> = {};
  for (const row of lastActiveDates) {
    lastActiveMap[row.tutorId] = row.scheduledAt;
  }

  function qs(overrides: Record<string, string | number>) {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    for (const [k, v] of Object.entries(overrides)) {
      if (String(v)) params.set(k, String(v));
    }
    return `/director/instructors?${params.toString()}`;
  }

  return (
    <div className="max-w-[1200px] mx-auto px-8 py-6">
      <Breadcrumb
        items={[
          { label: "Overview", href: "/director" },
          { label: "Instructors" },
        ]}
        className="mb-4"
      />

      <PageHeader
        title="Instructors"
        subtitle="Teaching staff and course assignments"
        count={total}
        countLabel={`${total} ${total === 1 ? "instructor" : "instructors"}`}
      />

      <form method="GET" className="flex gap-3 mb-6">
        <input
          name="q"
          type="search"
          defaultValue={q}
          placeholder="Search name or email..."
          className="h-11 min-h-[44px] px-4 rounded-control border border-border focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary flex-1 max-w-md"
        />
        <Button type="submit" variant="secondary" size="medium">Search</Button>
        {q && (
          <Link href="/director/instructors" className={getButtonClasses({ variant: "ghost", size: "medium", className: "no-underline" })}>
            Clear
          </Link>
        )}
      </form>

      {instructors.length === 0 ? (
        <EmptyState
          icon={<Users size={48} />}
          title="No instructors found"
          description="Try adjusting your search criteria."
        />
      ) : (
        <div className="space-y-4">
          {instructors.map((inst) => {
            const courses   = courseMap[inst.id]    ?? [];
            const classCnt  = classCountMap[inst.id] ?? 0;
            const gradeCnt  = gradingCountMap[inst.id] ?? 0;
            const lastActive = lastActiveMap[inst.id];
            return (
              <div key={inst.id} className="bg-white dark:bg-gray-800 rounded-lg border border-border p-6">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-sm font-bold text-primary flex-shrink-0">
                    {inst.avatarUrl ? (
                      <img src={inst.avatarUrl} alt="" className="w-12 h-12 rounded-full object-cover" />
                    ) : (
                      getInitials(inst.name)
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 flex-wrap mb-1">
                      <Link
                        href={`/director/instructors/${inst.id}`}
                        className="font-bold text-lg text-gray-900 dark:text-gray-100 hover:text-primary no-underline"
                      >
                        {inst.name}
                      </Link>
                      <Badge variant={inst.status === "ACTIVE" ? "success" : "danger"}>
                        {formatStatusText(inst.status)}
                      </Badge>
                    </div>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                      {inst.email ?? inst.phone ?? "-"}
                    </p>
                    <div className="flex flex-wrap gap-4 text-sm text-gray-600 dark:text-gray-400 mb-3">
                      <span>{classCnt} {classCnt === 1 ? "class" : "classes"} total</span>
                      <span>{gradeCnt} {gradeCnt === 1 ? "submission" : "submissions"} graded</span>
                    </div>
                    {courses.length > 0 ? (
                      <div className="flex flex-wrap gap-2">
                        {courses.map((c) => (
                          <span
                            key={c.title}
                            className={`text-xs px-3 py-1.5 rounded-full whitespace-nowrap flex-shrink-0 ${
                              c.status === "PUBLISHED"
                                ? "bg-primary/10 text-primary font-semibold"
                                : "bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400"
                            }`}
                          >
                            {c.title}
                          </span>
                        ))}
                      </div>
                    ) : null}
                    {classCnt === 0 && (
                      <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">No classes held yet</p>
                    )}
                  </div>
                  <p className="text-sm text-gray-500 dark:text-gray-400 flex-shrink-0 whitespace-nowrap">
                    Joined {formatDate(inst.createdAt)}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex justify-between pt-6">
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Page {page} of {totalPages}
          </p>
          <div className="flex gap-2">
            {page > 1 && (
              <Link
                href={qs({ page: page - 1 })}
                className={getButtonClasses({ variant: "secondary", size: "medium", className: "no-underline" })}
              >
                Previous
              </Link>
            )}
            {page < totalPages && (
              <Link
                href={qs({ page: page + 1 })}
                className={getButtonClasses({ variant: "primary", size: "medium", className: "no-underline" })}
              >
                Next
              </Link>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
