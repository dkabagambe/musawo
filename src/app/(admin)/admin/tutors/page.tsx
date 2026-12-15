import { auth } from "@/lib/auth/server";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { can } from "@/lib/rbac";
import Image from "next/image";
import Link from "next/link";
export const dynamic = "force-dynamic";

export const metadata = { title: "Instructors - Admin" };

export default async function AdminInstructorsPage() {
  const session = await auth();
  if (!session?.user || !can(session.user.role, "students.view")) redirect("/403");

  const instructors = await db.user.findMany({
    where: { role: "INSTRUCTOR" },
    orderBy: { name: "asc" },
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      avatarUrl: true,
      _count: {
        select: {
          taughtCourses: true, // main tutor
          coTaughtCourses: true, // co-tutor
          liveClasses: true, // classes held
        },
      },
      taughtCourses: {
        select: {
          id: true,
          title: true,
          courseCode: true,
        },
        take: 5,
      },
      updatedAt: true,
    },
  });

  // Get scheduled classes count for each instructor
  const scheduledCounts = await Promise.all(
    instructors.map(async (instructor) => {
      const scheduled = await db.liveClass.count({
        where: {
          tutorId: instructor.id,
          status: "SCHEDULED",
        },
      });
      return { id: instructor.id, scheduled };
    }),
  );

  const scheduledMap = Object.fromEntries(
    scheduledCounts.map((s) => [s.id, s.scheduled]),
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Instructors</h1>
        <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
          View and maintain instructor records • {instructors.length} total instructors
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 sm:grid-cols-3 mb-8">
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Instructors</p>
              <p className="text-3xl font-bold text-primary mt-2">{instructors.length}</p>
            </div>
            <div className="p-3 bg-primary/10 rounded-full">
              <svg className="h-8 w-8 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
            </div>
          </div>
        </div>
        
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Classes Held</p>
              <p className="text-3xl font-bold text-green-600 mt-2">
                {instructors.reduce((sum, i) => sum + i._count.liveClasses, 0)}
              </p>
            </div>
            <div className="p-3 bg-green-100 dark:bg-green-900/30 rounded-full">
              <svg className="h-8 w-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          </div>
        </div>
        
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Upcoming Classes</p>
              <p className="text-3xl font-bold text-blue-600 mt-2">
                {Object.values(scheduledMap).reduce((sum, count) => sum + count, 0)}
              </p>
            </div>
            <div className="p-3 bg-blue-100 dark:bg-blue-900/30 rounded-full">
              <svg className="h-8 w-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
          </div>
        </div>
      </div>

      {instructors.length === 0 ? (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-16 text-center">
          <div className="text-6xl mb-4">👨‍🏫</div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">No Instructors Yet</h3>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Instructors will appear here once accounts are created by the Principal
          </p>
        </div>
      ) : (
        <div className="grid gap-4">
          {instructors.map((instructor) => {
            const totalCourses = instructor._count.taughtCourses + instructor._count.coTaughtCourses;
            const held = instructor._count.liveClasses;
            const scheduled = scheduledMap[instructor.id] || 0;

            return (
              <div key={instructor.id} className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6 hover:shadow-md transition-shadow">
                <div className="flex flex-col md:flex-row md:items-start gap-6">
                  {/* Avatar */}
                  <div className="w-20 h-20 rounded-full bg-gradient-to-br from-primary/20 to-primary/10 flex-shrink-0 overflow-hidden ring-2 ring-gray-100 dark:ring-gray-700">
                    {instructor.avatarUrl ? (
                      <Image
                        src={instructor.avatarUrl}
                        alt={instructor.name}
                        width={80}
                        height={80}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-2xl font-bold text-primary">
                        {instructor.name.split(" ").map((n) => n[0]).join("")}
                      </div>
                    )}
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <h2 className="text-xl font-semibold text-gray-900 dark:text-white">{instructor.name}</h2>
                    <div className="mt-1 space-y-1">
                      <p className="text-sm text-gray-600 dark:text-gray-400 flex items-center gap-2">
                        <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                        </svg>
                        {instructor.email}
                      </p>
                      {instructor.phone && (
                        <p className="text-sm text-gray-600 dark:text-gray-400 flex items-center gap-2">
                          <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                          </svg>
                          {instructor.phone}
                        </p>
                      )}
                    </div>

                    {/* Courses */}
                    {instructor.taughtCourses.length > 0 && (
                      <div className="mt-4">
                        <p className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-2">Teaching Courses:</p>
                        <div className="flex flex-wrap gap-2">
                          {instructor.taughtCourses.map((course) => (
                            <span
                              key={course.id}
                              className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-primary/10 text-primary border border-primary/20"
                            >
                              {course.courseCode || course.title}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Stats */}
                    <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-4">
                      <div className="text-center p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                        <p className="text-2xl font-bold text-gray-900 dark:text-white">{totalCourses}</p>
                        <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">Courses</p>
                      </div>
                      <div className="text-center p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
                        <p className="text-2xl font-bold text-green-700 dark:text-green-400">{held}</p>
                        <p className="text-xs text-green-600 dark:text-green-500 mt-1">Held</p>
                      </div>
                      <div className="text-center p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                        <p className="text-2xl font-bold text-blue-700 dark:text-blue-400">{scheduled}</p>
                        <p className="text-xs text-blue-600 dark:text-blue-500 mt-1">Scheduled</p>
                      </div>
                      <div className="text-center p-3 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
                        <p className="text-xs text-purple-600 dark:text-purple-400 font-medium mt-1">Last Active</p>
                        <p className="text-xs text-purple-700 dark:text-purple-300 font-semibold">
                          {new Date(instructor.updatedAt).toLocaleDateString("en-UG", { month: "short", day: "numeric" })}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Action Button */}
                  <div className="flex-shrink-0">
                    <Link
                      href={`/admin/tutors/${instructor.id}`}
                      className="inline-flex items-center px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors font-medium text-sm shadow-sm"
                    >
                      View Details
                      <svg className="h-4 w-4 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                      </svg>
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
