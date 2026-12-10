/**
 * Fix intake dates in production database
 * Run with: npx tsx scripts/fix-intake-dates.ts
 */

import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("Fixing intake dates and statuses...\n");

  // Fix November 2026 Intake
  await prisma.intake.update({
    where: { id: "intake-running" },
    data: {
      startDate: new Date(2026, 10, 1), // November 1, 2026
      endDate: new Date(2027, 1, 28), // February 28, 2027
      isOpen: false, // Past start date, closed for new admissions
    },
  });
  console.log("✓ Fixed November 2026 Intake: Nov 1, 2026 - Feb 28, 2027 (Closed)");

  // Fix April 2027 Intake
  await prisma.intake.update({
    where: { id: "intake-upcoming" },
    data: {
      startDate: new Date(2027, 3, 1), // April 1, 2027
      endDate: new Date(2027, 6, 31), // July 31, 2027
      isOpen: true, // Future start date, open for admissions
    },
  });
  console.log("✓ Fixed April 2027 Intake: Apr 1, 2027 - Jul 31, 2027 (Open)");

  // Fix August 2026 Intake
  await prisma.intake.update({
    where: { id: "intake-basic" },
    data: {
      startDate: new Date(2026, 7, 1), // August 1, 2026
      endDate: new Date(2026, 10, 30), // November 30, 2026
      isOpen: false, // Past end date, closed
    },
  });
  console.log("✓ Fixed August 2026 Intake: Aug 1, 2026 - Nov 30, 2026 (Closed)");

  console.log("\n✅ All intakes fixed!");
}

main()
  .catch((e) => {
    console.error("Error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
