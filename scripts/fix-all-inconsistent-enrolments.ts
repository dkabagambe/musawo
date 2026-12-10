/**
 * Fix all enrolments where paidAmountUgx doesn't match actual payments
 * Run with: npx tsx scripts/fix-all-inconsistent-enrolments.ts
 */

import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("Finding enrolments with payment inconsistencies...\n");

  // Get all enrolments with their payments
  const enrolments = await prisma.enrolment.findMany({
    include: {
      payments: {
        where: { status: "COMPLETED" },
        select: { amount: true },
      },
      user: {
        select: { name: true, studentNumber: true },
      },
      course: {
        select: { courseCode: true },
      },
    },
  });

  let fixed = 0;
  let consistent = 0;

  for (const enrolment of enrolments) {
    // Calculate actual total from payments
    const actualPaid = enrolment.payments.reduce(
      (sum, p) => sum + p.amount,
      0
    );

    // Check if paidAmountUgx matches actual payments
    if (enrolment.paidAmountUgx !== actualPaid) {
      const newPaidPercent =
        enrolment.totalAmountUgx > 0
          ? Math.round((actualPaid / enrolment.totalAmountUgx) * 100)
          : 0;

      console.log(
        `⚠️  ${enrolment.user.name} (${enrolment.user.studentNumber}) - ${enrolment.course.courseCode}`
      );
      console.log(
        `   DB says paid: UGX ${enrolment.paidAmountUgx.toLocaleString()}`
      );
      console.log(
        `   Actual payments: UGX ${actualPaid.toLocaleString()}`
      );
      console.log(
        `   Difference: UGX ${(enrolment.paidAmountUgx - actualPaid).toLocaleString()}`
      );

      await prisma.enrolment.update({
        where: { id: enrolment.id },
        data: {
          paidAmountUgx: actualPaid,
          paidPercent: newPaidPercent,
        },
      });

      console.log(`   ✅ Fixed! Set to UGX ${actualPaid.toLocaleString()}\n`);
      fixed++;
    } else {
      consistent++;
    }
  }

  console.log(`\n✅ Fixed ${fixed} inconsistent enrolments`);
  console.log(`✓  ${consistent} enrolments were already consistent`);
}

main()
  .catch((e) => {
    console.error("Error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
