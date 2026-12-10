import { auth } from "@/lib/auth/server";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { can } from "@/lib/rbac";
import Link from "next/link";
import ToggleStatusButton from "./ToggleStatusButton";
export const dynamic = "force-dynamic";


export const metadata = { title: "Courses - Admin" };

export default async function AdminCoursesPage() {
  const session = await auth();
  // Principal+ manages course records; Admin (operations) is read-only elsewhere
  if (!session?.user || !can(session.user.role, "courses.create"))
    redirect("/403");

  const courses = await db.course.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      tutor: { select: { name: true } },
      _count: { select: { enrolments: true, blocks: true } },
      blocks: { select: { _count: { select: { lessons: true } } } },
    },
  });

  return (
    <div className="max-w-6xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl">Courses</h1>
      </div>

      <div className="card overflow-x-auto">
        {courses.length === 0 ? (
          <p className="text-gray-400 text-sm text-center py-8">
            No courses yet.
          </p>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-gray-400 border-b border-border">
                <th className="pb-3 pt-2 font-semibold pr-4 whitespace-nowrap">Title</th>
                <th className="pb-3 pt-2 font-semibold pr-4 whitespace-nowrap">Tutor</th>
                <th className="pb-3 pt-2 font-semibold pr-4 whitespace-nowrap">Status</th>
                <th className="pb-3 pt-2 font-semibold pr-4 text-center whitespace-nowrap">Blocks</th>
                <th className="pb-3 pt-2 font-semibold pr-4 text-center whitespace-nowrap">Lessons</th>
                <th className="pb-3 pt-2 font-semibold pr-4 text-center whitespace-nowrap">Enrolled</th>
                <th className="pb-3 pt-2 font-semibold text-right whitespace-nowrap">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {courses.map((c) => {
                const totalLessons = c.blocks.reduce(
                  (s, b) => s + b._count.lessons,
                  0,
                );
                return (
                  <tr key={c.id} className="hover:bg-surface/40 transition-colors">
                    <td className="py-3.5 pr-4 align-middle max-w-xs">
                      <p className="truncate font-semibold text-gray-900">{c.title}</p>
                      <p className="text-xs text-gray-400 font-mono mt-0.5">
                        {c.slug}
                      </p>
                    </td>
                    <td className="py-3.5 pr-4 text-gray-600 align-middle">{c.tutor.name}</td>
                    <td className="py-3.5 pr-4 align-middle">
                      {c.status === "PUBLISHED" ? (
                        <span className="badge badge-success">Published</span>
                      ) : c.status === "DRAFT" ? (
                        <span className="badge badge-warning">Draft</span>
                      ) : (
                        <span className="badge badge-danger">Archived</span>
                      )}
                    </td>
                    <td className="py-3.5 pr-4 text-center align-middle">{c._count.blocks}</td>
                    <td className="py-3.5 pr-4 text-center align-middle">{totalLessons}</td>
                    <td className="py-3.5 pr-4 text-center align-middle">
                      {c._count.enrolments}
                    </td>
                    <td className="py-3.5 text-right align-middle">
                      <div className="flex justify-end items-center gap-2">
                        <Link
                          href={`/courses/${c.slug}`}
                          target="_blank"
                          className="btn-action-accent"
                        >
                          <span>View</span>
                          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                          </svg>
                        </Link>
                        <ToggleStatusButton
                          courseId={c.id}
                          currentStatus={c.status}
                        />
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

