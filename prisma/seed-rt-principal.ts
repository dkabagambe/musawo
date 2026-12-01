/**
 * Seed script for RT Principal test data
 * Seeds missing data to unblock BLOCKED test findings:
 * - B9c: Timetable sessions
 * - B10b: Live class running
 * - B12b: Certificate for student4
 * - B13b: Payment proof approval requests
 */

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding RT Principal test data...');

  // Find required users
  const student4 = await prisma.user.findFirst({
    where: { email: 'student4@mtc.ac.ug' },
  });

  if (!student4) {
    console.error('❌ student4@mtc.ac.ug not found. Run main seed first.');
    return;
  }

  const principal = await prisma.user.findFirst({
    where: { email: 'principal@mtc.ac.ug' },
  });

  const admin = await prisma.user.findFirst({
    where: { email: 'admin@mtc.ac.ug' },
  });

  const tutor = await prisma.user.findFirst({
    where: { email: 'tutor@mtc.ac.ug' },
  });

  // Find a course for creating test data
  const course = await prisma.course.findFirst({
    where: { status: 'PUBLISHED' },
  });

  if (!course || !tutor) {
    console.error('❌ No published course or tutor found. Run main seed first.');
    return;
  }

  // ============================================
  // B10b: Create a LIVE class for monitoring
  // ============================================
  console.log('Creating live class...');
  const liveClass = await prisma.liveClass.upsert({
    where: { 
      id: 'rt-live-class-principal-test' 
    },
    update: {
      status: 'LIVE',
      scheduledAt: new Date(),
    },
    create: {
      id: 'rt-live-class-principal-test',
      title: 'RT Test Live Class - DO NOT DELETE',
      description: 'Created by RT seed for B10b test - class monitoring',
      courseId: course.id,
      tutorId: tutor.id,
      scheduledAt: new Date(),
      durationMin: 120, // 2 hours
      status: 'LIVE',
      joinUrl: 'https://meet.test.mtc.ac.ug/rt-test-class',
      platform: 'link',
    },
  });
  console.log(`✅ Live class created: ${liveClass.id}`);

  // ============================================
  // B12b: Create certificate for student4
  // ============================================
  console.log('Creating certificate for student4...');

  // Create certificate (uses uniqueId not certificateNumber)
  const certificate = await prisma.certificate.upsert({
    where: {
      id: 'rt-cert-student4-principal-test',
    },
    update: {},
    create: {
      id: 'rt-cert-student4-principal-test',
      userId: student4.id,
      courseId: course.id,
      uniqueId: 'MTC-RT-TEST-004',
      issuedAt: new Date(),
      fileS3Key: 'certificates/rt-test-student4.pdf',
    },
  });
  console.log(`✅ Certificate created: ${certificate.uniqueId}`);

  // ============================================
  // B13b: Create payment proof approval requests
  // ============================================
  if (admin && principal) {
    console.log('Creating payment proof approval requests...');
    
    // Create 3 payment proof requests
    for (let i = 1; i <= 3; i++) {
      const student = await prisma.user.findFirst({
        where: { 
          email: `student${i}@mtc.ac.ug` 
        },
      });

      if (student) {
        const approvalRequest = await prisma.approvalRequest.upsert({
          where: {
            id: `rt-payment-proof-${i}-principal-test`,
          },
          update: {
            status: 'SUBMITTED',
          },
          create: {
            id: `rt-payment-proof-${i}-principal-test`,
            type: 'PAYMENT_PROOF',
            status: 'SUBMITTED',
            reason: `RT Test Payment Proof ${i} - DO NOT DELETE. Student payment verification for tuition fee Phase ${i}.`,
            amount: 500000 * i, // UGX 500k, 1M, 1.5M
            evidence: `/uploads/payment-proofs/rt-test-${i}.jpg`,
            initiatorId: admin.id,
            studentId: student.id,
            createdAt: new Date(Date.now() - (10 - i) * 24 * 60 * 60 * 1000), // 9, 8, 7 days ago
          },
        });
        console.log(`✅ Payment proof request ${i}: ${approvalRequest.id}`);
      }
    }
  }

  // ============================================
  // Additional: Create some marks change requests
  // ============================================
  if (tutor && principal) {
    console.log('Creating marks change approval request...');
    
    const marksRequest = await prisma.approvalRequest.upsert({
      where: {
        id: 'rt-marks-change-principal-test',
      },
      update: {
        status: 'SUBMITTED',
      },
      create: {
        id: 'rt-marks-change-principal-test',
        type: 'MARKS_CHANGE',
        status: 'SUBMITTED',
        reason: 'RT Test Marks Change - DO NOT DELETE. Correction needed: student answered bonus question correctly.',
        amount: null,
        initiatorId: tutor.id,
        studentId: student4.id,
        courseId: course.id,
        createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000), // 5 days ago
      },
    });
    console.log(`✅ Marks change request: ${marksRequest.id}`);
  }

  console.log('\n✨ RT Principal test data seeded successfully!');
  console.log('\n📋 Summary:');
  console.log('  - Live class for monitoring (B10b)');
  console.log('  - Certificate for student4 (B12b)');
  console.log('  - 3 payment proof approval requests (B13b)');
  console.log('  - 1 marks change approval request');
  console.log('\n🔗 These records have RT prefix for easy cleanup');
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
