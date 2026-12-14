import { auth } from "@/lib/auth/server";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import Link from "next/link";
import Image from "next/image";
import PageHeader from "@/components/ui/PageHeader";
import Container from "@/components/ui/Container";
import Badge, { StatusBadge } from "@/components/ui/Badge";
import EmptyState from "@/components/ui/EmptyState";
import { getButtonClasses } from "@/components/ui/Button";
import { BookOpen, ArrowRight, CheckCircle2 } from "lucide-react";
export const dynamic = "force-dynamic";

export const metadata = { title: "My Courses" };

const STATUS_STYLE: Record<string, string> = {
  ACTIVE:          "bg-success/10 text-success",
  COMPLETED:       "bg-primary/10 text-primary",
  PARTIALLY_PAID:  "bg-warning/10 text-amber-700",
  PENDING_PAYMENT: "bg-warning/10 text-amber-700",
  OVERDUE:         "bg-danger/10 text-danger",
  SUSPENDED:       "bg-danger/10 text-danger",
};
const STATUS_LABEL: Record<string, string> = {
  ACTIVE: "Active", COMPLETED: "Completed", PARTIALLY_PAID: "Partially paid",
  PENDING_PAYMENT: "Pending payment", OVERDUE: "Overdue",
SUSPENDED: "Suspended",
};

export default async function MyCoursesPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const enrolments = await db.enrolment.findMany({
    where: { userId: session.user.id },
    include: {
      course: {
        select: {
          id: true,
          title: true, slug: true, thumbnailUrl: true,
          accreditationText: true, durationWeeks: true,
          blocks: { select: { _count: { select: { lessons: true } } } },
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  // Per-course lesson progress: join through lesson -> block -> course
  const progressRows = await db.$queryRaw<Array<{ courseId: string; count: bigint }>>`
    SELECT b."courseId", COUNT(lp.id) as count
    FROM lesson_progress lp
    JOIN lessons l ON lp."lessonId" = l.id
    JOIN blocks b ON l."blockId" = b.id
    WHERE lp."userId" = ${session.user.id}
      AND lp."completedAt" IS NOT NULL
    GROUP BY b."courseId"
  `;
  // Build a map: courseId -> completed lessons count
  const progressByCourse = new Map(
    progressRows.map((r) => [r.courseId, Number(r.count)]),
  );

  const canAccess = (status: string) =>
    ["ACTIVE","PARTIALLY_PAID","OVERDUE","COMPLETED"].includes(status);

  return (
    <Container>
      <PageHeader
        title="My Courses"
        subtitle="Your enrolled courses and learning progress"
        count={enrolments.length}
        countLabel={`${enrolments.length} enrolled`}
        action={
          <Link href="/courses" className={getButtonClasses({ variant: "secondary", size: "medium" }) + " no-underline"}>
            Browse more
            <ArrowRight className="w-4 h-4" />
          </Link>
        }
      />

      {enrolments.length === 0 ? (
        <EmptyState
          icon={<BookOpen className="w-16 h-16" />}
          title="No courses yet"
          description="Browse our healthcare courses and enrol today"
          action={
            <Link href="/courses" className={getButtonClasses({ variant: "primary" }) + " no-underline"}>
              Browse courses
              <ArrowRight className="w-4 h-4" />
            </Link>
          }
        />
      ) : (
        <div className="grid sm:grid-cols-2 gap-5">
          {enrolments.map((enr) => {
            const total = enr.course.blocks.reduce((s, b) => s + b._count.lessons, 0);
            const completedCount = progressByCourse.get(enr.course.id) ?? 0;
            const pct = total > 0 ? Math.round((completedCount / total) * 100) : 0;
            const access = canAccess(enr.status);
            
            return (
              <div key={enr.id} className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 overflow-hidden flex flex-col hover:border-primary/40 transition-all">
                {/* Thumbnail */}
                <div className="relative h-40 bg-primary/10 flex-shrink-0">
                  {enr.course.thumbnailUrl ? (
                    <Image 
                      src={enr.course.thumbnailUrl} 
                      alt={enr.course.title} 
                      fill 
                      className="object-cover" 
                      sizes="(min-width:640px) 50vw,100vw" 
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <BookOpen className="w-10 h-10 text-primary/20" />
                    </div>
                  )}
                  <div className="absolute top-3 right-3">
                    <StatusBadge status={enr.status} />
                  </div>
                </div>

                <div className="p-5 flex flex-col flex-1">
                  <h2 className="font-bold text-gray-900 dark:text-gray-100 leading-snug mb-1">{enr.course.title}</h2>

                  {enr.course.accreditationText && (
                    <p className="text-xs text-success flex items-center gap-1 mb-3">
                      <CheckCircle2 className="w-3.5 h-3.5 flex-shrink-0" />
                      {enr.course.accreditationText}
                    </p>
                  )}

                  <div className="flex items-center gap-3 text-xs text-gray-500 mb-4">
                    <span>{total} lessons</span>
                    {enr.course.durationWeeks && <span>· {enr.course.durationWeeks} weeks</span>}
                  </div>

                  {/* Progress bar */}
                  {total > 0 && access && (
                    <div className="mb-4">
                      <div className="flex justify-between text-xs text-gray-500 mb-1.5">
                        <span>Progress</span>
                        <span className="font-semibold text-primary">{pct}%</span>
                      </div>
                      <div className="h-2 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-success rounded-full transition-all" 
                          style={{ width: `${pct}%` }} 
                        />
                      </div>
                    </div>
                  )}

                  <div className="mt-auto">
                    {access ? (
                      <Link 
                        href={`/dashboard/courses/${enr.course.slug}`}
                        className={getButtonClasses({ variant: "primary", size: "small" }) + " no-underline w-full text-center"}
                      >
                        Continue learning
                        <ArrowRight className="w-4 h-4" />
                      </Link>
                    ) : enr.status === "PENDING_PAYMENT" ? (
                      <Link 
                        href="/dashboard/payments"
                        className={getButtonClasses({ variant: "secondary", size: "small" }) + " no-underline w-full text-center"}
                      >
                        Complete payment
                      </Link>
                    ) : null}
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
