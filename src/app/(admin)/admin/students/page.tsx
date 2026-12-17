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
    <div className="portal-content">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5 mb-8">
        <div className="min-w-0">
          <h1 className="text-2xl font-semibold text-portal-text leading-tight mb-2">Students</h1>
          <p className="text-sm text-portal-muted">
            Manage student records, enrollments, and academic progress • <span className="font-semibold text-portal-text">{total}</span> total
          </p>
        </div>
        <div className="flex gap-3 flex-wrap">
          <Link
            href="/admin/students/import"
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-white border border-portal-card-border text-portal-text rounded-lg hover:bg-portal-primary-light hover:border-portal-sidebar transition-all font-medium text-sm shadow-sm"
          >
            <Upload className="w-4 h-4" />
            <span>Import CSV</span>
          </Link>
          <Link
            href="/admin/students/create"
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-portal-sidebar text-white rounded-lg hover:bg-portal-primary-dark transition-all font-semibold text-sm shadow-sm"
          >
            <Plus className="w-4 h-4" />
            <span>Register Student</span>
          </Link>
        </div>
      </div>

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
        <div className="bg-white rounded-xl border border-portal-card-border p-16 text-center">
          <div className="text-6xl mb-4">📚</div>
          <h3 className="text-lg font-semibold text-portal-text mb-2">
            {search || courseFilter || intakeFilter || statusFilter ? "No Students Found" : "No Students Yet"}
          </h3>
          <p className="text-sm text-portal-muted mb-8">
            {search || courseFilter || intakeFilter || statusFilter
              ? "No students match your current filters. Try adjusting your search criteria."
              : "Get started by registering your first student."}
          </p>
          {(search || courseFilter || intakeFilter || statusFilter) ? (
            <Link
              href="/admin/students"
              className="inline-flex items-center px-6 py-2.5 bg-white border border-portal-card-border text-portal-text rounded-lg hover:bg-portal-primary-light hover:border-portal-sidebar transition-all font-medium"
            >
              Clear All Filters
            </Link>
          ) : (
            <Link
              href="/admin/students/create"
              className="inline-flex items-center gap-2 px-6 py-2.5 bg-portal-sidebar text-white rounded-lg hover:bg-portal-primary-dark transition-all font-semibold shadow-sm"
            >
              <Plus className="w-5 h-5" />
              <span>Register First Student</span>
            </Link>
          )}
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-portal-card-border overflow-hidden shadow-sm">
          <DataTable
            columns={columns}
            data={data}
          />
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="bg-white rounded-xl border border-portal-card-border px-6 py-4 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <p className="text-sm text-portal-muted">
              Showing page <span className="font-semibold text-portal-text">{page}</span> of{" "}
              <span className="font-semibold text-portal-text">{totalPages}</span> • <span className="font-semibold text-portal-text">{total}</span> total students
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
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-white border border-portal-card-border text-portal-text rounded-lg hover:bg-portal-primary-light hover:border-portal-sidebar transition-all font-medium text-sm"
                >
                  <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                  </svg>
                  <span>Previous</span>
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
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-portal-sidebar text-white rounded-lg hover:bg-portal-primary-dark transition-all font-semibold text-sm shadow-sm"
                >
                  <span>Next</span>
                  <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </Link>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
