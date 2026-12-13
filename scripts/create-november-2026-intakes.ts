#!/usr/bin/env tsx
/**
 * Create November 2026 intake for all courses (currently admitting)
 * Plus March 2027 and August 2027 intakes for future enrollment
 */

import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("🔄 Creating intakes for all courses...\n");

  // Get all courses
  const courses = await prisma.course.findMany({
    select: { id: true, title: true, courseCode: true },
  });

  console.log(`Found ${courses.length} courses\n`);

  // Define intake periods
  const intakePeriods = [
    {
      label: "November 2026",
      startDate: new Date(2026, 10, 1), // November 1, 2026
      endDate: new Date(2027, 1, 28), // February 28, 2027
      isOpen: true,
      seats: 30,
    },
    {
      label: "March 2027",
      startDate: new Date(2027, 2, 1), // March 1, 2027
      endDate: new Date(2027, 5, 30), // June 30, 2027
      isOpen: true,
      seats: 30,
    },
    {
      label: "August 2027",
      startDate: new Date(2027, 7, 1), // August 1, 2027
      endDate: new Date(2027, 10, 30), // November 30, 2027
      isOpen: true,
      seats: 30,
    },
  ];

  let created = 0;
  let skipped = 0;

  for (const course of courses) {
    console.log(`📚 ${course.title} (${course.courseCode})`);
    
    for (const intakeDef of intakePeriods) {
      // Check if intake already exists
      const existing = await prisma.intake.findFirst({
        where: {
          courseId: course.id,
          label: intakeDef.label,
        },
      });

      if (existing) {
        console.log(`   ⏭️  ${intakeDef.label} - already exists`);
        skipped++;
      } else {
        await prisma.intake.create({
          data: {
            courseId: course.id,
            ...intakeDef,
          },
        });
        console.log(`   ✅ ${intakeDef.label} - created`);
        created++;
      }
    }
    console.log();
  }

  console.log("📊 Summary:");
  console.log(`   Intakes created: ${created}`);
  console.log(`   Intakes skipped (already exist): ${skipped}`);
  console.log(`\n✅ Done! All courses now have November 2026, March 2027, and August 2027 intakes.`);

  await prisma.$disconnect();
}

main().catch((e) => {
  console.error("❌ Error:", e);
  process.exit(1);
});
