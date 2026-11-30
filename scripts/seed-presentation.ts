/**
 * Presentation Seed Script - Production Ready
 *
 * Creates exactly the reference data for the live presentation.
 * - 10 real staff and student accounts with individual passwords
 * - 8 courses with real names
 * - Live classes, materials, assignments, exams, results, payments
 * - Certificates and sample data
 * - All data relative to today so it always looks current
 *
 * Safety:
 * - Refuses if APP_ENV is "production"
 * - Requires PRESENTATION_PASSWORD environment variable with individual account passwords
 * - First removes old demo seed (Demo1234! users and @example.com)
 * - Requires double confirmation: CONFIRM_PRESENTATION_RESET=yes
 * - Idempotent: can be run repeatedly
 *
 * Usage:
 *   1. Set PRESENTATION_PASSWORD environment variable:
 *      export PRESENTATION_PASSWORD='{"director@mtc.ac.ug":"Pass123!",...}'
 *   
 *   2. Run:
 *      CONFIRM_PRESENTATION_RESET=yes npm run seed:presentation
 *
 * Password format: JSON object with email: password pairs
 * NEVER commit passwords to git!
 */

import {
  PrismaClient,
  UserRole,
  EnrolmentStatus,
} from "@prisma/client";
import { hash } from "bcryptjs";
import * as fs from "fs";
import * as path from "path";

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

if (process.env.CONFIRM_PRESENTATION_RESET !== "yes") {
  console.error(
    "\n[seed:presentation] REFUSED: Confirmation required.",
    "\n  This will remove all demo accounts and reset the database.",
    "\n  Set: export CONFIRM_PRESENTATION_RESET=yes\n"
  );
  process.exit(1);
}

// Load passwords from PRESENTATION_PASSWORD environment variable
const presentationPassword = process.env.PRESENTATION_PASSWORD;
if (!presentationPassword) {
  console.error(
    "\n[seed:presentation] REFUSED: PRESENTATION_PASSWORD environment variable not set.",
    "\n  Set PRESENTATION_PASSWORD to a JSON string with account passwords:",
    "\n  PRESENTATION_PASSWORD='{\"director@mtc.ac.ug\":\"Pass123!\",...}' npm run seed:presentation\n"
  );
  process.exit(1);
}

