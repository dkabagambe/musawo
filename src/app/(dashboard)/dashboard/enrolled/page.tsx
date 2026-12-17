import { auth } from "@/lib/auth/server";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import Link from "next/link";
import AvatarOrInitials from "@/components/ui/AvatarOrInitials";
import PageHeader from "@/components/ui/PageHeader";
import Container from "@/components/ui/Container";
import EmptyState from "@/components/ui/EmptyState";
import { BookOpen } from "lucide-react";
export const dynamic = "force-dynamic";

export const metadata = { title: "My Programmes - Student" };

export default async function MyProgrammesPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const enrolments = await db.enrolment.findMany({
    where: { userId: session.user.id },
    include: {
      course: {
        select: {
          id: true,
          title: true,
          slug: true,
          thumbnailUrl: true,
          courseCode: true,
          tutor: { select: { name: true, avatarUrl: true } },
          blocks: {
            select: {
              id: true,
              lessons: {
                select: {
                  id: true,
                  progress: {
                    select: { completedAt: true },
                    where: { userId: session.user.id },
                  },
                },
                where: { isFree: false },
              },
            },
          },
        },
      },
      intake: { select: { label: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  // Get user's registration number
  const user = await db.user.findUnique({
    where: { id: session.user.id },
    select: { studentNumber: true },
  });

  return (
    <Container maxWidth="wide">
      <PageHeader
        title="My Programmes"
        subtitle={`${enrolments.length} enrolment${enrolments.length !== 1 ? "s" : ""}`}
        count={enrolments.length}
        countLabel={`${enrolments.length} total`}
      />

      {enrolments.length === 0 ? (
        <EmptyState
          icon={<BookOpen className="w-16 h-16" />}
          title="No programmes yet"
          description={
            <>
              You are not enrolled in any programme yet.{" "}
              <Link href="/courses" className="text-primary hover:underline">
                Browse courses
              </Link>
            </>
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {enrolments.map((e) => {
            // Calculate overall progress: completed lessons / total lessons
            const totalLessons = e.course.blocks.reduce((sum, block) => sum + block.lessons.length, 0);
            const completedLessons = e.course.blocks.reduce(
              (sum, block) => sum + block.lessons.filter((l) => l.progress.length > 0 && l.progress[0].completedAt).length,
              0
            );
            const progressPercent = totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0;

            // Calculate payment phase progress
            const phaseStatus = getPhaseStatus(e.paidPercent);

            return (
              <Link
                key={e.id}
                href={`/dashboard/enrolled/${e.id}`}
                className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 hover:border-primary/40 transition-all p-5 no-underline"
              >
                <div className="space-y-3">
                  {/* Header: Course title + status */}
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <h3 className="card-title text-text-primary truncate">{e.course.title}</h3>
                      {e.course.courseCode && (
                        <p className="caption mt-0.5">{e.course.courseCode}</p>
                      )}
                      {user?.studentNumber && (
                        <p className="caption mt-1">Registration: {user.studentNumber}</p>
                      )}
                    </div>
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium whitespace-nowrap ${
                        e.status === "ACTIVE" || e.status === "COMPLETED"
                          ? "bg-success/10 text-success border border-success/20"
                          : e.status === "OVERDUE"
                          ? "bg-danger/10 text-danger border border-danger/20"
                          : "bg-warning/10 text-warning border border-warning/20"
                      }`}
                    >
                      {e.status.replace(/_/g, " ")}
                    </span>
                  </div>

                  {/* Intake + Instructor */}
                  <div className="flex items-center justify-between gap-4 text-sm">
                    <p className="small-text-secondary">{e.intake?.label ?? "No intake"}</p>
                    {e.course.tutor && (
                      <div className="flex items-center gap-2">
                        <AvatarOrInitials
                          name={e.course.tutor.name}
                          avatarUrl={e.course.tutor.avatarUrl}
                          size={28}
                        />
                        <span className="caption">{e.course.tutor.name}</span>
                      </div>
                    )}
                  </div>

                  {/* Progress bar + percentage */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="caption font-medium">
                        Learning progress
                      </span>
                      <span className="text-xs font-semibold text-primary">{progressPercent}%</span>
                    </div>
                    <div className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-primary to-accent transition-all"
                        style={{ width: `${progressPercent}%` }}
                      />
                    </div>
                  </div>

                  {/* Payment phase */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="caption font-medium">
                        Payment phases
                      </span>
                      <span className="text-xs font-semibold text-primary">{e.paidPercent}%</span>
                    </div>
                    <div className="flex gap-1">
                      {[0, 1, 2].map((phase) => {
                        const phaseThreshold = (phase + 1) * 33.33;
                        const isPassed = e.paidPercent >= phaseThreshold;
                        return (
                          <div
                            key={phase}
                            className={`flex-1 h-2 rounded-full ${
                              isPassed ? "bg-success" : "bg-gray-300 dark:bg-gray-600"
                            }`}
                            title={`Phase ${phase + 1}: ${phaseThreshold.toFixed(0)}%`}
                          />
                        );
                      })}
                    </div>
                    <p className="caption mt-1">{phaseStatus}</p>
                  </div>

                  {/* Requirements checklist preview */}
                  <RequirementsChecklistPreview
                    paid={e.paidPercent >= 100}
                    lessonsCompleted={progressPercent >= 50}
                  />
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </Container>
  );
}

/**
 * Helper: Format payment phase status
 */
function getPhaseStatus(paidPercent: number): string {
  if (paidPercent >= 100) return "Phase 3 of 3: 100% (Full payment)";
  if (paidPercent >= 75) return "Phase 3 of 3: 75% paid";
  if (paidPercent >= 50) return "Phase 2 of 3: 50% paid";
  return "Phase 1 of 3: Not yet paid";
}

/**
 * Quick checklist preview
 */
function RequirementsChecklistPreview({
  paid,
  lessonsCompleted,
}: {
  paid: boolean;
  lessonsCompleted: boolean;
}) {
  const items = [
    { label: "50% fees paid", done: paid },
    { label: "Lessons completed", done: lessonsCompleted },
  ];

  return (
    <div className="pt-3 border-t border-gray-200 dark:border-gray-800">
      <div className="caption font-medium mb-2">Requirements</div>
      <div className="flex flex-wrap gap-2">
        {items.map((item) => (
          <span
            key={item.label}
            className={`caption px-2 py-1 rounded-full ${
              item.done
                ? "bg-success/10 text-success border border-success/20"
                : "bg-gray-100 dark:bg-gray-700 text-text-secondary"
            }`}
          >
            {item.done ? "✓" : "○"} {item.label}
          </span>
        ))}
      </div>
    </div>
  );
}
