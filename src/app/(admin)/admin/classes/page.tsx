import { auth } from "@/lib/auth/server";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { can } from "@/lib/rbac";
import Link from "next/link";
export const dynamic = "force-dynamic";

export const metadata = { title: "Classes and Groups - Admin" };

export default async function AdminClassesPage() {
  const session = await auth();
  if (!session?.user || !can(session.user.role, "students.view")) redirect("/403");

  // Get intakes grouped by relevance:
  // 1. Current/Active intakes (November 2026) - these have or will have students
  // 2. Future intakes - for planning only
  
  const allIntakes = await db.intake.findMany({
    orderBy: [{ startDate: "desc" }],
    include: {
      course: {
        select: {
          id: true,
          title: true,
          courseCode: true,
        },
      },
      _count: {
        select: {
          enrolments: true,
        },
      },
    },
  });

  // Separate current (November 2026) from future intakes
  const currentIntakes = allIntakes.filter(i => 
    i.label.includes("November 2026") && i.isOpen
  );
  
  const futureIntakes = allIntakes.filter(i => 
    !i.label.includes("November 2026") && i.isOpen
  );

  return (
    <div className="max-w-6xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Classes and Groups</h1>
        <p className="text-sm text-gray-500 mt-1">
          Class cohorts per intake and programme. Allocate students, manage rosters, and organize breakaway groups.
        </p>
      </div>

      {/* Current Active Classes - November 2026 */}
      <div className="mb-8">
        <h2 className="text-lg font-semibold mb-4 text-primary">
          Current Classes (November 2026 Intake)
        </h2>
        
        {currentIntakes.length === 0 ? (
          <div className="card text-center py-12">
            <p className="text-2xl mb-2">📚</p>
            <p className="text-gray-500 text-sm">No current classes found.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {currentIntakes.map((intake) => (
              <div key={intake.id} className="card">
                <div className="flex items-start justify-between gap-4 mb-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-1">
                      <h3 className="font-semibold text-base">
                        {intake.course.courseCode} - {intake.course.title}
                      </h3>
                      <span className="badge badge-success text-xs">Active</span>
                    </div>
                    <div className="flex gap-4 mt-2 text-xs text-gray-500">
                      <span>
                        Start: {new Date(intake.startDate).toLocaleDateString("en-UG")}
                      </span>
                      <span>
                        End: {new Date(intake.endDate).toLocaleDateString("en-UG")}
                      </span>
                      <span>{intake.seats} seats</span>
                    </div>
                  </div>

                  <div className="text-right">
                    <p className="text-2xl font-bold text-accent">{intake._count.enrolments}</p>
                    <p className="text-xs text-gray-500">students</p>
                  </div>
                </div>

                <div className="flex gap-3 flex-wrap">
                  <Link
                    href={`/admin/classes/${intake.id}`}
                    className="btn btn-sm btn-primary"
                  >
                    View Roster
                  </Link>
                  <Link
                    href={`/admin/classes/${intake.id}/allocate`}
                    className="btn btn-sm btn-secondary"
                  >
                    Allocate Students
                  </Link>
                  <Link
                    href={`/admin/classes/${intake.id}/groups`}
                    className="btn btn-sm btn-secondary"
                  >
                    Breakaway Groups
                  </Link>
                  <Link
                    href={`/admin/classes/${intake.id}/export`}
                    className="btn btn-sm btn-outline"
                  >
                    Export List
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Future Intakes - Collapsed by default */}
      {futureIntakes.length > 0 && (
        <details className="card">
          <summary className="cursor-pointer font-semibold text-sm text-gray-600 hover:text-gray-900 py-2">
            Future Intakes ({futureIntakes.length}) - March & August 2027
          </summary>
          <div className="space-y-3 mt-4">
            {futureIntakes.map((intake) => (
              <div key={intake.id} className="border border-gray-200 rounded-lg p-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-1">
                      <h3 className="font-medium text-sm">
                        {intake.label} - {intake.course.courseCode}
                      </h3>
                      <span className="badge badge-info text-xs">Future</span>
                    </div>
                    <p className="text-xs text-gray-600">{intake.course.title}</p>
                    <div className="flex gap-4 mt-1 text-xs text-gray-500">
                      <span>
                        Start: {new Date(intake.startDate).toLocaleDateString("en-UG")}
                      </span>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-semibold text-gray-400">{intake._count.enrolments}</p>
                    <p className="text-xs text-gray-400">students</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </details>
      )}
    </div>
  );
}
