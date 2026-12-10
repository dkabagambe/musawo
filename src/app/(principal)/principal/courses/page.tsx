import { auth } from "@/lib/auth/server";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { can } from "@/lib/rbac";
import ApprovalRequestForm from "../ApprovalRequestForm";
import Container from "@/components/ui/Container";
import PageHeader from "@/components/ui/PageHeader";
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

      <CoursesTable courses={courses} />
    </Container>
  );
}
