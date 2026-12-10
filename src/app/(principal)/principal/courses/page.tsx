import { auth } from "@/lib/auth/server";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { can } from "@/lib/rbac";
import ApprovalRequestForm from "../ApprovalRequestForm";
import Link from "next/link";
export const dynamic = "force-dynamic";


export const metadata = { title: "Courses - Principal" };

export default async function PrincipalCoursesPage() {
  const session = await auth();
  if (!session?.user || !can(session.user.role, "content.approve")) redirect("/dashboard");

  const courses = await db.course.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      tutor: { select: { name: true } },
      _count: { select: { enrolments: true, blocks: true } },
    },
  });

  const STATUS_COLOURS: Record<string, string> = {
    PUBLISHED: "badge-success",
    DRAFT:     "badge-warning",
    ARCHIVED:  "badge-neutral",
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold text-primary">Courses</h1>
          <p className="text-sm text-gray-500 mt-0.5">Review and approve course content</p>
        </div>
        {can(session.user.role, "courses.edit") && (
          <ApprovalRequestForm
            type="COURSE_CHANGE"
            label="Course / Subject Change"
            description="Courses and subjects require Director approval to create or modify."
            buttonLabel="Submit course change request"
            placeholder="Describe the new course or the modification (title, content, duration, prerequisites, instructor) and the reason..."
          />
        )}
      </div>

      <div className="card overflow-x-auto">
        {courses.length === 0 ? (
          <p className="text-gray-400 text-sm text-center py-8">No courses yet.</p>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-gray-400 border-b border-border">
                <th className="pb-3 pt-2 font-semibold pr-4 whitespace-nowrap">Title</th>
                <th className="pb-3 pt-2 font-semibold pr-4 whitespace-nowrap">Instructor</th>
                <th className="pb-3 pt-2 font-semibold pr-4 whitespace-nowrap">Category</th>
                <th className="pb-3 pt-2 font-semibold pr-4 whitespace-nowrap">Status</th>
                <th className="pb-3 pt-2 font-semibold pr-4 text-center whitespace-nowrap">Blocks</th>
                <th className="pb-3 pt-2 font-semibold pr-4 text-center whitespace-nowrap">Enrolled</th>
                <th className="pb-3 pt-2 font-semibold pr-4 whitespace-nowrap">Note</th>
                <th className="pb-3 pt-2 font-semibold text-right whitespace-nowrap">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {courses.map((c) => (
                <tr key={c.id} className="hover:bg-surface/50 transition-colors">
                  <td className="py-3.5 pr-4 align-middle">
                    <div>
                      <div className="font-semibold text-gray-900">{c.title}</div>
                      <p className="text-xs text-gray-400 mt-0.5">/{c.slug}</p>
                    </div>
                  </td>
                  <td className="py-3.5 pr-4 text-sm text-gray-600 align-middle">{c.tutor.name}</td>
                  <td className="py-3.5 pr-4 align-middle">
                    <span className={`badge text-xs ${c.category === "PROFESSIONAL" ? "badge-info" : "badge-neutral"}`}>
                      {c.category}
                    </span>
                  </td>
                  <td className="py-3.5 pr-4 align-middle">
                    <span className={`badge text-xs ${STATUS_COLOURS[c.status] ?? "badge-neutral"}`}>
                      {c.status}
                    </span>
                  </td>
                  <td className="py-3.5 pr-4 text-center text-sm align-middle">{c._count.blocks}</td>
                  <td className="py-3.5 pr-4 text-center text-sm align-middle">{c._count.enrolments}</td>
                  <td className="py-3.5 pr-4 text-xs text-gray-500 max-w-[120px] truncate align-middle">
                    {c.contentNote ?? "-"}
                  </td>
                  <td className="py-3.5 text-right align-middle">
                    <Link
                      href={`/principal/courses/${c.id}`}
                      className="btn-action-primary"
                    >
                      <span>View</span>
                      <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                      </svg>
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
