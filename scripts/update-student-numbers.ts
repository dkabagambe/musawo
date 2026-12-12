import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function updateStudentNumbers() {
  console.log('🔄 Updating student numbers to sequential order...\n');

  // Students to update with their new numbers
  const updates = [
    {
      email: 'matovurichard201@gmail.com',
      name: 'Nakiwuge Flavia',
      newNumber: '2026/BHC/003',
    },
    {
      email: 'luckyprossy123@gmail.com',
      name: 'Lucky Prossy',
      newNumber: '2026/BHC/004',
    },
    {
      email: 'nagathjudith@gmail.com',
      name: 'Arinda Joan',
      newNumber: '2026/BHC/005',
    },
  ];

  console.log('📋 Current state:\n');
  console.log('✅ 2026/BHC/016 - Twinomugisha Macklean');
  console.log('✅ 2026/BHC/017 - Nakitende Jovia');
  console.log('\n🔄 Updating to sequential order:\n');

  for (const update of updates) {
    try {
      const user = await prisma.user.update({
        where: { email: update.email },
        data: {
          studentNumber: update.newNumber,
        },
      });
      console.log(`✅ Updated ${update.name}:`);
      console.log(`   Email: ${user.email}`);
      console.log(`   Student Number: ${user.studentNumber}\n`);
    } catch (error) {
      console.error(`❌ Failed to update ${update.email}:`, error);
    }
  }

  console.log('✅ Student number updates complete!\n');

  // Verify all student numbers
  console.log('📋 Final verification of all real students:\n');
  const allStudents = await prisma.user.findMany({
    where: {
      role: 'STUDENT',
      email: {
        notIn: [
          'student1@mtc.ac.ug',
          'student2@mtc.ac.ug',
          'student3@mtc.ac.ug',
          'student4@mtc.ac.ug',
        ],
      },
    },
    select: {
      studentNumber: true,
      name: true,
      email: true,
      status: true,
    },
    orderBy: { studentNumber: 'asc' },
  });

  allStudents.forEach((student) => {
    console.log(`${student.studentNumber || 'N/A'} - ${student.name}`);
    console.log(`   Email: ${student.email}`);
    console.log(`   Status: ${student.status}\n`);
  });

  console.log(`\n📊 Total Real Students: ${allStudents.length}`);
}

updateStudentNumbers()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
