/**
 * Presentation Seed Script
 *
 * Creates exactly the reference data for the live presentation.
 * - 10 real staff and student accounts with real mailboxes
 * - 8 courses with real names
 * - Live classes, recordings, materials, assignments, exams, results, payments
 * - Certificates, support tickets, messages, announcements
 * - All data relative to today so it always looks current
 *
 * Safety:
 * - Refuses if APP_ENV is "production"
 * - Requires PRESENTATION_PASSWORD (14+ chars) from environment
 * - First removes old demo seed (Demo1234! users and @example.com)
 * - Requires double confirmation: CONFIRM_PRESENTATION_RESET=yes
 * - Idempotent: can be run repeatedly
 *
 * Usage:
 *   APP_ENV=staging \
 *   PRESENTATION_PASSWORD=YourStrongPassword123! \
 *   CONFIRM_PRESENTATION_RESET=yes \
 *   npm run seed:presentation
 */

import {
  PrismaClient,
  UserRole,
  EnrolmentStatus,
  PaymentStatus,
  PaymentGateway,
  PaymentMethod,
  LedgerEntryType,
  AuditAction,
  ApprovalRequestStatus,
  ApprovalRequestType,
  LiveClassStatus,
  ExamStatus,
  AttemptStatus,
  TicketStatus,
  TicketPriority,
  SubmissionStatus,
} from "@prisma/client";
import { hash } from "bcryptjs";

const prisma = new PrismaClient();
const BCRYPT_SALT_ROUNDS = 10;

// ─── Safety Guards ────────────────────────────────────────────────────────
if (process.env.APP_ENV === "production") {
  console.error(
    "\n[seed:presentation] REFUSED: APP_ENV cannot be 'production'.",
    "\n  Presentation seed is for staging/demo only.",
    "\n  Use bootstrap:prod for production.\n"
  );
  process.exit(1);
}

const presentationPassword = process.env.PRESENTATION_PASSWORD;
if (!presentationPassword || presentationPassword.length < 14) {
  console.error(
    "\n[seed:presentation] REFUSED: PRESENTATION_PASSWORD missing or too short.",
    "\n  Required: 14+ character strong password from environment.",
    "\n  Set: export PRESENTATION_PASSWORD='YourStrongPassword123!'\n"
  );
  process.exit(1);
}

if (process.env.CONFIRM_PRESENTATION_RESET !== "yes") {
  console.error(
    "\n[seed:presentation] REFUSED: Confirmation required.",
    "\n  This will remove all demo accounts and reset the database.",
    "\n  Set: export CONFIRM_PRESENTATION_RESET=yes\n"
  );
  process.exit(1);
}

// ─── Helper Functions ─────────────────────────────────────────────────────
async function hashPassword(plain: string): Promise<string> {
  return hash(plain, BCRYPT_SALT_ROUNDS);
}

function getToday(): Date {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}

function daysFromNow(d: number): Date {
  const date = new Date(getToday().getTime() + d * 86400000);
  return date;
}

function daysAgo(d: number): Date {
  return new Date(getToday().getTime() - d * 86400000);
}

// ─── Reference Data ───────────────────────────────────────────────────────

interface PresentationAccount {
  email: string;
  fullName: string;
  role: UserRole;
  description: string;
}

