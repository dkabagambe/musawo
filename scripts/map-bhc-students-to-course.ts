import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

/**
 * Map students with registration numbers 2026/BHC/001 through 2026/BHC/006
 * to the Certificate in Basic Home Care course
 */

const STUDENTS = [
  { name: 'Arinda Joan', regNo: '2026/BHC/001', email: 'nagathjudith@gmail.com' },
  { name: 'Lucky Prossy', regNo: '2026/BHC/002', email: 'luckyprossy123@gmail.com' },
  { name: 'Nakiwuge Flavia', regNo: '2026/BHC/003', email: 'matovurichard201@gmail.com' },
  { name: 'Twinomugisha Macklean', regNo: '2026/BHC/004', email: 'twinomugishamacklean02@gmail.com' },
  { name: 'Nakitende Jovia', regNo: '2026/BHC/005', email: 'ssemwangarogers88@gmail.com' },
  { name: 'salma janes', regNo: '2026/BHC/006', email: 'santeinitiative.uganda@gmail.com' },
];

async function main() {
  console.log('🔍 Finding Certificate in Basic Home Care course...');
  
  // Find the BHC course
  const course = await prisma.course.findFirst({
    where: {
      OR: [
        { courseCode: 'BHC' },
        { title: { contains: 'Basic Home Care', mode: 'insensitive' } },
      ],
    },
  });

  if (!course) {
    console.error('❌ Certificate in Basic Home Care course not found!');
    console.log('Please ensure the course is created first.');
    return;
  }

  console.log(`✅ Found course: ${course.title} (ID: ${course.id}, Code: ${course.courseCode})`);
  console.log();

  // Find the March 2027 intake (if it exists)
  const intake = await prisma.intake.findFirst({
    where: {
      courseId: course.id,
      label: { contains: 'March 2027', mode: 'insensitive' },
    },
  });

  if (intake) {
    console.log(`✅ Found intake: ${intake.label} (ID: ${intake.id})`);
  } else {
    console.log('⚠️  No March 2027 intake found, students will be enrolled without specific intake.');
  }
  console.log();

  let successCount = 0;
  let skipCount = 0;
  let errorCount = 0;

  for (const student of STUDENTS) {
    try {
      console.log(`\n📋 Processing: ${student.name} (${student.regNo})`);
      
      // Find the user by registration number or email
      const user = await prisma.user.findFirst({
        where: {
          OR: [
            { studentNumber: student.regNo },
            { registrationNumber: student.regNo },
            { email: student.email },
          ],
        },
        include: {
          enrolments: {
            where: { courseId: course.id },
          },
        },
      });

      if (!user) {
        console.log(`   ❌ User not found for ${student.name} (${student.regNo}, ${student.email})`);
        errorCount++;
        continue;
      }

      console.log(`   ✅ Found user: ${user.name} (ID: ${user.id})`);
      console.log(`      Email: ${user.email}`);
      console.log(`      Student Number: ${user.studentNumber || 'Not set'}`);
      console.log(`      Registration Number: ${user.registrationNumber || 'Not set'}`);

      // Check if already enrolled
      if (user.enrolments.length > 0) {
        console.log(`   ⏭️  Already enrolled in this course (Status: ${user.enrolments[0].status})`);
        skipCount++;
        continue;
      }

      // Determine the enrollment fee
      const feeUgx = course.fullFeeUgx || 850000; // Default to 850,000 UGX if not set
      
      // Create enrollment
      const enrolment = await prisma.enrolment.create({
        data: {
          userId: user.id,
          courseId: course.id,
          intakeId: intake?.id || null,
          status: 'PENDING_PAYMENT', // Default status
          planType: 'FULL',
          totalAmountUgx: feeUgx,
          paidAmountUgx: 0,
          unlockedBlockOrder: 0,
          countryCode: user.countryCode || 'UG',
        },
      });

      console.log(`   ✅ Enrolled successfully!`);
      console.log(`      Enrolment ID: ${enrolment.id}`);
      console.log(`      Status: ${enrolment.status}`);
      console.log(`      Total Fee: ${enrolment.totalAmountUgx.toLocaleString()} UGX`);
      console.log(`      Intake: ${intake?.label || 'None'}`);
      successCount++;

    } catch (error: any) {
      console.error(`   ❌ Error processing ${student.name}:`, error.message);
      errorCount++;
    }
  }

  console.log('\n' + '='.repeat(60));
  console.log('📊 SUMMARY');
  console.log('='.repeat(60));
  console.log(`✅ Successfully enrolled: ${successCount}`);
  console.log(`⏭️  Already enrolled: ${skipCount}`);
  console.log(`❌ Errors: ${errorCount}`);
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
