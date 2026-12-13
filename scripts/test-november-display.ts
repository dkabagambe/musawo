#!/usr/bin/env tsx
/**
 * Test what will display with the new November 2026 logic
 */

import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("🔍 Testing November 2026 display logic...\n");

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

  console.log(`Testing ${courses.length} courses:\n`);

  for (const course of courses) {
    // Show November 2026 intake uniformly for all courses
    const nov2026Intake = course.intakes.find(i => i.label.includes("November 2026"));
    const intakeLabel = nov2026Intake?.label;
    
    const displayText = intakeLabel 
      ? `Open: ${intakeLabel.replace(/\s+Intake$/i, '')}`
      : "No November 2026 intake found";

    console.log(`📚 ${course.title}`);
    console.log(`   ${course.intakes.length} open intake(s)`);
    console.log(`   ✅ WILL DISPLAY: "${displayText}"`);
    console.log();
  }

  await prisma.$disconnect();
}

main().catch((e) => {
  console.error("❌ Error:", e);
  process.exit(1);
});
