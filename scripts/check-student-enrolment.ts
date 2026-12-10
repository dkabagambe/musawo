/**
 * Check specific student's enrolment data
 * Run with: npx tsx scripts/check-student-enrolment.ts
 */

import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  // Find Susan Laker (student2@mtc.ac.ug or 2026/BHC/008)
  const student = await prisma.user.findFirst({
    where: {
      OR: [
        { email: "student2@mtc.ac.ug" },
        { studentNumber: "2026/BHC/008" },
      ],
    },
    include: {
      enrolments: {
        include: {
          course: {
            select: {
              title: true,
              courseCode: true,
              fullFeeUgx: true,
            },
          },
          payments: {
            where: { status: "COMPLETED" },
            select: {
              amount: true,
              status: true,
              paidAt: true,
            },
          },
        },
      },
    },
  });

  if (!student) {
    console.log("❌ Student not found");
    return;
  }

  console.log(`\n📋 Student: ${student.name} (${student.studentNumber})`);
  console.log(`   Email: ${student.email}`);
  console.log(`   Status: ${student.status}\n`);

  if (student.enrolments.length === 0) {
    console.log("❌ No enrolments found");
    return;
  }

  for (const enrolment of student.enrolments) {
    console.log(`\n📚 Enrolment: ${enrolment.course.title} (${enrolment.course.courseCode})`);
    console.log(`   ID: ${enrolment.id}`);
    console.log(`   Status: ${enrolment.status}`);
    console.log(`   Course Fee: UGX ${enrolment.course.fullFeeUgx?.toLocaleString() || 0}`);
    console.log(`   Total Amount (DB): UGX ${enrolment.totalAmountUgx.toLocaleString()}`);
    console.log(`   Paid Amount (DB): UGX ${enrolment.paidAmountUgx.toLocaleString()}`);
    console.log(`   Balance: UGX ${(enrolment.totalAmountUgx - enrolment.paidAmountUgx).toLocaleString()}`);
    console.log(`   Completed Payments: ${enrolment.payments.length}`);

    if (enrolment.payments.length > 0) {
      console.log(`\n   💰 Payments:`);
      for (const payment of enrolment.payments) {
        console.log(`      - UGX ${payment.amount.toLocaleString()} on ${payment.paidAt?.toLocaleDateString()}`);
      }
    }

    // Check for discrepancy
    if (enrolment.totalAmountUgx === 0 && enrolment.course.fullFeeUgx && enrolment.course.fullFeeUgx > 0) {
      console.log(`\n   ⚠️  ISSUE: totalAmountUgx is 0 but course fee is ${enrolment.course.fullFeeUgx}`);
      console.log(`   🔧 Fixing...`);
      
      await prisma.enrolment.update({
        where: { id: enrolment.id },
        data: { totalAmountUgx: enrolment.course.fullFeeUgx },
      });
      
      console.log(`   ✅ Fixed! Set totalAmountUgx to UGX ${enrolment.course.fullFeeUgx.toLocaleString()}`);
    }
  }

  console.log("\n");
}

main()
  .catch((e) => {
    console.error("Error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
