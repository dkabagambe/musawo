import { auth } from "@/lib/auth/server";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { teachingCourseWhere } from "@/lib/teaching/scope";
import { can } from "@/lib/rbac";
import { ClipboardList } from "lucide-react";
import CreateAssignmentForm from "./CreateAssignmentForm";
import FreeSubmissionsPanel from "./FreeSubmissionsPanel";
import AssignmentsList from "./AssignmentsList";
export const revalidate = 0;

export const metadata = { title: "Assignments - Teaching Portal" };

export default async function TutorAssignmentsPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");
  if (!can(session.user.role, "content.upload")) redirect("/403");

  const [assignments, courses, freeSubmissions] = await Promise.all([
    db.assignment.findMany({
      where: { course: teachingCourseWhere(session.user.id) },
      orderBy: { createdAt: "desc" },
      include: {
        course: { select: { title: true } },
        _count: { select: { submissions: true } },
        submissions: {
          where: { status: "SUBMITTED", grade: null },
          select: { id: true },
        },
      },
    }),
    db.course.findMany({
      where: teachingCourseWhere(session.user.id),
      select: { id: true, title: true },
      orderBy: { title: "asc" },
    }),
    db.freeSubmission.findMany({
      where: { course: teachingCourseWhere(session.user.id) },
      orderBy: { submittedAt: "desc" },
      include: {
        user:   { select: { name: true, studentNumber: true } },
        course: { select: { title: true } },
      },
    }),
  ]);

  const pendingGrading = assignments.reduce((s, a) => s + a.submissions.length, 0);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-primary">Assignments</h1>
          <p className="text-sm text-gray-500 mt-1">
            {pendingGrading > 0
              ? `${pendingGrading} submission${pendingGrading !== 1 ? "s" : ""} awaiting grading`
              : "All submissions graded"}
          </p>
        </div>
      </div>

      {/* Create new assignment */}
      <CreateAssignmentForm courses={courses} />

      {assignments.length === 0 ? (
        <div className="bg-white rounded-2xl border border-border p-12 text-center">
          <div className="w-14 h-14 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <ClipboardList className="w-7 h-7 text-primary/40" />
          </div>
          <p className="text-gray-500 text-sm">No assignments yet. Create one above.</p>
        </div>
      ) : (
        <AssignmentsList
          courses={courses}
          assignments={assignments.map((a) => ({
            id: a.id,
            title: a.title,
            instructions: a.instructions,
            status: a.status,
            maxPoints: a.maxPoints,
            dueDate: a.dueDate ? a.dueDate.toISOString() : null,
            courseId: a.courseId,
            courseTitle: a.course.title,
            totalSubmissions: a._count.submissions,
            pendingGrading: a.submissions.length,
          }))}
        />
      )}

      {/* Free submissions from students */}
      <FreeSubmissionsPanel
        submissions={freeSubmissions.map((s) => ({
          id: s.id,
          studentName: s.user.name,
          studentNumber: s.user.studentNumber ?? null,
          courseTitle: s.course.title,
          title: s.title,
          description: s.description,
          textBody: s.textBody,
          fileS3Key: s.fileS3Key ?? null,
          submittedAt: s.submittedAt.toISOString(),
          grade: s.grade,
          feedback: s.feedback,
          status: s.status,
        }))}
      />
    </div>
  );
}
