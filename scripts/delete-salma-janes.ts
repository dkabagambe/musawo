import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

/**
 * Delete salma janes (2026/BHC/006, santeinitiative.uganda@gmail.com)
 * and all associated data from the database
 */

async function main() {
  console.log('🔍 Finding salma janes...');
  
  // Find the user
  const user = await prisma.user.findFirst({
    where: {
      OR: [
        { studentNumber: '2026/BHC/006' },
        { email: 'santeinitiative.uganda@gmail.com' },
        { name: { contains: 'salma janes', mode: 'insensitive' } },
      ],
    },
    include: {
      enrolments: true,
      attendance: true,
      notifications: true,
      sessions: true,
      accounts: true,
      otpCodes: true,
      lessonProgress: true,
      examAttempts: true,
      assignmentSubmissions: true,
      certificates: true,
      supportTickets: true,
    },
  });

  if (!user) {
    console.log('❌ User salma janes not found in database.');
    return;
  }

  console.log(`✅ Found user: ${user.name}`);
  console.log(`   ID: ${user.id}`);
  console.log(`   Email: ${user.email}`);
  console.log(`   Student Number: ${user.studentNumber}`);
  console.log(`   Created: ${user.createdAt}`);
  console.log();

  console.log('📊 Associated data:');
  console.log(`   - Enrolments: ${user.enrolments.length}`);
  console.log(`   - Attendance records: ${user.attendance.length}`);
  console.log(`   - Notifications: ${user.notifications.length}`);
  console.log(`   - Sessions: ${user.sessions.length}`);
  console.log(`   - Accounts: ${user.accounts.length}`);
  console.log(`   - OTP codes: ${user.otpCodes.length}`);
  console.log(`   - Lesson progress: ${user.lessonProgress.length}`);
  console.log(`   - Exam attempts: ${user.examAttempts.length}`);
  console.log(`   - Assignment submissions: ${user.assignmentSubmissions.length}`);
  console.log(`   - Certificates: ${user.certificates.length}`);
  console.log(`   - Support tickets: ${user.supportTickets.length}`);
  console.log();

  console.log('⚠️  WARNING: This will permanently delete the user and ALL associated data!');
  console.log('🗑️  Proceeding with deletion...');
  console.log();

  try {
    // Prisma will handle cascade deletes for most relations
    // But we'll explicitly delete some first to be safe
    
    // Delete enrolments and related data
    for (const enrolment of user.enrolments) {
      console.log(`   Deleting enrolment ${enrolment.id}...`);
      
      // Delete payments for this enrolment
      await prisma.payment.deleteMany({ where: { enrolmentId: enrolment.id } });
      
      // Delete instalments
      await prisma.instalment.deleteMany({ where: { enrolmentId: enrolment.id } });
      
      // Delete ledger entries
      await prisma.ledgerEntry.deleteMany({ where: { enrolmentId: enrolment.id } });
      
      // Delete the enrolment
      await prisma.enrolment.delete({ where: { id: enrolment.id } });
    }

    // Delete user (cascade will handle most other relations)
    await prisma.user.delete({ where: { id: user.id } });

    console.log();
    console.log('✅ Successfully deleted salma janes and all associated data!');
    console.log();
  } catch (error: any) {
    console.error('❌ Error during deletion:', error.message);
    throw error;
  }
}

main()
  .catch((error) => {
    console.error('Fatal error:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
