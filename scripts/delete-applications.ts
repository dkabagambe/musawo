import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

/**
 * Delete specific applications from the admissions dashboard
 * - nalule bret (kabagambekalyango@gmail.com, 0779535979)
 * - mugisha andrew (cybersmartug@gmail.com, 256773445535)
 */

const APPLICANTS_TO_DELETE = [
  {
    name: 'nalule bret',
    email: 'kabagambekalyango@gmail.com',
    phone: '0779535979',
  },
  {
    name: 'mugisha andrew',
    email: 'cybersmartug@gmail.com',
    phone: '256773445535',
  },
];

async function main() {
  console.log('🔍 Searching for applications to delete...\n');

  let deletedCount = 0;
  let notFoundCount = 0;

  for (const applicant of APPLICANTS_TO_DELETE) {
    console.log(`📋 Processing: ${applicant.name}`);
    console.log(`   Email: ${applicant.email}`);
    console.log(`   Phone: ${applicant.phone}`);

    try {
      // Find the application
      const application = await prisma.application.findFirst({
        where: {
          OR: [
            { email: applicant.email },
            { phone: applicant.phone },
            { phone: { contains: applicant.phone.replace(/^0/, '256') } },
            { fullName: { contains: applicant.name, mode: 'insensitive' } },
          ],
        },
        include: {
          course: {
            select: {
              title: true,
            },
          },
          intake: {
            select: {
              label: true,
            },
          },
        },
      });

      if (!application) {
        console.log(`   ❌ Application not found\n`);
        notFoundCount++;
        continue;
      }

      console.log(`   ✅ Found application:`);
      console.log(`      ID: ${application.id}`);
      console.log(`      Full Name: ${application.fullName}`);
      console.log(`      Email: ${application.email}`);
      console.log(`      Phone: ${application.phone}`);
      console.log(`      Course: ${application.course?.title || 'N/A'}`);
      console.log(`      Intake: ${application.intake?.label || 'N/A'}`);
      console.log(`      Status: ${application.status}`);
      console.log(`      Applied: ${application.createdAt}`);

      // Check if a user account was created from this application
      if (application.createdUserId) {
        console.log(`      ⚠️  User account was created: ${application.createdUserId}`);
        
        // Find and delete the user account
        const user = await prisma.user.findUnique({
          where: { id: application.createdUserId },
          include: {
            enrolments: true,
            attendance: true,
            notifications: true,
            sessions: true,
            accounts: true,
          },
        });

        if (user) {
          console.log(`      🗑️  Deleting user account: ${user.name} (${user.email})`);
          
          // Delete enrolments and related data
          for (const enrolment of user.enrolments) {
            await prisma.payment.deleteMany({ where: { enrolmentId: enrolment.id } });
            await prisma.instalment.deleteMany({ where: { enrolmentId: enrolment.id } });
            await prisma.ledgerEntry.deleteMany({ where: { enrolmentId: enrolment.id } });
            await prisma.enrolment.delete({ where: { id: enrolment.id } });
          }
          
          // Delete user (cascade will handle most other relations)
          await prisma.user.delete({ where: { id: user.id } });
          console.log(`      ✅ User account deleted`);
        }
      }

      // Delete the application
      await prisma.application.delete({
        where: { id: application.id },
      });

      console.log(`   ✅ Application deleted successfully\n`);
      deletedCount++;

    } catch (error: any) {
      console.error(`   ❌ Error processing ${applicant.name}:`, error.message);
      console.log();
    }
  }

  console.log('='.repeat(60));
  console.log('📊 SUMMARY');
  console.log('='.repeat(60));
  console.log(`✅ Applications deleted: ${deletedCount}`);
  console.log(`❌ Not found: ${notFoundCount}`);
  console.log('='.repeat(60));
}

main()
  .catch((error) => {
    console.error('Fatal error:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
