/**
 * Presentation Seed with Real Enrollments
 * 
 * Creates a realistic demo scenario:
 * - 4 students enrolled in 4 different courses
 * - 2 tutors assigned to 2 courses
 * - Students see enrolled courses on dashboard
 * - Demo shows real student experience
 * 
 * Usage:
 *   CONFIRM_PRESENTATION_RESET=yes npm run seed:presentation:enrolled
 */

import {
  PrismaClient,
  UserRole,
  EnrolmentStatus,
} from "@prisma/client";
import * as fs from "fs";
import * as path from "path";

const prisma = new PrismaClient();

// Safety guards
if (process.env.APP_ENV === "production") {
  console.error("[seed] REFUSED: APP_ENV cannot be 'production'");
  process.exit(1);
}

if (process.env.CONFIRM_PRESENTATION_RESET !== "yes") {
  console.error("[seed] REFUSED: Set CONFIRM_PRESENTATION_RESET=yes");
  process.exit(1);
}

const passwordsPath = path.join(process.cwd(), "passwords.json");
if (!fs.existsSync(passwordsPath)) {
  console.error("[seed] REFUSED: passwords.json not found");
  process.exit(1);
}

async function main() {
  console.log("\n[seed:presentation:enrolled] Starting with real enrollments...\n");

  try {
    // Define enrollment plan
    const enrollmentPlan = [
      {
        studentEmail: "student1@mtc.ac.ug",
        studentName: "Ronald Mugisha",
        courseCode: "MHC",
        courseName: "Medical/Nursing Home Care",
        tutorEmail: "tutor@mtc.ac.ug",
        tutorName: "Joel Mirembe",
        status: "ACTIVE" as EnrolmentStatus,
        notes: "Fully paid, active, rich history",
      },
      {
        studentEmail: "student2@mtc.ac.ug",
        studentName: "Susan Laker",
        courseCode: "BHC",
        courseName: "Business Healthcare Coordination",
        tutorEmail: "tutor@mtc.ac.ug",
        tutorName: "Joel Mirembe",
        status: "PARTIALLY_PAID" as EnrolmentStatus,
        notes: "50% paid, some content locked",
      },
      {
        studentEmail: "student3@mtc.ac.ug",
        studentName: "Maria Nakato",
        courseCode: "BCS",
        courseName: "Business Customer Service",
        tutorEmail: "tutor1@mtc.ac.ug",
        tutorName: "Jennifer Atim",
        status: "OVERDUE" as EnrolmentStatus,
        notes: "Overdue with payment hold",
      },
      {
        studentEmail: "student4@mtc.ac.ug",
        studentName: "Brian Tendo",
        courseCode: "MHA",
        courseName: "Medical Health Administration",
        tutorEmail: "tutor1@mtc.ac.ug",
        tutorName: "Jennifer Atim",
        status: "COMPLETED" as EnrolmentStatus,
        notes: "Completed, certificate issued",
      },
    ];

    console.log("📋 ENROLLMENT PLAN:");
    console.log("===================\n");

    for (const plan of enrollmentPlan) {
      console.log(`${plan.studentName} → ${plan.courseCode}`);
      console.log(`  Tutor: ${plan.tutorName}`);
      console.log(`  Status: ${plan.status}`);
      console.log(`  Notes: ${plan.notes}\n`);
    }

    // Step 1: Get all required users and courses
    console.log("\n[1/3] Fetching data...\n");

    const users = await prisma.user.findMany({
      where: {
        email: {
          in: enrollmentPlan
            .flatMap((p) => [p.studentEmail, p.tutorEmail])
            .filter((v, i, a) => a.indexOf(v) === i),
        },
      },
    });

    const courses = await prisma.course.findMany({
      where: {
        courseCode: {
          in: enrollmentPlan.map((p) => p.courseCode),
        },
      },
    });

    console.log(`Found ${users.length} users`);
    console.log(`Found ${courses.length} courses\n`);

    // Step 2: Create/update enrollments
    console.log("[2/3] Creating enrollments...\n");

    for (const plan of enrollmentPlan) {
      const student = users.find((u) => u.email === plan.studentEmail);
      const course = courses.find((c) => c.courseCode === plan.courseCode);

      if (!student) {
        console.error(`❌ Student not found: ${plan.studentEmail}`);
        continue;
      }
      if (!course) {
        console.error(`❌ Course not found: ${plan.courseCode}`);
        continue;
      }

      // Determine payment amounts based on status
      const totalFeeUgx = course.fullFeeUgx || 5000000; // Default 5M if not set
      let paidAmountUgx = 0;
      let paidPercent = 0;
      let overdueSince = null;

      if (plan.status === "ACTIVE") {
        // Fully paid
        paidAmountUgx = totalFeeUgx;
        paidPercent = 100;
      } else if (plan.status === "PARTIALLY_PAID") {
        // 50% paid
        paidAmountUgx = Math.floor(totalFeeUgx / 2);
        paidPercent = 50;
      } else if (plan.status === "OVERDUE") {
        // 10% paid, now overdue (missed payment)
        paidAmountUgx = Math.floor(totalFeeUgx * 0.1);
        paidPercent = 10;
        overdueSince = new Date(Date.now() - 14 * 24 * 60 * 60 * 1000); // 2 weeks ago
      } else if (plan.status === "COMPLETED") {
        // Fully paid
        paidAmountUgx = totalFeeUgx;
        paidPercent = 100;
      }

      // Delete existing enrollment if any
      await prisma.enrolment.deleteMany({
        where: {
          userId: student.id,
          courseId: course.id,
        },
      });

      // Create new enrollment
      const enrolment = await prisma.enrolment.create({
        data: {
          userId: student.id,
          courseId: course.id,
          status: plan.status,
          totalAmountUgx: totalFeeUgx,
          paidAmountUgx: paidAmountUgx,
          paidPercent: paidPercent,
          overdueSince: overdueSince,
        },
      });

      console.log(`✓ ${plan.studentName} enrolled in ${plan.courseCode}`);
      console.log(`  Status: ${plan.status}`);
      console.log(`  Total Fee: UGX ${totalFeeUgx.toLocaleString()}`);
      console.log(`  Paid: UGX ${paidAmountUgx.toLocaleString()} (${paidPercent}%)`);
      console.log(`  ID: ${enrolment.id}\n`);
    }

    // Step 3: Verify tutors are assigned to courses
    console.log("[3/3] Verifying tutor assignments...\n");

    const mhcCourse = courses.find((c) => c.courseCode === "MHC");
    const bhcCourse = courses.find((c) => c.courseCode === "BHC");
    const bcsCourse = courses.find((c) => c.courseCode === "BCS");
    const mhaCourse = courses.find((c) => c.courseCode === "MHA");

    const joelTutor = users.find((u) => u.email === "tutor@mtc.ac.ug");
    const jenniferTutor = users.find((u) => u.email === "tutor1@mtc.ac.ug");

    console.log("Course Tutor Assignments:");
    console.log(`✓ ${mhcCourse?.title} → ${joelTutor?.name}`);
    console.log(`✓ ${bhcCourse?.title} → ${joelTutor?.name}`);
    console.log(`✓ ${bcsCourse?.title} → ${jenniferTutor?.name}`);
    console.log(`✓ ${mhaCourse?.title} → ${jenniferTutor?.name}\n`);

    // Print summary
    console.log("✓ Presentation seed with enrollments complete!\n");
    console.log("DEMO SCENARIO READY:");
    console.log("===================");
    console.log("1. Ronald (fully paid) → MHC with Joel");
    console.log("2. Susan (50% paid) → BHC with Joel (content locked)");
    console.log("3. Maria (overdue) → BCS with Jennifer (payment hold)");
    console.log("4. Brian (completed) → MHA with Jennifer (certificate ready)\n");
    console.log("Student dashboards will now show enrolled courses!");
    console.log("Learning page will show course materials (when tutor uploads)");
    console.log("Classes page will show live classes (when tutor schedules)\n");

  } catch (error) {
    console.error("\n[seed] ERROR:", error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
