#!/usr/bin/env tsx
/**
 * Ensure all November 2026 intakes are marked as OPEN
 * Run this on production to fix the intake status display
 */

import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("🔄 Checking November 2026 intake status...\n");

  // First, ensure all courses have a November 2026 intake
  const courses = await prisma.course.findMany({
    select: { id: true, title: true, courseCode: true },
    include: {
      intakes: {
        where: { label: "November 2026" },
      },
    },
  });

  console.log(`Found ${courses.length} courses\n`);

  let created = 0;
  let updated = 0;
  let alreadyOpen = 0;

  for (const course of courses) {
    const existingIntake = course.intakes[0];

    if (!existingIntake) {
      // Create the intake if it doesn't exist
      await prisma.intake.create({
        data: {
          courseId: course.id,
          label: "November 2026",
          startDate: new Date(2026, 10, 1), // November 1, 2026
          endDate: new Date(2027, 1, 28), // February 28, 2027
          isOpen: true,
          seats: 30,
        },
      });
      console.log(`✅ ${course.courseCode || course.title}: Created November 2026 intake`);
      created++;
    } else if (!existingIntake.isOpen) {
      // Update the intake to be open
      await prisma.intake.update({
        where: { id: existingIntake.id },
        data: { isOpen: true },
      });
      console.log(`✅ ${course.courseCode || course.title}: Reopened November 2026 intake`);
      updated++;
    } else {
      console.log(`✓  ${course.courseCode || course.title}: Already open`);
      alreadyOpen++;
    }
  }

  console.log("\n📊 Summary:");
  console.log(`   Intakes created: ${created}`);
  console.log(`   Intakes reopened: ${updated}`);
  console.log(`   Already open: ${alreadyOpen}`);
  console.log(`\n✅ Done! All courses now have an open November 2026 intake.`);

  await prisma.$disconnect();
}

main().catch((e) => {
  console.error("❌ Error:", e);
  process.exit(1);
});
