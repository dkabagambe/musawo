import { auth } from "@/lib/auth/server";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { can } from "@/lib/rbac";
import Container from "@/components/ui/Container";
import PageHeader from "@/components/ui/PageHeader";
import Card from "@/components/ui/Card";
import DataTable from "@/components/ui/DataTable";
import Badge from "@/components/ui/Badge";
import { formatDate } from "@/lib/format";

export const dynamic = "force-dynamic";

export const metadata = { title: "Terms and Intakes - Admin" };

export default async function AdminIntakesPage() {
  const session = await auth();
  // Admin can view and maintain intake periods (A4.4)
  if (!session?.user || !can(session.user.role, "students.view"))
    redirect("/403");

  const courses = await db.course.findMany({
    where: { status: "PUBLISHED" },
    include: {
      intakes: { orderBy: { startDate: "asc" } },
    },
    orderBy: { title: "asc" },
  });

  const columns = [
    { key: "label", label: "Label", width: "200px" },
    { key: "start", label: "Start", width: "140px" },
    { key: "end", label: "End", width: "140px" },
    { key: "seats", label: "Seats", width: "100px", align: "center" as const },
    { key: "status", label: "Status", width: "120px" },
  ];

  return (
    <div className="p-8">
      <PageHeader
        title="Terms and Intakes"
        subtitle="View and maintain intake periods. Prepare storage clearing when an intake closes."
      />

      {courses.every((c) => c.intakes.length === 0) && (
        <div className="bg-white rounded-xl border border-portal-card-border shadow-sm p-12 text-center">
          <p className="text-[14px] text-portal-muted">No intakes defined yet.</p>
        </div>
      )}

      <div className="space-y-5">
        {courses.map((course) =>
          course.intakes.length > 0 ? (
            <div key={course.id} className="bg-white rounded-xl border border-portal-card-border shadow-sm p-6 hover:shadow-md transition-shadow">
              <h2 className="text-[15px] font-semibold text-portal-text mb-5">{course.title}</h2>
              <div className="overflow-hidden rounded-lg border border-portal-card-border">
                <DataTable
                  columns={columns}
                  data={course.intakes.map((intake) => ({
                    label: <span className="font-medium text-[14px] text-portal-text">{intake.label}</span>,
                    start: <span className="text-[14px] text-portal-muted">{formatDate(intake.startDate)}</span>,
                    end: <span className="text-[14px] text-portal-muted">{formatDate(intake.endDate)}</span>,
                    seats: <span className="text-[14px] font-medium text-portal-text">{intake.seats}</span>,
                    status: (
                      <Badge variant={intake.isOpen ? "success" : "danger"} className="text-xs">
                        {intake.isOpen ? "Open" : "Closed"}
                      </Badge>
                    ),
                  }))}
                />
              </div>
            </div>
          ) : null,
        )}
      </div>
    </div>
  );
}
