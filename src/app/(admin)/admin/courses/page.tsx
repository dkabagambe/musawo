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
    <Container>
      <PageHeader title="Courses" />

      <DataTable
        columns={columns}
        data={data}
        emptyMessage="No courses yet."
      />
    </Container>
  );
}

