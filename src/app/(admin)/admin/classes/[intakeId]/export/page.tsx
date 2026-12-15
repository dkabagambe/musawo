import { auth } from "@/lib/auth/server";
import { redirect, notFound } from "next/navigation";
import { db } from "@/lib/db";
import { can } from "@/lib/rbac";
import Link from "next/link";
import ExportClassList from "./ExportClassList";
export const dynamic = "force-dynamic";

export const metadata = { title: "Export Class List - Admin" };

export default async function ExportClassListPage({
  params,
}: {
  params: { intakeId: string };
}) {
  const session = await auth();
  if (!session?.user || !can(session.user.role, "students.view")) redirect("/403");

  const intake = await db.intake.findUnique({
    where: { id: params.intakeId },
    include: {
      course: {
        select: {
          id: true,
          title: true,
          courseCode: true,
        },
      },
      enrolments: {
        include: {
          user: {
            select: {
              id: true,
              registrationNumber: true,
              name: true,
              email: true,
              phone: true,
              avatarUrl: true,
            },
          },
        },
        orderBy: {
          user: {
            registrationNumber: "asc",
          },
        },
      },
    },
  });

  if (!intake) notFound();

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-6">
        <Link
          href={`/admin/classes/${intake.id}`}
          className="inline-flex items-center gap-2 px-4 py-2 mb-4 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-200 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors font-medium text-sm shadow-sm"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Back to Roster
        </Link>
        <h1 className="text-2xl font-bold">Export Class List</h1>
        <p className="text-sm text-gray-500 mt-1">
          {intake.course.courseCode} - {intake.course.title} - {intake.label}
        </p>
      </div>

      <ExportClassList
        intakeId={intake.id}
        intakeLabel={intake.label}
        courseCode={intake.course.courseCode || ""}
        students={intake.enrolments.map((e) => ({
          id: e.user.id,
          registrationNumber: e.user.registrationNumber,
          name: e.user.name,
          email: e.user.email,
          phone: e.user.phone,
          status: e.status,
        }))}
      />
    </div>
  );
}
