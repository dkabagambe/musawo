import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("\n📊 ENROLLMENT VERIFICATION");
  console.log("===========================\n");

  // Get all enrollments with student and course info
  const enrollments = await prisma.enrolment.findMany({
    include: {
      user: {
        select: { id: true, name: true, email: true },
      },
      course: {
        select: { id: true, title: true, courseCode: true, fullFeeUgx: true },
      },
    },
    where: {
      user: {
        email: {
          in: [
            "student1@mtc.ac.ug",
            "student2@mtc.ac.ug",
            "student3@mtc.ac.ug",
            "student4@mtc.ac.ug",
          ],
        },
      },
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  console.log(`Total Enrollments: ${enrollments.length}\n`);

  for (const enrollment of enrollments) {
    console.log(`📌 ${enrollment.user.name}`);
    console.log(`   Email: ${enrollment.user.email}`);
    console.log(`   Course: ${enrollment.course.courseCode} - ${enrollment.course.title}`);
    console.log(`   Status: ${enrollment.status}`);
    console.log(
      `   Payment: ${enrollment.paidAmountUgx.toLocaleString()} / ${enrollment.totalAmountUgx.toLocaleString()} UGX (${enrollment.paidPercent}%)`
    );
    if (enrollment.overdueSince) {
      console.log(`   ⚠️  Overdue since: ${enrollment.overdueSince.toISOString()}`);
    }
    console.log();
  }

  // Verify 4 unique students
  const uniqueStudents = new Set(enrollments.map((e) => e.user.email));
  console.log(`✓ Unique Students: ${uniqueStudents.size}/4`);

  // Verify 4 unique courses
  const uniqueCourses = new Set(enrollments.map((e) => e.course.courseCode));
  console.log(`✓ Unique Courses: ${uniqueCourses.size}/4`);

  // Verify payment statuses
  const statuses = new Set(enrollments.map((e) => e.status));
  console.log(`✓ Payment Statuses: ${Array.from(statuses).join(", ")}`);

  console.log("\n✓ ENROLLMENT VERIFICATION COMPLETE");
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
