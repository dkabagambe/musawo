#!/usr/bin/env tsx
/**
 * Show exactly what intake each course will display on the programmes page
 */

import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("🔍 Checking what intakes will display on programmes page...\n");

  const courses = await prisma.course.findMany({
    orderBy: { title: "asc" },
    include: {
      intakes: { 
        where: { isOpen: true }, 
        select: { id: true, label: true, startDate: true },
        orderBy: { startDate: "asc" },
      },
    },
  });

  console.log(`Found ${courses.length} courses:\n`);

  for (const course of courses) {
    const nextIntake = course.intakes[0];
    const intakeLabel = nextIntake 
      ? (course.intakes.length > 1 
          ? `${nextIntake.label} (+${course.intakes.length - 1} more)` 
          : nextIntake.label)
      : undefined;

    console.log(`📚 ${course.title}`);
    console.log(`   Code: ${course.courseCode}`);
    console.log(`   Open intakes: ${course.intakes.length}`);
    if (intakeLabel) {
      console.log(`   ✅ DISPLAYS: "Open: ${intakeLabel.replace(/\s+Intake$/i, '')}"`);
    } else {
      console.log(`   ⚠️  No open intake to display`);
    }
    
    if (course.intakes.length > 0) {
      console.log(`   All open intakes:`);
      for (const intake of course.intakes) {
        console.log(`      - ${intake.label} (starts ${intake.startDate.toLocaleDateString()})`);
      }
    }
    console.log();
  }

  await prisma.$disconnect();
}

main().catch((e) => {
  console.error("❌ Error:", e);
  process.exit(1);
});
