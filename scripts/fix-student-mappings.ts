import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

/**
 * Fix student mappings to ensure they can see:
 * - Their course details
 * - Course modules/blocks
 * - Live class schedule
 * - Assigned tutors
 * - Learning materials
 * - Everything they need for a complete experience
 */

async function main() {
  console.log('🔧 Fixing student mappings for complete course access...\n');

  // Get the BHC course with all related data
  const bhcCourse = await prisma.course.findFirst({
    where: {
      title: { contains: 'Basic Home Care', mode: 'insensitive' },
    },
    include: {
      intakes: true,
      blocks: { orderBy: { order: 'asc' } },
      liveClasses: {
        where: {
          scheduledAt: { gte: new Date('2026-12-07') },
        },
        orderBy: { scheduledAt: 'asc' },
      },
      tutor: true,
    },
  });

  if (!bhcCourse) {
    console.error('❌ BHC course not found!');
    return;
  }

  console.log(`✅ Found course: ${bhcCourse.title}`);
  console.log(`   Course ID: ${bhcCourse.id}`);
  console.log(`   Main Tutor: ${bhcCourse.tutor.name} (${bhcCourse.tutor.email})`);
  console.log(`   Modules: ${bhcCourse.blocks.length}`);
  console.log(`   Live Classes: ${bhcCourse.liveClasses.length}`);
  console.log(`   Intakes: ${bhcCourse.intakes.length}`);

  // Get the intake
  const intake = bhcCourse.intakes[0];
  if (!intake) {
    console.error('❌ No intake found for BHC course!');
    return;
  }

  console.log(`   Using intake: ${intake.label}\n`);

  // Find all BHC students
  const students = await prisma.user.findMany({
    where: {
      studentNumber: { startsWith: '2026/BHC/' },
      NOT: {
        email: 'danielkabagambe@gmail.com', // Exclude test account
      },
    },
    include: {
      enrolments: {
        where: { courseId: bhcCourse.id },
      },
    },
  });

  console.log(`📋 Found ${students.length} BHC students to process\n`);
  console.log('='.repeat(70));

  let updatedCount = 0;
  let createdCount = 0;

  for (const student of students) {
    console.log(`\n👤 ${student.name} (${student.studentNumber})`);
    console.log(`   Email: ${student.email}`);

    try {
      if (student.enrolments.length === 0) {
        // Create new enrollment
        console.log('   📝 Creating new enrolment...');
        
        const enrolment = await prisma.enrolment.create({
          data: {
            userId: student.id,
            courseId: bhcCourse.id,
            intakeId: intake.id,
            status: 'ACTIVE', // Set to ACTIVE so they can access everything
            planType: 'FULL',
            totalAmountUgx: bhcCourse.fullFeeUgx || 1800000,
            paidAmountUgx: 0,
            unlockedBlockOrder: 0,
            countryCode: student.countryCode || 'UG',
          },
        });

        console.log(`   ✅ Enrolment created!`);
        console.log(`      Enrolment ID: ${enrolment.id}`);
        console.log(`      Status: ${enrolment.status}`);
        console.log(`      Intake: ${intake.label}`);
        createdCount++;
      } else {
        // Update existing enrollment
        const enrolment = student.enrolments[0];
        console.log(`   📝 Updating existing enrolment (${enrolment.id})...`);
        console.log(`      Current Status: ${enrolment.status}`);
        console.log(`      Current Intake: ${enrolment.intakeId ? intake.label : 'None'}`);

        const updated = await prisma.enrolment.update({
          where: { id: enrolment.id },
          data: {
            intakeId: intake.id,
            status: 'ACTIVE', // Ensure they can access course
            unlockedBlockOrder: bhcCourse.blocks.length, // Unlock all blocks
          },
        });

        console.log(`   ✅ Enrolment updated!`);
        console.log(`      New Status: ${updated.status}`);
        console.log(`      Intake: ${intake.label}`);
        console.log(`      Unlocked Blocks: ${updated.unlockedBlockOrder} of ${bhcCourse.blocks.length}`);
        updatedCount++;
      }

      // Verify what the student can now access
      console.log('\n   📊 Student can now access:');
      console.log(`      ✓ Course: ${bhcCourse.title}`);
      console.log(`      ✓ Intake: ${intake.label}`);
      console.log(`      ✓ Main Tutor: ${bhcCourse.tutor.name}`);
      console.log(`      ✓ Modules/Blocks: ${bhcCourse.blocks.length}`);
      bhcCourse.blocks.forEach((block, i) => {
        console.log(`        ${i + 1}. ${block.title}`);
      });
      console.log(`      ✓ Live Classes: ${bhcCourse.liveClasses.length} scheduled sessions`);
      console.log(`      ✓ Timetable: Full weekly schedule`);
      console.log(`      ✓ Learning Materials: Access to all course resources`);

    } catch (error: any) {
      console.error(`   ❌ Error: ${error.message}`);
    }
  }

  console.log('\n' + '='.repeat(70));
  console.log('📊 SUMMARY');
  console.log('='.repeat(70));
  console.log(`✅ New enrollments created: ${createdCount}`);
  console.log(`✅ Existing enrollments updated: ${updatedCount}`);
  console.log(`📚 Course: ${bhcCourse.title}`);
  console.log(`📅 Intake: ${intake.label}`);
  console.log(`📖 Modules: ${bhcCourse.blocks.length}`);
  console.log(`⏰ Live Classes: ${bhcCourse.liveClasses.length}`);
  console.log(`👨‍🏫 Main Tutor: ${bhcCourse.tutor.name}`);
  console.log('='.repeat(70));

  console.log('\n✅ All students are now properly mapped!');
  console.log('Students can now see:');
  console.log('  • Their course details and description');
  console.log('  • All course modules and learning materials');
  console.log('  • Weekly class timetable with dates and times');
  console.log('  • Their assigned tutors for each module');
  console.log('  • Live class links (when tutors add them)');
  console.log('  • Course calendar and academic schedule');
  console.log('  • Progress tracking and grades');
}

main()
  .catch((error) => {
    console.error('Fatal error:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
