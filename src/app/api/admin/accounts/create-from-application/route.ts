import { NextRequest, NextResponse } from "next/server";
import { randomBytes } from "crypto";
import { auth } from "@/lib/auth/server";
import { db } from "@/lib/db";
import { can } from "@/lib/rbac";
import { audit } from "@/lib/audit";
import { sendEmail } from "@/lib/email";
import { createStudentWithNumber } from "@/lib/students";
import { saveStudentProfile } from "@/lib/students/profile";
import { z } from "zod";

const Schema = z.object({
  applicationId: z.string().cuid(),
});

/**
 * POST /api/admin/accounts/create-from-application
 *
 * Creates a student User account from an Application record,
 * generates a registration number, creates a StaffInvite (single-use
 * set-password token), and emails the activation link to the applicant.
 *
 * The student is created with status PENDING_ACCEPTANCE.
 * When the student accepts the invite (/invite/[token]), their status becomes ACTIVE
 * and they can log in.
 *
 * Policy: when requireAdmissionApproval=true the Admin must have already submitted
 * the application for Principal approval and the Principal must have approved it
 * (Application.status === "ACCEPTED"). When requireAdmissionApproval=false the
 * Admin can create directly from SUBMITTED or UNDER_REVIEW.
 */
export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user || !can(session.user.role, "applications.process")) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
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

  const parsed = Schema.safeParse(body);
  if (!parsed.success) {
    const errors = parsed.error.errors.map(e => `${e.path.join('.')}: ${e.message}`);
    return NextResponse.json(
      { 
        error: "Invalid input", 
        details: errors,
        received: body 
      },
      { status: 400 }
    );
  }

  const { applicationId } = parsed.data;
  const ip = req.headers.get("x-forwarded-for") ?? undefined;

  const application = await db.application.findUnique({
    where: { id: applicationId },
    include: {
      course: {
        select: { id: true, title: true, courseCode: true, fullFeeUgx: true },
      },
      intake: { select: { id: true, label: true } },
    },
  });

  if (!application) {
    return NextResponse.json({ error: "Application not found" }, { status: 404 });
  }
  if (application.createdUserId) {
    return NextResponse.json({ error: "A student account has already been created for this application." }, { status: 409 });
  }
  if (!application.email) {
    return NextResponse.json({ error: "Cannot create an account: this application has no email address." }, { status: 422 });
  }

  // Check whether approval is required before creating
  const requireApprovalSetting = await db.siteSetting.findUnique({
    where: { key: "policy.requireAdmissionApproval" },
    select: { value: true },
  });
  const requireApproval = requireApprovalSetting?.value !== "false";

  if (requireApproval && application.status !== "ACCEPTED") {
    return NextResponse.json(
      { error: "This application must be approved by the Principal before an account can be created. Submit it for approval first." },
      { status: 422 },
    );
  }

  // Validate that the application is in a processable state
  const allowedStatuses = requireApproval
    ? ["ACCEPTED"]
    : ["SUBMITTED", "UNDER_REVIEW", "ACCEPTED"];

  if (!allowedStatuses.includes(application.status)) {
    return NextResponse.json(
      { error: `Application status is "${application.status}" - cannot create account.` },
      { status: 422 },
    );
  }

  // Duplicate check
  const existingByEmail = await db.user.findUnique({
    where: { email: application.email },
    select: { id: true },
  });
  if (existingByEmail) {
    return NextResponse.json({ error: "A user account already exists for this email address." }, { status: 409 });
  }

  if (application.phone) {
    const existingByPhone = await db.user.findUnique({
      where: { phone: application.phone },
      select: { id: true },
    });
    if (existingByPhone) {
      return NextResponse.json({ error: "A user account already exists for this phone number." }, { status: 409 });
    }
  }

  const courseCode = application.course?.courseCode ?? "GEN";

  // Create student + registration number (atomic, advisory-locked)
  const { user: student, studentNumber } = await createStudentWithNumber(
    {
      name: application.fullName,
      email: application.email,
      phone: application.phone || null,
      role: "STUDENT",
      status: "PENDING_ACCEPTANCE",
      dataConsentAt: application.dataConsentAt ?? new Date(),
    },
    courseCode,
  );

  await saveStudentProfile(student.id, {
    professionalTitle: application.professionalTitle,
    registrationNumber: application.registrationNumber,
    dateOfBirth: application.dateOfBirth,
    gender: application.gender,
    district: application.district,
    highestQualification: application.highestQualification,
    emergencyContact: application.emergencyContact,
  });

  // Invalidate any stale invites for this email
  await db.staffInvite.deleteMany({
    where: { email: application.email, acceptedAt: null },
  });

  // Create a single-use set-password / activation token (7-day expiry)
  const token = randomBytes(32).toString("hex");
  await db.staffInvite.create({
    data: {
      email: application.email,
      role: "STUDENT",
      token,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      createdById: session.user.id,
      userId: student.id,
      courseId: application.courseId,
      ...(application.intakeId ? { intakeId: application.intakeId } : {}),
    },
  });

  // Link the application to the created user and mark as ACCEPTED
  await db.application.update({
    where: { id: applicationId },
    data: {
      status: "ACCEPTED",
      createdUserId: student.id,
      reviewedById: session.user.id,
      reviewedAt: new Date(),
    },
  });

  // Send activation email
  const siteUrl = process.env.NEXTAUTH_URL ?? "http://localhost:3000";
  const inviteUrl = `${siteUrl}/invite/${token}`;

  void sendEmail({
    to: application.email,
    subject: `Your Musawo Training Center account is ready - ${application.course?.title ?? ""}`,
    template: "student-invite",
    variables: {
      name: application.fullName,
      studentNumber,
      courseName: application.course?.title ?? "your course",
      inviteUrl,
    },
  });

  await audit({
    actorId: session.user.id,
    action: "CREATE",
    entityType: "Application",
    entityId: applicationId,
    metadata: {
      action: "STUDENT_ACCOUNT_CREATED",
      applicant: application.fullName,
      email: application.email,
      studentNumber,
      courseCode,
    },
    ip,
  });

  return NextResponse.json({
    ok: true,
    studentId: student.id,
    studentNumber,
    message: `Account created for ${application.fullName}. Activation email sent to ${application.email}.`,
  });
}
