#!/usr/bin/env tsx
/**
 * Check what will display on the classes page
 */

import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("🔍 Checking classes page display...\n");

  const intakes = await prisma.intake.findMany({
    orderBy: [{ startDate: "desc" }],
    include: {
      course: {
        select: {
          id: true,
          title: true,
          courseCode: true,
        },
      },
      _count: {
        select: {
          enrolments: true,
        },
      },
    },
  });

  console.log(`Found ${intakes.length} intakes total\n`);

  // Group by course for clarity
  const byCourse = new Map<string, typeof intakes>();
  for (const intake of intakes) {
    const courseKey = intake.course.courseCode;
    if (!byCourse.has(courseKey)) {
      byCourse.set(courseKey, []);
    }
    byCourse.get(courseKey)!.push(intake);
  }

  // Show what will display
  console.log("📊 Current Display (by course):\n");
  
  for (const [courseCode, courseIntakes] of byCourse) {
    const course = courseIntakes[0].course;
    console.log(`\n${courseCode} - ${course.title}`);
    console.log(`   ${courseIntakes.length} intake(s):\n`);
    
    for (const intake of courseIntakes.sort((a, b) => 
      new Date(b.startDate).getTime() - new Date(a.startDate).getTime()
    )) {
      const status = intake.isOpen ? "✅ OPEN" : "❌ CLOSED";
      const students = intake._count.enrolments;
      console.log(`   ${status} ${intake.label}`);
      console.log(`      Students: ${students}`);
      console.log(`      Start: ${new Date(intake.startDate).toLocaleDateString()}`);
      console.log(`      End: ${new Date(intake.endDate).toLocaleDateString()}`);
    }
  }

  console.log("\n\n📋 Summary:");
  console.log(`   Total intakes: ${intakes.length}`);
  console.log(`   Courses: ${byCourse.size}`);
  console.log(`   Open intakes: ${intakes.filter(i => i.isOpen).length}`);
  console.log(`   Intakes with students: ${intakes.filter(i => i._count.enrolments > 0).length}`);

  await prisma.$disconnect();
}

main().catch((e) => {
  console.error("❌ Error:", e);
  process.exit(1);
});
