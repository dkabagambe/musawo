/**
 * Production Cleanup Script
 * 
 * This script:
 * 1. Deletes ALL dummy data (courses, students, payments, etc.)
 * 2. Keeps only real staff accounts
 * 3. Keeps only real student accounts
 * 4. Creates missing tutor accounts
 * 5. Resets passwords to production passwords
 */

import { PrismaClient, UserRole } from '@prisma/client';
import { hash } from 'bcryptjs';

const prisma = new PrismaClient();
const BCRYPT_SALT_ROUNDS = 10;

// Real staff accounts to keep with their production passwords
const STAFF_ACCOUNTS = {
  'director@mtc.ac.ug': {
    password: 'Director@2026',
    name: 'Mathias Senyondo',
    role: UserRole.DIRECTOR,
    professionalTitle: 'Dr.',
  },
  'principal@mtc.ac.ug': {
    password: 'Principal@2026',
    name: 'Nankya Shanita',
    role: UserRole.PRINCIPAL,
  },
  'admin@mtc.ac.ug': {
    password: 'Admin@2026',
    name: 'Rahiima Nakiyimba',
    role: UserRole.ADMIN,
  },
  'itadmin@mtc.ac.ug': {
    password: 'Makeit@2026',
    name: 'Daniel Kabagambe',
    role: UserRole.SYSTEM_IT,
  },
  'tutor@mtc.ac.ug': {
    password: 'Joelm@2026',
    name: 'Mirembe Joel',
    role: UserRole.INSTRUCTOR,
    professionalTitle: 'Dr.',
  },
  'tutor1@mtc.ac.ug': {
    password: 'Tutor@2026',
    name: 'Angella Namwanje',
    role: UserRole.INSTRUCTOR,
    professionalTitle: 'Ms.',
    phone: '0701488029',
  },
};

// Real student accounts to keep (with demo passwords)
const STUDENT_DEMO_ACCOUNTS = {
  'student1@mtc.ac.ug': { password: 'Default@2026', name: 'Demo Student 1' },
  'student2@mtc.ac.ug': { password: 'Default@2027', name: 'Demo Student 2' },
  'student3@mtc.ac.ug': { password: 'Default@2028', name: 'Demo Student 3' },
  'student4@mtc.ac.ug': { password: 'Default@2029', name: 'Demo Student 4' },
};

// Real enrolled students to keep (they will set their own passwords)
const REAL_STUDENTS = [
  {
    email: 'ssemwangarogers88@gmail.com',
    name: 'Nakitende Jovia',
    studentNumber: '2026/BHC/017',
  },
  {
    email: 'twinomugishamacklean02@gmail.com',
    name: 'Twinomugisha Macklean',
    studentNumber: '2026/BHC/016',
  },
  {
    email: 'matovurichard201@gmail.com',
    name: 'Nakiwuge Flavia',
    studentNumber: '2026/BHC/015',
  },
  {
    email: 'luckyprossy123@gmail.com',
    name: 'Lucky Prossy',
    phone: '0777295571',
    dateOfBirth: new Date('2002-05-29'),
    gender: 'Female',
    district: 'Mukono',
    highestQualification: 'S.4',
    emergencyContact: '0788000188',
  },
  {
    email: 'nagathjudith@gmail.com',
    name: 'Arinda Joan',
    phone: '0703914105',
    dateOfBirth: new Date('2007-01-01'),
    gender: 'Female',
    district: 'Wakiso',
    highestQualification: 'S.4',
    emergencyContact: '0774354573',
  },
  // Add TAAKA BRIDGET if you have their email
  // { email: '???', name: 'Taaka Bridget' },
];

// New tutor accounts to create (from timetable)
// Note: tutor1@mtc.ac.ug is now Angella Namwanje (updated from generic "Instructor")
const NEW_TUTORS = {};

