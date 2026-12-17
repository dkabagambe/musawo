import { auth } from "@/lib/auth/server";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { can } from "@/lib/rbac";
import ProgrammeCard from "@/components/ui/ProgrammeCard";
import Container from "@/components/ui/Container";
import PageHeader from "@/components/ui/PageHeader";

export const dynamic = "force-dynamic";

export const metadata = { title: "Programmes - Admin" };

export default async function AdminProgrammesPage() {
  const session = await auth();
  if (!session?.user || !can(session.user.role, "courses.view")) redirect("/403");

  const courses = await db.course.findMany({
    orderBy: { title: "asc" },
    include: {
      tutor: { select: { name: true } },
      _count: { select: { enrolments: true } },
      intakes: { 
        where: { isOpen: true }, 
        select: { id: true, label: true, startDate: true },
        orderBy: { startDate: "asc" },
      },
    },
  });

  return (
    <Container>
      <div className="mb-8">
        <h1 className="text-2xl font-semibold text-portal-text leading-tight mb-2">Academic Programmes</h1>
        <p className="text-sm text-portal-muted">
          View-only. Programme changes require Director approval via the Principal.
        </p>
      </div>

      {courses.length === 0 ? (
        <div className="bg-white rounded-xl border border-portal-card-border text-center py-16 px-6">
          <p className="text-5xl mb-4" aria-hidden="true">📚</p>
          <p className="text-portal-muted text-sm">No programmes found.</p>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {courses.map((c) => {
            // Show November 2026 intake uniformly for all courses
            const nov2026Intake = c.intakes.find(i => i.label.includes("November 2026"));
            const intakeLabel = nov2026Intake?.label;
            
            return (
              <ProgrammeCard
                key={c.id}
                title={c.title}
                status={c.status}
                description={c.shortDescription || c.description}
                tutor={c.tutor.name}
                enrolled={c._count.enrolments}
                intakeLabel={intakeLabel}
                fee={c.fullFeeUgx}
                href={`/courses/${c.slug}`}
                courseCode={c.courseCode}
              />
            );
          })}
        </div>
      )}
    </Container>
  );
}
