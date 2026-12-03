#!/usr/bin/env node

/**
 * Remove duplicate instructor: tutor1@mtc.ac.ug (Jennifer Atim)
 * This is old data not in the seed file.
 * Keep only tutor3@mtc.ac.ug (Atim Jennifer) which is the correct one.
 */

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🔍 Checking for duplicate instructor...\n');

  // Find the duplicate user
  const duplicate = await prisma.user.findUnique({
    where: { email: 'tutor1@mtc.ac.ug' },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
    },
  });

  if (!duplicate) {
    console.log('✓ No duplicate found (tutor1@mtc.ac.ug does not exist)');
    return;
  }

  console.log('Found duplicate:');
  console.log(`  Email: ${duplicate.email}`);
  console.log(`  Name: ${duplicate.name}`);
  console.log(`  Role: ${duplicate.role}`);
  console.log(`  ID: ${duplicate.id}\n`);

  // Check if this user has any enrolments (students) or sessions
  console.log('Checking for related data...');
  
  const enrolments = await prisma.enrolment.count({ where: { userId: duplicate.id } });
  const sessions = await prisma.session.count({ where: { userId: duplicate.id } });

  console.log('Related data:');
  console.log(`  Enrolments: ${enrolments}`);
  console.log(`  Login sessions: ${sessions}\n`);

  if (enrolments > 0) {
    console.log('⚠️  Warning: This user has enrolments. Manual review required.');
    console.log('Cannot automatically delete users with student enrolments.');
    return;
  }

  // Safe to delete
  console.log('🗑️  Deleting duplicate user (no related data)...');
  
  await prisma.user.delete({
    where: { id: duplicate.id },
  });

  console.log('✅ Successfully deleted duplicate instructor: tutor1@mtc.ac.ug\n');
  
  // Verify
  const remaining = await prisma.user.count({
    where: {
      role: 'INSTRUCTOR',
      status: 'ACTIVE',
    },
  });
  
  console.log(`Remaining active instructors: ${remaining}`);
  console.log('Expected: 3 (Mirembe Joel, Muwanga Charles, Atim Jennifer)');
}

main()
  .catch((error) => {
    console.error('❌ Error:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
