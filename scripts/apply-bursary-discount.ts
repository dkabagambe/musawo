/**
 * Apply bursary discount to specific students
 * 
 * These 3 students are on bursary and should pay 750,000 UGX instead of the full course fee.
 * They've each already paid 50,000 UGX.
 * 
 * Run with: npx tsx scripts/apply-bursary-discount.ts
 */

import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

// Students on bursary program
const BURSARY_STUDENTS = [
  {
    email: 'ssemwangarogers88@gmail.com',
    name: 'Nakitende Jovia',
    studentNumber: '2026/BHC/017',
  },
  {
    email: 'twinomugishamacklean02@gmail.com',
    name: 'Twinomugisha Macklean',
    studentNumber: '2026/BHC/016',
  },
  {
    email: 'matovurichard201@gmail.com',
    name: 'Nakiwuge Flavia',
    studentNumber: '2026/BHC/015',
  },
];

const BURSARY_FEE_UGX = 750_000; // Discounted fee for bursary students
const ALREADY_PAID_UGX = 50_000; // Amount each has already paid

async function main() {
  console.log('🎓 Applying bursary discount to students...\n');

  const emails = BURSARY_STUDENTS.map(s => s.email);

  // Find the students and their enrolments
  const students = await prisma.user.findMany({
    where: {
      email: { in: emails },
    },
    include: {
      enrolments: {
        include: {
          course: {
            select: {
              id: true,
              title: true,
              courseCode: true,
              fullFeeUgx: true,
            },
          },
        },
      },
    },
  });

  if (students.length === 0) {
    console.log('❌ No students found with the specified emails.');
    return;
  }

  console.log(`Found ${students.length} students:\n`);

  let updated = 0;
  let skipped = 0;

  for (const student of students) {
    const studentInfo = BURSARY_STUDENTS.find(s => s.email === student.email);
    console.log(`\n📋 ${student.name} (${studentInfo?.studentNumber || student.studentNumber || 'No ID'})`);
    console.log(`   Email: ${student.email}`);

    if (student.enrolments.length === 0) {
      console.log('   ⚠️  No enrolments found');
      skipped++;
      continue;
    }

    for (const enrolment of student.enrolments) {
      const originalFee = enrolment.totalAmountUgx;
      const currentPaid = enrolment.paidAmountUgx;
      const originalBalance = originalFee - currentPaid;

      console.log(`\n   Course: ${enrolment.course.courseCode} - ${enrolment.course.title}`);
      console.log(`   Current fee: UGX ${originalFee.toLocaleString()}`);
      console.log(`   Already paid: UGX ${currentPaid.toLocaleString()}`);
      console.log(`   Current balance: UGX ${originalBalance.toLocaleString()}`);

      // Check if already has the bursary fee
      if (originalFee === BURSARY_FEE_UGX) {
        console.log(`   ✓ Already has bursary fee (UGX ${BURSARY_FEE_UGX.toLocaleString()})`);
        skipped++;
        continue;
      }

      // Calculate new values
      const newBalance = BURSARY_FEE_UGX - currentPaid;
      const newPaidPercent = Math.round((currentPaid / BURSARY_FEE_UGX) * 100);
      const discount = originalFee - BURSARY_FEE_UGX;

      console.log(`\n   📊 Applying bursary discount:`);
      console.log(`   Discount amount: UGX ${discount.toLocaleString()}`);
      console.log(`   New fee: UGX ${BURSARY_FEE_UGX.toLocaleString()}`);
      console.log(`   New balance: UGX ${newBalance.toLocaleString()}`);
      console.log(`   Paid percentage: ${newPaidPercent}%`);

      // Update the enrolment
      await prisma.enrolment.update({
        where: { id: enrolment.id },
        data: {
          totalAmountUgx: BURSARY_FEE_UGX,
          paidPercent: newPaidPercent,
          discountAmountUgx: discount,
          discountReason: 'Bursary',
          bursaryApplied: true,
        },
      });

      // Create a ledger entry to record the discount
      await prisma.ledgerEntry.create({
        data: {
          enrolmentId: enrolment.id,
          type: 'ADJUSTMENT',
          amount: -discount, // Negative amount for discount
          balanceAfter: currentPaid,
          description: `Bursary discount applied: UGX ${discount.toLocaleString()} reduction from ${originalFee.toLocaleString()} to ${BURSARY_FEE_UGX.toLocaleString()}`,
        },
      });

      console.log(`   ✅ Bursary discount applied successfully`);
      updated++;
    }
  }

  console.log(`\n\n========================================`);
  console.log(`✅ Updated ${updated} enrolment(s)`);
  if (skipped > 0) {
    console.log(`ℹ️  Skipped ${skipped} enrolment(s) (already has bursary fee or no enrolments)`);
  }
  console.log(`========================================\n`);

  // Show summary of all three students
  console.log('📊 Final Summary:\n');
  
  for (const email of emails) {
    const student = students.find(s => s.email === email);
    if (!student) {
      console.log(`❌ ${email} - Student not found`);
      continue;
    }

    const enrolment = student.enrolments[0];
    if (!enrolment) {
      console.log(`❌ ${student.name} - No enrolment found`);
      continue;
    }

    const balance = enrolment.totalAmountUgx - enrolment.paidAmountUgx;
    const studentInfo = BURSARY_STUDENTS.find(s => s.email === email);

    console.log(`✓ ${student.name} (${studentInfo?.studentNumber})`);
    console.log(`  Fee: UGX ${enrolment.totalAmountUgx.toLocaleString()}`);
    console.log(`  Paid: UGX ${enrolment.paidAmountUgx.toLocaleString()}`);
    console.log(`  Balance: UGX ${balance.toLocaleString()}`);
    console.log(`  Status: ${enrolment.status}\n`);
  }
}

main()
  .catch((e) => {
    console.error('❌ Error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
