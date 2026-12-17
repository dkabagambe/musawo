import { auth } from "@/lib/auth/server";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { can } from "@/lib/rbac";
import PageHeader from "@/components/ui/PageHeader";
import Breadcrumb from "@/components/ui/Breadcrumb";

export const dynamic = "force-dynamic";
export const metadata = { title: "Academic Reports - Principal" };

export default async function PrincipalReportsPage() {
  const session = await auth();
  if (!session?.user || !can(session.user.role, "reports.academic")) redirect("/dashboard");

  const [
    totalStudents,
    activeEnrolments,
    completedEnrolments,
    publishedCourses,
    passedAttempts,
    failedAttempts,
    totalCertificates,
  ] = await Promise.all([
    db.user.count({ where: { role: "STUDENT", status: "ACTIVE" } }),
    db.enrolment.count({ where: { status: "ACTIVE" } }),
    db.enrolment.count({ where: { status: "COMPLETED" } }),
    db.course.count({ where: { status: "PUBLISHED" } }),
    db.examAttempt.count({ where: { status: "SUBMITTED", passed: true } }),
    db.examAttempt.count({ where: { status: "SUBMITTED", passed: false } }),
    db.certificate.count({ where: { revokedAt: null } }),
  ]);

  const enrolmentsByCourse = await db.enrolment.groupBy({
    by: ["courseId"],
    _count: { id: true },
    orderBy: { _count: { id: "desc" } },
    take: 10,
  });

  const courseIds = enrolmentsByCourse.map((e) => e.courseId);
  const courseTitles = await db.course.findMany({
    where: { id: { in: courseIds } },
    select: { id: true, title: true },
  });
  const titleMap = Object.fromEntries(courseTitles.map((c) => [c.id, c.title]));

  const stats = [
    { label: "Active students",      value: totalStudents },
    { label: "Active enrolments",    value: activeEnrolments },
    { label: "Completed enrolments", value: completedEnrolments },
    { label: "Published courses",    value: publishedCourses },
    { label: "Passed attempts",      value: passedAttempts },
    { label: "Failed attempts",      value: failedAttempts },
    { label: "Certificates issued",  value: totalCertificates },
    { label: "Pass rate",            value: passedAttempts + failedAttempts > 0
        ? `${Math.round((passedAttempts / (passedAttempts + failedAttempts)) * 100)}%`
        : "N/A"
    },
  ];

  return (
    <div className="max-w-[1200px] mx-auto px-8 py-6">
      <Breadcrumb
        items={[
          { label: "Reports", href: "/principal" },
          { label: "Academic Reports" },
        ]}
        className="mb-4"
      />

      <PageHeader
        title="Academic Reports"
        subtitle="Overview of academic performance and statistics"
      />

      {/* KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {stats.map(({ label, value }) => (
          <div key={label} className="card">
            <p className="text-2xl font-bold text-primary mb-1">{value}</p>
            <p className="text-xs text-gray-500 dark:text-gray-400">{label}</p>
          </div>
        ))}
      </div>

      {/* Top courses by enrolments */}
      <section>
        <h2 className="font-semibold text-base mb-4 text-gray-900 dark:text-gray-100">Enrolments by course</h2>
        <div className="card overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide border-b border-border">
                <th className="pb-3 font-semibold pr-4">Course</th>
                <th className="pb-3 font-semibold text-right">Enrolments</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {enrolmentsByCourse.map((e) => (
                <tr key={e.courseId} className="hover:bg-gray-50 dark:hover:bg-gray-800/50">
                  <td className="py-3 pr-4 font-medium text-gray-900 dark:text-gray-100">
                    {titleMap[e.courseId] ?? e.courseId}
                  </td>
                  <td className="py-3 text-right font-bold text-gray-900 dark:text-gray-100">{e._count.id}</td>
                </tr>
              ))}
              {enrolmentsByCourse.length === 0 && (
                <tr>
                  <td colSpan={2} className="py-12 text-center text-gray-400 dark:text-gray-500">No enrolments yet.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
