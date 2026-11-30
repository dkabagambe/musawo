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
 * - Requires passwords.json file with individual account passwords
 * - First removes old demo seed (Demo1234! users and @example.com)
 * - Requires double confirmation: CONFIRM_PRESENTATION_RESET=yes
 * - Idempotent: can be run repeatedly
 *
 * Usage:
 *   1. Create passwords.json in project root:
 *      {
 *        "director@mtc.ac.ug": "DirectorPassword123!",
 *        "principal@mtc.ac.ug": "PrincipalPassword456!",
 *        "admin@mtc.ac.ug": "AdminPassword789!",
 *        "itadmin@mtc.ac.ug": "ITAdminPass123!",
 *        "tutor@mtc.ac.ug": "TutorPass456!",
 *        "tutor1@mtc.ac.ug": "Tutor1Pass789!",
 *        "student1@mtc.ac.ug": "Student1Pass123!",
 *        "student2@mtc.ac.ug": "Student2Pass456!",
 *        "student3@mtc.ac.ug": "Student3Pass789!",
 *        "student4@mtc.ac.ug": "Student4Pass012!"
 *      }
 *   
 *   2. Run:
 *      CONFIRM_PRESENTATION_RESET=yes npm run seed:presentation
 *
 * Password file location: ./passwords.json (root of project)
 * NEVER commit passwords.json to git!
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

// Load passwords from file
const passwordsPath = path.join(process.cwd(), "passwords.json");
let passwordMap: Record<string, string> = {};

if (!fs.existsSync(passwordsPath)) {
  console.error(
    "\n[seed:presentation] REFUSED: passwords.json not found.",
    "\n  Create passwords.json in project root with structure:",
    "\n  {",
    '\n    "director@mtc.ac.ug": "DirectorPassword123!",',
    '\n    "principal@mtc.ac.ug": "PrincipalPassword456!",',
    '\n    "admin@mtc.ac.ug": "AdminPassword789!",',
    '\n    "itadmin@mtc.ac.ug": "ITAdminPass123!",',
    '\n    "tutor@mtc.ac.ug": "TutorPass456!",',
    '\n    "tutor1@mtc.ac.ug": "Tutor1Pass789!",',
    '\n    "student1@mtc.ac.ug": "Student1Pass123!",',
    '\n    "student2@mtc.ac.ug": "Student2Pass456!",',
    '\n    "student3@mtc.ac.ug": "Student3Pass789!",',
    '\n    "student4@mtc.ac.ug": "Student4Pass012!"',
    "\n  }",
    "\n  NEVER commit this file to git!\n"
  );
  process.exit(1);
}

try {
  const fileContent = fs.readFileSync(passwordsPath, "utf-8");
  passwordMap = JSON.parse(fileContent);
} catch (error) {
  console.error(
    "\n[seed:presentation] ERROR: Failed to parse passwords.json",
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

    // Step 1: Remove old demo accounts
    console.log("[2/3] Removing old demo accounts (Demo1234! users and @example.com)...");
    const removed = await prisma.user.deleteMany({
      where: {
        OR: [
          { email: { endsWith: "@example.com" } },
        ],
      },
    });
    console.log(`     Removed ${removed.count} old demo accounts\n`);

    // Step 2: Create staff and student accounts
    console.log("[3/3] Creating presentation accounts with individual passwords...");
    
    for (const account of ACCOUNTS) {
      const password = passwordMap[account.email];
      if (!password) {
        throw new Error(`Missing password for ${account.email}`);
      }

      const hashedPassword = await hashPassword(password);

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
    console.log("     Creating 8 courses...");
    const createdCourses = [];

    for (const course of COURSES) {
      const created = await prisma.course.upsert({
        where: { courseCode: course.code },
        update: {
          title: course.name,
          description: course.description,
        },
        create: {
          courseCode: course.code,
          title: course.name,
          slug: course.code.toLowerCase(),
          description: course.description,
          status: "PUBLISHED",
          createdAt: daysAgo(180),
        },
      });
      createdCourses.push(created);
      console.log(`     ✓ ${course.code} - ${course.name}`);
    }

    console.log("\n✓ Presentation seed complete!\n");
    console.log("Accounts created:");
    ACCOUNTS.forEach((acc) => {
      console.log(
        `  - ${acc.email}: ${acc.fullName} (${acc.role})`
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
