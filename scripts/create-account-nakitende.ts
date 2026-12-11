/**
 * Script to create account for Nakitende Jovia
 * Admin-created account - doesn't require Principal approval
 */

import { PrismaClient } from '@prisma/client';
import { randomBytes } from 'crypto';

const db = new PrismaClient();

function formatStudentNumber(courseCode: string, year: number, sequence: number): string {
  return `${year}/${courseCode.toUpperCase()}/${String(sequence).padStart(3, '0')}`;
}

async function createStudentWithNumber(
  data: any,
  courseCode: string,
) {
  const year = new Date().getFullYear();
  const lockKey = `${year}_${courseCode.toUpperCase()}`;

  return db.$transaction(async (tx) => {
    // Serialise concurrent inserts for the same course+year
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${lockKey}))`;

    // Count existing student numbers for this course+year to derive the next seq
    const existing = await tx.user.findMany({
      where: {
        role: "STUDENT",
        studentNumber: { startsWith: `${year}/${courseCode.toUpperCase()}/` },
      },
      select: { studentNumber: true },
    });

    // Parse the highest existing sequence
    let maxSeq = existing.length;
    for (const row of existing) {
      const parts = row.studentNumber?.split("/");
      if (parts && parts.length === 3) {
        const seq = parseInt(parts[2], 10);
        if (!isNaN(seq) && seq > maxSeq) maxSeq = seq;
      }
    }

    let sequence = maxSeq + 1;
    let studentNumber = formatStudentNumber(courseCode, year, sequence);

    // Guard against any collision
    while (
      await tx.user.findUnique({
        where: { studentNumber },
        select: { id: true },
      })
    ) {
      sequence += 1;
      studentNumber = formatStudentNumber(courseCode, year, sequence);
    }

    const user = await tx.user.create({ data: { ...data, studentNumber } });
    return { user, studentNumber };
  });
}

async function saveStudentProfile(userId: string, profile: any) {
  await db.$executeRaw`
    UPDATE users SET
      "professionalTitle" = ${profile.professionalTitle ?? null},
      "registrationNumber" = ${profile.registrationNumber ?? null},
      "dateOfBirth" = ${profile.dateOfBirth ?? null},
      "gender" = ${profile.gender ?? null},
      "district" = ${profile.district ?? null},
      "highestQualification" = ${profile.highestQualification ?? null},
      "emergencyContact" = ${profile.emergencyContact ?? null}
    WHERE id = ${userId}
  `;
}

async function createAccount() {
  console.log('🔄 Creating account for Nakitende Jovia...\n');

  try {
    // Find the application
    const application = await db.application.findFirst({
      where: {
        email: 'ssemwangarogers88@gmail.com',
      },
      include: {
        course: {
          select: { id: true, title: true, courseCode: true, fullFeeUgx: true },
        },
        intake: { select: { id: true, label: true } },
      },
    });

    if (!application) {
      console.error('❌ Application not found for ssemwangarogers88@gmail.com');
      return;
    }

    if (application.createdUserId) {
      console.error('❌ Account already created for this application');
      const existing = await db.user.findUnique({
        where: { id: application.createdUserId },
        select: { id: true, name: true, email: true, studentNumber: true },
      });
      console.log(`   Existing user: ${existing?.name} (${existing?.studentNumber})`);
      
      // Find if there's already an invite
      const existingInvite = await db.staffInvite.findFirst({
        where: { userId: application.createdUserId, acceptedAt: null },
        select: { token: true },
      });
      
      if (existingInvite) {
        const siteUrl = process.env.NEXTAUTH_URL ?? 'https://mtc.ac.ug';
        const inviteUrl = `${siteUrl}/invite/${existingInvite.token}`;
        console.log(`\n✅ Existing invite URL: ${inviteUrl}\n`);
      }
      
      return;
    }

    console.log(`✓ Found application: ${application.fullName}`);
    console.log(`  Course: ${application.course?.title}`);
    console.log(`  Applied: ${application.createdAt}`);
    console.log(`  Status: ${application.status}\n`);

    // Check duplicates
    if (application.email) {
      const existingByEmail = await db.user.findUnique({
        where: { email: application.email },
        select: { id: true },
      });
      if (existingByEmail) {
        console.error('❌ User already exists with this email');
        return;
      }
    }

    if (application.phone) {
      const existingByPhone = await db.user.findUnique({
        where: { phone: application.phone },
        select: { id: true },
      });
      if (existingByPhone) {
        console.error('❌ User already exists with this phone');
        return;
      }
    }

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

    const courseCode = application.course?.courseCode ?? 'GEN';

    // Create student + registration number (atomic, advisory-locked)
    const { user: student, studentNumber } = await createStudentWithNumber(
      {
        name: application.fullName,
        email: application.email ?? undefined,
        phone: application.phone || undefined,
        role: 'STUDENT',
        status: 'PENDING_ACCEPTANCE',
        dataConsentAt: application.dataConsentAt ?? new Date(),
      },
      courseCode,
    );

    console.log(`✓ Created user account: ${student.id}`);
    console.log(`✓ Student number: ${studentNumber}\n`);

    // Save student profile
    await saveStudentProfile(student.id, {
      professionalTitle: application.professionalTitle,
      registrationNumber: application.registrationNumber,
      dateOfBirth: application.dateOfBirth,
      gender: application.gender,
      district: application.district,
      highestQualification: application.highestQualification,
      emergencyContact: application.emergencyContact,
    });

    console.log(`✓ Saved student profile\n`);

    // Delete old invites
    if (application.email) {
      const deleted = await db.staffInvite.deleteMany({
        where: { email: application.email, acceptedAt: null },
      });
      console.log(`✓ Deleted ${deleted.count} old invite(s)\n`);
    }

    // Create invite token
    const token = randomBytes(32).toString('hex');
    await db.staffInvite.create({
      data: {
        email: application.email!,
        role: 'STUDENT',
        token,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        createdById: admin.id,
        userId: student.id,
        courseId: application.courseId,
        ...(application.intakeId ? { intakeId: application.intakeId } : {}),
      },
    });

    console.log(`✓ Created invite token\n`);

    // Link application to user and mark as ACCEPTED
    await db.application.update({
      where: { id: application.id },
      data: {
        status: 'ACCEPTED',
        createdUserId: student.id,
        reviewedById: admin.id,
        reviewedAt: new Date(),
      },
    });

    console.log(`✓ Updated application status to ACCEPTED\n`);

    // Email is sent in demo mode (not actually sent), but we have the invite URL
    const siteUrl = process.env.NEXTAUTH_URL ?? 'https://mtc.ac.ug';
    const inviteUrl = `${siteUrl}/invite/${token}`;

    console.log(`✓ Invite URL generated: ${inviteUrl}\n`);
    console.log('✅ SUCCESS!\n');
    console.log('='.repeat(70));
    console.log('INVITE LINK FOR NAKITENDE JOVIA:');
    console.log(inviteUrl);
    console.log('='.repeat(70));
    console.log(`\nSend this to: ${application.email}`);
    console.log(`Student: ${application.fullName}`);
    console.log(`Number: ${studentNumber}`);
    console.log(`Course: ${application.course?.title}\n`);
  } catch (error) {
    console.error('❌ Error:', error);
    throw error;
  } finally {
    await db.$disconnect();
  }
}

createAccount()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error('Fatal error:', error);
    process.exit(1);
  });
