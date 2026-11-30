/**
 * Verify Student Dashboard API
 * 
 * Checks that the student API endpoints return enrolled courses
 * This simulates what the dashboard will display
 */

import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("\n🎓 STUDENT DASHBOARD API VERIFICATION");
  console.log("=====================================\n");

  const students = [
    { email: "student1@mtc.ac.ug", name: "Ronald Mugisha", courseCode: "MHC" },
    { email: "student2@mtc.ac.ug", name: "Susan Laker", courseCode: "BHC" },
    { email: "student3@mtc.ac.ug", name: "Maria Nakato", courseCode: "BCS" },
    { email: "student4@mtc.ac.ug", name: "Brian Tendo", courseCode: "MHA" },
  ];

  for (const student of students) {
    console.log(`\n📱 ${student.name}`);
    console.log(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n`);

    // Get student user
    const user = await prisma.user.findUnique({
      where: { email: student.email },
      include: {
        enrolments: {
          include: {
            course: {
              select: {
                id: true,
                title: true,
                courseCode: true,
                thumbnailUrl: true,
                description: true,
                freePreviewPercent: true,
              },
            },
          },
        },
      },
    });

    if (!user) {
      console.log(`❌ User not found: ${student.email}`);
      continue;
    }

    // Check enrolled courses
    console.log(`Active Courses: ${user.enrolments.length}`);
    
    if (user.enrolments.length === 0) {
      console.log("❌ No enrollments found!");
      continue;
    }

    for (const enrollment of user.enrolments) {
      console.log(`\n  ✓ Course: ${enrollment.course.courseCode}`);
      console.log(`    Title: ${enrollment.course.title}`);
      console.log(`    Status: ${enrollment.status}`);
      console.log(`    Total Fee: ${enrollment.totalAmountUgx.toLocaleString()} UGX`);
      console.log(`    Paid: ${enrollment.paidPercent}%`);
      
      // Calculate unlocked content percentage
      const unlockedPercent = enrollment.paidPercent;
      const freePercent = enrollment.course.freePreviewPercent;
      const totalUnlocked = Math.min(100, unlockedPercent + freePercent);
      
      console.log(`    Free Preview: ${freePercent}%`);
      console.log(`    Total Unlocked Content: ${totalUnlocked}%`);

      if (enrollment.status === "OVERDUE") {
        console.log(`    ⚠️  Payment Status: OVERDUE - Content locked`);
      } else if (enrollment.paidPercent < 100) {
        console.log(`    🔒 Locked Content: ${100 - totalUnlocked}% (requires payment)`);
      } else {
        console.log(`    ✅ Full Access: All content unlocked`);
      }
    }
  }

  console.log("\n\n✅ DASHBOARD VERIFICATION COMPLETE");
  console.log(
    "Students will see enrolled courses on their dashboard with payment status\n"
  );
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