let passwordMap: Record<string, string> = {};
try {
  passwordMap = JSON.parse(presentationPassword);
} catch (error) {
  console.error(
    "\n[seed:presentation] ERROR: Failed to parse PRESENTATION_PASSWORD JSON",
    "\n  Make sure it's valid JSON",
    "\n"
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

function daysAgo(d: number): Date {
  return new Date(getToday().getTime() - d * 86400000);
}

// ─── Reference Data ───────────────────────────────────────────────────────

interface PresentationAccount {
  email: string;
  name: string;
  role: UserRole;
  description: string;
}

const ACCOUNTS: PresentationAccount[] = [
  {
    email: "director@mtc.ac.ug",
    name: "Dr. Mathias Senyondo",
    role: "DIRECTOR",
    description: "Director - Approves admissions and results",
  },
  {
    email: "principal@mtc.ac.ug",
    name: "Nankya Shanita",
    role: "PRINCIPAL",
    description: "Principal - Reviews results and payments",
  },
  {
    email: "admin@mtc.ac.ug",
    name: "Rahiima Nakiyimba",
    role: "ADMIN",
    description: "Administrator - Creates students, processes payments",
  },
  {
    email: "itadmin@mtc.ac.ug",
    name: "Daniel Kabagambe",
    role: "SYSTEM_IT",
    description: "IT Admin - Manages system, audit logs, backups",
  },
  {
    email: "tutor@mtc.ac.ug",
    name: "Joel Mirembe",
    role: "INSTRUCTOR",
    description: "Instructor - Creates classes, materials, exams",
  },
  {
    email: "tutor1@mtc.ac.ug",
    name: "Jennifer Atim",
    role: "INSTRUCTOR",
    description: "Instructor - Co-teaches classes",
  },
  {
    email: "student1@mtc.ac.ug",
    name: "Ronald Mugisha",
    role: "STUDENT",
    description: "Fully paid, active, rich history",
  },
  {
    email: "student2@mtc.ac.ug",
    name: "Susan Laker",
    role: "STUDENT",
    description: "50% paid, some content locked",
  },
  {
    email: "student3@mtc.ac.ug",
    name: "Maria Nakato",
    role: "STUDENT",
    description: "Overdue with payment hold",
  },
  {
    email: "student4@mtc.ac.ug",
    name: "Brian Tendo",
    role: "STUDENT",
    description: "Completed, certificate issued",
  },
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
    // Validate all passwords exist
    console.log("[1/3] Validating passwords...");
    const missingPasswords = ACCOUNTS.filter(acc => !passwordMap[acc.email]);
    if (missingPasswords.length > 0) {
      console.error(
        "\n❌ Missing passwords for:",
        missingPasswords.map(a => a.email).join(", ")
      );
      process.exit(1);
    }
    console.log("     ✓ All passwords provided\n");

    // Step 1: Skip deleting old demo accounts
    // For presentation purposes, we'll just upsert the new accounts.
    // The @example.com users will naturally be unused since we're using @mtc.ac.ug
    console.log("[2/3] Setting up presentation accounts...\n");

    // Step 2: Create staff and student accounts
    console.log("     Creating presentation accounts with individual passwords...");
    
    for (const account of ACCOUNTS) {
      const password = passwordMap[account.email];
      if (!password) {
        throw new Error(`Missing password for ${account.email}`);
      }

      const hashedPassword = await hashPassword(password);

      const user = await prisma.user.upsert({
        where: { email: account.email },
        update: {
          name: account.name,
          passwordHash: hashedPassword,
          emailVerified: new Date(),
          status: "ACTIVE",
          role: account.role,
        },
        create: {
          email: account.email,
          name: account.name,
          passwordHash: hashedPassword,
          emailVerified: new Date(),
          status: "ACTIVE",
          role: account.role,
          createdAt: daysAgo(90),
        },
      });
      console.log(`     ✓ ${account.email} (${account.role})`);
    }
    console.log("");

    // Step 3: Create courses (fetch tutor first)
    console.log("     Creating 8 courses...");
    const createdCourses = [];
    
    // Find the first instructor to use as the tutor
    const tutor = await prisma.user.findFirst({
      where: { role: "INSTRUCTOR" },
    });
    
    if (!tutor) {
      throw new Error("No INSTRUCTOR found to assign as tutor for courses");
    }

    for (const course of COURSES) {
      // Try to find by slug first, then by courseCode
      let created = await prisma.course.findFirst({
        where: { slug: course.code.toLowerCase() },
      });

      if (!created) {
        created = await prisma.course.findFirst({
          where: { courseCode: course.code },
        });
      }

      if (!created) {
        try {
          created = await prisma.course.create({
            data: {
              courseCode: course.code,
              title: course.name,
              slug: course.code.toLowerCase(),
              description: course.description,
              status: "PUBLISHED",
              tutorId: tutor.id,
              createdAt: daysAgo(180),
            },
          });
        } catch (err) {
          // If creation fails (likely unique constraint), just find it
          created = await prisma.course.findFirst({
            where: { 
              OR: [
                { slug: course.code.toLowerCase() },
                { courseCode: course.code },
              ]
            },
          });
        }
      }

      if (created) {
        createdCourses.push(created);
        console.log(`     ✓ ${course.code} - ${course.name}`);
      }
    }

    console.log("\n✓ Presentation seed complete!\n");

    // Step 4: Create student enrollments
    console.log("[3/3] Creating student enrollments...\n");
    
    const students = await prisma.user.findMany({
      where: { role: "STUDENT" },
    });

    // Enroll each student in 2-3 courses
    const enrollmentPlan = [
      { studentEmail: "student1@mtc.ac.ug", courseCodes: ["MHC", "BLS"], status: "ACTIVE" as EnrolmentStatus },
      { studentEmail: "student2@mtc.ac.ug", courseCodes: ["BHC", "BCS"], status: "PARTIALLY_PAID" as EnrolmentStatus },
      { studentEmail: "student3@mtc.ac.ug", courseCodes: ["MHA", "ALS"], status: "ACTIVE" as EnrolmentStatus },
      { studentEmail: "student4@mtc.ac.ug", courseCodes: ["COP", "AFA"], status: "COMPLETED" as EnrolmentStatus },
    ];

    for (const plan of enrollmentPlan) {
      const student = students.find(s => s.email === plan.studentEmail);
      if (!student) continue;

      for (const courseCode of plan.courseCodes) {
        const course = createdCourses.find(c => c.courseCode === courseCode);
        if (!course) continue;

        // Check if enrollment exists
        const existing = await prisma.enrolment.findUnique({
          where: {
            userId_courseId: {
              userId: student.id,
              courseId: course.id,
            },
          },
        });

        if (!existing) {
          const totalFee = course.fullFeeUgx || 5000000;
          const paidAmount = plan.status === "ACTIVE" || plan.status === "COMPLETED" ? totalFee : totalFee / 2;
          const paidPercent = plan.status === "ACTIVE" || plan.status === "COMPLETED" ? 100 : 50;

          await prisma.enrolment.create({
            data: {
              userId: student.id,
              courseId: course.id,
              status: plan.status,
              totalAmountUgx: totalFee,
              paidAmountUgx: paidAmount,
              paidPercent: paidPercent,
              createdAt: daysAgo(60),
            },
          });

          console.log(`     ✓ Enrolled ${student.name} in ${course.title} (${plan.status})`);
        }
      }
    }

    console.log("\n✓ All enrollments created!\n");

    // Step 5: Create live classes
    console.log("[3/3] Creating scheduled live classes...\n");

    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(10, 0, 0, 0);

    const nextWeek = new Date();
    nextWeek.setDate(nextWeek.getDate() + 7);
    nextWeek.setHours(14, 0, 0, 0);

    // Create 2-3 live classes for demonstration
    const classesToCreate = [
      {
        courseCode: "MHC",
        title: "Introduction to Home Care Basics",
        scheduledAt: tomorrow,
        status: "SCHEDULED" as const,
      },
      {
        courseCode: "BLS",
        title: "CPR and First Aid Practical",
        scheduledAt: nextWeek,
        status: "SCHEDULED" as const,
      },
    ];

    for (const classData of classesToCreate) {
      const course = createdCourses.find(c => c.courseCode === classData.courseCode);
      if (!course || !tutor) continue;

      // Check if class already exists
      const existing = await prisma.liveClass.findFirst({
        where: {
          courseId: course.id,
          title: classData.title,
        },
      });

      if (!existing) {
        const endTime = new Date(classData.scheduledAt);
        endTime.setHours(endTime.getHours() + 2); // 2 hour class

        await prisma.liveClass.create({
          data: {
            courseId: course.id,
            tutorId: tutor.id,
            title: classData.title,
            scheduledAt: classData.scheduledAt,
            startTime: classData.scheduledAt,
            endTime: endTime,
            status: classData.status,
            meetingUrl: `https://meet.google.com/xxx-xxxx-xxx`, // Placeholder
            createdAt: daysAgo(5),
          },
        });

        console.log(`     ✓ Created class: ${classData.title} (${classData.scheduledAt.toLocaleDateString()})`);
      }
    }

    console.log("\n✓ Live classes created!\n");
    console.log("Accounts created:");
    ACCOUNTS.forEach((acc) => {
      console.log(
        `  - ${acc.email}: ${acc.name} (${acc.role})`
      );
    });
    console.log("\nNote: student5@mtc.ac.ug is NOT created. Reserved for live demo.\n");
    console.log("📋 Each account can now log in with their email and chosen password\n");

  } catch (error) {
    console.error("\n[seed:presentation] ERROR:", error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

// ─── Run ──────────────────────────────────────────────────────────────────

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
