import { auth } from "@/lib/auth/server";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { can } from "@/lib/rbac";
export const dynamic = "force-dynamic";


export const metadata = { title: "Attendance - Admin" };

interface Props {
  searchParams: { classId?: string };
}

export default async function AdminAttendancePage({ searchParams }: Props) {
  const session = await auth();
  if (!session?.user || !can(session.user.role, "students.view")) redirect("/403");

  const recentClasses = await db.liveClass.findMany({
    where: {
      status: { in: ["COMPLETED", "LIVE"] },
      attendance: { some: {} },
    },
    orderBy: { scheduledAt: "desc" },
    take: 20,
    include: {
      course: { select: { title: true } },
      tutor: { select: { name: true } },
      _count: { select: { attendance: true } },
    },
  });

  const selectedId = searchParams.classId ?? recentClasses[0]?.id ?? null;

  let attendanceRecords: any[] = [];

  if (selectedId) {
    // Get the selected class with course info
    const selectedClass = await db.liveClass.findUnique({
      where: { id: selectedId },
      include: { course: true },
    });

    if (selectedClass) {
      // Get all students enrolled in this course
      const enrolledStudents = await db.enrolment.findMany({
        where: {
          courseId: selectedClass.courseId,
          status: "ACTIVE",
        },
        include: {
          user: { select: { id: true, name: true, studentNumber: true } },
        },
      });

      // Get existing attendance records for this class
      const existingAttendance = await db.attendance.findMany({
        where: { liveClassId: selectedId },
        include: {
          user: { select: { id: true, name: true, studentNumber: true } },
        },
      });

      // Create a map of existing attendance by userId
      const attendanceMap = new Map(
        existingAttendance.map((a) => [a.userId, a])
      );

      // Build complete list: enrolled students with their attendance status
      attendanceRecords = enrolledStudents.map((enrolment) => {
        const existing = attendanceMap.get(enrolment.userId);
        if (existing) {
          // Student has an attendance record
          return existing;
        } else {
          // Student doesn't have an attendance record - create a placeholder
          return {
            id: null, // null ID indicates no record exists
            userId: enrolment.userId,
            liveClassId: selectedId,
            markedPresent: false,
            joinedAt: null,
            markedAt: null,
            user: enrolment.user,
          };
        }
      });

      // Sort by name
      attendanceRecords.sort((a, b) =>
        a.user.name.localeCompare(b.user.name)
      );
    }
  }

  const selectedClass = recentClasses.find((c) => c.id === selectedId);
  
  // Count only records that have been marked (id !== null)
  const markedRecords = attendanceRecords.filter((a: any) => a.id !== null);
  const presentCount = markedRecords.filter((a: any) => a.markedPresent).length;
  const absentCount = markedRecords.filter((a: any) => !a.markedPresent).length;
  const notMarkedCount = attendanceRecords.filter((a: any) => a.id === null).length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Attendance Records</h1>
        <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
          View and monitor student attendance from live classes
        </p>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Class List Sidebar */}
        <div className="lg:col-span-1">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
            <h2 className="font-semibold text-sm mb-4 text-gray-700 dark:text-gray-300 uppercase tracking-wide flex items-center gap-2">
              <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              Recent Classes
            </h2>
            {recentClasses.length === 0 ? (
              <div className="text-center py-8">
                <div className="text-4xl mb-3">📋</div>
                <p className="text-gray-500 dark:text-gray-400 text-sm">
                  No classes with attendance yet
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                {recentClasses.map((c) => (
                  <a
                    key={c.id}
                    href={`/admin/attendance?classId=${c.id}`}
                    className={`block rounded-lg px-4 py-3 text-sm no-underline transition-all ${
                      selectedId === c.id
                        ? "bg-primary text-white shadow-md"
                        : "hover:bg-gray-50 dark:hover:bg-gray-700 border border-gray-200 dark:border-gray-700"
                    }`}
                  >
                    <p className="font-medium truncate">{c.title}</p>
                    <p className={`text-xs mt-1 ${selectedId === c.id ? "text-white/80" : "text-gray-500 dark:text-gray-400"}`}>
                      {c.course.title}
                    </p>
                    <div className={`flex items-center gap-3 mt-2 text-xs ${selectedId === c.id ? "text-white/70" : "text-gray-500 dark:text-gray-400"}`}>
                      <span className="inline-flex items-center gap-1">
                        <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                        {new Date(c.scheduledAt).toLocaleDateString("en-UG")}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                        </svg>
                        {c._count.attendance}
                      </span>
                    </div>
                  </a>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Attendance Details */}
        <div className="lg:col-span-2">
          {!selectedClass ? (
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-16 text-center">
              <div className="text-6xl mb-4">👥</div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">Select a Class</h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Choose a class from the list to view attendance records
              </p>
            </div>
          ) : (
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
              {/* Class Header */}
              <div className="bg-gradient-to-r from-primary/10 to-primary/5 border-b border-gray-200 dark:border-gray-700 px-6 py-5">
                <h2 className="font-semibold text-lg text-gray-900 dark:text-white mb-2">{selectedClass.title}</h2>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-gray-600 dark:text-gray-400">
                  <span className="inline-flex items-center gap-1.5">
                    <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                    </svg>
                    {selectedClass.course.title}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                    {selectedClass.tutor.name}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    {new Date(selectedClass.scheduledAt).toLocaleString("en-UG", { 
                      weekday: "short",
                      month: "short",
                      day: "numeric",
                      hour: "2-digit",
                      minute: "2-digit"
                    })}
                  </span>
                </div>
              </div>

              {attendanceRecords.length === 0 ? (
                <div className="p-16 text-center">
                  <div className="text-5xl mb-3">📝</div>
                  <p className="text-gray-500 dark:text-gray-400 text-sm">
                    No attendance records for this class yet
                  </p>
                </div>
              ) : (
                <div className="p-6">
                  {/* Stats */}
                  <div className="grid grid-cols-4 gap-4 mb-6">
                    <div className="bg-green-50 dark:bg-green-900/20 rounded-lg p-4 border border-green-200 dark:border-green-800">
                      <div className="text-2xl font-bold text-green-700 dark:text-green-400">{presentCount}</div>
                      <div className="text-xs text-green-600 dark:text-green-500 mt-1">Present</div>
                    </div>
                    <div className="bg-red-50 dark:bg-red-900/20 rounded-lg p-4 border border-red-200 dark:border-red-800">
                      <div className="text-2xl font-bold text-red-700 dark:text-red-400">{absentCount}</div>
                      <div className="text-xs text-red-600 dark:text-red-500 mt-1">Absent</div>
                    </div>
                    {notMarkedCount > 0 && (
                      <div className="bg-gray-50 dark:bg-gray-900/20 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
                        <div className="text-2xl font-bold text-gray-700 dark:text-gray-400">{notMarkedCount}</div>
                        <div className="text-xs text-gray-600 dark:text-gray-500 mt-1">Not Marked</div>
                      </div>
                    )}
                    <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4 border border-blue-200 dark:border-blue-800">
                      <div className="text-2xl font-bold text-blue-700 dark:text-blue-400">
                        {markedRecords.length > 0
                          ? `${Math.round((presentCount / markedRecords.length) * 100)}%`
                          : "0%"
                        }
                      </div>
                      <div className="text-xs text-blue-600 dark:text-blue-500 mt-1">Rate</div>
                    </div>
                  </div>

                  {/* Table */}
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="text-left text-xs text-gray-500 dark:text-gray-400 border-b border-gray-200 dark:border-gray-700">
                          <th className="pb-3 font-semibold pr-4">Student Name</th>
                          <th className="pb-3 font-semibold pr-4">Registration No.</th>
                          <th className="pb-3 font-semibold">Attendance Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                        {attendanceRecords.map((a) => (
                          <tr key={a.id || `placeholder-${a.userId}`} className="hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors">
                            <td className="py-3 pr-4 font-medium text-gray-900 dark:text-white">{a.user.name}</td>
                            <td className="py-3 pr-4 font-mono text-xs text-gray-500 dark:text-gray-400">
                              {a.user.studentNumber ?? "-"}
                            </td>
                            <td className="py-3">
                              {a.id === null ? (
                                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300">
                                  ⚪ Not Marked
                                </span>
                              ) : a.markedPresent ? (
                                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-200">
                                  ✓ Present
                                </span>
                              ) : a.joinedAt ? (
                                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800 dark:bg-yellow-900/50 dark:text-yellow-200">
                                  ⚠ Joined
                                </span>
                              ) : (
                                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-200">
                                  ✗ Absent
                                </span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
