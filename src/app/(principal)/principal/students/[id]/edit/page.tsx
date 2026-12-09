import { auth } from "@/lib/auth/server";
import { redirect, notFound } from "next/navigation";
import { db } from "@/lib/db";
import { can } from "@/lib/rbac";
import StudentEditForm from "./StudentEditForm";

export const dynamic = "force-dynamic";
export const metadata = { title: "Edit Student - Principal" };

interface Props {
  params: { id: string };
}

export default async function StudentEditPage({ params }: Props) {
  const session = await auth();
  if (!session?.user || !can(session.user.role, "students.edit")) {
    redirect("/403");
  }

  const student = await db.user.findUnique({
    where: { id: params.id, role: "STUDENT" },
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      studentNumber: true,
      dateOfBirth: true,
      gender: true,
      district: true,
      emergencyContact: true,
      status: true,
    },
  });

  if (!student) notFound();

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">Edit Student</h1>
      <StudentEditForm student={student} />
    </div>
  );
}
