import { NextResponse } from "next/server";
import { auth } from "@/lib/auth/server";
import { db } from "@/lib/db";
import { can } from "@/lib/rbac";

export async function POST(
  req: Request,
  { params }: { params: { intakeId: string } },
) {
  try {
    const session = await auth();
    if (!session?.user || !can(session.user.role, "students.create")) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { studentIds, courseId } = await req.json();

    if (!Array.isArray(studentIds) || studentIds.length === 0) {
      return NextResponse.json(
        { error: "Student IDs are required" },
        { status: 400 },
      );
    }

    if (!courseId) {
      return NextResponse.json(
        { error: "Course ID is required" },
        { status: 400 },
      );
    }

    const intake = await db.intake.findUnique({
      where: { id: params.intakeId },
      include: { _count: { select: { enrolments: true } } },
    });

    if (!intake) {
      return NextResponse.json({ error: "Intake not found" }, { status: 404 });
    }

    // Get course details to fetch the fee
    const course = await db.course.findUnique({
      where: { id: courseId },
      select: { fullFeeUgx: true },
    });

    if (!course) {
      return NextResponse.json({ error: "Course not found" }, { status: 404 });
    }

    const totalAmountUgx = course.fullFeeUgx || 0;

    // Check if there are enough seats
    const availableSeats = intake.seats - intake._count.enrolments;
    if (studentIds.length > availableSeats) {
      return NextResponse.json(
        {
          error: `Only ${availableSeats} seats available. Cannot allocate ${studentIds.length} students.`,
        },
        { status: 400 },
      );
    }

    // Check for existing enrolments
    const existingEnrolments = await db.enrolment.findMany({
      where: {
        userId: { in: studentIds },
        courseId,
      },
      select: {
        userId: true,
        user: { select: { name: true } },
      },
    });

    if (existingEnrolments.length > 0) {
      const alreadyEnrolled = existingEnrolments
        .map((e) => e.user.name)
        .join(", ");
      return NextResponse.json(
        {
          error: `${existingEnrolments.length} student(s) already enrolled in this course: ${alreadyEnrolled}`,
        },
        { status: 400 },
      );
    }

    // Create enrolments
    const enrolments = await db.$transaction(
      studentIds.map((studentId) =>
        db.enrolment.create({
          data: {
            userId: studentId,
            courseId,
            intakeId: params.intakeId,
            status: "PENDING_PAYMENT",
            totalAmountUgx,
          },
        }),
      ),
    );

    // Create audit log
    await db.auditLog.create({
      data: {
        actorId: session.user.id,
        action: "students.allocate",
        entityType: "Enrolment",
        entityId: params.intakeId,
        metadata: {
          intakeId: params.intakeId,
          courseId,
          studentIds,
          count: studentIds.length,
        },
      },
    });

    return NextResponse.json({
      success: true,
      count: enrolments.length,
    });
  } catch (error: any) {
    console.error("Error allocating students:", error);
    return NextResponse.json(
      { error: error.message || "Failed to allocate students" },
      { status: 500 },
    );
  }
}
