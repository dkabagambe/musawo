import { auth } from "@/lib/auth/server";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { teachingCourseWhere } from "@/lib/teaching/scope";
import { can } from "@/lib/rbac";
import PageHeader from "@/components/ui/PageHeader";
import Container from "@/components/ui/Container";
import EmptyState from "@/components/ui/EmptyState";
import { 
  ClipboardList, 
  AlertCircle, 
  Video, 
  CheckCircle2,
  Clock,
  AlertTriangle,
} from "lucide-react";
import Link from "next/link";
import { routes } from "@/lib/routes";

export const metadata = { title: "Tasks - Instructor Portal" };
export const dynamic = "force-dynamic";

function fmtDate(date: Date): string {
  return new Intl.DateTimeFormat("en-GB", {
    weekday: "short",
    day: "2-digit",
    month: "short",
    timeZone: "Africa/Kampala",
  })
    .format(date)
    .replace(",", "");
}

type Task = {
  id: string;
  title: string;
  dueDate: Date | null;
  status: "pending" | "urgent" | "completed";
  priority: "high" | "medium" | "low";
  type: "exam_review" | "attendance" | "recording" | "general";
  href: string;
  count?: number;
};

export default async function TutorTasksPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");
  if (!can(session.user.role, "exams.mark")) redirect("/403");

  const userId = session.user.id;
  const teachingWhere = teachingCourseWhere(userId);

  // Gather all tasks
  const [pendingReviews, pendingRecordings, pendingAttendance, upcomingExams] = await Promise.all([
    db.examAttempt.findMany({
      where: { 
        status: "SUBMITTED", 
        exam: { course: teachingWhere } 
      },
      orderBy: { submittedAt: "asc" },
      include: {
        exam: { select: { title: true } },
        user: { select: { name: true, studentNumber: true } },
      },
    }),
    db.liveClass.findMany({
      where: {
        status: "COMPLETED",
        recordingEnabled: true,
        recordingStatus: "PENDING",
        course: teachingWhere,
      },
      orderBy: { scheduledAt: "desc" },
      include: { course: { select: { title: true } } },
    }),
    db.liveClass.findMany({
      where: {
        status: "COMPLETED",
        course: teachingWhere,
        OR: [
          { attendance: { none: {} } },
          { attendance: { some: { OR: [{ startMark: null }, { endMark: null }] } } },
        ],
      },
      orderBy: { scheduledAt: "desc" },
      include: { course: { select: { title: true } } },
    }),
    db.exam.findMany({
      where: {
        course: teachingWhere,
        status: "PUBLISHED",
        startWindowAt: { gte: new Date(), lte: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) },
      },
      orderBy: { startWindowAt: "asc" },
      include: { course: { select: { title: true } } },
    }),
  ]);

  // Build tasks list
  const tasks: Task[] = [];

  // Exam reviews
  if (pendingReviews.length > 0) {
    const oldestSubmission = pendingReviews[0]?.submittedAt;
    const daysAgo = oldestSubmission 
      ? Math.floor((Date.now() - oldestSubmission.getTime()) / (24 * 60 * 60 * 1000))
      : 0;
    tasks.push({
      id: "exam-reviews",
      title: `Review ${pendingReviews.length} exam submission${pendingReviews.length !== 1 ? "s" : ""}`,
      dueDate: oldestSubmission,
      status: daysAgo > 3 ? "urgent" : "pending",
      priority: daysAgo > 3 ? "high" : "medium",
      type: "exam_review",
      href: routes.tutor.exams(),
      count: pendingReviews.length,
    });
  }

  // Attendance
  if (pendingAttendance.length > 0) {
    const oldestClass = pendingAttendance[0]?.scheduledAt;
    const daysAgo = oldestClass 
      ? Math.floor((Date.now() - oldestClass.getTime()) / (24 * 60 * 60 * 1000))
      : 0;
    tasks.push({
      id: "attendance",
      title: `Submit attendance for ${pendingAttendance.length} completed class${pendingAttendance.length !== 1 ? "es" : ""}`,
      dueDate: oldestClass,
      status: daysAgo > 2 ? "urgent" : "pending",
      priority: daysAgo > 2 ? "high" : "medium",
      type: "attendance",
      href: routes.tutor.attendance(),
      count: pendingAttendance.length,
    });
  }

  // Recordings
  if (pendingRecordings.length > 0) {
    tasks.push({
      id: "recordings",
      title: `Upload ${pendingRecordings.length} pending recording${pendingRecordings.length !== 1 ? "s" : ""}`,
      dueDate: pendingRecordings[0]?.scheduledAt ?? null,
      status: "pending",
      priority: "low",
      type: "recording",
      href: routes.tutor.classes(),
      count: pendingRecordings.length,
    });
  }

  // Upcoming exams (informational)
  upcomingExams.forEach((exam) => {
    tasks.push({
      id: `exam-${exam.id}`,
      title: `Upcoming exam: ${exam.title}`,
      dueDate: exam.startWindowAt,
      status: "pending",
      priority: "low",
      type: "general",
      href: routes.tutor.exam(exam.id),
    });
  });

  // Sort: urgent first, then by due date, then by priority
  const sortedTasks = tasks.sort((a, b) => {
    if (a.status === "urgent" && b.status !== "urgent") return -1;
    if (b.status === "urgent" && a.status !== "urgent") return 1;
    if (a.dueDate && b.dueDate) {
      return a.dueDate.getTime() - b.dueDate.getTime();
    }
    if (a.dueDate && !b.dueDate) return -1;
    if (!a.dueDate && b.dueDate) return 1;
    const priorityOrder = { high: 0, medium: 1, low: 2 };
    return priorityOrder[a.priority] - priorityOrder[b.priority];
  });

  const urgentCount = tasks.filter(t => t.status === "urgent").length;
  const pendingCount = tasks.filter(t => t.status === "pending").length;

  return (
    <Container>
      <PageHeader
        title="Tasks"
        subtitle={
          urgentCount > 0
            ? `${urgentCount} urgent task${urgentCount !== 1 ? "s" : ""} requiring attention`
            : pendingCount > 0
            ? `${pendingCount} task${pendingCount !== 1 ? "s" : ""} pending`
            : "All caught up!"
        }
        count={tasks.length}
      />

      {tasks.length === 0 ? (
        <EmptyState
          icon={<CheckCircle2 className="w-16 h-16 text-green-600" />}
          title="All caught up!"
          description="You have no pending tasks at the moment. Great work!"
        />
      ) : (
        <div className="space-y-4">
          {sortedTasks.map((task) => (
            <Link
              key={task.id}
              href={task.href}
              className="block bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-4 hover:shadow-md hover:border-primary transition-all"
            >
              <div className="flex items-start gap-4">
                {/* Icon */}
                <div
                  className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center ${
                    task.status === "urgent"
                      ? "bg-red-100 dark:bg-red-900/20 text-red-600 dark:text-red-400"
                      : task.priority === "high"
                      ? "bg-orange-100 dark:bg-orange-900/20 text-orange-600 dark:text-orange-400"
                      : task.priority === "medium"
                      ? "bg-blue-100 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400"
                      : "bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400"
                  }`}
                >
                  {task.type === "exam_review" && <ClipboardList className="w-5 h-5" />}
                  {task.type === "attendance" && <CheckCircle2 className="w-5 h-5" />}
                  {task.type === "recording" && <Video className="w-5 h-5" />}
                  {task.type === "general" && <Clock className="w-5 h-5" />}
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <h3 className="text-base font-semibold text-gray-900 dark:text-gray-100">
                        {task.title}
                      </h3>
                      {task.dueDate && (
                        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                          <Clock className="w-4 h-4 inline mr-1" />
                          {fmtDate(task.dueDate)}
                        </p>
                      )}
                    </div>

                    {/* Status Badge */}
                    <div className="flex-shrink-0">
                      {task.status === "urgent" && (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 dark:bg-red-900/20 text-red-800 dark:text-red-300">
                          <AlertTriangle className="w-3 h-3 mr-1" />
                          Urgent
                        </span>
                      )}
                      {task.status === "pending" && task.priority === "high" && (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-orange-100 dark:bg-orange-900/20 text-orange-800 dark:text-orange-300">
                          High Priority
                        </span>
                      )}
                      {task.status === "pending" && task.priority === "medium" && (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 dark:bg-blue-900/20 text-blue-800 dark:text-blue-300">
                          Medium
                        </span>
                      )}
                      {task.status === "pending" && task.priority === "low" && (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-300">
                          Low Priority
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </Container>
  );
}
