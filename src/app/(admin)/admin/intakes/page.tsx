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
    <Container>
      <PageHeader
        title="Terms and Intakes"
        subtitle="View and maintain intake periods. Prepare storage clearing when an intake closes."
      />

      {courses.every((c) => c.intakes.length === 0) && (
        <Card className="text-center py-10">
          <p className="text-gray-500 text-sm">No intakes defined yet.</p>
        </Card>
      )}

      <div className="space-y-6">
        {courses.map((course) =>
          course.intakes.length > 0 ? (
            <Card key={course.id}>
              <h2 className="text-base font-bold mb-4">{course.title}</h2>
              <DataTable
                columns={columns}
                data={course.intakes.map((intake) => ({
                  label: <span className="font-medium">{intake.label}</span>,
                  start: formatDate(intake.startDate),
                  end: formatDate(intake.endDate),
                  seats: intake.seats,
                  status: (
                    <Badge variant={intake.isOpen ? "success" : "danger"} className="text-xs">
                      {intake.isOpen ? "Open" : "Closed"}
                    </Badge>
                  ),
                }))}
              />
            </Card>
          ) : null,
        )}
      </div>
    </Container>
  );
}
