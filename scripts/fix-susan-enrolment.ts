/**
 * Fix Susan Laker's enrolment - reset incorrect paidAmountUgx
 * Run with: npx tsx scripts/fix-susan-enrolment.ts
 */

import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("Fixing Susan Laker's enrolment...\n");

  const result = await prisma.enrolment.update({
    where: { id: "cmxffccnm0003vjhhoht6jvke" },
    data: {
      paidAmountUgx: 0,
      paidPercent: 0,
    },
  });

  console.log("✅ Fixed!");
  console.log(`   Enrolment ID: ${result.id}`);
  console.log(`   Total: UGX ${result.totalAmountUgx.toLocaleString()}`);
  console.log(`   Paid: UGX ${result.paidAmountUgx.toLocaleString()}`);
  console.log(`   Balance: UGX ${(result.totalAmountUgx - result.paidAmountUgx).toLocaleString()}`);
}

main()
  .catch((e) => {
    console.error("Error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
