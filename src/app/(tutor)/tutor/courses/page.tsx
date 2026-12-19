import { auth } from "@/lib/auth/server";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import Link from "next/link";
import { teachingCourseWhere } from "@/lib/teaching/scope";
import { BookOpen, ArrowRight, Users, Layers, FileText, ExternalLink } from "lucide-react";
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
    <div className="tutor-courses-page">
      {/* Page Header */}
      <div className="tutor-courses-header">
        <div className="tutor-courses-header-left">
          <h1 className="tutor-courses-title">My Courses</h1>
          {courses.length > 0 && (
            <span className="tutor-courses-badge">
              {courses.length} total
            </span>
          )}
        </div>
        {courses.length > 0 && (
          <p className="tutor-courses-subtitle">
            {courses.length} course{courses.length !== 1 ? "s" : ""} assigned to you
          </p>
        )}
      </div>

      {courses.length === 0 ? (
        <EmptyState
          icon={<BookOpen className="w-16 h-16" />}
          title="No courses yet"
          description="You are not assigned to any courses. Contact the administrator to get started."
        />
      ) : (
        <div className="tutor-courses-grid">
          {courses.map((c) => {
            const totalLessons = c.blocks.reduce((s, b) => s + b._count.lessons, 0);
            const isPublished = c.status === "PUBLISHED";
            return (
              <div
                key={c.id}
                className="tutor-course-card"
              >
                {/* Top accent bar with gradient */}
                <div className="tutor-course-accent" />
                
                {/* Card content */}
                <div className="tutor-course-body">
                  {/* Title and badge row */}
                  <div className="tutor-course-header">
                    <h2 className="tutor-course-title">
                      {c.title}
                    </h2>
                    <span className={`tutor-course-status ${isPublished ? 'published' : 'draft'}`}>
                      {isPublished ? "Published" : c.status.charAt(0) + c.status.slice(1).toLowerCase()}
                    </span>
                  </div>

                  {/* Stats row with divider */}
                  <div className="tutor-course-stats-wrapper">
                    <div className="tutor-course-stats">
                      <span className="tutor-course-stat">
                        <Layers className="w-4 h-4" />
                        <span>{c._count.blocks} block{c._count.blocks !== 1 ? "s" : ""}</span>
                      </span>
                      <span className="tutor-course-stat">
                        <FileText className="w-4 h-4" />
                        <span>{totalLessons} lesson{totalLessons !== 1 ? "s" : ""}</span>
                      </span>
                      <span className="tutor-course-stat">
                        <Users className="w-4 h-4" />
                        <span>{c._count.enrolments} enrolled</span>
                      </span>
                    </div>
                  </div>

                  {/* Footer with button */}
                  <div className="tutor-course-footer">
                    <Link
                      href={`/tutor/courses/${c.id}`}
                      className="tutor-course-open-btn"
                    >
                      <span>Open course</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                    {c.slug && (
                      <Link
                        href={`/courses/${c.slug}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="tutor-course-preview-btn"
                        aria-label="Preview public course page"
                        title="Preview"
                      >
                        <ExternalLink className="w-4 h-4" />
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
