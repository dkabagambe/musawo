import { auth } from "@/lib/auth/server";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { CheckCircle2, XCircle, Clock, Calendar, AlertTriangle } from "lucide-react";
import AttendanceDispute from "./AttendanceDispute";
import PageHeader from "@/components/ui/PageHeader";
import Container from "@/components/ui/Container";
import EmptyState from "@/components/ui/EmptyState";

export const dynamic = "force-dynamic";
export const metadata = { title: "Attendance - Student" };

export default async function StudentAttendancePage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const records = await db.attendance.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: "desc" },
    include: {
      liveClass: {
        select: {
          id: true,
          title: true,
          scheduledAt: true,
          durationMin: true,
          minimumAttendancePercent: true,
          course: { select: { id: true, title: true } },
          tutor: { select: { id: true, name: true } },
        },
      },
    },
  });

  // Only count records that have been marked (startMark or endMark set)
  const markedRecords = records.filter(
    (r) => r.startMark !== null || r.endMark !== null || r.markedPresent,
  );

  const present = markedRecords.filter(
    (r) => r.startMark === "PRESENT" || r.endMark === "PRESENT" || r.markedPresent,
  ).length;
  const absent = markedRecords.filter(
    (r) => r.startMark === "ABSENT" || r.endMark === "ABSENT",
  ).length;
  const attendanceRate =
    markedRecords.length > 0 ? Math.round((present / markedRecords.length) * 100) : null;

  // Per-course-unit percentage
  const byCourse = new Map<
    string,
    { title: string; present: number; total: number; minPercent: number }
  >();
  for (const r of markedRecords) {
    const courseId = r.liveClass.course.id;
    if (!byCourse.has(courseId)) {
      byCourse.set(courseId, {
        title: r.liveClass.course.title,
        present: 0,
        total: 0,
        minPercent: r.liveClass.minimumAttendancePercent ?? 75,
      });
    }
    const entry = byCourse.get(courseId)!;
    entry.total++;
    if (r.startMark === "PRESENT" || r.endMark === "PRESENT" || r.markedPresent) {
      entry.present++;
    }
  }
  const courseStats = Array.from(byCourse.values()).map((c) => ({
    ...c,
    rate: c.total > 0 ? Math.round((c.present / c.total) * 100) : null,
  }));

  // Overall minimum attendance (use the most common, or 75 as default)
  const overallMin = courseStats.length > 0 ? courseStats[0]!.minPercent : 75;

  const MARK_ICON: Record<string, React.ReactNode> = {
    PRESENT: <CheckCircle2 className="w-4 h-4 text-success" />,
    ABSENT: <XCircle className="w-4 h-4 text-danger" />,
    EXCUSED: <Clock className="w-4 h-4 text-gray-400" />,
    LATE: <Clock className="w-4 h-4 text-warning" />,
  };

  return (
    <Container>
      <PageHeader
        title="Attendance"
        subtitle="Your attendance record across all classes"
        count={markedRecords.length}
        countLabel={`${markedRecords.length} classes`}
      />

      {/* Overall summary */}
      {markedRecords.length > 0 && (
        <div className="grid grid-cols-3 gap-2 sm:gap-4">
          <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-3 sm:p-5 text-center">
            <p className="section-title text-text-primary">{markedRecords.length}</p>
            <p className="caption text-text-muted mt-1">Classes recorded</p>
          </div>
          <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-3 sm:p-5 text-center">
            <p className="section-title text-success">{present}</p>
            <p className="caption text-text-muted mt-1">Present</p>
          </div>
          <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-3 sm:p-5 text-center">
            <p className="section-title text-text-primary">
              {attendanceRate !== null ? `${attendanceRate}%` : "N/A"}
            </p>
            <p className="caption text-text-muted mt-1">Attendance rate</p>
          </div>
        </div>
      )}

      {/* Minimum attendance warning */}
      {attendanceRate !== null && attendanceRate < overallMin && (
        <div className="flex flex-col xs:flex-row items-start gap-3 bg-warning/10 border border-warning/30 rounded-xl p-4">
          <AlertTriangle className="w-5 h-5 text-warning flex-shrink-0 mt-0.5" />
          <div className="flex-1 min-w-0">
            <p className="label font-semibold text-warning">
              Below minimum attendance ({overallMin}%)
            </p>
            <p className="caption text-warning/80 mt-0.5 break-words">
              Your attendance rate is {attendanceRate}%. The minimum required is {overallMin}%.
              You may not be eligible for examinations or certificates until this improves.
              Contact your instructor if you believe a record is incorrect.
            </p>
          </div>
        </div>
      )}

      {/* Per-course-unit breakdown */}
      {courseStats.length > 0 && (
        <section>
          <h2 className="table-header text-text-muted mb-3">
            Per Course Unit
          </h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {courseStats.map((stat, i) => (
              <div key={i} className="card space-y-1">
                <p className="label font-medium text-text-primary truncate">{stat.title}</p>
                <div className="flex items-center justify-between caption">
                  <span className="text-text-secondary">
                    {stat.present}/{stat.total} present
                  </span>
                  <span
                    className={
                      stat.rate !== null && stat.rate < stat.minPercent
                        ? "font-semibold text-danger"
                        : "font-semibold text-success"
                    }
                  >
                    {stat.rate !== null ? `${stat.rate}%` : "N/A"}
                  </span>
                </div>
                {stat.rate !== null && stat.rate < stat.minPercent && (
                  <p className="caption text-danger">
                    Below minimum ({stat.minPercent}%)
                  </p>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Attendance records table */}
      {records.length === 0 ? (
        <EmptyState
          icon={<Calendar className="w-16 h-16" />}
          title="No attendance records yet"
          description="Your attendance records will appear here after your first live class"
        />
      ) : (
        <div className="card overflow-x-auto">
          <table className="w-full body-text">
            <thead>
              <tr className="text-left table-header text-text-muted border-b border-border">
                <th className="pb-3 pt-2 font-medium pr-4 whitespace-nowrap">Class</th>
                <th className="pb-3 pt-2 font-medium pr-4 whitespace-nowrap">Course</th>
                <th className="pb-3 pt-2 font-medium pr-4 whitespace-nowrap">Instructor</th>
                <th className="pb-3 pt-2 font-medium pr-4 whitespace-nowrap">Date</th>
                <th className="pb-3 pt-2 font-medium pr-4 whitespace-nowrap">Start</th>
                <th className="pb-3 pt-2 font-medium pr-4 whitespace-nowrap">End</th>
                <th className="pb-3 pt-2 font-medium"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {records.map((r) => (
                <tr key={r.id} className="hover:bg-surface/40 transition-colors">
                  <td className="py-3.5 pr-4 font-medium text-text-primary align-middle">{r.liveClass.title}</td>
                  <td className="py-3.5 pr-4 caption text-text-secondary align-middle">
                    {r.liveClass.course.title}
                  </td>
                  <td className="py-3.5 pr-4 caption text-text-secondary align-middle">
                    {r.liveClass.tutor?.name ?? "-"}
                  </td>
                  <td className="py-3.5 pr-4 caption text-text-secondary align-middle whitespace-nowrap">
                    {new Date(r.liveClass.scheduledAt).toLocaleDateString("en-UG")}
                  </td>
                  <td className="py-3.5 pr-4 align-middle">
                    {r.startMark ? (
                      <span className="flex items-center gap-1.5 caption">
                        {MARK_ICON[r.startMark] ?? (
                          <Clock className="w-4 h-4 text-gray-400" />
                        )}
                        {r.startMark}
                      </span>
                    ) : (
                      <span className="caption text-text-muted">-</span>
                    )}
                  </td>
                  <td className="py-3.5 pr-4 align-middle">
                    {r.endMark ? (
                      <span className="flex items-center gap-1.5 caption">
                        {MARK_ICON[r.endMark] ?? (
                          <Clock className="w-4 h-4 text-gray-400" />
                        )}
                        {r.endMark}
                      </span>
                    ) : (
                      <span className="caption text-text-muted">-</span>
                    )}
                  </td>
                  <td className="py-2.5">
                    <AttendanceDispute
                      classId={r.liveClass.id}
                      className={r.liveClass.title}
                      tutorId={r.liveClass.tutor?.id}
                      startMark={r.startMark}
                      endMark={r.endMark}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Container>
  );
}
