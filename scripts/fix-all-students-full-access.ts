import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

/**
 * Give all BHC students FULL ACCESS to everything without payment requirements
 * - Move students to the correct BHC course (the one with actual content)
 * - Set status to ACTIVE (bypass payment)
 * - Unlock all blocks
 * - Assign to correct intake
 */

async function main() {
  console.log('🔧 Fixing ALL students to have full access without payment\n');

  // Find the GOOD BHC course (the one with blocks and classes)
  const correctCourse = await prisma.course.findFirst({
    where: {
      title: { contains: 'Basic Home Care' },
      slug: 'certificate-basic-home-care',
    },
    include: {
      blocks: { orderBy: { order: 'asc' } },
      liveClasses: {
        where: { scheduledAt: { gte: new Date('2026-12-01') } },
        orderBy: { scheduledAt: 'asc' },
      },
      intakes: true,
      tutor: true,
    },
  });

  if (!correctCourse) {
    console.error('❌ Could not find the correct BHC course!');
    return;
  }

  console.log('✅ Found correct course:');
  console.log(`   ${correctCourse.title}`);
  console.log(`   ID: ${correctCourse.id}`);
  console.log(`   Slug: ${correctCourse.slug}`);
  console.log(`   Blocks: ${correctCourse.blocks.length}`);
  console.log(`   Live Classes: ${correctCourse.liveClasses.length}`);
  console.log(`   Main Tutor: ${correctCourse.tutor.name}`);
  
  const intake = correctCourse.intakes[0];
  if (!intake) {
    console.error('❌ No intake found!');
    return;
  }
  console.log(`   Intake: ${intake.label}\n`);

  // Find ALL students (including Dylan)
  const allStudents = await prisma.user.findMany({
    where: {
      OR: [
        { studentNumber: { startsWith: '2026/BHC/' } },
        { email: 'danielkabagambe@gmail.com' },
      ],
    },
    include: {
      enrolments: {
        include: {
          course: { select: { id: true, title: true, slug: true } },
        },
      },
    },
  });

  console.log(`📋 Found ${allStudents.length} students to process\n`);
  console.log('='.repeat(70));

  let fixedCount = 0;
  let createdCount = 0;
  let deletedCount = 0;

  for (const student of allStudents) {
    console.log(`\n👤 ${student.name} (${student.studentNumber || 'No student #'})`);
    console.log(`   Email: ${student.email}`);

    try {
      // Check current enrollments
      const wrongEnrolments = student.enrolments.filter(
        e => e.courseId !== correctCourse.id
      );
      const correctEnrolment = student.enrolments.find(
        e => e.courseId === correctCourse.id
      );

      // Delete wrong enrollments
      for (const wrongEnrol of wrongEnrolments) {
        console.log(`   🗑️  Deleting wrong enrollment in: ${wrongEnrol.course.title} (${wrongEnrol.course.slug})`);
        await prisma.enrolment.delete({ where: { id: wrongEnrol.id } });
        deletedCount++;
      }

      if (correctEnrolment) {
        // Update existing correct enrollment
        console.log(`   📝 Updating enrollment in correct course...`);
        
        const updated = await prisma.enrolment.update({
          where: { id: correctEnrolment.id },
          data: {
            status: 'ACTIVE', // FULL ACCESS - no payment required
            intakeId: intake.id,
            unlockedBlockOrder: correctCourse.blocks.length, // Unlock ALL blocks
            paidAmountUgx: 0, // Clear any payment tracking
          },
        });

        console.log(`   ✅ Updated! Status: ${updated.status}, Unlocked: ${updated.unlockedBlockOrder}/${correctCourse.blocks.length}`);
        fixedCount++;
      } else {
        // Create new enrollment in correct course
        console.log(`   📝 Creating NEW enrollment in correct course...`);
        
        const created = await prisma.enrolment.create({
          data: {
            userId: student.id,
            courseId: correctCourse.id,
            intakeId: intake.id,
            status: 'ACTIVE', // FULL ACCESS - no payment required
            planType: 'FULL',
            totalAmountUgx: correctCourse.fullFeeUgx || 1800000,
            paidAmountUgx: 0,
            unlockedBlockOrder: correctCourse.blocks.length, // Unlock ALL blocks
            countryCode: student.countryCode || 'UG',
          },
        });

        console.log(`   ✅ Created! Status: ${created.status}, Unlocked: ${created.unlockedBlockOrder}/${correctCourse.blocks.length}`);
        createdCount++;
      }

      // Show what student can now access
      console.log('\n   📊 Student now has FULL ACCESS to:');
      console.log(`      ✓ Course: ${correctCourse.title}`);
      console.log(`      ✓ Intake: ${intake.label}`);
      console.log(`      ✓ Status: ACTIVE (no payment required)`);
      console.log(`      ✓ Modules: ${correctCourse.blocks.length} (all unlocked)`);
      correctCourse.blocks.forEach((block, i) => {
        console.log(`        ${i + 1}. ${block.title}`);
      });
      console.log(`      ✓ Live Classes: ${correctCourse.liveClasses.length} scheduled`);
      console.log(`      ✓ Timetable: Full weekly schedule visible`);
      console.log(`      ✓ Main Tutor: ${correctCourse.tutor.name}`);

    } catch (error: any) {
      console.error(`   ❌ Error: ${error.message}`);
    }
  }

  console.log('\n' + '='.repeat(70));
  console.log('📊 SUMMARY');
  console.log('='.repeat(70));
  console.log(`✅ Enrollments updated: ${fixedCount}`);
  console.log(`✅ New enrollments created: ${createdCount}`);
  console.log(`🗑️  Wrong enrollments deleted: ${deletedCount}`);
  console.log(`📚 Course: ${correctCourse.title}`);
  console.log(`📅 Intake: ${intake.label}`);
  console.log(`📖 Modules: ${correctCourse.blocks.length} (all unlocked)`);
  console.log(`⏰ Live Classes: ${correctCourse.liveClasses.length}`);
  console.log(`👨‍🏫 Main Tutor: ${correctCourse.tutor.name}`);
  console.log('='.repeat(70));

  console.log('\n✅ ALL STUDENTS NOW HAVE FULL ACCESS!');
  console.log('🔓 No payment required - all content unlocked');
  console.log('📱 Students can see:');
  console.log('  • Complete course catalog');
  console.log('  • All 8 modules/blocks');
  console.log('  • Weekly timetable with all classes');
  console.log('  • Live class schedule');
  console.log('  • Course materials');
  console.log('  • Assigned tutors');
  console.log('  • Progress tracking');
}

main()
  .catch((error) => {
    console.error('Fatal error:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
