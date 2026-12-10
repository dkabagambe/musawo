/**
 * Fix enrolments with totalAmountUgx = 0 by setting them to the course fee
 * Run with: npx tsx scripts/fix-enrolment-fees.ts
 */

import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("Finding enrolments with totalAmountUgx = 0...\n");

  // Find enrolments with zero total amount
  const brokenEnrolments = await prisma.enrolment.findMany({
    where: {
      totalAmountUgx: 0,
    },
    include: {
      course: {
        select: {
          id: true,
          title: true,
          courseCode: true,
          fullFeeUgx: true,
        },
      },
      user: {
        select: {
          name: true,
          studentNumber: true,
        },
      },
    },
  });

  console.log(`Found ${brokenEnrolments.length} enrolments to fix\n`);

  if (brokenEnrolments.length === 0) {
    console.log("✅ All enrolments have correct fees!");
    return;
  }

  let fixed = 0;
  let skipped = 0;

  for (const enrolment of brokenEnrolments) {
    const courseFee = enrolment.course.fullFeeUgx || 0;

    if (courseFee === 0) {
      console.log(
        `⚠️  Skipped ${enrolment.user.name} (${enrolment.course.courseCode}): Course has no fee set`
      );
      skipped++;
      continue;
    }

    await prisma.enrolment.update({
      where: { id: enrolment.id },
      data: {
        totalAmountUgx: courseFee,
      },
    });

    console.log(
      `✓ Fixed ${enrolment.user.name || "Unknown"} (${enrolment.user.studentNumber || "No ID"}) - ${enrolment.course.courseCode}: Set fee to UGX ${courseFee.toLocaleString()}`
    );
    fixed++;
  }

  console.log(`\n✅ Fixed ${fixed} enrolments`);
  if (skipped > 0) {
    console.log(`⚠️  Skipped ${skipped} enrolments (courses with no fee)`);
  }
}

main()
  .catch((e) => {
    console.error("Error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
