/**
 * Script to resend acceptance emails to specific students
 * Usage: tsx scripts/resend-student-emails.ts
 */

import { db } from '../src/lib/db';
import { sendEmail } from '../src/lib/email';
import { randomBytes } from 'crypto';

const STUDENTS_TO_RESEND = [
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
];

async function resendEmails() {
  console.log('🔄 Resending acceptance emails...\n');

  for (const studentInfo of STUDENTS_TO_RESEND) {
    console.log(`Processing: ${studentInfo.name} (${studentInfo.email})`);

    try {
      // Find student by email or student number
      const student = await db.user.findFirst({
        where: {
          OR: [
            { email: studentInfo.email },
            { studentNumber: studentInfo.studentNumber },
          ],
          role: 'STUDENT',
          status: 'PENDING_ACCEPTANCE',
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
        console.log(`  ✗ Student not found or already activated\n`);
        continue;
      }

      if (!student.email) {
        console.log(`  ✗ No email address on file\n`);
        continue;
      }

      console.log(`  ✓ Found: ${student.name} (${student.email})`);
      console.log(`  ✓ Student Number: ${student.studentNumber}`);
      console.log(`  ✓ Status: ${student.status}`);

      // Find their application to get course info
      const application = await db.application.findFirst({
        where: { createdUserId: student.id },
        select: {
          courseId: true,
          intakeId: true,
          course: { select: { title: true } },
        },
      });

      // Delete old invites
      const deletedCount = await db.staffInvite.deleteMany({
        where: {
          email: student.email,
          role: 'STUDENT',
          acceptedAt: null,
        },
      });

      console.log(`  ✓ Deleted ${deletedCount.count} old invite(s)`);

      // Create new invite token
      const token = randomBytes(32).toString('hex');
      const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days

      await db.staffInvite.create({
        data: {
          email: student.email,
          role: 'STUDENT',
          token,
          expiresAt,
          userId: student.id,
          createdById: 'system', // System resend
          ...(application
            ? { courseId: application.courseId, intakeId: application.intakeId }
            : {}),
        },
      });

      console.log(`  ✓ Created new invite token (expires in 7 days)`);

      // Send email
      const siteUrl = process.env.NEXTAUTH_URL ?? 'http://localhost:3000';
      const inviteUrl = `${siteUrl}/invite/${token}`;

      await sendEmail({
        to: student.email,
        subject: `Your Musawo Training Center account is ready - ${application?.course?.title ?? ''}`,
        template: 'student-invite',
        variables: {
          name: student.name,
          studentNumber: student.studentNumber ?? 'pending',
          courseName: application?.course?.title ?? 'your course',
          inviteUrl,
        },
      });

      console.log(`  ✓ Email sent to ${student.email}`);
      console.log(`  ✓ Invite URL: ${inviteUrl}`);
      console.log(`  ✅ SUCCESS\n`);
    } catch (error) {
      console.log(`  ✗ ERROR: ${error}\n`);
    }
  }

  console.log('✅ All emails processed!\n');
}

resendEmails()
  .then(() => {
    console.log('Done!');
    process.exit(0);
  })
  .catch((error) => {
    console.error('Fatal error:', error);
    process.exit(1);
  });