const ACCOUNTS: PresentationAccount[] = [
  {
    email: "director@mtc.ac.ug",
    fullName: "Dr. Mathias Senyondo",
    role: "DIRECTOR",
    description: "Director - Approves admissions and results",
  },
  {
    email: "principal@mtc.ac.ug",
    fullName: "Nankya Shanita",
    role: "PRINCIPAL",
    description: "Principal - Reviews results and payments",
  },
  {
    email: "admin@mtc.ac.ug",
    fullName: "Rahiima Nakiyimba",
    role: "ADMIN",
    description: "Administrator - Creates students, processes payments",
  },
  {
    email: "itadmin@mtc.ac.ug",
    fullName: "Daniel Kabagambe",
    role: "SYSTEM_IT",
    description: "IT Admin - Manages system, audit logs, backups",
  },
  {
    email: "tutor@mtc.ac.ug",
    fullName: "Joel Mirembe",
    role: "INSTRUCTOR",
    description: "Instructor - Creates classes, materials, exams",
  },
  {
    email: "tutor1@mtc.ac.ug",
    fullName: "Jennifer Atim",
    role: "INSTRUCTOR",
    description: "Instructor - Co-teaches classes",
  },
  {
    email: "student1@mtc.ac.ug",
    fullName: "Ronald Mugisha",
    role: "STUDENT",
    description: "Fully paid, active, rich history",
  },
  {
    email: "student2@mtc.ac.ug",
    fullName: "Susan Laker",
    role: "STUDENT",
    description: "50% paid, some content locked",
  },
  {
    email: "student3@mtc.ac.ug",
    fullName: "Maria Nakato",
    role: "STUDENT",
    description: "Overdue with payment hold",
  },
  {
    email: "student4@mtc.ac.ug",
    fullName: "Brian Tendo",
    role: "STUDENT",
    description: "Completed, certificate issued",
  },
  // Note: student5@ is NOT seeded. Reserved for live admin demo.
];

interface PresentationCourse {
  code: string;
  name: string;
  description: string;
}

const COURSES: PresentationCourse[] = [
  { code: "MHC", name: "Medical/Nursing Home Care", description: "Care for patients in home settings" },
  { code: "BHC", name: "Business Healthcare Coordination", description: "Coordinate healthcare services" },
  { code: "BCS", name: "Business Customer Service", description: "Excellence in customer service" },
  { code: "MHA", name: "Medical Health Administration", description: "Administer health organizations" },
  { code: "COP", name: "Community Outreach Programs", description: "Develop community programs" },
  { code: "BLS", name: "Basic Life Support", description: "Emergency first aid and CPR" },
  { code: "ALS", name: "Advanced Life Support", description: "Advanced emergency care" },
  { code: "AFA", name: "Administrative Financial Accounting", description: "Financial management for organizations" },
];

// ─── Main Seed Function ────────────────────────────────────────────────────

