import { auth } from "@/lib/auth/server";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { can } from "@/lib/rbac";
import TimetableCreateClient from "./TimetableCreateClient";

export const dynamic = "force-dynamic";

export const metadata = { title: "Create Timetable Session - Admin" };

export default async function TimetableCreatePage() {
  const session = await auth();
  if (!session?.user || !can(session.user.role, "bookings.manage"))
    redirect("/403");

  // Fetch courses and instructors
  const [courses, instructors] = await Promise.all([
    db.course.findMany({
      where: { status: "PUBLISHED" },
      select: {
        id: true,
        title: true,
        courseCode: true,
        blocks: {
          select: {
            id: true,
            title: true,
            order: true,
          },
          orderBy: { order: "asc" },
        },
      },
      orderBy: { courseCode: "asc" },
    }),
    db.user.findMany({
      where: { role: "INSTRUCTOR", status: "ACTIVE" },
      select: {
        id: true,
        name: true,
        email: true,
      },
      orderBy: { name: "asc" },
    }),
  ]);

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Create Timetable Session</h1>
        <p className="text-sm text-gray-500 mt-1">
          Schedule a new live class session
        </p>
      </div>

      <TimetableCreateClient courses={courses} instructors={instructors} />
    </div>
  );
}
