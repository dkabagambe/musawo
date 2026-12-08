import { auth } from "@/lib/auth/server";
import { redirect, notFound } from "next/navigation";
import { db } from "@/lib/db";
import { can } from "@/lib/rbac";
import TimetableEditClient from "./TimetableEditClient";

export const dynamic = "force-dynamic";

export const metadata = { title: "Edit Timetable Session - Admin" };

interface Props {
  params: { id: string };
}

export default async function TimetableEditPage({ params }: Props) {
  const session = await auth();
  if (!session?.user || !can(session.user.role, "bookings.manage"))
    redirect("/403");

  // Fetch the live class
  const liveClass = await db.liveClass.findUnique({
    where: { id: params.id },
    include: {
      course: {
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
      },
      block: {
        select: {
          id: true,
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
    },
  });

  if (!liveClass) {
    notFound();
  }

  // Fetch all courses and instructors for the form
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
        <h1 className="text-2xl font-bold">Edit Timetable Session</h1>
        <p className="text-sm text-gray-500 mt-1">
          Update the details of this scheduled class session
        </p>
      </div>

      <TimetableEditClient
        liveClass={liveClass}
        courses={courses}
        instructors={instructors}
      />
    </div>
  );
}
