import { auth } from "@/lib/auth/server";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { can } from "@/lib/rbac";
import Link from "next/link";
import Container from "@/components/ui/Container";
import PageHeader from "@/components/ui/PageHeader";
import DataTable from "@/components/ui/DataTable";
import Badge from "@/components/ui/Badge";
import { getButtonClasses } from "@/components/ui/Button";
import ToggleStatusButton from "./ToggleStatusButton";

export const dynamic = "force-dynamic";

export const metadata = { title: "Courses - Admin" };

export default async function AdminCoursesPage() {
  const session = await auth();
  // Principal+ manages course records; Admin (operations) is read-only elsewhere
  if (!session?.user || !can(session.user.role, "courses.create"))
    redirect("/403");

  const courses = await db.course.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      tutor: { select: { name: true } },
      _count: { select: { enrolments: true, blocks: true } },
      blocks: { select: { _count: { select: { lessons: true } } } },
    },
  });

  const columns = [
    { key: "title", label: "Title", width: "280px" },
    { key: "tutor", label: "Tutor", width: "160px" },
    { key: "status", label: "Status", width: "110px", align: "center" as const },
    { key: "blocks", label: "Blocks", width: "80px", align: "center" as const },
    { key: "lessons", label: "Lessons", width: "80px", align: "center" as const },
    { key: "enrolled", label: "Enrolled", width: "90px", align: "center" as const },
    { key: "actions", label: "Actions", type: "actions" as const, align: "right" as const },
  ];

  const data = courses.map((c) => {
    const totalLessons = c.blocks.reduce((s, b) => s + b._count.lessons, 0);
    
    return {
      title: (
        <div className="min-w-0">
          <p className="font-bold text-gray-900 dark:text-gray-100 leading-tight line-clamp-2">
            {c.title}
          </p>
          <p className="text-xs text-gray-500 dark:text-gray-400 font-mono mt-1 truncate">
            {c.slug}
          </p>
        </div>
      ),
      tutor: (
        <span className="text-sm text-gray-700 dark:text-gray-300">
          {c.tutor.name}
        </span>
      ),
      status: (
        <Badge 
          variant={c.status === "PUBLISHED" ? "success" : c.status === "DRAFT" ? "warning" : "danger"}
          className="text-xs"
        >
          {c.status === "PUBLISHED" ? "Published" : c.status === "DRAFT" ? "Draft" : "Archived"}
        </Badge>
      ),
      blocks: <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">{c._count.blocks}</span>,
      lessons: <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">{totalLessons}</span>,
      enrolled: <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">{c._count.enrolments}</span>,
      actions: (
        <div className="flex justify-end items-center gap-2">
          <Link
            href={`/courses/${c.slug}`}
            target="_blank"
            className={getButtonClasses({ variant: "primary", size: "small" })}
          >
            View
          </Link>
          <ToggleStatusButton
            courseId={c.id}
            currentStatus={c.status}
          />
        </div>
      ),
    };
  });

  return (
    <div className="portal-content">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between gap-5">
          <div className="min-w-0">
            <h1 className="text-2xl font-semibold text-portal-text leading-tight mb-2">Courses</h1>
            <p className="text-sm text-portal-muted">
              Manage course catalog, content, and enrollments • <span className="font-semibold text-portal-text">{courses.length}</span> total
            </p>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4 mb-8">
        <div className="bg-white rounded-xl border border-portal-card-border p-5 hover:shadow-md hover:border-portal-sidebar transition-all">
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <p className="text-sm font-medium text-portal-muted mb-1">Total Courses</p>
              <p className="text-3xl font-bold text-portal-sidebar">{courses.length}</p>
            </div>
            <div className="p-3 bg-portal-primary-light rounded-xl">
              <svg className="h-8 w-8 text-portal-sidebar" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
              </svg>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-xl border border-portal-card-border p-5 hover:shadow-md hover:border-portal-sidebar transition-all">
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <p className="text-sm font-medium text-portal-muted mb-1">Published</p>
              <p className="text-3xl font-bold text-green-600">
                {courses.filter(c => c.status === "PUBLISHED").length}
              </p>
            </div>
            <div className="p-3 bg-green-50 rounded-xl">
              <svg className="h-8 w-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-xl border border-portal-card-border p-5 hover:shadow-md hover:border-portal-sidebar transition-all">
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <p className="text-sm font-medium text-portal-muted mb-1">Total Enrollments</p>
              <p className="text-3xl font-bold text-blue-600">
                {courses.reduce((sum, c) => sum + c._count.enrolments, 0)}
              </p>
            </div>
            <div className="p-3 bg-blue-50 rounded-xl">
              <svg className="h-8 w-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-xl border border-portal-card-border p-5 hover:shadow-md hover:border-portal-sidebar transition-all">
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <p className="text-sm font-medium text-portal-muted mb-1">Total Lessons</p>
              <p className="text-3xl font-bold text-purple-600">
                {courses.reduce((sum, c) => sum + c.blocks.reduce((s, b) => s + b._count.lessons, 0), 0)}
              </p>
            </div>
            <div className="p-3 bg-purple-50 rounded-xl">
              <svg className="h-8 w-8 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
            </div>
          </div>
        </div>
      </div>

      {/* Courses Table */}
      {courses.length === 0 ? (
        <div className="bg-white rounded-xl border border-portal-card-border p-16 text-center shadow-sm">
          <div className="text-6xl mb-4">📚</div>
          <h3 className="text-lg font-semibold text-portal-text mb-2">No Courses Yet</h3>
          <p className="text-sm text-portal-muted">
            Get started by creating your first course
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-portal-card-border overflow-hidden shadow-sm">
          <DataTable
            columns={columns}
            data={data}
            emptyMessage="No courses yet."
          />
        </div>
      )}
    </div>
  );
}

