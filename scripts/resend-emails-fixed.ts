/**
 * Script to resend acceptance emails to specific students
 * Usage: npx ts-node --compiler-options '{"module":"CommonJS"}' scripts/resend-emails-fixed.ts
 */

import { db } from '../src/lib/db';
import { sendEmail } from '../src/lib/email';
import { randomBytes } from 'crypto';

const STUDENTS_TO_RESEND = [
  {
    email: 'twinomugishamacklean02@gmail.com',
    studentNumber: '2026/BHC/016',
  },
  {
    email: 'matovurichard201@gmail.com',
    studentNumber: '2026/BHC/015',
  },
];

async function resendEmails() {
  console.log('🔄 Resending acceptance emails...\n');

  // Get an admin user to use as createdById
  const admin = await db.user.findFirst({
    where: { role: { in: ['SYSTEM_IT', 'ADMIN', 'DIRECTOR'] } },
    select: { id: true, name: true },
  });

  if (!admin) {
    console.error('❌ No admin user found in database');
    return;
  }

  console.log(`Using admin: ${admin.name} (${admin.id})\n`);

  for (const studentInfo of STUDENTS_TO_RESEND) {
    console.log(`Processing: ${studentInfo.studentNumber} (${studentInfo.email})`);

    try {
      // Find student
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

      console.log(`  ✓ Found: ${student.name}`);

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

      console.log(`  ✓ Deleted ${deleted.count} old invite(s)`);

      // Create new invite
      const token = randomBytes(32).toString('hex');
      await db.staffInvite.create({
        data: {
          email: student.email,
          role: 'STUDENT',
          token,
          expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
          userId: student.id,
          createdById: admin.id, // Use real admin ID
          ...(application
            ? { courseId: application.courseId, intakeId: application.intakeId }
            : {}),
        },
      });

      console.log(`  ✓ Created new invite token`);

      // Send email
      const siteUrl = process.env.NEXTAUTH_URL ?? 'https://mtc.ac.ug';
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

  console.log('✅ Done!\n');
}

resendEmails()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error('Fatal error:', error);
    process.exit(1);
  });
