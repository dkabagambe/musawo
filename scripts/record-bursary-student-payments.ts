import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function recordPayments() {
  console.log('Recording 50,000 UGX payments for bursary students...\n');

  const emails = [
    'ssemwangarogers88@gmail.com',
    'twinomugishamacklean02@gmail.com',
    'matovurichard201@gmail.com', // Nakiwuge Flavia
  ];

  for (const email of emails) {
    try {
      // Find the student's enrolment
      const enrolment = await prisma.enrolment.findFirst({
        where: {
          user: {
            email: email,
          },
        },
        include: {
          user: true,
        },
      });

      if (!enrolment) {
        console.log(`❌ Student not found with email: ${email}`);
        continue;
      }

      console.log(`\nProcessing: ${enrolment.user.name} (${enrolment.user.studentNumber || 'No student number'})`);
      console.log(`  Email: ${enrolment.user.email}`);
      console.log(`  Current paid amount: UGX ${enrolment.paidAmountUgx.toLocaleString()}`);

      // Check if they already have a payment of 50,000
      const existingPayment = await prisma.payment.findFirst({
        where: {
          enrolmentId: enrolment.id,
          amount: 50000,
        },
      });

      if (existingPayment) {
        console.log(`  ⚠️  Payment of 50,000 UGX already exists (${existingPayment.id})`);
        continue;
      }

      // Create the payment record
      const payment = await prisma.payment.create({
        data: {
          enrolmentId: enrolment.id,
          amount: 50000,
          currency: 'UGX',
          method: 'MANUAL',
          gateway: 'MANUAL',
          status: 'COMPLETED',
          paidAt: new Date(),
          notes: 'Initial bursary student payment',
        },
      });

      // Update the enrolment's paidAmountUgx
      const updatedEnrolment = await prisma.enrolment.update({
        where: { id: enrolment.id },
        data: {
          paidAmountUgx: {
            increment: 50000,
          },
        },
      });

      console.log(`  ✅ Payment recorded: ${payment.id}`);
      console.log(`  New paid amount: UGX ${updatedEnrolment.paidAmountUgx.toLocaleString()}`);
      console.log(`  Balance remaining: UGX ${(updatedEnrolment.totalAmountUgx - updatedEnrolment.paidAmountUgx).toLocaleString()}`);
    } catch (error) {
      console.error(`Error processing ${email}:`, error);
    }
  }

  console.log('\n✅ Payment recording complete!');
}

recordPayments()
  .catch((e) => {
    console.error('Script error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
