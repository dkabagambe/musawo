import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/server";
import { db } from "@/lib/db";

// GET courses for forum thread creation
// Students: enrolled courses
// Tutors/Staff: assigned teaching courses
export async function GET(_req: NextRequest) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  // For instructors, return courses they teach
  if (session.user.role === "INSTRUCTOR" || session.user.role === "PRINCIPAL" || session.user.role === "ADMIN") {
    const courses = await db.course.findMany({
      where: {
        OR: [
          { tutorId: session.user.id },
          { coTutors: { some: { tutorId: session.user.id } } },
        ],
        status: "PUBLISHED",
      },
      select: { id: true, title: true },
      orderBy: { title: "asc" },
    });

    return NextResponse.json({ courses });
  }

  // For students, return enrolled courses
  const enrolments = await db.enrolment.findMany({
    where: { userId: session.user.id, status: { in: ["ACTIVE", "COMPLETED", "PARTIALLY_PAID"] } },
    include: { course: { select: { id: true, title: true } } },
  });

  return NextResponse.json({ courses: enrolments.map((e) => e.course) });
}
