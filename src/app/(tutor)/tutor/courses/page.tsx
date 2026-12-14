import { auth } from "@/lib/auth/server";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import Link from "next/link";
import { teachingCourseWhere } from "@/lib/teaching/scope";
import { BookOpen, ExternalLink, Users, Layers, FileText } from "lucide-react";
import PageHeader from "@/components/ui/PageHeader";
import Container from "@/components/ui/Container";
import { getButtonClasses } from "@/components/ui/Button";
import Badge from "@/components/ui/Badge";
import EmptyState from "@/components/ui/EmptyState";
export const revalidate = 60;

export const metadata = { title: "My Courses - Teaching Portal" };

export default async function TutorCoursesPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const courses = await db.course.findMany({
    where: teachingCourseWhere(session.user.id),
    orderBy: { createdAt: "desc" },
    include: {
      _count: { select: { enrolments: true, blocks: true } },
      blocks: { select: { _count: { select: { lessons: true } } } },
    },
  });

  return (
    <Container>
      <PageHeader
        title="My Courses"
        subtitle={`${courses.length} course${courses.length !== 1 ? "s" : ""} assigned to you`}
        count={courses.length}
        countLabel={`${courses.length} total`}
      />

      {courses.length === 0 ? (
        <EmptyState
          icon={<BookOpen className="w-16 h-16" />}
          title="No courses yet"
          description="You are not assigned to any courses. Contact the administrator to get started."
        />
      ) : (
        <div className="grid sm:grid-cols-2 gap-4">
          {courses.map((c) => {
            const totalLessons = c.blocks.reduce((s, b) => s + b._count.lessons, 0);
            const isPublished = c.status === "PUBLISHED";
            return (
              <div
                key={c.id}
                className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 hover:border-primary/40 transition-all overflow-hidden flex flex-col"
              >
                <div className={`h-1 w-full ${isPublished ? "bg-success" : "bg-warning"}`} />
                <div className="p-5 flex flex-col flex-1">
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <h2 className="font-bold text-base text-gray-900 dark:text-gray-100 leading-snug">
                      {c.title}
                    </h2>
                    <Badge variant={isPublished ? "success" : "warning"}>
                      {isPublished ? "Published" : c.status.charAt(0) + c.status.slice(1).toLowerCase()}
                    </Badge>
                  </div>

                  <div className="flex flex-wrap gap-4 text-sm text-gray-500 mb-4">
                    <span className="flex items-center gap-1.5">
                      <Layers className="w-3.5 h-3.5" />
                      {c._count.blocks} block{c._count.blocks !== 1 ? "s" : ""}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <FileText className="w-3.5 h-3.5" />
                      {totalLessons} lesson{totalLessons !== 1 ? "s" : ""}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Users className="w-3.5 h-3.5" />
                      {c._count.enrolments} enrolled
                    </span>
                  </div>

                  <div className="flex gap-2 mt-auto">
                    <Link
                      href={`/tutor/courses/${c.id}`}
                      className={getButtonClasses({ variant: "primary", size: "small" }) + " no-underline flex-1 justify-center"}
                    >
                      Open course
                    </Link>
                    <Link
                      href={`/courses/${c.slug}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={getButtonClasses({ variant: "ghost", size: "small" }) + " no-underline"}
                      aria-label="View public course page"
                      title="View public course page"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </Container>
  );
}
