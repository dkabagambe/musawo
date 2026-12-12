import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("\n=== Cleaning up ALL demo @example.com data ===\n");
  
  // Find all @example.com user IDs
  const demoUsers = await prisma.user.findMany({
    where: {
      email: {
        endsWith: "@example.com"
      }
    },
    select: { id: true, email: true }
  });
  
  console.log(`Found ${demoUsers.length} demo accounts\n`);
  
  if (demoUsers.length === 0) {
    console.log("No demo accounts to delete!");
    await prisma.$disconnect();
    return;
  }
  
  const userIds = demoUsers.map(u => u.id);
  
  console.log("Deleting all related data...");
  
  // Find enrollments first (needed for many cascades)
  const enrollments = await prisma.enrolment.findMany({
    where: { userId: { in: userIds } },
    select: { id: true }
  });
  const enrollmentIds = enrollments.map(e => e.id);
  
  // Delete everything in dependency order
  if (enrollmentIds.length > 0) {
    await prisma.payment.deleteMany({ where: { enrolmentId: { in: enrollmentIds } } });
    await prisma.instalment.deleteMany({ where: { enrolmentId: { in: enrollmentIds } } });
    await prisma.ledgerEntry.deleteMany({ where: { enrolmentId: { in: enrollmentIds } } });
    await prisma.manualPaymentClaim.deleteMany({ where: { enrolmentId: { in: enrollmentIds } } });
    await prisma.enrolment.deleteMany({ where: { id: { in: enrollmentIds } } });
  }
  
  // Delete user-related data
  await prisma.forumReply.deleteMany({ where: { authorId: { in: userIds } } });
  await prisma.forumThread.deleteMany({ where: { authorId: { in: userIds } } });
  await prisma.lessonProgress.deleteMany({ where: { userId: { in: userIds } } });
  await prisma.examAttempt.deleteMany({ where: { userId: { in: userIds } } });
  await prisma.attendance.deleteMany({ where: { userId: { in: userIds } } });
  await prisma.assignmentSubmission.deleteMany({ where: { userId: { in: userIds } } });
  await prisma.certificate.deleteMany({ where: { userId: { in: userIds } } });
  await prisma.notification.deleteMany({ where: { userId: { in: userIds } } });
  await prisma.gradeEntry.deleteMany({ where: { userId: { in: userIds } } });
  await prisma.supportTicket.deleteMany({ where: { userId: { in: userIds } } });
  await prisma.supportReply.deleteMany({ where: { authorId: { in: userIds } } });
  await prisma.announcement.deleteMany({ where: { createdById: { in: userIds } } });
  await prisma.dashboardWidgetPreference.deleteMany({ where: { userId: { in: userIds } } });
  await prisma.userAvatar.deleteMany({ where: { userId: { in: userIds } } });
  await prisma.otpCode.deleteMany({ where: { userId: { in: userIds } } });
  await prisma.conversationParticipant.deleteMany({ where: { userId: { in: userIds } } });
  await prisma.directMessage.deleteMany({ where: { senderId: { in: userIds } } });
  await prisma.classGroupMember.deleteMany({ where: { userId: { in: userIds } } });
  await prisma.platformPresence.deleteMany({ where: { userId: { in: userIds } } });
  await prisma.approvalRequest.deleteMany({ where: { initiatorId: { in: userIds } } });
  await prisma.approvalRequest.deleteMany({ where: { studentId: { in: userIds } } });
  await prisma.studentDocument.deleteMany({ where: { studentId: { in: userIds } } });
  await prisma.application.deleteMany({ where: { createdUserId: { in: userIds } } });
  await prisma.intakeGroupMember.deleteMany({ where: { userId: { in: userIds } } });
  await prisma.notificationPref.deleteMany({ where: { userId: { in: userIds } } });
  await prisma.shortAnswerReview.deleteMany({ where: { reviewerId: { in: userIds } } });
  await prisma.classPresentation.deleteMany({ where: { presenterId: { in: userIds } } });
  
  console.log("  ✓ All related data deleted");
  
  // Finally delete the users
  const deleted = await prisma.user.deleteMany({
    where: { id: { in: userIds } }
  });
  
  console.log(`\n✓ Deleted ${deleted.count} demo user accounts\n`);
  
  // Show remaining accounts
  const remaining = await prisma.user.findMany({
    where: {
      role: { in: ["DIRECTOR", "PRINCIPAL", "ADMIN", "SYSTEM_IT", "INSTRUCTOR", "STUDENT"] }
    },
    select: { email: true, name: true, role: true },
    orderBy: [{ role: "asc" }, { email: "asc" }]
  });
  
  console.log("=== Remaining Presentation Accounts ===\n");
  for (const user of remaining) {
    console.log(`${user.role.padEnd(12)} ${(user.email || "NO EMAIL").padEnd(30)} ${user.name}`);
  }
  console.log(`\nTotal: ${remaining.length} accounts`);
  
  await prisma.$disconnect();
}

main();
