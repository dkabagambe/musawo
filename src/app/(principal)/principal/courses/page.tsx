import { auth } from "@/lib/auth/server";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { can } from "@/lib/rbac";
import ApprovalRequestForm from "../ApprovalRequestForm";
import Link from "next/link";
import Container from "@/components/ui/Container";
import PageHeader from "@/components/ui/PageHeader";
import DataTable from "@/components/ui/DataTable";
import Badge from "@/components/ui/Badge";
import { getButtonClasses } from "@/components/ui/Button";

export const dynamic = "force-dynamic";

export const metadata = { title: "Courses - Principal" };

export default async function PrincipalCoursesPage() {
  const session = await auth();
  if (!session?.user || !can(session.user.role, "content.approve")) redirect("/dashboard");

  const courses = await db.course.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      tutor: { select: { name: true } },
      _count: { select: { enrolments: true, blocks: true } },
    },
  });

  const STATUS_COLOURS: Record<string, string> = {
    PUBLISHED: "badge-success",
    DRAFT:     "badge-warning",
    ARCHIVED:  "badge-neutral",
  };

  const columns = [
    { key: "title", label: "Title", width: "300px" },
    { key: "instructor", label: "Instructor", width: "180px" },
    { key: "category", label: "Category", width: "140px" },
    { key: "status", label: "Status", width: "120px" },
    { key: "blocks", label: "Blocks", width: "100px", align: "center" as const },
    { key: "enrolled", label: "Enrolled", width: "100px", align: "center" as const },
    { key: "note", label: "Note", width: "160px" },
    { key: "actions", label: "Actions", align: "right" as const },
  ];

  const data = courses.map((c) => ({
    title: (
      <div>
        <div className="font-semibold text-gray-900">{c.title}</div>
        <p className="text-xs text-gray-400 mt-0.5 font-mono">/{c.slug}</p>
      </div>
    ),
    instructor: c.tutor.name,
    category: (
      <Badge variant={c.category === "PROFESSIONAL" ? "info" : "neutral"} className="text-xs">
        {c.category}
      </Badge>
    ),
    status: (
      <Badge variant={c.status === "PUBLISHED" ? "success" : c.status === "DRAFT" ? "warning" : "neutral"} className="text-xs">
        {c.status}
      </Badge>
    ),
    blocks: c._count.blocks,
    enrolled: c._count.enrolments,
    note: (
      <span className="text-xs text-gray-500 truncate block max-w-[160px]" title={c.contentNote ?? "-"}>
        {c.contentNote ?? "-"}
      </span>
    ),
    actions: (
      <Link
        href={`/principal/courses/${c.id}`}
        className={getButtonClasses({ variant: "primary", size: "sm" })}
      >
        <span>View</span>
        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
        </svg>
      </Link>
    ),
  }));

  return (
    <Container>
      <PageHeader
        title="Courses"
        subtitle="Review and approve course content"
        action={
          can(session.user.role, "courses.edit") ? (
            <ApprovalRequestForm
              type="COURSE_CHANGE"
              label="Course / Subject Change"
              description="Courses and subjects require Director approval to create or modify."
              buttonLabel="Submit course change request"
              placeholder="Describe the new course or the modification (title, content, duration, prerequisites, instructor) and the reason..."
            />
          ) : undefined
        }
      />

      <DataTable
        columns={columns}
        data={data}
        emptyMessage="No courses yet."
      />
    </Container>
  );
}
