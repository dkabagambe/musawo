/**
 * Fix intake labels to use official months (NOVEMBER, APRIL, AUGUST)
 * 
 * Run with: node scripts/fix-intake-labels.mjs
 */

import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("🔄 Fixing intake labels...\n");

  try {
    // 1. Fix "Intake 6 - August 2026" or similar → "November 2026 Intake"
    const result1 = await prisma.intake.updateMany({
      where: {
        OR: [
          { id: "intake-running" },
          { label: { contains: "Intake 6" } },
        ],
      },
      data: {
        label: "November 2026 Intake",
      },
    });
    console.log(`✅ Updated ${result1.count} intake(s) to "November 2026 Intake"`);

    // 2. Fix "Intake 7 - November 2026" or similar → "April 2027 Intake"
    const result2 = await prisma.intake.updateMany({
      where: {
        OR: [
          { id: "intake-upcoming" },
          { label: { contains: "Intake 7" } },
        ],
      },
      data: {
        label: "April 2027 Intake",
      },
    });
    console.log(`✅ Updated ${result2.count} intake(s) to "April 2027 Intake"`);

    // 3. Fix "Intake 4 - September 2026" or similar → "August 2026 Intake"
    const result3 = await prisma.intake.updateMany({
      where: {
        OR: [
          { id: "intake-basic" },
          { label: { contains: "Intake 4" } },
          { label: { contains: "September" } },
        ],
      },
      data: {
        label: "August 2026 Intake",
      },
    });
    console.log(`✅ Updated ${result3.count} intake(s) to "August 2026 Intake"`);

    // 4. Verify results
    console.log("\n📋 Current intakes:");
    const allIntakes = await prisma.intake.findMany({
      orderBy: { startDate: "desc" },
      select: {
        id: true,
        label: true,
        startDate: true,
        endDate: true,
        isOpen: true,
        course: {
          select: {
            title: true,
            courseCode: true,
          },
        },
      },
    });

    allIntakes.forEach((intake) => {
      const status = intake.isOpen ? "🟢 Open" : "🔒 Closed";
      const start = intake.startDate.toISOString().split("T")[0];
      const end = intake.endDate.toISOString().split("T")[0];
      console.log(`  ${status} ${intake.label}`);
      console.log(`     ${intake.course.title} (${intake.course.courseCode})`);
      console.log(`     ${start} to ${end}\n`);
    });

    console.log("✅ Done! All intake labels have been updated.");
    console.log("   Official intakes: NOVEMBER, APRIL, AUGUST");
  } catch (error) {
    console.error("❌ Error:", error);
    throw error;
  }
}

main()
  .catch((e) => {
    console.error("❌ Script failed:", e.message);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
