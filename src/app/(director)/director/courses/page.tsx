import { auth } from "@/lib/auth/server";
import { redirect } from "next/navigation";
import { can } from "@/lib/rbac";
import { db } from "@/lib/db";
import Link from "next/link";
import PageHeader from "@/components/ui/PageHeader";
import Breadcrumb from "@/components/ui/Breadcrumb";
import Badge, { formatStatusText } from "@/components/ui/Badge";
import Button, { getButtonClasses } from "@/components/ui/Button";
import Select from "@/components/ui/Select";
import DataTable, { Column } from "@/components/ui/DataTable";
import EmptyState from "@/components/ui/EmptyState";
import { formatDate } from "@/lib/format";

export const dynamic = "force-dynamic";
export const metadata = { title: "Courses - Director" };

interface Props {
  searchParams: { q?: string; status?: string; page?: string };
}

export default async function DirectorCoursesPage({ searchParams }: Props) {
  const session = await auth();
  if (!session?.user || !can(session.user.role, "courses.view")) redirect("/login");

  const q      = searchParams.q?.trim() ?? "";
  const status = searchParams.status ?? "";
  const page   = Math.max(1, Number(searchParams.page ?? 1));
  const take   = 30;
  const skip   = (page - 1) * take;

  const where: Record<string, unknown> = {};
  if (status) where.status = status;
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
        durationMonths: true, durationWeeks: true, createdAt: true,
        tutor: { select: { id: true, name: true } },
        _count: { select: { enrolments: true, blocks: true, certificates: true } },
        intakes: {
          orderBy: { startDate: "desc" },
          take: 1,
          select: { label: true },
        },
      },
    }),
    db.course.count({ where }),
  ]);

  const totalPages = Math.ceil(total / take);

  // Pending change approvals
  const courseIds = courses.map((c) => c.id);
  const pendingChanges = await db.approvalRequest.findMany({
    where: {
      courseId: { in: courseIds },
      type:     { in: ["ACADEMIC_PROGRAMME_CHANGE", "COURSE_CHANGE"] },
      status:   { in: ["SUBMITTED", "IN_REVIEW"] },
    },
    select: { courseId: true, id: true, status: true },
  });
  const pendingByCourse: Record<string, string[]> = {};
  for (const pc of pendingChanges) {
    if (!pc.courseId) continue;
    if (!pendingByCourse[pc.courseId]) pendingByCourse[pc.courseId] = [];
    pendingByCourse[pc.courseId].push(pc.id);
  }

  function qs(overrides: Record<string, string | number>) {
    const params = new URLSearchParams();
    if (q)      params.set("q",      q);
    if (status) params.set("status", status);
    for (const [k, v] of Object.entries(overrides)) {
      if (String(v)) params.set(k, String(v));
    }
    return `/director/courses?${params.toString()}`;
  }

  const columns: Column<typeof courses[0]>[] = [
    {
      key: "courseCode",
      label: "Code",
      type: "text",
      width: "90px",
      render: (value) => (
        <span className="font-mono text-xs text-gray-600 dark:text-gray-400 whitespace-nowrap">
          {value || "-"}
        </span>
      ),
    },
    {
      key: "title",
      label: "Title",
      type: "name",
      render: (value, row) => (
        <Link
          href={`/director/courses/${row.id}`}
          className="font-semibold text-primary hover:underline no-underline"
        >
          {value}
        </Link>
      ),
    },
    {
      key: "tutor",
      label: "Lead Instructor",
      type: "text",
      render: (value) => (
        <span className="text-sm text-gray-600 dark:text-gray-400">
          {value?.name || "-"}
        </span>
      ),
    },
    {
      key: "_count",
      label: "Enrolments",
      type: "text",
      width: "110px",
      align: "right",
      render: (value) => (
        <span className="text-sm font-semibold text-gray-900 dark:text-gray-100 whitespace-nowrap tabular-nums">
          {value?.enrolments || 0}
        </span>
      ),
    },
    {
      key: "_count",
      label: "Certificates",
      type: "text",
      width: "110px",
      align: "right",
      render: (value) => (
        <span className="text-sm font-semibold text-gray-900 dark:text-gray-100 whitespace-nowrap tabular-nums">
          {value?.certificates || 0}
        </span>
      ),
    },
    {
      key: "status",
      label: "Status",
      type: "status",
      width: "120px",
      render: (value) => {
        const variant = value === "PUBLISHED" ? "success" : value === "DRAFT" ? "warning" : "danger";
        return <Badge variant={variant}>{formatStatusText(value)}</Badge>;
      },
    },
    {
      key: "id",
      label: "Pending Change",
      type: "text",
      width: "140px",
      render: (value, row) => {
        const pending = pendingByCourse[value] ?? [];
        return pending.length > 0 ? (
          <Link
            href={`/director/approvals/${pending[0]}`}
            className="text-xs text-amber-600 hover:underline no-underline whitespace-nowrap"
          >
            Review
          </Link>
        ) : (
          <span className="text-xs text-gray-400">None</span>
        );
      },
    },
  ];

  return (
    <div className="max-w-[1200px] mx-auto px-8 py-6">
      <Breadcrumb
        items={[
          { label: "Overview", href: "/director" },
          { label: "Courses" },
        ]}
        className="mb-4"
      />

      <PageHeader
        title="Courses"
        subtitle="Read-only view of academic programmes"
        count={total}
        countLabel={`${total} ${total === 1 ? "course" : "courses"}`}
      />

      {pendingChanges.length > 0 && (
        <div className="mb-6 p-4 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg">
          <p className="text-sm text-amber-800 dark:text-amber-200">
            {pendingChanges.length} pending approval{pendingChanges.length !== 1 ? "s" : ""}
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
          <Link href="/director/courses" className={getButtonClasses({ variant: "ghost", size: "medium", className: "no-underline" })}>
            Clear
          </Link>
        )}
      </form>

      <DataTable
        columns={columns}
        data={courses}
        keyField="id"
        emptyMessage="No courses found."
      />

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
