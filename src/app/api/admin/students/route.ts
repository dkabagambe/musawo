import { NextRequest, NextResponse } from "next/server";
import { randomBytes } from "crypto";
import { auth } from "@/lib/auth/server";
import { can } from "@/lib/rbac";
import { db } from "@/lib/db";
import { audit } from "@/lib/audit";
import { sendEmail } from "@/lib/email";
import { createStudentWithNumber } from "@/lib/students";
import { saveStudentProfile } from "@/lib/students/profile";
import { z } from "zod";

const CreateStudentSchema = z.object({
  fullName: z.string().min(3).max(200),
  email: z.string().trim().email().max(200).toLowerCase(),
  phone: z.string().min(9).max(20),
  courseId: z.string().cuid(),
  intakeId: z.string().optional().or(z.literal("")).transform(val => val || undefined),
  intakeLabel: z.string().optional().or(z.literal("")).transform(val => val || undefined),
  dateOfBirth: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional().or(z.literal("")).transform(val => val || undefined),
  gender: z.string().max(30).optional().or(z.literal("")).transform(val => val || undefined),
  district: z.string().max(100).optional().or(z.literal("")).transform(val => val || undefined),
  highestQualification: z.string().max(100).optional().or(z.literal("")).transform(val => val || undefined),
  professionalTitle: z.string().max(100).optional().or(z.literal("")).transform(val => val || undefined),
  professionalRegistrationNumber: z.string().max(100).optional().or(z.literal("")).transform(val => val || undefined),
  emergencyContact: z.string().max(200).optional().or(z.literal("")).transform(val => val || undefined),
  idNumber: z.string().max(50).optional().or(z.literal("")).transform(val => val || undefined),
  category: z.enum(["OPEN", "PROFESSIONAL", "INTERNATIONAL"]).optional(),
  applicationId: z.string().optional().or(z.literal("")).transform(val => val || undefined),
});

/**
 * POST /api/admin/students
 *
 * Register a student (walk-in or from an application). Creates the User with a
 * generated registration number. Depending on the requireAdmissionApproval policy:
 *  - true  (default): a PENDING ADMISSION approval request is created for the
 *            Principal; the activation email is sent when the Principal approves
 *            (see the walk-in branch in /api/approvals/[id]).
 *  - false : the StaffInvite is created and the activation email is sent immediately.
 */
export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user || !can(session.user.role, "students.create")) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }

  let body;
  try {
    body = await req.json();
  } catch (err) {
    return NextResponse.json(
      { error: "Invalid JSON in request body", details: err instanceof Error ? err.message : String(err) },
      { status: 400 }
    );
  }

  const parsed = CreateStudentSchema.safeParse(body);
  if (!parsed.success) {
    const errors = parsed.error.errors.map(e => ({
      field: e.path.join('.'),
      message: e.message,
      code: e.code
    }));
    return NextResponse.json(
      { 
        error: "Invalid input - please check all required fields", 
        details: errors,
        received: Object.keys(body)
      },
      { status: 400 },
    );
  }

  const data = parsed.data;
  const ip = req.headers.get("x-forwarded-for") ?? undefined;

  // Duplicate checks
  const existingEmail = await db.user.findUnique({ where: { email: data.email }, select: { id: true } });
  if (existingEmail) {
    return NextResponse.json({ error: "Email already in use" }, { status: 409 });
  }
  const existingPhone = await db.user.findUnique({ where: { phone: data.phone }, select: { id: true } });
  if (existingPhone) {
    return NextResponse.json({ error: "Phone number already in use" }, { status: 409 });
  }

  const course = await db.course.findUnique({
    where: { id: data.courseId },
    select: { id: true, title: true, courseCode: true, fullFeeUgx: true, category: true },
  });
  if (!course) {
    return NextResponse.json({ error: "Course not found" }, { status: 404 });
  }

  const intake = data.intakeId
    ? await db.intake.findUnique({ where: { id: data.intakeId }, select: { id: true, label: true } })
    : data.intakeLabel
    ? await db.intake.findFirst({
        where: { courseId: data.courseId, label: data.intakeLabel },
        select: { id: true, label: true },
      })
    : null;

  // Create student + registration number (atomic, advisory-locked)
  const { user: student, studentNumber } = await createStudentWithNumber(
    {
      name: data.fullName,
      email: data.email,
      phone: data.phone,
      role: "STUDENT",
      status: "PENDING_ACCEPTANCE",
      dataConsentAt: new Date(), // created by Admin on the student's behalf
    },
    course.courseCode ?? "GEN",
  );

  await saveStudentProfile(student.id, {
    professionalTitle: data.professionalTitle || null,
    registrationNumber: data.professionalRegistrationNumber || null,
    dateOfBirth: data.dateOfBirth ? new Date(data.dateOfBirth) : null,
    gender: data.gender || null,
    district: data.district || null,
    highestQualification: data.highestQualification || null,
    emergencyContact: data.emergencyContact || null,
    idNumberEncrypted: data.idNumber || null,
  });

  await audit({
    actorId: session.user.id,
    action: "CREATE",
    entityType: "User",
    entityId: student.id,
    metadata: {
      event: "student_record_created",
      registrationNumber: studentNumber,
      courseCode: course.courseCode,
      fromApplication: Boolean(data.applicationId),
      walkIn: !data.applicationId,
    },
    ip,
  });

  // Link the application, if this came from one
  if (data.applicationId) {
    await db.application.update({
      where: { id: data.applicationId },
      data: { status: "ACCEPTED", createdUserId: student.id, reviewedById: session.user.id, reviewedAt: new Date() },
    });
  }

  // Approval policy
  const requireApprovalSetting = await db.siteSetting.findUnique({
    where: { key: "policy.requireAdmissionApproval" },
    select: { value: true },
  });
  const requireApproval = requireApprovalSetting?.value !== "false";

  if (requireApproval) {
    // Submit for Principal approval; the invite email is sent on approval
    await db.approvalRequest.create({
      data: {
        type: "ADMISSION",
        initiatorId: session.user.id,
        reason: `Walk-in student admission: ${data.fullName} for ${course.courseCode}${intake ? ` (${intake.label})` : ""}`,
        studentId: student.id,
        applicationId: data.applicationId ?? null,
        courseId: course.id,
      },
    });
    return NextResponse.json({
      studentId: student.id,
      registrationNumber: studentNumber,
      message: "Student record created. Submitted to the Principal for approval; the activation email is sent after approval.",
    });
  }

  // Direct mode: create the invite and email the activation link now
  await db.staffInvite.deleteMany({ where: { email: data.email, acceptedAt: null } });
  const token = randomBytes(32).toString("hex");
  await db.staffInvite.create({
    data: {
      email: data.email,
      role: "STUDENT",
      token,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      createdById: session.user.id,
      userId: student.id,
      courseId: course.id,
      ...(intake ? { intakeId: intake.id } : {}),
    },
  });

  const siteUrl = process.env.NEXTAUTH_URL ?? "http://localhost:3000";
  void sendEmail({
    to: data.email,
    subject: `Your Musawo Training Center account is ready - ${course.title}`,
    template: "student-invite",
    variables: {
      name: data.fullName,
      studentNumber,
      courseName: course.title,
      inviteUrl: `${siteUrl}/invite/${token}`,
    },
  });

  return NextResponse.json({
    studentId: student.id,
    registrationNumber: studentNumber,
    message: "Student account created and the activation email has been sent.",
  });
}
