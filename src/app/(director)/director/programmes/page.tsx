import { auth } from "@/lib/auth/server";
import { redirect } from "next/navigation";
import { can } from "@/lib/rbac";
import { db } from "@/lib/db";
import Link from "next/link";
import PageHeader from "@/components/ui/PageHeader";
import Breadcrumb from "@/components/ui/Breadcrumb";
import Button, { getButtonClasses } from "@/components/ui/Button";
import Select from "@/components/ui/Select";
import ProgrammesTable from "./ProgrammesTable";

export const dynamic = "force-dynamic";
export const metadata = { title: "Academic Programmes - Director" };

interface Props {
  searchParams: { status?: string; q?: string; page?: string };
}

// Map CourseStatus to a richer "approval-aware" label for the Director
// A course may have an open approval request (SUBMITTED / IN_REVIEW) for a programme change
// which we surface here.

export default async function DirectorProgrammesPage({ searchParams }: Props) {
  const session = await auth();
  if (!session?.user || !can(session.user.role, "courses.view")) redirect("/login");

  const q      = searchParams.q?.trim() ?? "";
  const status = searchParams.status ?? "";
  const page   = Math.max(1, Number(searchParams.page ?? 1));
  const take   = 30;
  const skip   = (page - 1) * take;

  const where: Record<string, unknown> = {};
  if (status === "DRAFT")     where.status = "DRAFT";
  if (status === "PUBLISHED") where.status = "PUBLISHED";
  if (status === "ARCHIVED")  where.status = "ARCHIVED";
  if (q) {
    where.OR = [
      { title:      { contains: q, mode: "insensitive" } },
      { courseCode: { contains: q, mode: "insensitive" } },
    ];
  }

  const [courses, total] = await Promise.all([
    db.course.findMany({
      where,
      orderBy: [{ status: "asc" }, { title: "asc" }],
      take,
      skip,
      select: {
        id: true, title: true, courseCode: true, status: true,
        durationMonths: true, intakeLabel: true, createdAt: true,
        tutor: { select: { name: true } },
        _count: { select: { enrolments: true, blocks: true } },
        intakes: {
          orderBy: { startDate: "desc" },
          take: 1,
          select: { label: true, isOpen: true },
        },
      },
    }),
    db.course.count({ where }),
  ]);

  const totalPages = Math.ceil(total / take);

  // Find open approval requests for these courses so we can show pending change badges
  const courseIds = courses.map((c) => c.id);
  const pendingChanges = await db.approvalRequest.findMany({
    where: {
      courseId: { in: courseIds },
      type:     { in: ["ACADEMIC_PROGRAMME_CHANGE", "COURSE_CHANGE"] },
      status:   { in: ["SUBMITTED", "IN_REVIEW"] },
    },
    select: { courseId: true, id: true, status: true, type: true, createdAt: true },
  });

  const pendingByCourse: Record<string, typeof pendingChanges> = {};
  for (const pc of pendingChanges) {
    if (!pc.courseId) continue;
    if (!pendingByCourse[pc.courseId]) pendingByCourse[pc.courseId] = [];
    pendingByCourse[pc.courseId].push(pc);
  }

  function qs(overrides: Record<string, string | number>) {
    const params = new URLSearchParams();
    if (q)      params.set("q",      q);
    if (status) params.set("status", status);
    for (const [k, v] of Object.entries(overrides)) {
      if (String(v)) params.set(k, String(v));
    }
    return `/director/programmes?${params.toString()}`;
  }

  return (
    <div className="max-w-[1200px] mx-auto px-8 py-6">
      <Breadcrumb
        items={[
          { label: "Overview", href: "/director" },
          { label: "Academic Programmes" },
        ]}
        className="mb-4"
      />

      <PageHeader
        title="Academic Programmes"
        subtitle="View and manage academic programmes"
        count={total}
        countLabel={`${total} ${total === 1 ? "programme" : "programmes"}`}
      />

      {pendingChanges.length > 0 && (
        <div className="mb-6 p-4 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg">
          <p className="text-sm text-amber-800 dark:text-amber-200">
            {pendingChanges.length} pending change{pendingChanges.length !== 1 ? "s" : ""} awaiting approval
          </p>
        </div>
      )}

      <form method="GET" className="flex gap-3 items-end mb-6">
        <input
          name="q"
          type="search"
          defaultValue={q}
          placeholder="Search title or code..."
          className="h-11 min-h-[44px] px-4 rounded-control border border-border focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary flex-1 max-w-md"
        />
        <Select name="status" defaultValue={status}>
          <option value="">All statuses</option>
          <option value="DRAFT">Draft</option>
          <option value="PUBLISHED">Published</option>
          <option value="ARCHIVED">Archived</option>
        </Select>
        <Button type="submit" variant="secondary" size="medium">Filter</Button>
        {(q || status) && (
          <Link href="/director/programmes" className={getButtonClasses({ variant: "ghost", size: "medium", className: "no-underline" })}>
            Clear
          </Link>
        )}
      </form>

      <ProgrammesTable programmes={courses} pendingByCourse={pendingByCourse} />

      {totalPages > 1 && (
        <div className="flex gap-2 justify-between mt-6">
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
