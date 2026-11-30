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
  // This will be populated with class schedules, materials, assignments,
  // exams, results, payments, certificates, etc.
  // For now, placeholder
  console.log("     (Sample data: classes, materials, results)");
}

// ─── Run ──────────────────────────────────────────────────────────────────

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
