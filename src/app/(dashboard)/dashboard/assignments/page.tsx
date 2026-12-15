import { auth } from "@/lib/auth/server";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import Link from "next/link";
import { FileText, Clock, CheckCircle2, AlertCircle, BookOpen } from "lucide-react";
import AssignmentsClient from "./AssignmentsClient";
import PageHeader from "@/components/ui/PageHeader";
import Container from "@/components/ui/Container";
import Badge from "@/components/ui/Badge";
import EmptyState from "@/components/ui/EmptyState";
import { getButtonClasses } from "@/components/ui/Button";
export const dynamic = "force-dynamic";

export const metadata = { title: "Assignments - Musawo Training Center" };

export default async function AssignmentsPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const enrolments = await db.enrolment.findMany({
    where: {
      userId: session.user.id,
      status: { in: ["ACTIVE", "COMPLETED", "PARTIALLY_PAID"] },
    },
    select: { courseId: true, course: { select: { id: true, title: true } } },
  });
  const courseIds = enrolments.map((e) => e.courseId);
  const courses   = enrolments.map((e) => ({ id: e.courseId, title: e.course.title }));

  const [assignments, freeSubmissions] = await Promise.all([
    db.assignment.findMany({
      where: { courseId: { in: courseIds }, status: "PUBLISHED" },
      orderBy: { dueDate: "asc" },
      include: {
        course: { select: { title: true, slug: true } },
        tutor:  { select: { name: true } },
        submissions: {
          where: { userId: session.user.id },
          select: { id: true, status: true, grade: true, feedback: true, submittedAt: true },
        },
      },
    }),
    db.freeSubmission.findMany({
      where: { userId: session.user.id },
      orderBy: { submittedAt: "desc" },
      include: { course: { select: { title: true } } },
    }),
  ]);

  const now       = new Date();
  const overdue   = assignments.filter((a) => a.dueDate != null && a.dueDate < now && !a.submissions[0]);
  const pending   = assignments.filter((a) => (a.dueDate == null || a.dueDate >= now) && !a.submissions[0]);
  const submitted = assignments.filter((a) => !!a.submissions[0]);

  const formalList = (
    <>
      {assignments.length === 0 && freeSubmissions.length === 0 && (
        <EmptyState
          icon={<FileText className="w-16 h-16" />}
          title="No assignments yet"
          description="Your tutor hasn't posted any assignments yet"
        />
      )}

      {overdue.length > 0 && (
        <section>
          <h2 className="flex items-center gap-2 text-sm font-bold text-red-600 dark:text-red-400 mb-4">
            <AlertCircle className="w-4 h-4" />
            Overdue ({overdue.length})
          </h2>
          <div className="space-y-3">
            {overdue.map((a) => <AssignmentCard key={a.id} a={a} overdue />)}
          </div>
        </section>
      )}

      {pending.length > 0 && (
        <section>
          <h2 className="flex items-center gap-2 text-sm font-bold text-gray-900 dark:text-gray-100 mb-4">
            <Clock className="w-4 h-4" />
            To do ({pending.length})
          </h2>
          <div className="space-y-3">
            {pending.map((a) => <AssignmentCard key={a.id} a={a} overdue={false} />)}
          </div>
        </section>
      )}

      {submitted.length > 0 && (
        <section>
          <h2 className="flex items-center gap-2 text-sm font-bold text-green-600 dark:text-green-400 mb-4">
            <CheckCircle2 className="w-4 h-4" />
            Submitted ({submitted.length})
          </h2>
          <div className="space-y-3">
            {submitted.map((a) => <AssignmentCard key={a.id} a={a} overdue={false} />)}
          </div>
        </section>
      )}
    </>
  );

  return (
    <AssignmentsClient
      courses={courses}
      freeSubmissions={freeSubmissions.map((s) => ({
        id: s.id,
        title: s.title,
        description: s.description,
        submittedAt: s.submittedAt.toISOString(),
        status: s.status,
        grade: s.grade,
        course: { title: s.course.title },
      }))}
    >
      {formalList}
    </AssignmentsClient>
  );
}

type AsgWithRelations = Awaited<
  ReturnType<typeof db.assignment.findMany<{
    include: {
      course: { select: { title: true; slug: true } };
      tutor:  { select: { name: true } };
      submissions: { where: { userId: string }; select: { id: true; status: true; grade: true; feedback: true; submittedAt: true } };
    };
  }>>
>[number];

function AssignmentCard({ a, overdue }: { a: AsgWithRelations; overdue: boolean }) {
  const sub = a.submissions[0] ?? null;
  const dueDateStr = a.dueDate
    ? new Date(a.dueDate).toLocaleDateString("en-US", { day: "numeric", month: "short", year: "numeric" })
    : "No deadline";

  return (
    <div className={`bg-white dark:bg-gray-900 rounded-xl border p-5 ${
      overdue ? "border-red-500/40" : "border-gray-200 dark:border-gray-800"
    }`}>
      <div className="flex items-start justify-between gap-3 mb-2">
        <div className="flex-1 min-w-0">
          <p className="text-xs text-gray-500 flex items-center gap-1 mb-1">
            <BookOpen className="w-3 h-3" />
            {a.course.title} · {a.tutor.name}
          </p>
          <h3 className="font-bold text-gray-900 dark:text-gray-100 leading-snug">{a.title}</h3>
        </div>
        {sub ? (
          sub.grade != null ? (
            <Badge variant="success">Graded {sub.grade}/{a.maxPoints}</Badge>
          ) : (
            <Badge variant="info">Submitted</Badge>
          )
        ) : overdue ? (
          <Badge variant="danger">Overdue</Badge>
        ) : (
          <Badge variant="warning">Pending</Badge>
        )}
      </div>

      <p className="text-sm text-gray-600 dark:text-gray-400 mb-3 line-clamp-2">{a.instructions}</p>

      <div className="flex items-center justify-between flex-wrap gap-2 mb-3">
        <span className={`text-xs font-medium flex items-center gap-1 ${
          overdue ? "text-red-600" : "text-gray-500"
        }`}>
          <Clock className="w-3 h-3" />
          Due {dueDateStr}
        </span>
        <span className="text-xs text-gray-500">{a.maxPoints} pts</span>
      </div>

      {sub?.feedback && (
        <div className="mt-3 pt-3 border-t border-gray-200 dark:border-gray-800">
          <p className="text-xs text-gray-600 dark:text-gray-400 italic">"{sub.feedback}"</p>
        </div>
      )}

      {!sub && (
        <div className="mt-4">
          <Link 
            href={`/dashboard/assignments/${a.id}`} 
            className={getButtonClasses({ variant: "primary", size: "small" }) + " no-underline"}
          >
            Submit assignment
          </Link>
        </div>
      )}
    </div>
  );
}
