#!/usr/bin/env tsx
/**
 * Check which courses have intakes assigned
 * and report any inconsistencies
 */

import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("🔍 Checking intake assignments...\n");

  // Get all courses
  const courses = await prisma.course.findMany({
    orderBy: { title: "asc" },
    include: {
      intakes: {
        select: {
          id: true,
          label: true,
          isOpen: true,
          startDate: true,
          endDate: true,
        },
      },
    },
  });

  console.log(`Found ${courses.length} courses:\n`);

  for (const course of courses) {
    console.log(`📚 ${course.title} (${course.courseCode})`);
    console.log(`   Status: ${course.status}`);
    
    if (course.intakes.length === 0) {
      console.log(`   ⚠️  No intakes assigned`);
    } else {
      console.log(`   Intakes (${course.intakes.length}):`);
      for (const intake of course.intakes) {
        const status = intake.isOpen ? "✅ OPEN" : "❌ CLOSED";
        console.log(`      ${status} - ${intake.label}`);
        console.log(`         Start: ${intake.startDate.toLocaleDateString()}`);
        console.log(`         End: ${intake.endDate.toLocaleDateString()}`);
      }
    }
    console.log();
  }

  // Summary
  const coursesWithNoIntakes = courses.filter(c => c.intakes.length === 0);
  const coursesWithOpenIntakes = courses.filter(c => 
    c.intakes.some(i => i.isOpen)
  );

  console.log("📊 Summary:");
  console.log(`   Total courses: ${courses.length}`);
  console.log(`   Courses with no intakes: ${coursesWithNoIntakes.length}`);
  console.log(`   Courses with open intakes: ${coursesWithOpenIntakes.length}`);
  
  if (coursesWithNoIntakes.length > 0) {
    console.log(`\n   ⚠️  Courses without intakes:`);
    for (const course of coursesWithNoIntakes) {
      console.log(`      - ${course.title} (${course.courseCode})`);
    }
  }

  await prisma.$disconnect();
}

main().catch((e) => {
  console.error("❌ Error:", e);
  process.exit(1);
});
