#!/usr/bin/env tsx
/**
 * Assign all empty courses (without students) to Tutor Three
 * 
 * This keeps courses in the database but assigns them to a dummy tutor
 * so they don't clutter the active teaching roster.
 * 
 * Courses to assign: ALS, BCSM, BLS, COPD, FA, MHSA
 * All students remain in BHC (Certificate in Basic Home Care)
 */

import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("📋 Assigning empty courses to Tutor Three...\n");

  // Get Tutor Three
  const tutorThree = await prisma.user.findFirst({
    where: { email: "tutor3@mtc.ac.ug" },
  });

  if (!tutorThree) {
    console.error("❌ Tutor Three not found (tutor3@mtc.ac.ug)");
    process.exit(1);
  }

  console.log(`✅ Found: ${tutorThree.name}\n`);

  // Get all courses with their enrolment counts and current tutor
  const courses = await prisma.course.findMany({
    include: {
      enrolments: {
        select: { id: true }
      },
      tutor: {
        select: { name: true }
      }
    }
  });

  // Filter courses without students (empty courses)
  const emptyCourses = courses.filter(c => c.enrolments.length === 0);

  console.log(`📊 Found ${emptyCourses.length} courses without students:\n`);

  if (emptyCourses.length === 0) {
    console.log("   No empty courses found. All courses have students!\n");
    await prisma.$disconnect();
    return;
  }

  let assigned = 0;

  // Assign each empty course to Tutor Three as the main tutor
  for (const course of emptyCourses) {
    // Check if course already has Tutor Three as main tutor
    if (course.tutorId === tutorThree.id) {
      console.log(`   ⏭️  ${course.courseCode} - Already assigned to Tutor Three`);
      continue;
    }

    // Update the course to have Tutor Three as main tutor
    await prisma.course.update({
      where: { id: course.id },
      data: {
        tutorId: tutorThree.id,
      }
    });

    assigned++;
    console.log(`   ✅ ${course.courseCode} - ${course.title}`);
  }

  console.log(`\n📊 Summary:`);
  console.log(`   Empty courses: ${emptyCourses.length}`);
  console.log(`   Newly assigned to Tutor Three: ${assigned}`);
  console.log(`   Courses with students: ${courses.length - emptyCourses.length}`);
  
  // Show which course has students
  const coursesWithStudents = courses.filter(c => c.enrolments.length > 0);
  if (coursesWithStudents.length > 0) {
    console.log(`\n📚 Courses with active students:`);
    coursesWithStudents.forEach(c => {
      console.log(`   ${c.courseCode} - ${c.enrolments.length} student(s)`);
    });
  }

  console.log(`\n✅ Assignment complete!`);
  console.log(`   All empty courses are now assigned to Tutor Three`);
  console.log(`   This keeps them in the database without cluttering active rosters\n`);

  await prisma.$disconnect();
}

main().catch((e) => {
  console.error("❌ Error:", e);
  process.exit(1);
});
