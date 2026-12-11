/**
 * Regenerate invites for all three students with production URL
 */

import { PrismaClient } from '@prisma/client';
import { randomBytes } from 'crypto';

const db = new PrismaClient();

const STUDENTS = [
  {
    email: 'twinomugishamacklean02@gmail.com',
    studentNumber: '2026/BHC/016',
    name: 'Twinomugisha Macklean',
  },
  {
    email: 'matovurichard201@gmail.com',
    studentNumber: '2026/BHC/015',
    name: 'Nakiwuge Flavia',
  },
  {
    email: 'ssemwangarogers88@gmail.com',
    studentNumber: '2026/BHC/017',
    name: 'Nakitende Jovia',
  },
];

async function regenerateInvites() {
  console.log('🔄 Regenerating invites for all three students with production URL...\n');

  // Get admin user
  const admin = await db.user.findFirst({
    where: { role: { in: ['SYSTEM_IT', 'ADMIN', 'DIRECTOR'] } },
    select: { id: true, name: true },
  });

  if (!admin) {
    console.error('❌ No admin user found');
    return;
  }

  console.log(`Using admin: ${admin.name} (${admin.id})\n`);
  console.log('='.repeat(70));

  const results = [];

  for (const studentInfo of STUDENTS) {
    console.log(`\n📝 Processing: ${studentInfo.name}`);
    console.log(`   Email: ${studentInfo.email}`);
    console.log(`   Student Number: ${studentInfo.studentNumber}`);

    try {
      // Find the student
      const student = await db.user.findFirst({
        where: {
          OR: [
            { email: studentInfo.email },
            { studentNumber: studentInfo.studentNumber },
          ],
          role: 'STUDENT',
        },
        select: {
          id: true,
          name: true,
          email: true,
          studentNumber: true,
          status: true,
        },
      });

      if (!student) {
        console.log(`   ✗ Student not found\n`);
        continue;
      }

      if (!student.email) {
        console.log(`   ✗ No email address\n`);
        continue;
      }

      console.log(`   ✓ Found: ${student.name} (${student.status})`);

      // Find application for course info
      const application = await db.application.findFirst({
        where: { createdUserId: student.id },
        select: {
          courseId: true,
          intakeId: true,
          course: { select: { title: true } },
        },
      });

      // Delete old invites
      const deleted = await db.staffInvite.deleteMany({
        where: {
          email: student.email,
          role: 'STUDENT',
          acceptedAt: null,
        },
      });

      console.log(`   ✓ Deleted ${deleted.count} old invite(s)`);

      // Create new invite token
      const token = randomBytes(32).toString('hex');
      await db.staffInvite.create({
        data: {
          email: student.email,
          role: 'STUDENT',
          token,
          expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
          createdById: admin.id,
          userId: student.id,
          ...(application?.courseId ? { courseId: application.courseId } : {}),
          ...(application?.intakeId ? { intakeId: application.intakeId } : {}),
        },
      });

      console.log(`   ✓ Created new invite token`);

      // Generate production URL
      const siteUrl = process.env.NEXTAUTH_URL ?? 'https://mtc.ac.ug';
      const inviteUrl = `${siteUrl}/invite/${token}`;

      console.log(`   ✓ Invite URL: ${inviteUrl}`);
      console.log(`   ✅ SUCCESS`);

      results.push({
        name: student.name,
        email: student.email,
        studentNumber: student.studentNumber,
        courseName: application?.course?.title ?? 'Certificate in Basic Home Care',
        inviteUrl,
      });
    } catch (error) {
      console.log(`   ✗ ERROR: ${error}\n`);
    }
  }

  console.log('\n' + '='.repeat(70));
  console.log('ALL INVITE LINKS:\n');

  for (const result of results) {
    console.log(`${result.name} (${result.studentNumber})`);
    console.log(`Email: ${result.email}`);
    console.log(`Course: ${result.courseName}`);
    console.log(`Link: ${result.inviteUrl}`);
    console.log('');
  }

  console.log('='.repeat(70));
  console.log('\n✅ All invites regenerated successfully!\n');
}

regenerateInvites()
  .then(() => {
    db.$disconnect();
    process.exit(0);
  })
  .catch((error) => {
    console.error('Fatal error:', error);
    db.$disconnect();
    process.exit(1);
  });
