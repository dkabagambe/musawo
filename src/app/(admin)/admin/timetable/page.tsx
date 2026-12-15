import { auth } from "@/lib/auth/server";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { can } from "@/lib/rbac";
import Link from "next/link";
export const dynamic = "force-dynamic";

export const metadata = { title: "Timetable Coordination - Admin" };

export default async function AdminTimetablePage() {
  const session = await auth();
  if (!session?.user || !can(session.user.role, "students.view")) redirect("/403");

  // Get ALL upcoming and current classes (not just 14 days)
  // This shows the full timetable for planning and management
  const now = new Date();
  
  const classes = await db.liveClass.findMany({
    where: {
      scheduledAt: {
        gte: now,
      },
      status: {
        in: ["SCHEDULED", "LIVE"],
      },
    },
    orderBy: { scheduledAt: "asc" },
    take: 100, // Show up to 100 upcoming classes
    include: {
      course: {
        select: {
          title: true,
          courseCode: true,
        },
      },
      block: {
        select: {
          title: true,
          order: true,
        },
      },
      tutor: {
        select: {
          id: true,
          name: true,
        },
      },
      _count: {
        select: {
          attendance: true,
        },
      },
    },
  });

  // Also get recent/past classes for reference
  const pastClasses = await prisma.liveClass.findMany({
    where: {
      scheduledAt: {
        lt: now,
      },
    },
    orderBy: { scheduledAt: "desc" },
    take: 20,
    include: {
      course: {
        select: {
          title: true,
          courseCode: true,
        },
      },
      tutor: {
        select: {
          name: true,
        },
      },
    },
  });

  // Get past calendar events (like orientation week)
  const pastEvents = await db.calendarEvent.findMany({
    where: {
      eventDate: {
        lt: now,
      },
    },
    orderBy: { eventDate: "desc" },
    take: 10,
    include: {
      createdBy: {
        select: {
          name: true,
        },
      },
    },
  });

  // Get all instructors
  const instructors = await db.user.findMany({
    where: { role: "INSTRUCTOR" },
    select: {
      id: true,
      name: true,
    },
    orderBy: { name: "asc" },
  });

  // Group classes by week for easier viewing
  const classesByWeek: Record<string, typeof classes> = {};
  classes.forEach((cls) => {
    const date = new Date(cls.scheduledAt);
    const weekStart = new Date(date);
    weekStart.setDate(date.getDate() - date.getDay()); // Sunday
    const weekKey = weekStart.toLocaleDateString("en-UG", { 
      month: "short", 
      day: "numeric" 
    });
    
    if (!classesByWeek[weekKey]) {
      classesByWeek[weekKey] = [];
    }
    classesByWeek[weekKey].push(cls);
  });

  // Detect conflicts (same instructor, same time)
  const conflicts: Array<{ cls1: typeof classes[0]; cls2: typeof classes[0] }> = [];
  for (let i = 0; i < classes.length; i++) {
    for (let j = i + 1; j < classes.length; j++) {
      const cls1 = classes[i];
      const cls2 = classes[j];

      if (cls1.tutorId === cls2.tutorId) {
        const time1 = new Date(cls1.scheduledAt).getTime();
        const time2 = new Date(cls2.scheduledAt).getTime();
        const diff = Math.abs(time1 - time2);

        // If within 2 hours, consider it a conflict
        if (diff < 2 * 60 * 60 * 1000) {
          conflicts.push({ cls1, cls2 });
        }
      }
    }
  }

  return (
    <div className="max-w-6xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Timetable Management</h1>
        <p className="text-sm text-gray-500 mt-1">
          Manage class schedules, detect conflicts, and coordinate instructor availability
        </p>
      </div>

      {/* Conflicts Alert */}
      {conflicts.length > 0 && (
        <div className="card bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 mb-6">
          <h2 className="font-semibold text-red-800 dark:text-red-200 mb-3">
            ⚠️ {conflicts.length} Schedule Conflict{conflicts.length !== 1 ? "s" : ""} Detected
          </h2>
          <div className="space-y-2">
            {conflicts.slice(0, 5).map((conflict, idx) => (
              <div
                key={idx}
                className="text-sm bg-white dark:bg-gray-900 p-3 rounded"
              >
                <p className="font-medium text-red-600 dark:text-red-400">
                  Instructor: {conflict.cls1.tutor.name}
                </p>
                <div className="mt-1 text-xs space-y-1">
                  <p>
                    • {conflict.cls1.course.courseCode} - {conflict.cls1.title} at{" "}
                    {new Date(conflict.cls1.scheduledAt).toLocaleString("en-UG")}
                  </p>
                  <p>
                    • {conflict.cls2.course.courseCode} - {conflict.cls2.title} at{" "}
                    {new Date(conflict.cls2.scheduledAt).toLocaleString("en-UG")}
                  </p>
                </div>
              </div>
            ))}
            {conflicts.length > 5 && (
              <p className="text-xs text-gray-500">
                And {conflicts.length - 5} more conflicts...
              </p>
            )}
          </div>
        </div>
      )}

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-4 mb-6">
        <div className="card text-center">
          <p className="text-2xl font-bold text-accent">{classes.length}</p>
          <p className="text-sm text-gray-500">Upcoming Classes</p>
        </div>
        <div className="card text-center">
          <p className="text-2xl font-bold text-blue-600">{instructors.length}</p>
          <p className="text-sm text-gray-500">Active Instructors</p>
        </div>
        <div className="card text-center">
          <p className="text-2xl font-bold text-green-600">
            {classes.filter((c) => c.status === "SCHEDULED").length}
          </p>
          <p className="text-sm text-gray-500">Scheduled</p>
        </div>
        <div className="card text-center">
          <p className="text-2xl font-bold text-red-600">{conflicts.length}</p>
          <p className="text-sm text-gray-500">Conflicts</p>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="card mb-6">
        <h2 className="font-semibold mb-4">Quick Actions</h2>
        <div className="flex flex-wrap gap-3">
          <Link href="/admin/timetable/create" className="btn btn-primary">
            Create New Class
          </Link>
          <Link href="/admin/timetable/bulk" className="btn btn-secondary">
            Bulk Upload Schedule
          </Link>
          <Link href="/admin/timetable/calendar" className="btn btn-secondary">
            Calendar View
          </Link>
        </div>
      </div>

      {/* Upcoming Classes by Week */}
      <div className="space-y-6">
        {Object.keys(classesByWeek).length === 0 ? (
          <div className="card">
            <div className="text-center py-12">
              <p className="text-3xl mb-3">📅</p>
              <p className="text-gray-500 text-sm mb-4">
                No upcoming classes scheduled.
              </p>
              {pastClasses.length > 0 && (
                <p className="text-xs text-gray-400 mb-4">
                  Last scheduled class was on {new Date(pastClasses[0].scheduledAt).toLocaleDateString("en-UG")}
                </p>
              )}
              <Link href="/admin/timetable/create" className="btn btn-primary">
                Create New Classes
              </Link>
            </div>
          </div>
        ) : (
          <>
            <h2 className="font-semibold text-lg">Upcoming Schedule</h2>
            {Object.entries(classesByWeek).map(([week, weekClasses]) => (
              <div key={week} className="card">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold">Week of {week}</h3>
                  <span className="text-sm text-gray-500">
                    {weekClasses.length} class{weekClasses.length !== 1 ? "es" : ""}
                  </span>
                </div>
                
                <div className="space-y-2">
                  {weekClasses.map((cls) => {
                    const date = new Date(cls.scheduledAt);
                    const dayName = date.toLocaleDateString("en-UG", { weekday: "long", timeZone: "Africa/Nairobi" });
                    const time = date.toLocaleTimeString("en-UG", {
                      hour: "2-digit",
                      minute: "2-digit",
                      timeZone: "Africa/Nairobi",
                    });
                    const dateStr = date.toLocaleDateString("en-UG", { 
                      month: "short",
                      day: "numeric",
                      timeZone: "Africa/Nairobi"
                    });

                    const hasConflict = conflicts.some(
                      (c) => c.cls1.id === cls.id || c.cls2.id === cls.id,
                    );

                    return (
                      <div
                        key={cls.id}
                        className={`flex items-center justify-between p-3 rounded border ${
                          hasConflict
                            ? "bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800"
                            : "bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700"
                        }`}
                      >
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-3 mb-1">
                            <span className="font-medium text-sm text-gray-600 dark:text-gray-400 w-20">
                              {dayName}
                            </span>
                            <span className="font-mono text-sm font-semibold">
                              {time}
                            </span>
                            <span className="text-xs text-gray-500">{dateStr}</span>
                            {hasConflict && (
                              <span className="badge badge-danger text-xs">Conflict</span>
                            )}
                          </div>
                          <p className="font-medium text-sm">{cls.title}</p>
                          <div className="flex gap-4 text-xs text-gray-500 mt-1">
                            <span>{cls.course.courseCode}</span>
                            <span>Block {cls.block?.order}</span>
                            <span>Tutor: {cls.tutor.name}</span>
                            {cls.venue && <span>📍 {cls.venue}</span>}
                          </div>
                        </div>
                        <div className="flex gap-2 flex-shrink-0">
                          <Link
                            href={`/admin/timetable/${cls.id}/edit`}
                            className="btn btn-sm btn-outline"
                          >
                            Edit
                          </Link>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </>
        )}
      </div>

      {/* Recent Past Classes */}
      {pastClasses.length > 0 && (
        <details className="card mt-6">
          <summary className="cursor-pointer font-semibold text-sm text-gray-600 hover:text-gray-900 py-2">
            Recent Past Classes ({pastClasses.length})
          </summary>
          <div className="space-y-2 mt-4">
            {pastClasses.slice(0, 10).map((cls) => (
              <div
                key={cls.id}
                className="flex items-center justify-between p-2 text-sm border-b border-gray-100 dark:border-gray-800"
              >
                <div>
                  <span className="font-medium">{cls.title}</span>
                  <span className="text-gray-500 text-xs ml-2">
                    {new Date(cls.scheduledAt).toLocaleDateString("en-UG", { timeZone: "Africa/Nairobi" })} at{" "}
                    {new Date(cls.scheduledAt).toLocaleTimeString("en-UG", {
                      hour: "2-digit",
                      minute: "2-digit",
                      timeZone: "Africa/Nairobi",
                    })}
                  </span>
                </div>
                <span className="text-xs text-gray-500">{cls.tutor.name}</span>
              </div>
            ))}
          </div>
        </details>
      )}

      {/* Past Events (Orientation Week, etc.) */}
      {pastEvents.length > 0 && (
        <details className="card mt-6" open>
          <summary className="cursor-pointer font-semibold text-sm text-gray-600 hover:text-gray-900 py-2">
            Past Events ({pastEvents.length})
          </summary>
          <div className="space-y-2 mt-4">
            {pastEvents.map((event) => (
              <div
                key={event.id}
                className="flex items-center justify-between p-3 rounded bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800"
              >
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-1">
                    <span className="text-xs font-semibold text-blue-600 dark:text-blue-400">
                      {event.eventType}
                    </span>
                    <span className="text-xs text-gray-500">
                      {new Date(event.eventDate).toLocaleDateString("en-UG", { 
                        weekday: "short",
                        month: "short", 
                        day: "numeric",
                        timeZone: "Africa/Nairobi"
                      })}
                      {event.endDate && ` - ${new Date(event.endDate).toLocaleDateString("en-UG", { 
                        month: "short", 
                        day: "numeric",
                        timeZone: "Africa/Nairobi"
                      })}`}
                    </span>
                  </div>
                  <p className="font-medium text-sm">{event.title}</p>
                  {event.description && (
                    <p className="text-xs text-gray-600 dark:text-gray-400 mt-1 line-clamp-2">
                      {event.description}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </details>
      )}
    </div>
  );
}
