/**
 * Regenerate invite for Nakitende Jovia with production URL
 */

import { PrismaClient } from '@prisma/client';
import { randomBytes } from 'crypto';

const db = new PrismaClient();

async function regenerateInvite() {
  console.log('🔄 Regenerating invite for Nakitende Jovia with production URL...\n');

  try {
    // Find the student
    const student = await db.user.findFirst({
      where: {
        email: 'ssemwangarogers88@gmail.com',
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
      console.error('❌ Student not found');
      return;
    }

    console.log(`✓ Found student: ${student.name}`);
    console.log(`  Student Number: ${student.studentNumber}`);
    console.log(`  Status: ${student.status}\n`);

    // Get admin user
    const admin = await db.user.findFirst({
      where: { role: { in: ['SYSTEM_IT', 'ADMIN', 'DIRECTOR'] } },
      select: { id: true, name: true },
    });

    if (!admin) {
      console.error('❌ No admin user found');
      return;
    }

    // Find application for course info
    const application = await db.application.findFirst({
      where: { createdUserId: student.id },
      select: {
        courseId: true,
        intakeId: true,
        course: { select: { title: true } },
      },
    });

    // Delete old invite
    const deleted = await db.staffInvite.deleteMany({
      where: {
        email: student.email!,
        role: 'STUDENT',
        acceptedAt: null,
      },
    });

    console.log(`✓ Deleted ${deleted.count} old invite(s)\n`);

    // Create new invite token
    const token = randomBytes(32).toString('hex');
    await db.staffInvite.create({
      data: {
        email: student.email!,
        role: 'STUDENT',
        token,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        createdById: admin.id,
        userId: student.id,
        ...(application?.courseId ? { courseId: application.courseId } : {}),
        ...(application?.intakeId ? { intakeId: application.intakeId } : {}),
      },
    });

    console.log(`✓ Created new invite token\n`);

    // Generate production URL
    const siteUrl = process.env.NEXTAUTH_URL ?? 'https://mtc.ac.ug';
    const inviteUrl = `${siteUrl}/invite/${token}`;

    console.log('✅ SUCCESS!\n');
    console.log('='.repeat(70));
    console.log('NEW INVITE LINK FOR NAKITENDE JOVIA:');
    console.log(inviteUrl);
    console.log('='.repeat(70));
    console.log(`\nSend this to: ${student.email}`);
    console.log(`Student: ${student.name}`);
    console.log(`Number: ${student.studentNumber}`);
    console.log(`Course: ${application?.course?.title ?? 'Certificate in Basic Home Care'}\n`);
  } catch (error) {
    console.error('❌ Error:', error);
    throw error;
  } finally {
    await db.$disconnect();
  }
}

regenerateInvite()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error('Fatal error:', error);
    process.exit(1);
  });
