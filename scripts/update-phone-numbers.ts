import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function updatePhoneNumbers() {
  console.log('🔄 Updating phone numbers for staff...\n');

  const updates = [
    {
      email: 'principal@mtc.ac.ug',
      name: 'Nankya Shanita',
      phone: '0705713768',
    },
    {
      email: 'shanitah.tutor@mtc.ac.ug',
      name: 'Nankya Shanita',
      phone: '0705713768',
    },
    {
      email: 'director@mtc.ac.ug',
      name: 'Mathias Senyondo',
      phone: '0785423523',
    },
    {
      email: 'mathias.tutor@mtc.ac.ug',
      name: 'Mathias Senyondo',
      phone: '0785423523',
    },
    {
      email: 'tutor@mtc.ac.ug',
      name: 'Mirembe Joel',
      phone: '0777114327',
    },
    {
      email: 'admin@mtc.ac.ug',
      name: 'Rahiima Nakiyimba',
      phone: '0742417770',
    },
    {
      email: 'itadmin@mtc.ac.ug',
      name: 'Daniel Kabagambe',
      phone: '0705686573',
    },
  ];

  for (const update of updates) {
    try {
      const user = await prisma.user.update({
        where: { email: update.email },
        data: {
          name: update.name,
          phone: update.phone,
        },
      });
      console.log(`✅ Updated ${update.email}:`);
      console.log(`   Name: ${user.name}`);
      console.log(`   Phone: ${user.phone}\n`);
    } catch (error) {
      console.error(`❌ Failed to update ${update.email}:`, error);
    }
  }

  console.log('✅ Phone number updates complete!\n');

  // Verify all updates
  console.log('📋 Final verification of all staff accounts:\n');
  const allStaff = await prisma.user.findMany({
    where: {
      email: {
        in: updates.map((u) => u.email),
      },
    },
    select: {
      email: true,
      name: true,
      phone: true,
      role: true,
    },
    orderBy: { email: 'asc' },
  });

  allStaff.forEach((user) => {
    console.log(`${user.email}`);
    console.log(`  Name: ${user.name}`);
    console.log(`  Phone: ${user.phone || '(not set)'}`);
    console.log(`  Role: ${user.role}\n`);
  });
}

updatePhoneNumbers()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
