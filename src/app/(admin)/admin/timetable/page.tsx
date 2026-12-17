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
  const pastClasses = await db.liveClass.findMany({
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
    <div className="portal-content">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-semibold text-portal-text leading-tight mb-2">Timetable Management</h1>
        <p className="text-sm text-portal-muted">
          Manage class schedules, detect conflicts, and coordinate instructor availability
        </p>
      </div>

      {/* Conflicts Alert */}
      {conflicts.length > 0 && (
        <div className="mb-6 bg-red-50 border-l-4 border-red-500 rounded-xl p-5 shadow-sm">
          <div className="flex items-start gap-3">
            <div className="flex-shrink-0">
              <svg className="h-5 w-5 text-red-500" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="text-sm font-semibold text-red-800 mb-3">
                {conflicts.length} Schedule Conflict{conflicts.length !== 1 ? "s" : ""} Detected
              </h3>
              <div className="space-y-2">
                {conflicts.slice(0, 5).map((conflict, idx) => (
                  <div key={idx} className="text-xs bg-white p-3 rounded-lg border border-red-200">
                    <p className="font-semibold text-red-700 mb-1.5">
                      👤 {conflict.cls1.tutor.name}
                    </p>
                    <ul className="space-y-1 text-gray-700">
                      <li className="flex items-start gap-1.5">
                        <span className="text-red-500 mt-0.5">•</span>
                        <span className="flex-1">{conflict.cls1.course.courseCode} - {conflict.cls1.title.substring(0, 60)}...</span>
                      </li>
                      <li className="flex items-start gap-1.5">
                        <span className="text-red-500 mt-0.5">•</span>
                        <span className="flex-1">{conflict.cls2.course.courseCode} - {conflict.cls2.title.substring(0, 60)}...</span>
                      </li>
                    </ul>
                  </div>
                ))}
                {conflicts.length > 5 && (
                  <p className="text-xs text-red-600 font-medium pt-1">
                    + {conflicts.length - 5} more conflict{conflicts.length - 5 !== 1 ? "s" : ""}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Stats Cards */}
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4 mb-8">
        <div className="bg-white rounded-xl border border-portal-card-border p-5 hover:shadow-md hover:border-portal-sidebar transition-all">
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <p className="text-sm font-medium text-portal-muted mb-1">Upcoming Classes</p>
              <p className="text-3xl font-bold text-portal-sidebar">{classes.length}</p>
            </div>
            <div className="p-3 bg-portal-primary-light rounded-xl">
              <svg className="h-8 w-8 text-portal-sidebar" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-xl border border-portal-card-border p-5 hover:shadow-md hover:border-portal-sidebar transition-all">
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <p className="text-sm font-medium text-portal-muted mb-1">Active Instructors</p>
              <p className="text-3xl font-bold text-blue-600">{instructors.length}</p>
            </div>
            <div className="p-3 bg-blue-50 rounded-xl">
              <svg className="h-8 w-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-xl border border-portal-card-border p-5 hover:shadow-md hover:border-portal-sidebar transition-all">
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <p className="text-sm font-medium text-portal-muted mb-1">Scheduled</p>
              <p className="text-3xl font-bold text-green-600">
                {classes.filter((c) => c.status === "SCHEDULED").length}
              </p>
            </div>
            <div className="p-3 bg-green-50 rounded-xl">
              <svg className="h-8 w-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-xl border border-portal-card-border p-5 hover:shadow-md hover:border-portal-sidebar transition-all">
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <p className="text-sm font-medium text-portal-muted mb-1">Conflicts</p>
              <p className="text-3xl font-bold text-red-600">{conflicts.length}</p>
            </div>
            <div className="p-3 bg-red-50 rounded-xl">
              <svg className="h-8 w-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-xl border border-portal-card-border p-6 mb-8 shadow-sm">
        <h2 className="text-lg font-semibold text-portal-text mb-4">Quick Actions</h2>
        <div className="flex flex-wrap gap-3">
          <Link 
            href="/admin/timetable/create" 
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-portal-sidebar text-white rounded-lg hover:bg-portal-primary-dark transition-all font-semibold text-sm shadow-sm"
          >
            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            <span>Create New Class</span>
          </Link>
          <Link 
            href="/admin/timetable/calendar" 
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-white border border-portal-card-border text-portal-text rounded-lg hover:bg-portal-primary-light hover:border-portal-sidebar transition-all font-medium text-sm"
          >
            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <span>Calendar View</span>
          </Link>
          <Link 
            href="/admin/timetable/matrix" 
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-white border border-portal-card-border text-portal-text rounded-lg hover:bg-portal-primary-light hover:border-portal-sidebar transition-all font-medium text-sm"
          >
            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 5a1 1 0 011-1h4a1 1 0 011 1v7a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM14 5a1 1 0 011-1h4a1 1 0 011 1v7a1 1 0 01-1 1h-4a1 1 0 01-1-1V5zM4 16a1 1 0 011-1h4a1 1 0 011 1v3a1 1 0 01-1 1H5a1 1 0 01-1-1v-3zM14 16a1 1 0 011-1h4a1 1 0 011 1v3a1 1 0 01-1 1h-4a1 1 0 01-1-1v-3z" />
            </svg>
            <span>Matrix View</span>
          </Link>
        </div>
      </div>

      {/* Upcoming Classes by Week */}
      <div className="space-y-6 mb-8">
        {Object.keys(classesByWeek).length === 0 ? (
          <div className="bg-white rounded-xl border border-portal-card-border p-16 text-center shadow-sm">
            <div className="text-6xl mb-4">📅</div>
            <h3 className="text-lg font-semibold text-portal-text mb-2">
              No Upcoming Classes
            </h3>
            <p className="text-sm text-portal-muted mb-8">
              {pastClasses.length > 0 
                ? `Last scheduled class was on ${new Date(pastClasses[0].scheduledAt).toLocaleDateString("en-UG", { timeZone: "Africa/Nairobi" })}`
                : "Get started by creating your first class"
              }
            </p>
            <Link 
              href="/admin/timetable/create" 
              className="inline-flex items-center gap-2 px-6 py-2.5 bg-portal-sidebar text-white rounded-lg hover:bg-portal-primary-dark transition-all font-semibold shadow-sm"
            >
              <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              <span>Create New Classes</span>
            </Link>
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold text-portal-text">Upcoming Schedule</h2>
              <span className="text-sm text-portal-muted">
                {Object.keys(classesByWeek).length} week{Object.keys(classesByWeek).length !== 1 ? "s" : ""}
              </span>
            </div>
            {Object.entries(classesByWeek).map(([week, weekClasses]) => (
              <div key={week} className="bg-white rounded-xl border border-portal-card-border overflow-hidden shadow-sm">
                <div className="bg-portal-primary-light px-6 py-4 border-b border-portal-card-border">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-semibold text-portal-text">
                      Week of {week}
                    </h3>
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-portal-sidebar text-white">
                      {weekClasses.length} class{weekClasses.length !== 1 ? "es" : ""}
                    </span>
                  </div>
                </div>
                
                <div className="divide-y divide-portal-card-border">
                  {weekClasses.map((cls) => {
                    const date = new Date(cls.scheduledAt);
                    const dayName = date.toLocaleDateString("en-GB", { weekday: "long", timeZone: "Africa/Kampala" });
                    const time = date.toLocaleTimeString("en-GB", {
                      hour: "2-digit",
                      minute: "2-digit",
                      timeZone: "Africa/Kampala",
                    });
                    const dateStr = date.toLocaleDateString("en-GB", { 
                      month: "short",
                      day: "numeric",
                      timeZone: "Africa/Kampala"
                    });

                    const hasConflict = conflicts.some(
                      (c) => c.cls1.id === cls.id || c.cls2.id === cls.id,
                    );

                    return (
                      <div
                        key={cls.id}
                        className={`px-6 py-5 hover:bg-portal-primary-light transition-colors ${
                          hasConflict ? "bg-red-50" : ""
                        }`}
                      >
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1 min-w-0">
                            {/* Time and Date */}
                            <div className="flex flex-wrap items-center gap-3 mb-2.5">
                              <span className="inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-medium bg-white border border-portal-card-border text-portal-text">
                                {dayName}
                              </span>
                              <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-portal-text">
                                <svg className="h-4 w-4 text-portal-sidebar" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                                {time}
                              </span>
                              <span className="text-xs text-portal-muted">
                                {dateStr}
                              </span>
                              {hasConflict && (
                                <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold bg-red-100 text-red-800">
                                  ⚠️ Conflict
                                </span>
                              )}
                            </div>
                            
                            {/* Class Title */}
                            <p className="font-semibold text-portal-text mb-2.5 line-clamp-2">
                              {cls.title}
                            </p>
                            
                            {/* Meta Info */}
                            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-portal-muted">
                              <span className="inline-flex items-center gap-1.5">
                                <svg className="h-4 w-4 text-portal-sidebar" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                                </svg>
                                <span className="font-medium text-portal-text">{cls.course.courseCode}</span>
                              </span>
                              <span className="inline-flex items-center gap-1.5">
                                <svg className="h-4 w-4 text-portal-sidebar" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                                </svg>
                                Block {cls.block?.order}
                              </span>
                              <span className="inline-flex items-center gap-1.5">
                                <svg className="h-4 w-4 text-portal-sidebar" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                </svg>
                                {cls.tutor.name}
                              </span>
                              {cls.venue && (
                                <span className="inline-flex items-center gap-1.5">
                                  <svg className="h-4 w-4 text-portal-sidebar" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                                  </svg>
                                  {cls.venue}
                                </span>
                              )}
                            </div>
                          </div>
                          
                          {/* Edit Button */}
                          <Link
                            href={`/admin/timetable/${cls.id}/edit`}
                            className="flex-shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 border border-portal-card-border rounded-lg text-xs font-medium text-portal-text bg-white hover:bg-portal-primary-light hover:border-portal-sidebar transition-all"
                          >
                            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                            </svg>
                            <span>Edit</span>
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
        <details className="bg-white rounded-xl border border-portal-card-border overflow-hidden mt-6 shadow-sm">
          <summary className="cursor-pointer px-6 py-4 hover:bg-portal-primary-light transition-colors border-b border-portal-card-border">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-portal-text">Recent Past Classes</h3>
              <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-portal-primary-light text-portal-sidebar">
                {pastClasses.length} class{pastClasses.length !== 1 ? "es" : ""}
              </span>
            </div>
          </summary>
          <div className="divide-y divide-portal-card-border">
            {pastClasses.slice(0, 10).map((cls) => (
              <div key={cls.id} className="px-6 py-3.5 hover:bg-portal-primary-light transition-colors">
                <div className="flex items-center justify-between">
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm text-portal-text truncate">{cls.title}</p>
                    <p className="text-xs text-portal-muted mt-1">
                      {new Date(cls.scheduledAt).toLocaleDateString("en-GB", { weekday: "short", month: "short", day: "numeric", timeZone: "Africa/Kampala" })} at {new Date(cls.scheduledAt).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "Africa/Kampala" })} • {cls.tutor.name}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </details>
      )}

      {/* Past Events (Orientation Week, etc.) */}
      {pastEvents.length > 0 && (
        <details className="bg-white rounded-xl border border-portal-card-border overflow-hidden mt-6 shadow-sm" open>
          <summary className="cursor-pointer px-6 py-4 bg-gradient-to-r from-blue-50 to-indigo-50 hover:from-blue-100 hover:to-indigo-100 transition-colors border-b border-blue-200">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <svg className="h-5 w-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <div>
                  <h3 className="font-semibold text-portal-text">Past Events</h3>
                  <p className="text-xs text-portal-muted mt-0.5">Completed activities and milestones</p>
                </div>
              </div>
              <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-blue-100 text-blue-700">
                {pastEvents.length} event{pastEvents.length !== 1 ? "s" : ""}
              </span>
            </div>
          </summary>
          <div className="divide-y divide-portal-card-border">
            {pastEvents.map((event) => (
              <div key={event.id} className="px-6 py-4 hover:bg-gradient-to-r hover:from-blue-50/50 hover:to-transparent transition-colors">
                <div className="flex items-start gap-4">
                  <div className="flex-shrink-0 p-2 bg-blue-100 rounded-lg">
                    <svg className="h-5 w-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-2">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-100 text-blue-700">
                        {event.eventType}
                      </span>
                      <span className="inline-flex items-center gap-1.5 text-xs text-portal-muted">
                        <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                        {new Date(event.eventDate).toLocaleDateString("en-UG", { weekday: "short", month: "short", day: "numeric", timeZone: "Africa/Nairobi" })}
                        {event.endDate && (<><span className="text-gray-400">→</span>{new Date(event.endDate).toLocaleDateString("en-UG", { weekday: "short", month: "short", day: "numeric", timeZone: "Africa/Nairobi" })}</>)}
                      </span>
                    </div>
                    <h4 className="font-semibold text-portal-text mb-1">{event.title}</h4>
                    {event.description && (<p className="text-sm text-portal-muted line-clamp-2">{event.description}</p>)}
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
