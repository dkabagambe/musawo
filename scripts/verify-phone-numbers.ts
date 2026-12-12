import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function verifyPhoneNumbers() {
  console.log('📋 Verifying phone numbers in database...\n');

  const staffEmails = [
    'director@mtc.ac.ug',
    'principal@mtc.ac.ug',
    'admin@mtc.ac.ug',
    'itadmin@mtc.ac.ug',
    'tutor@mtc.ac.ug',
    'tutor1@mtc.ac.ug',
    'shanitah.tutor@mtc.ac.ug',
    'mathias.tutor@mtc.ac.ug',
  ];

  const users = await prisma.user.findMany({
    where: {
      email: { in: staffEmails },
    },
    select: {
      email: true,
      name: true,
      phone: true,
      role: true,
    },
    orderBy: { email: 'asc' },
  });

  console.log('✅ Current Staff Phone Numbers:\n');
  
  users.forEach((user) => {
    const phoneStatus = user.phone ? '✅' : '❌';
    console.log(`${phoneStatus} ${user.email}`);
    console.log(`   Name: ${user.name}`);
    console.log(`   Phone: ${user.phone || '(NOT SET)'}`);
    console.log(`   Role: ${user.role}\n`);
  });

  const withPhone = users.filter(u => u.phone).length;
  const withoutPhone = users.filter(u => !u.phone).length;

  console.log(`\n📊 Summary:`);
  console.log(`   Total Staff: ${users.length}`);
  console.log(`   With Phone: ${withPhone}`);
  console.log(`   Without Phone: ${withoutPhone}`);
  
  if (withoutPhone > 0) {
    console.log('\n⚠️  Note: Tutor accounts for Principal and Director cannot have');
    console.log('   duplicate phone numbers due to unique constraint.');
    console.log('   They share contact info with their admin accounts.');
  }
}

verifyPhoneNumbers()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