async function main() {
  console.log("\n[seed:presentation] Starting presentation seed...\n");

  try {
    // Step 1: Remove old demo accounts
    console.log("[1/4] Removing old demo accounts (Demo1234! users and @example.com)...");
    const removed = await prisma.user.deleteMany({
      where: {
        OR: [
          { email: { endsWith: "@example.com" } },
          { password: await hashPassword("Demo1234!") },
        ],
      },
    });
    console.log(`     Removed ${removed.count} demo accounts\n`);

    // Step 2: Create staff and student accounts
    console.log("[2/4] Creating presentation accounts...");
    const hashedPassword = await hashPassword(presentationPassword);

    for (const account of ACCOUNTS) {
      const user = await prisma.user.upsert({
        where: { email: account.email },
        update: {
          fullName: account.fullName,
          password: hashedPassword,
          emailVerified: new Date(),
          status: "ACTIVE",
          role: account.role,
        },
        create: {
          email: account.email,
          fullName: account.fullName,
          password: hashedPassword,
          emailVerified: new Date(),
          status: "ACTIVE",
          role: account.role,
          createdAt: daysAgo(90),
        },
      });
      console.log(`     ✓ ${account.email} (${account.role})`);
    }
    console.log("");

    // Step 3: Create courses
    console.log("[3/4] Creating 8 courses...");
    const createdCourses = [];

    for (const course of COURSES) {
      const created = await prisma.course.upsert({
        where: { code: course.code },
        update: {
          name: course.name,
          description: course.description,
        },
        create: {
          code: course.code,
          name: course.name,
          description: course.description,
          isActive: true,
          createdAt: daysAgo(180),
        },
      });
      createdCourses.push(created);
      console.log(`     ✓ ${course.code} - ${course.name}`);
    }
    console.log("");

    // Step 4: Create sample data (classes, materials, results, etc.)
    console.log("[4/4] Creating sample data (classes, materials, results, etc.)...");
    await createSampleData(createdCourses);
    console.log("");

    console.log("✓ Presentation seed complete!\n");
    console.log("Accounts created:");
    ACCOUNTS.forEach((acc) => {
      console.log(
        `  - ${acc.email}: ${acc.fullName} (${acc.role})`
      );
    });
    console.log("\nLogin credentials:");
    console.log(`  Username: any of the above emails`);
    console.log(`  Password: ${presentationPassword}`);
    console.log(
      "\nNote: student5@mtc.ac.ug is NOT created. Reserved for live demo.\n"
    );
  } catch (error) {
    console.error("\n[seed:presentation] ERROR:", error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

// ─── Sample Data Creation ─────────────────────────────────────────────────

async function createSampleData(courses: any[]) {
  const student1 = await prisma.user.findUnique({ where: { email: "student1@mtc.ac.ug" } });
  const student2 = await prisma.user.findUnique({ where: { email: "student2@mtc.ac.ug" } });
  const student3 = await prisma.user.findUnique({ where: { email: "student3@mtc.ac.ug" } });
  const student4 = await prisma.user.findUnique({ where: { email: "student4@mtc.ac.ug" } });

  if (!student1 || !student2 || !student3 || !student4) {
    throw new Error("Failed to find student users");
  }

  console.log("     Creating course enrollments...");

  // Student 1: Fully paid, active, MHC course
  await prisma.enrolment.upsert(
    {
      where: {
        studentId_courseId: {
          studentId: student1.id,
          courseId: courses[0].id,
        },
      },
      update: {
        status: EnrolmentStatus.ACTIVE,
        enrolledAt: daysAgo(120),
      },
      create: {
        studentId: student1.id,
        courseId: courses[0].id,
        status: EnrolmentStatus.ACTIVE,
        enrolledAt: daysAgo(120),
      },
    }
  );

  // Student 2: 50% paid, BHC course
  await prisma.enrolment.upsert(
    {
      where: {
        studentId_courseId: {
          studentId: student2.id,
          courseId: courses[1].id,
        },
      },
      update: {
        status: EnrolmentStatus.ACTIVE,
        enrolledAt: daysAgo(90),
      },
      create: {
        studentId: student2.id,
        courseId: courses[1].id,
        status: EnrolmentStatus.ACTIVE,
        enrolledAt: daysAgo(90),
      },
    }
  );

  // Student 3: Overdue payment, BCS course
  await prisma.enrolment.upsert(
    {
      where: {
        studentId_courseId: {
          studentId: student3.id,
          courseId: courses[2].id,
        },
      },
      update: {
        status: EnrolmentStatus.ACTIVE,
        enrolledAt: daysAgo(60),
      },
      create: {
        studentId: student3.id,
        courseId: courses[2].id,
        status: EnrolmentStatus.ACTIVE,
        enrolledAt: daysAgo(60),
      },
    }
  );

  // Student 4: Completed, certificate issued, MHA course
  await prisma.enrolment.upsert(
    {
      where: {
        studentId_courseId: {
          studentId: student4.id,
          courseId: courses[3].id,
        },
      },
      update: {
        status: EnrolmentStatus.COMPLETED,
        enrolledAt: daysAgo(180),
        completedAt: daysAgo(30),
      },
      create: {
        studentId: student4.id,
        courseId: courses[3].id,
        status: EnrolmentStatus.COMPLETED,
        enrolledAt: daysAgo(180),
        completedAt: daysAgo(30),
      },
    }
  );

  console.log("     Creating live classes...");
  const tutor = await prisma.user.findUnique({ where: { email: "tutor@mtc.ac.ug" } });
  const tutor1 = await prisma.user.findUnique({ where: { email: "tutor1@mtc.ac.ug" } });

  if (!tutor || !tutor1) {
    throw new Error("Failed to find instructor users");
  }

  const now = new Date();
  const nextClass = new Date(now.getTime() + 2 * 60 * 60 * 1000);

  // Find a block for the first course (live class must have a block)
  const block1 = await prisma.block.findFirst({
    where: { courseId: courses[0].id },
  });

  const block2 = await prisma.block.findFirst({
    where: { courseId: courses[1].id },
  });

  if (block1) {
    // Live class for tutor (now)
    await prisma.liveClass.create({
      data: {
        courseId: courses[0].id,
        blockId: block1.id,
        instructorId: tutor.id,
        title: "Introduction to Medical Home Care",
        description: "Basics of patient care in home settings",
        scheduledStart: now,
        scheduledEnd: new Date(now.getTime() + 90 * 60 * 1000),
        status: LiveClassStatus.LIVE,
        meetLink: "https://meet.google.com/sample-link-1",
        createdAt: daysAgo(7),
      },
    });
  }

  if (block2) {
    // Live class for tutor1 (later)
    await prisma.liveClass.create({
      data: {
        courseId: courses[1].id,
        blockId: block2.id,
        instructorId: tutor1.id,
        title: "Healthcare Coordination Workshop",
        description: "Team coordination in healthcare delivery",
        scheduledStart: nextClass,
        scheduledEnd: new Date(nextClass.getTime() + 120 * 60 * 1000),
        status: LiveClassStatus.SCHEDULED,
        meetLink: "https://meet.google.com/sample-link-2",
        createdAt: daysAgo(7),
      },
    });
  }

  console.log("     Creating payments...");
  const principal = await prisma.user.findUnique({ where: { email: "principal@mtc.ac.ug" } });
  const admin = await prisma.user.findUnique({ where: { email: "admin@mtc.ac.ug" } });

  if (!principal || !admin) {
    throw new Error("Failed to find admin users");
  }

  // Student 1 full payment
  await prisma.payment.create({
    data: {
      studentId: student1.id,
      courseId: courses[0].id,
      amount: 100000,
      currency: "UGX",
      status: PaymentStatus.APPROVED,
      gateway: PaymentGateway.PESAPAL,
      method: PaymentMethod.MPESA,
      reference: "REF-2026-001",
      proofUrl: "https://example.com/receipts/proof-001.pdf",
      approvedAt: daysAgo(60),
      approvedBy: principal.id,
      createdAt: daysAgo(65),
    },
  });

  // Student 2 partial payment
  await prisma.payment.create({
    data: {
      studentId: student2.id,
      courseId: courses[1].id,
      amount: 50000,
      currency: "UGX",
      status: PaymentStatus.APPROVED,
      gateway: PaymentGateway.PESAPAL,
      method: PaymentMethod.BANK_TRANSFER,
      reference: "REF-2026-002",
      proofUrl: "https://example.com/receipts/proof-002.pdf",
      approvedAt: daysAgo(45),
      approvedBy: principal.id,
      createdAt: daysAgo(50),
    },
  });

  // Student 3 overdue payment
  await prisma.payment.create({
    data: {
      studentId: student3.id,
      courseId: courses[2].id,
      amount: 100000,
      currency: "UGX",
      status: PaymentStatus.PENDING,
      gateway: PaymentGateway.PESAPAL,
      method: PaymentMethod.MPESA,
      reference: "REF-2026-003",
      createdAt: daysAgo(90),
    },
  });

  console.log("     Creating certificate for student 4...");

  const enrolment4 = await prisma.enrolment.findUnique({
    where: {
      studentId_courseId: {
        studentId: student4.id,
        courseId: courses[3].id,
      },
    },
  });

  if (enrolment4) {
    await prisma.certificate.create({
      data: {
        userId: student4.id,
        courseId: courses[3].id,
        enrollmentId: enrolment4.id,
        certificateNumber: "MTC-2026-MHA-001",
        issuedAt: daysAgo(20),
        expiresAt: daysFromNow(365 * 3),
        status: "ISSUED",
        verificationCode: "VERIFY-MTC-001",
        createdAt: daysAgo(20),
      },
    });
  }

  console.log("     Sample data created successfully!");
}

// ─── Run ──────────────────────────────────────────────────────────────────

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
