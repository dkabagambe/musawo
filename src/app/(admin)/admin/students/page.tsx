import { auth } from "@/lib/auth/server";
import { redirect } from "next/navigation";
import { can } from "@/lib/rbac";
import { db } from "@/lib/db";
import Link from "next/link";
import { Plus, Upload } from "lucide-react";
import PageHeader from "@/components/ui/PageHeader";
import DataTable, { Column } from "@/components/ui/DataTable";
import { StatusBadge } from "@/components/ui/Badge";
import { getButtonClasses } from "@/components/ui/Button";
import { formatDate, formatStudentNumber } from "@/lib/format";
import { ChevronRight } from "lucide-react";
import StudentFilters from "./StudentFilters";

export const metadata = { title: "Students - Admin" };
export const dynamic = "force-dynamic";

interface Props {
  searchParams: {
    search?: string;
    course?: string;
    intake?: string;
    status?: string;
    page?: string;
  };
}

export default async function AdminStudentsPage({ searchParams }: Props) {
  const session = await auth();
  if (!session?.user || !can(session.user.role, "students.view"))
    redirect("/403");

  const search = searchParams.search ?? "";
  const courseFilter = searchParams.course ?? "";
  const intakeFilter = searchParams.intake ?? "";
  const statusFilter = searchParams.status ?? "";
  const page = Math.max(1, Number(searchParams.page ?? 1));
  const take = 30;
  const skip = (page - 1) * take;

  // Build where clause
  const where: any = { role: "STUDENT" };
  
  if (search) {
    where.OR = [
      { name: { contains: search, mode: "insensitive" } },
      { email: { contains: search, mode: "insensitive" } },
      { studentNumber: { contains: search, mode: "insensitive" } },
    ];
  }
  
  if (statusFilter) {
    where.status = statusFilter;
  }

  // Handle course and intake filters via enrolments
  if (courseFilter || intakeFilter) {
    where.enrolments = {
      some: {
        ...(courseFilter ? { courseId: courseFilter } : {}),
        ...(intakeFilter ? { intakeId: intakeFilter } : {}),
      },
    };
  }

  const [students, total, courses, intakes] = await Promise.all([
    db.user.findMany({
      where,
      include: {
        enrolments: {
          take: 1,
          include: {
            course: { select: { title: true, courseCode: true } },
            intake: { select: { label: true } },
          },
          orderBy: { createdAt: "desc" },
        },
      },
      orderBy: { createdAt: "desc" },
      take,
      skip,
    }),
    db.user.count({ where }),
    db.course.findMany({
      where: { status: "PUBLISHED" },
      select: { id: true, title: true, courseCode: true },
      orderBy: { title: "asc" },
    }),
    db.intake.findMany({
      where: { isOpen: true },
      select: { id: true, label: true },
      orderBy: { startDate: "desc" },
    }),
  ]);

  const totalPages = Math.ceil(total / take);

  const columns: Column[] = [
    { key: "name", label: "Name", width: "220px" },
    { key: "studentNumber", label: "Registration No.", width: "160px" },
    { key: "email", label: "Email", width: "240px" },
    { key: "course", label: "Course", width: "200px" },
    { key: "status", label: "Status", width: "140px" },
    { key: "actions", label: "Actions", align: "right" },
  ];

  const data = students.map((student) => {
    const enrolment = student.enrolments[0];
    return {
      name: student.name,
      studentNumber: (
        <span className="font-mono text-xs whitespace-nowrap">
          {formatStudentNumber(student.studentNumber)}
        </span>
      ),
      email: (
        <span className="truncate block max-w-[240px]" title={student.email ?? undefined}>
          {student.email}
        </span>
      ),
      course: enrolment
        ? `${enrolment.course.title}${enrolment.intake ? ` - ${enrolment.intake.label}` : ''}`
        : "Not enrolled",
      status: <StatusBadge status={student.status} />,
      actions: (
        <Link
          href={`/admin/students/${student.id}`}
          className={getButtonClasses({ variant: "primary", size: "small" })}
        >
          <span>View</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </Link>
      ),
    };
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Students"
        count={total}
        action={
          <div className="flex gap-2 flex-wrap">
            <Link
              href="/admin/students/import"
              className={getButtonClasses({ variant: "secondary", size: "medium" })}
            >
              <Upload className="w-4 h-4" />
              Import CSV
            </Link>
            <Link
              href="/admin/students/create"
              className={getButtonClasses({ variant: "primary", size: "medium" })}
            >
              <Plus className="w-4 h-4" />
              Register Student
            </Link>
          </div>
        }
      />

      {/* Filters */}
      <StudentFilters
        courses={courses}
        intakes={intakes}
        currentSearch={search}
        currentCourse={courseFilter}
        currentIntake={intakeFilter}
        currentStatus={statusFilter}
      />

      {/* Students list */}
      {students.length === 0 ? (
        <div className="card text-center py-16">
          <p className="text-3xl mb-3" aria-hidden="true">📚</p>
          <p className="text-gray-500 text-sm">
            {search || courseFilter || intakeFilter || statusFilter
              ? "No students match your filters."
              : "No students found."}
          </p>
          {(search || courseFilter || intakeFilter || statusFilter) && (
            <Link
              href="/admin/students"
              className="btn-outline text-sm mt-4 inline-block"
            >
              Clear filters
            </Link>
          )}
        </div>
      ) : (
        <DataTable
          columns={columns}
          data={data}
        />
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-between items-center">
          <p className="text-xs text-gray-400">
            Page {page} of {totalPages} ({total} total)
          </p>
          <div className="flex gap-2">
            {page > 1 && (
              <Link
                href={`/admin/students?${new URLSearchParams({
                  ...(search ? { search } : {}),
                  ...(courseFilter ? { course: courseFilter } : {}),
                  ...(intakeFilter ? { intake: intakeFilter } : {}),
                  ...(statusFilter ? { status: statusFilter } : {}),
                  page: (page - 1).toString(),
                }).toString()}`}
                className="btn-outline text-xs px-3 py-1.5 no-underline"
              >
                Previous
              </Link>
            )}
            {page < totalPages && (
              <Link
                href={`/admin/students?${new URLSearchParams({
                  ...(search ? { search } : {}),
                  ...(courseFilter ? { course: courseFilter } : {}),
                  ...(intakeFilter ? { intake: intakeFilter } : {}),
                  ...(statusFilter ? { status: statusFilter } : {}),
                  page: (page + 1).toString(),
                }).toString()}`}
                className="btn-primary text-xs px-3 py-1.5 no-underline"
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
