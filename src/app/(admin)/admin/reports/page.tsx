/**
 * /admin/reports
 *
 * Comprehensive reports for the Admin with filters and export capabilities.
 */

import { auth } from "@/lib/auth/server";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { can } from "@/lib/rbac";
import PageHeader from "@/components/ui/PageHeader";
import AdminReportsClient from "./AdminReportsClient";

export const dynamic = "force-dynamic";

export const metadata = { title: "Reports - Admin" };

export default async function AdminReportsPage() {
  const session = await auth();
  if (!session?.user || !can(session.user.role, "reports.operational"))
    redirect("/403");

  // Get filter options
  const [courses, intakes] = await Promise.all([
    db.course.findMany({
      where: { status: "PUBLISHED" },
      select: { id: true, title: true, courseCode: true },
      orderBy: { courseCode: "asc" },
    }),
    db.intake.findMany({
      select: { id: true, label: true, startDate: true },
      orderBy: { startDate: "desc" },
    }),
  ]);

  return (
    <div className="p-8">
      <PageHeader
        title="Reports"
        subtitle="Student lists, attendance, results, and operational summaries"
      />
      <div className="mt-8">
        <AdminReportsClient courses={courses} intakes={intakes} />
      </div>
    </div>
  );
}
