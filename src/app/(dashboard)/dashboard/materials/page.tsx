import { auth } from "@/lib/auth/server";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import Link from "next/link";
import { BookOpen, FileText, Video, Lock } from "lucide-react";
import { getAccessLevel } from "@/lib/enrolment/access";
import PageHeader from "@/components/ui/PageHeader";
import Container from "@/components/ui/Container";
import EmptyState from "@/components/ui/EmptyState";
import { getButtonClasses } from "@/components/ui/Button";
export const dynamic = "force-dynamic";


export const metadata = { title: "Learning Materials - Student" };

export default async function StudentMaterialsPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const enrolments = await db.enrolment.findMany({
    where: { userId: session.user.id, status: { in: ["ACTIVE", "PARTIALLY_PAID", "COMPLETED", "PENDING_PAYMENT", "OVERDUE"] } },
    include: {
      course: {
        select: {
          id: true,
          title: true,
          slug: true,
          blocks: {
            orderBy: { order: "asc" },
            select: {
              id: true,
              title: true,
              order: true,
              lessons: {
                orderBy: { order: "asc" },
                select: {
                  id: true,
                  title: true,
                  type: true,
                  durationSec: true,
                  isFree: true,
                  notesS3Key: true,
                  bunnyVideoId: true,
                },
              },
            },
          },
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  const accessible = enrolments.filter((e) =>
    getAccessLevel({
      status: e.status,
      paidPercent: e.paidPercent ?? 0,
      provisionalUntil: e.provisionalUntil,
      graceUntil: e.graceUntil,
      overdueSince: e.overdueSince,
    }) !== "NONE"
  );

  const TYPE_ICON: Record<string, React.ReactNode> = {
    VIDEO: <Video className="w-4 h-4 text-primary" />,
    NOTES: <FileText className="w-4 h-4 text-accent" />,
  };

  return (
    <Container maxWidth="wide">
      <PageHeader
        title="Learning Materials"
        subtitle="All materials are read or watched inside the platform. Downloads are not available."
        count={accessible.length}
        countLabel={`${accessible.length} courses`}
      />

      {accessible.length === 0 ? (
        <EmptyState
          icon={<BookOpen className="w-16 h-16" />}
          title="No course materials available yet"
          description={
            <>
              <Link href="/dashboard/enrolled" className="text-primary hover:underline">
                View my programmes
              </Link>
            </>
          }
        />
      ) : (
        <div className="space-y-5">
          {accessible.map((enrolment) => {
            const course = enrolment.course;
            const totalLessons = course.blocks.reduce((s, b) => s + b.lessons.length, 0);
            const totalVideos = course.blocks.reduce(
              (s, b) => s + b.lessons.filter((l) => l.type === "VIDEO" && l.bunnyVideoId).length,
              0,
            );
            const totalNotes = course.blocks.reduce(
              (s, b) => s + b.lessons.filter((l) => l.type === "NOTES" && l.notesS3Key).length,
              0,
            );
            return (
              <div key={enrolment.id} className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-5">
                <div className="flex items-center justify-between mb-4 pb-4 border-b border-gray-200 dark:border-gray-800 gap-4 flex-wrap">
                  <div>
                    <h2 className="card-title text-text-primary">{course.title}</h2>
                    <p className="caption mt-1">
                      {totalLessons} lesson{totalLessons !== 1 ? "s" : ""} &middot;
                      {totalVideos} video{totalVideos !== 1 ? "s" : ""} &middot;
                      {totalNotes} note file{totalNotes !== 1 ? "s" : ""}
                    </p>
                  </div>
                  <Link
                    href={`/dashboard/courses/${course.slug}`}
                    className={getButtonClasses({ variant: "secondary", size: "small" }) + " no-underline flex-shrink-0"}
                  >
                    Open course
                  </Link>
                </div>

                <div className="space-y-4">
                  {course.blocks.map((block) => (
                    <div key={block.id}>
                      <p className="table-header text-text-muted mb-2">
                        {block.title}
                      </p>
                      <div className="space-y-1">
                        {block.lessons.map((lesson) => {
                          const hasContent =
                            (lesson.type === "VIDEO" && lesson.bunnyVideoId) ||
                            (lesson.type === "NOTES" && lesson.notesS3Key);
                          return (
                            <Link
                              key={lesson.id}
                              href={`/dashboard/courses/${course.slug}?lesson=${lesson.id}`}
                              className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-primary/5 transition-colors no-underline group"
                            >
                              <span className="flex-shrink-0">
                                {hasContent
                                  ? (TYPE_ICON[lesson.type] ?? <FileText className="w-4 h-4 text-gray-400" />)
                                  : <Lock className="w-4 h-4 text-gray-300" />}
                              </span>
                              <span className="flex-1 min-w-0 small-text text-text-primary group-hover:text-primary truncate">
                                {lesson.title}
                              </span>
                              {lesson.type === "VIDEO" && lesson.durationSec && (
                                <span className="caption flex-shrink-0">
                                  {Math.floor(lesson.durationSec / 60)} min
                                </span>
                              )}
                            </Link>
                          );
                        })}
                        {block.lessons.length === 0 && (
                          <p className="caption pl-3">No lessons in this block yet.</p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </Container>
  );
}
