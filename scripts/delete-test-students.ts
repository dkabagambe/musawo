import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Test student emails to remove (from the provided list)
const testStudentEmails = [
  'duplicate-test-1797501053309@example.com',
  'unique-1797501051333@example.com',
  'bhc-1797501049832@example.com',
  'mhc-1797501048354@example.com',
  'test2-1797501046663@example.com',
  'test1-1797501042324@example.com',
  'resend-test-1797501037168@example.com',
  'duplicate-app-1797501031605@example.com',
  'e2e-test-1797501022822@example.com',
];

async function deleteTestStudents() {
  console.log('🔍 Finding test students...\n');

  // First, find all the test students
  const testStudents = await prisma.user.findMany({
    where: {
      email: {
        in: testStudentEmails,
      },
    },
    select: {
      id: true,
      name: true,
      email: true,
      studentNumber: true,
      role: true,
      status: true,
    },
  });

  if (testStudents.length === 0) {
    console.log('✅ No test students found. They may have already been deleted.');
    return;
  }

  console.log(`Found ${testStudents.length} test student(s):\n`);
  testStudents.forEach((student, index) => {
    console.log(`${index + 1}. ${student.name}`);
    console.log(`   Email: ${student.email}`);
    console.log(`   Student Number: ${student.studentNumber}`);
    console.log(`   Role: ${student.role}`);
    console.log(`   Status: ${student.status}\n`);
  });

  const studentIds = testStudents.map((s) => s.id);

  console.log('🗑️  Deleting related records...\n');

  // Delete related records first (to maintain referential integrity)
  
  // 1. Delete applications if any
  const deletedApplications = await prisma.application.deleteMany({
    where: { createdUserId: { in: studentIds } },
  });
  console.log(`   Deleted ${deletedApplications.count} application(s)`);

  // 2. Delete enrolments
  const deletedEnrolments = await prisma.enrolment.deleteMany({
    where: { userId: { in: studentIds } },
  });
  console.log(`   Deleted ${deletedEnrolments.count} enrolment(s)`);

  // 3. Delete notifications
  const deletedNotifications = await prisma.notification.deleteMany({
    where: { userId: { in: studentIds } },
  });
  console.log(`   Deleted ${deletedNotifications.count} notification(s)`);

  // 4. Delete notification preferences
  const deletedNotificationPrefs = await prisma.notificationPref.deleteMany({
    where: { userId: { in: studentIds } },
  });
  console.log(`   Deleted ${deletedNotificationPrefs.count} notification preference(s)`);

  // 5. Delete sessions
  const deletedSessions = await prisma.session.deleteMany({
    where: { userId: { in: studentIds } },
  });
  console.log(`   Deleted ${deletedSessions.count} session(s)`);

  // 6. Delete OTP codes
  const deletedOtpCodes = await prisma.otpCode.deleteMany({
    where: { userId: { in: studentIds } },
  });
  console.log(`   Deleted ${deletedOtpCodes.count} OTP code(s)`);

  // 7. Delete accounts (OAuth connections)
  const deletedAccounts = await prisma.account.deleteMany({
    where: { userId: { in: studentIds } },
  });
  console.log(`   Deleted ${deletedAccounts.count} account(s)`);

  // 8. Delete student documents
  const deletedStudentDocs = await prisma.studentDocument.deleteMany({
    where: { userId: { in: studentIds } },
  });
  console.log(`   Deleted ${deletedStudentDocs.count} student document(s)`);

  // 9. Delete audit logs
  const deletedAuditLogs = await prisma.auditLog.deleteMany({
    where: { actorId: { in: studentIds } },
  });
  console.log(`   Deleted ${deletedAuditLogs.count} audit log(s)`);

  // 10. Delete dashboard widget preferences
  const deletedWidgetPrefs = await prisma.dashboardWidgetPreference.deleteMany({
    where: { userId: { in: studentIds } },
  });
  console.log(`   Deleted ${deletedWidgetPrefs.count} dashboard widget preference(s)`);

  // 11. Delete assignment submissions
  const deletedAssignmentSubmissions = await prisma.assignmentSubmission.deleteMany({
    where: { userId: { in: studentIds } },
  });
  console.log(`   Deleted ${deletedAssignmentSubmissions.count} assignment submission(s)`);

  // 12. Delete attendance records
  const deletedAttendance = await prisma.attendance.deleteMany({
    where: { userId: { in: studentIds } },
  });
  console.log(`   Deleted ${deletedAttendance.count} attendance record(s)`);

  // 13. Delete exam attempts
  const deletedExamAttempts = await prisma.examAttempt.deleteMany({
    where: { userId: { in: studentIds } },
  });
  console.log(`   Deleted ${deletedExamAttempts.count} exam attempt(s)`);

  // 14. Delete forum threads
  const deletedForumThreads = await prisma.forumThread.deleteMany({
    where: { authorId: { in: studentIds } },
  });
  console.log(`   Deleted ${deletedForumThreads.count} forum thread(s)`);

  // 15. Delete forum replies
  const deletedForumReplies = await prisma.forumReply.deleteMany({
    where: { authorId: { in: studentIds } },
  });
  console.log(`   Deleted ${deletedForumReplies.count} forum reply/replies`);

  // 16. Delete lesson progress
  const deletedLessonProgress = await prisma.lessonProgress.deleteMany({
    where: { userId: { in: studentIds } },
  });
  console.log(`   Deleted ${deletedLessonProgress.count} lesson progress record(s)`);

  // 17. Delete certificates
  const deletedCertificates = await prisma.certificate.deleteMany({
    where: { userId: { in: studentIds } },
  });
  console.log(`   Deleted ${deletedCertificates.count} certificate(s)`);

  // 18. Delete platform presence
  const deletedPresence = await prisma.platformPresence.deleteMany({
    where: { userId: { in: studentIds } },
  });
  console.log(`   Deleted ${deletedPresence.count} platform presence record(s)`);

  // 19. Delete approval requests (initiated by these users)
  const deletedApprovalRequests = await prisma.approvalRequest.deleteMany({
    where: { initiatorId: { in: studentIds } },
  });
  console.log(`   Deleted ${deletedApprovalRequests.count} approval request(s)`);

  // 20. Delete staff invites (if they created any)
  const deletedStaffInvites = await prisma.staffInvite.deleteMany({
    where: { createdById: { in: studentIds } },
  });
  console.log(`   Deleted ${deletedStaffInvites.count} staff invite(s)`);

  console.log('\n🗑️  Deleting test student user records...\n');

  // Finally, delete the user records themselves
  const deletedUsers = await prisma.user.deleteMany({
    where: {
      id: { in: studentIds },
    },
  });

  console.log(`✅ Successfully deleted ${deletedUsers.count} test student user record(s)\n`);

  console.log('Summary:');
  console.log('========');
  testStudents.forEach((student) => {
    console.log(`✓ ${student.name} (${student.email})`);
  });
  console.log('\n✅ All test students have been removed from the system.');
}

deleteTestStudents()
  .catch((error) => {
    console.error('❌ Error deleting test students:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
