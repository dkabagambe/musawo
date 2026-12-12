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
    { key: "title", label: "Title", width: "300px" },
    { key: "tutor", label: "Tutor", width: "180px" },
    { key: "status", label: "Status", width: "120px" },
    { key: "blocks", label: "Blocks", width: "100px", align: "center" as const },
    { key: "lessons", label: "Lessons", width: "100px", align: "center" as const },
    { key: "enrolled", label: "Enrolled", width: "100px", align: "center" as const },
    { key: "actions", label: "Actions", align: "right" as const },
  ];

  const data = courses.map((c) => {
    const totalLessons = c.blocks.reduce((s, b) => s + b._count.lessons, 0);
    
    return {
      title: (
        <div>
          <p className="truncate font-semibold text-gray-900 max-w-xs">{c.title}</p>
          <p className="text-xs text-gray-400 font-mono mt-0.5">{c.slug}</p>
        </div>
      ),
      tutor: c.tutor.name,
      status: (
        <Badge 
          variant={c.status === "PUBLISHED" ? "success" : c.status === "DRAFT" ? "warning" : "danger"}
          className="text-xs"
        >
          {c.status === "PUBLISHED" ? "Published" : c.status === "DRAFT" ? "Draft" : "Archived"}
        </Badge>
      ),
      blocks: c._count.blocks,
      lessons: totalLessons,
      enrolled: c._count.enrolments,
      actions: (
        <div className="flex justify-end items-center gap-2">
          <Link
            href={`/courses/${c.slug}`}
            target="_blank"
            className={getButtonClasses({ variant: "primary", size: "small" })}
          >
            <span>View</span>
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
            </svg>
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

