import { auth } from "@/lib/auth/server";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { can } from "@/lib/rbac";
import ApprovalRequestForm from "../ApprovalRequestForm";
import PageHeader from "@/components/ui/PageHeader";
import Breadcrumb from "@/components/ui/Breadcrumb";
import CoursesTable from "./CoursesTable";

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

  return (
    <div className="max-w-[1200px] mx-auto px-8 py-6">
      <Breadcrumb
        items={[
          { label: "Academic", href: "/principal" },
          { label: "Courses" },
        ]}
        className="mb-4"
      />

      <PageHeader
        title="Courses"
        subtitle="Review and approve course content"
        count={courses.length}
        countLabel={`${courses.length} ${courses.length === 1 ? "course" : "courses"}`}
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

      <CoursesTable courses={courses} />
    </div>
  );
}