async function main() {
  console.log('🧹 Starting production cleanup...\n');

  // Step 1: Delete all dummy data
  console.log('Step 1: Deleting dummy data...');
  
  // Delete in correct order (respecting foreign keys)
  console.log('  → Deleting assessments and progress...');
  await prisma.shortAnswerReview.deleteMany({});
  await prisma.examAttempt.deleteMany({});
  await prisma.exam.deleteMany({});
  await prisma.assignmentSubmission.deleteMany({});
  await prisma.assignment.deleteMany({});
  await prisma.groupWorkSubmission.deleteMany({});
  await prisma.quizQuestion.deleteMany({});
  
  console.log('  → Deleting forum data...');
  await prisma.forumReply.deleteMany({});
  await prisma.forumThread.deleteMany({});
  
  console.log('  → Deleting course content...');
  await prisma.lessonProgress.deleteMany({});
  await prisma.lesson.deleteMany({});
  await prisma.block.deleteMany({});
  
  console.log('  → Deleting grades and attendance...');
  await prisma.gradeEntry.deleteMany({});
  await prisma.attendance.deleteMany({});
  
  console.log('  → Deleting classes and groups...');
  await prisma.liveClassReminder.deleteMany({});
  await prisma.classGroupMember.deleteMany({});
  await prisma.classGroup.deleteMany({});
  await prisma.liveClass.deleteMany({});
  await prisma.classPresentation.deleteMany({});
  await prisma.practicalSession.deleteMany({});
  await prisma.venueBooking.deleteMany({});
  await prisma.venue.deleteMany({});
  
  console.log('  → Deleting certificates and resources...');
  await prisma.certVerification.deleteMany({});
  await prisma.certificate.deleteMany({});
  await prisma.resource.deleteMany({});
  await prisma.studentDocument.deleteMany({});
  
  console.log('  → Deleting payments and financial records...');
  await prisma.statementLine.deleteMany({});
  await prisma.statementImport.deleteMany({});
  await prisma.ledgerEntry.deleteMany({});
  await prisma.manualPaymentClaim.deleteMany({});
  await prisma.payment.deleteMany({});
  await prisma.instalment.deleteMany({});
  
  console.log('  → Deleting enrolments...');
  await prisma.enrolment.deleteMany({});
  await prisma.application.deleteMany({});
  
  console.log('  → Deleting courses and departments...');
  await prisma.coTutor.deleteMany({});
  await prisma.courseDepartment.deleteMany({});
  await prisma.course.deleteMany({});
  await prisma.intakeGroupMember.deleteMany({});
  await prisma.intakeGroup.deleteMany({});
  await prisma.intake.deleteMany({});
  await prisma.department.deleteMany({});
  
  console.log('  → Deleting communications...');
  await prisma.supportReply.deleteMany({});
  await prisma.supportTicket.deleteMany({});
  await prisma.directMessage.deleteMany({});
  await prisma.conversationParticipant.deleteMany({});
  await prisma.conversation.deleteMany({});
  await prisma.announcementRead.deleteMany({});
  await prisma.announcement.deleteMany({});
  await prisma.messageEmailThrottle.deleteMany({});
  await prisma.failedEmail.deleteMany({});
  
  console.log('  → Deleting calendar and approvals...');
  await prisma.calendarEvent.deleteMany({});
  await prisma.approvalRequest.deleteMany({});
  await prisma.leaveRequest.deleteMany({});
  await prisma.boardDocument.deleteMany({});
  
  console.log('  → Deleting audit logs...');
  await prisma.auditLog.deleteMany({});
  await prisma.systemLog.deleteMany({});
  await prisma.requestMetric.deleteMany({});
  
  console.log('  ✓ Deleted all dummy data\n');

  // Step 2: Get list of users to keep
  console.log('Step 2: Identifying users to keep...');
  const emailsToKeep = [
    ...Object.keys(STAFF_ACCOUNTS),
    ...Object.keys(STUDENT_DEMO_ACCOUNTS),
    ...REAL_STUDENTS.map(s => s.email),
  ];
  
  // Clean up all user-related data first
  console.log('  → Cleaning up user sessions and notifications...');
  await prisma.session.deleteMany({});
  await prisma.otpCode.deleteMany({});
  await prisma.breakGlassGrant.deleteMany({});
  await prisma.notificationPref.deleteMany({});
  await prisma.notification.deleteMany({});
  await prisma.platformPresence.deleteMany({});
  await prisma.staffInvite.deleteMany({});
  await prisma.accessReview.deleteMany({});
  await prisma.alertItem.deleteMany({});
  
  // Delete all users except those to keep
  const deletedUsers = await prisma.user.deleteMany({
    where: {
      email: {
        notIn: emailsToKeep,
      },
    },
  });
  
  console.log(`  ✓ Deleted ${deletedUsers.count} dummy user accounts\n`);

  // Step 3: Update staff accounts with production passwords
  console.log('Step 3: Updating staff accounts with production passwords...');
  const newAccounts: Array<{ email: string; password: string; role: string }> = [];
  
  for (const [email, data] of Object.entries(STAFF_ACCOUNTS)) {
    const passwordHash = await hash(data.password, BCRYPT_SALT_ROUNDS);
    
    await prisma.user.upsert({
      where: { email },
      update: {
        name: data.name,
        role: data.role,
        passwordHash,
        status: 'ACTIVE',
        emailVerified: new Date(),
        professionalTitle: 'professionalTitle' in data ? data.professionalTitle : null,
        phone: 'phone' in data ? data.phone : null,
      },
      create: {
        email,
        name: data.name,
        role: data.role,
        passwordHash,
        status: 'ACTIVE',
        emailVerified: new Date(),
        dataConsentAt: new Date(),
        professionalTitle: 'professionalTitle' in data ? data.professionalTitle : null,
        phone: 'phone' in data ? data.phone : null,
      },
    });
    
    console.log(`  ✓ ${email} (${data.name})`);
  }

  // Step 4: Create new tutor accounts
  console.log('\nStep 4: Creating new tutor accounts...');
  
  for (const [email, data] of Object.entries(NEW_TUTORS)) {
    const passwordHash = await hash((data as any).password, BCRYPT_SALT_ROUNDS);
    
    await prisma.user.upsert({
      where: { email },
      update: {
        name: (data as any).name,
        role: (data as any).role,
        passwordHash,
        status: 'ACTIVE',
        emailVerified: new Date(),
        professionalTitle: 'professionalTitle' in data ? (data as any).professionalTitle : null,
      },
      create: {
        email,
        name: (data as any).name,
        role: (data as any).role,
        passwordHash,
        status: 'ACTIVE',
        emailVerified: new Date(),
        dataConsentAt: new Date(),
        professionalTitle: 'professionalTitle' in data ? (data as any).professionalTitle : null,
      },
    });
    
    newAccounts.push({ email, password: (data as any).password, role: (data as any).role });
    console.log(`  ✓ ${email} (${(data as any).name})`);
  }

  // Step 5: Update student demo accounts
  console.log('\nStep 5: Updating student demo accounts...');
  
  for (const [email, data] of Object.entries(STUDENT_DEMO_ACCOUNTS)) {
    const passwordHash = await hash(data.password, BCRYPT_SALT_ROUNDS);
    
    await prisma.user.upsert({
      where: { email },
      update: {
        name: data.name,
        role: UserRole.STUDENT,
        passwordHash,
        status: 'ACTIVE',
        emailVerified: new Date(),
      },
      create: {
        email,
        name: data.name,
        role: UserRole.STUDENT,
        passwordHash,
        status: 'ACTIVE',
        emailVerified: new Date(),
        dataConsentAt: new Date(),
      },
    });
    
    console.log(`  ✓ ${email}`);
  }

  // Step 6: Ensure real students exist (they may have been created via invite)
  console.log('\nStep 6: Verifying real student accounts...');
  
  for (const student of REAL_STUDENTS) {
    const existing = await prisma.user.findUnique({
      where: { email: student.email },
    });
    
    if (existing) {
      // Update with any missing info
      await prisma.user.update({
        where: { email: student.email },
        data: {
          name: student.name,
          studentNumber: student.studentNumber || existing.studentNumber,
          phone: student.phone || existing.phone,
          dateOfBirth: student.dateOfBirth || existing.dateOfBirth,
          gender: student.gender || existing.gender,
          district: student.district || existing.district,
          highestQualification: student.highestQualification || existing.highestQualification,
          emergencyContact: student.emergencyContact || existing.emergencyContact,
        },
      });
      console.log(`  ✓ ${student.name} (${student.email}) - updated`);
    } else {
      console.log(`  ⚠ ${student.name} (${student.email}) - not found, may need to be invited`);
    }
  }

  // Step 7: Clean up orphaned data
  console.log('\nStep 7: Final cleanup...');
  await prisma.operationalNotice.deleteMany({});
  await prisma.cannedReply.deleteMany({});
  await prisma.partnerPage.deleteMany({});
  await prisma.practicalEquipmentItem.deleteMany({});
  console.log('  ✓ Cleaned up remaining data\n');

  // Summary
  console.log('═'.repeat(70));
  console.log('✅ CLEANUP COMPLETE!\n');
  console.log('STAFF ACCOUNTS (ready to use):');
  console.log('─'.repeat(70));
  for (const [email, data] of Object.entries(STAFF_ACCOUNTS)) {
    console.log(`  ${data.name.padEnd(25)} ${email.padEnd(30)} ${data.password}`);
  }
  
  if (newAccounts.length > 0) {
    console.log('\n📝 NEW ACCOUNTS CREATED:');
    console.log('─'.repeat(70));
    for (const acc of newAccounts) {
      console.log(`  ${acc.email.padEnd(30)} ${acc.password.padEnd(20)} (${acc.role})`);
    }
  }
  
  console.log('\nSTUDENT DEMO ACCOUNTS:');
  console.log('─'.repeat(70));
  for (const [email, data] of Object.entries(STUDENT_DEMO_ACCOUNTS)) {
    console.log(`  ${email.padEnd(30)} ${data.password}`);
  }
  
  console.log('\nREAL STUDENTS:');
  console.log('─'.repeat(70));
  for (const student of REAL_STUDENTS) {
    console.log(`  ${student.name.padEnd(30)} ${student.email}`);
  }
  
  console.log('\n' + '═'.repeat(70));
}

main()
  .catch((e) => {
    console.error('❌ Error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
