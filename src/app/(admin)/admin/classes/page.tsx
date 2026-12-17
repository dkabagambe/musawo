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
    <div className="p-8">
      {/* Page Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-semibold text-portal-text mb-2">Classes and Groups</h1>
        <p className="text-[14px] text-portal-muted">
          Class cohorts per intake and programme. Allocate students, manage rosters, and organize breakaway groups.
        </p>
      </div>

      {/* Current Active Classes - November 2026 */}
      <div className="mb-8">
        <h2 className="text-[15px] font-semibold mb-5 text-portal-sidebar">
          Current Classes (November 2026 Intake)
        </h2>
        
        {currentIntakes.length === 0 ? (
          <div className="bg-white rounded-xl border border-portal-card-border shadow-sm p-12 text-center">
            <p className="text-2xl mb-2">📚</p>
            <p className="text-[14px] text-portal-muted">No current classes found.</p>
          </div>
        ) : (
          <div className="space-y-5">
            {currentIntakes.map((intake) => (
              <div key={intake.id} className="bg-white rounded-xl border border-portal-card-border shadow-sm p-6 hover:shadow-md hover:border-portal-sidebar transition-all">
                <div className="flex items-start justify-between gap-6 mb-5">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-[15px] font-semibold text-portal-text">
                        {intake.course.courseCode} - {intake.course.title}
                      </h3>
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                        Active
                      </span>
                    </div>
                    <div className="flex gap-6 text-[14px] text-portal-muted">
                      <span>
                        Start: {new Date(intake.startDate).toLocaleDateString("en-UG")}
                      </span>
                      <span>
                        End: {new Date(intake.endDate).toLocaleDateString("en-UG")}
                      </span>
                      <span>{intake.seats} seats</span>
                    </div>
                  </div>

                  <div className="text-right bg-portal-primary-light rounded-xl p-4 min-w-[100px]">
                    <p className="text-2xl font-bold text-portal-sidebar">{intake._count.enrolments}</p>
                    <p className="text-[13px] text-portal-muted">students</p>
                  </div>
                </div>

                <div className="flex gap-3 flex-wrap">
                  <Link
                    href={`/admin/classes/${intake.id}`}
                    className="inline-flex items-center px-4 py-2 rounded-lg text-[14px] font-medium bg-portal-sidebar text-white hover:bg-opacity-90 transition-colors"
                  >
                    View Roster
                  </Link>
                  <Link
                    href={`/admin/classes/${intake.id}/allocate`}
                    className="inline-flex items-center px-4 py-2 rounded-lg text-[14px] font-medium bg-white border border-portal-card-border text-portal-text hover:border-portal-sidebar transition-colors"
                  >
                    Allocate Students
                  </Link>
                  <Link
                    href={`/admin/classes/${intake.id}/groups`}
                    className="inline-flex items-center px-4 py-2 rounded-lg text-[14px] font-medium bg-white border border-portal-card-border text-portal-text hover:border-portal-sidebar transition-colors"
                  >
                    Breakaway Groups
                  </Link>
                  <Link
                    href={`/admin/classes/${intake.id}/export`}
                    className="inline-flex items-center px-4 py-2 rounded-lg text-[14px] font-medium bg-white border border-portal-card-border text-portal-muted hover:text-portal-text hover:border-portal-sidebar transition-colors"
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
        <details className="bg-white rounded-xl border border-portal-card-border shadow-sm p-6">
          <summary className="cursor-pointer text-[15px] font-semibold text-portal-text hover:text-portal-sidebar transition-colors">
            Future Intakes ({futureIntakes.length}) - March & August 2027
          </summary>
          <div className="space-y-4 mt-5 pt-5 border-t border-portal-card-border">
            {futureIntakes.map((intake) => (
              <div key={intake.id} className="bg-gray-50 rounded-xl border border-gray-200 p-5 hover:bg-gray-100 transition-colors">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-[14px] font-medium text-portal-text">
                        {intake.label} - {intake.course.courseCode}
                      </h3>
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                        Future
                      </span>
                    </div>
                    <p className="text-[13px] text-portal-muted mb-2">{intake.course.title}</p>
                    <div className="text-[13px] text-portal-muted">
                      <span>
                        Start: {new Date(intake.startDate).toLocaleDateString("en-UG")}
                      </span>
                    </div>
                  </div>
                  <div className="text-right bg-white rounded-lg p-3 min-w-[80px]">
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
