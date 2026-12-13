import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient({
  datasourceUrl: "postgresql://neondb_owner:npg_UbN5Edvj1DKP@ep-purple-pond-bc8ow353-pooler.c-16.us-east-1.aws.neon.tech/neondb?sslmode=require&connection_limit=5&pool_timeout=10&connect_timeout=10"
});

const BURSARY_STUDENTS = [
  { email: 'ssemwangarogers88@gmail.com', name: 'Nakitende Jovia', number: '2026/BHC/017' },
  { email: 'twinomugishamacklean02@gmail.com', name: 'Twinomugisha Macklean', number: '2026/BHC/016' },
  { email: 'matovurichard201@gmail.com', name: 'Nakiwuge Flavia', number: '2026/BHC/015' },
];

async function main() {
  console.log('🔍 Checking payment status for 3 bursary students...\n');

  for (const studentInfo of BURSARY_STUDENTS) {
    const student = await prisma.user.findUnique({
      where: { email: studentInfo.email },
      include: {
        enrolments: {
          include: {
            course: { select: { title: true, courseCode: true, fullFeeUgx: true } },
            payments: {
              where: { status: 'COMPLETED' },
              select: { amount: true, paidAt: true, method: true }
            }
          }
        }
      }
    });

    if (!student || student.enrolments.length === 0) {
      console.log(`❌ ${studentInfo.name} - Not found or no enrolment\n`);
      continue;
    }

    const enrolment = student.enrolments[0];
    const balance = enrolment.totalAmountUgx - enrolment.paidAmountUgx;

    console.log(`📋 ${studentInfo.name} (${studentInfo.number})`);
    console.log(`   Email: ${studentInfo.email}`);
    console.log(`   Course: ${enrolment.course.title}`);
    console.log('');
    console.log('   💰 Financial Status:');
    console.log(`   Original Fee:        UGX ${(enrolment.course.fullFeeUgx || 0).toLocaleString()}`);
    console.log(`   Discount Applied:    UGX ${enrolment.discountAmountUgx.toLocaleString()} (${enrolment.discountReason || 'N/A'})`);
    console.log(`   Discounted Fee:      UGX ${enrolment.totalAmountUgx.toLocaleString()}`);
    console.log(`   Amount Paid:         UGX ${enrolment.paidAmountUgx.toLocaleString()}`);
    console.log(`   Balance:             UGX ${balance.toLocaleString()}`);
    console.log(`   Bursary Applied:     ${enrolment.bursaryApplied ? '✅ Yes' : '❌ No'}`);
    console.log('');
    
    if (enrolment.payments.length > 0) {
      console.log(`   📝 Payment History (${enrolment.payments.length}):`);
      for (const payment of enrolment.payments) {
        console.log(`      - ${payment.paidAt ? new Date(payment.paidAt).toLocaleDateString() : 'N/A'}: UGX ${payment.amount.toLocaleString()} (${payment.method})`);
      }
    } else {
      console.log(`   📝 No payments recorded yet`);
    }
    console.log('\n' + '─'.repeat(60) + '\n');
  }

  // Summary
  console.log('📊 Expected vs Actual:\n');
  console.log('Expected:');
  console.log('  - Discounted Fee: 750,000 UGX');
  console.log('  - Already Paid:   50,000 UGX');
  console.log('  - Balance:        700,000 UGX');
  console.log('');
  console.log('Check if actual matches expected above ☝️');
}

main()
  .finally(() => prisma.$disconnect());
