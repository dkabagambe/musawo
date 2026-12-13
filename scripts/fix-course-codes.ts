/**
 * Fix course codes that were null in the database
 * Sets proper course codes for all courses based on their titles
 * 
 * Run with: npx tsx scripts/fix-course-codes.ts
 */

import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

// Map of course titles to their codes
const COURSE_CODES: Record<string, string> = {
  'Certificate in Basic Home Care': 'BHC',
  'Certificate in Medical Home Care': 'MHC',
  'Certificate in Mental Health Support and Advocacy': 'MHSA',
  'Basic Certificate in Care of Older Persons and Persons with Disability (Geriatric)': 'COPD',
  'Basic Certificate in Babysitting, childcare, and Safety management': 'BCSM',
  'Certificate in Advanced Life Support': 'ALS',
  'Certificate in Basic Life Support': 'BLS',
  'Certificate in First Aid': 'FA',
};

async function main() {
  console.log('🔧 Fixing course codes...\n');

  const courses = await prisma.course.findMany({
    select: {
      id: true,
      title: true,
      courseCode: true,
    }
  });

  if (courses.length === 0) {
    console.log('No courses found in database.');
    return;
  }

  let updated = 0;
  let skipped = 0;

  for (const course of courses) {
    const code = COURSE_CODES[course.title];
    
    if (!code) {
      console.log(`⚠️  Skipped: "${course.title}" - No code mapping found (please add to COURSE_CODES)`);
      skipped++;
      continue;
    }

    if (course.courseCode === code) {
      console.log(`✓ Already correct: ${code} - ${course.title}`);
      skipped++;
      continue;
    }

    await prisma.course.update({
      where: { id: course.id },
      data: { courseCode: code },
    });

    console.log(`✅ Updated: ${course.courseCode || 'null'} → ${code} (${course.title})`);
    updated++;
  }

  console.log(`\n${'='.repeat(50)}`);
  console.log(`📊 Summary:`);
  console.log(`   Updated: ${updated}`);
  console.log(`   Skipped: ${skipped}`);
  console.log(`   Total: ${updated + skipped}`);
  console.log(`${'='.repeat(50)}\n`);

  if (updated > 0) {
    console.log('✅ Course codes have been fixed!');
    console.log('   The student list will now show course names instead of "null"');
  } else {
    console.log('ℹ️  All course codes were already correct.');
  }
}

main()
  .catch((e) => {
    console.error('❌ Error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
