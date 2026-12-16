import { auth } from "@/lib/auth/server";
import { redirect, notFound } from "next/navigation";
import { db } from "@/lib/db";
import { can } from "@/lib/rbac";
import InstructorEditForm from "./InstructorEditForm";

export const dynamic = "force-dynamic";
export const metadata = { title: "Edit Instructor - Principal" };

interface Props {
  params: { id: string };
}

export default async function InstructorEditPage({ params }: Props) {
  const session = await auth();
  if (!session?.user || !can(session.user.role, "staff.edit")) {
    redirect("/403");
  }

  const [instructor, allCourses] = await Promise.all([
    db.user.findUnique({
      where: { id: params.id, role: "INSTRUCTOR" },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        professionalTitle: true,
        registrationNumber: true,
        dateOfBirth: true,
        gender: true,
        status: true,
        taughtCourses: {
          select: { id: true },
        },
      },
    }),
    db.course.findMany({
      where: { status: "PUBLISHED" },
      select: {
        id: true,
        title: true,
        courseCode: true,
        tutorId: true,
        tutor: { select: { name: true } },
      },
      orderBy: { title: "asc" },
    }),
  ]);

  if (!instructor) notFound();

  // Get current course assignments
  const assignedCourseIds = instructor.taughtCourses.map((c) => c.id);

  return (
    <div className="max-w-3xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">Edit Instructor</h1>
      <InstructorEditForm
        instructor={{
          ...instructor,
          dateOfBirth: instructor.dateOfBirth?.toISOString().split("T")[0] ?? null,
        }}
        allCourses={allCourses.map((c) => ({
          id: c.id,
          title: c.title,
          courseCode: c.courseCode ?? "",
          tutorId: c.tutorId,
          currentTutorName: c.tutorId !== instructor.id ? (c.tutor?.name ?? null) : null,
        }))}
        currentCourseIds={assignedCourseIds}
      />
    </div>
  );
}
