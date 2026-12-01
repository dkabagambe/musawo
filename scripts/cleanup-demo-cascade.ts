import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("\n=== Cleaning up demo @example.com accounts with cascade ===\n");
  
  // Find all @example.com user IDs
  const demoUsers = await prisma.user.findMany({
    where: {
      email: {
        endsWith: "@example.com"
      }
    },
    select: { id: true, email: true }
  });
  
  console.log(`Found ${demoUsers.length} demo accounts to delete\n`);
  
  const userIds = demoUsers.map(u => u.id);
  
  if (userIds.length === 0) {
    console.log("No demo accounts to delete!");
    await prisma.$disconnect();
    return;
  }
  
  // Delete related records in correct order (respecting foreign key constraints)
  console.log("Deleting related records...");
  
  // Delete in order based on dependencies
  await prisma.lessonProgress.deleteMany({ where: { userId: { in: userIds } } });
  console.log("  ✓ Lesson progress");
  
  await prisma.examAttempt.deleteMany({ where: { userId: { in: userIds } } });
  console.log("  ✓ Exam attempts");
  
  await prisma.attendance.deleteMany({ where: { userId: { in: userIds } } });
  console.log("  ✓ Attendance");
  
  await prisma.assignmentSubmission.deleteMany({ where: { userId: { in: userIds } } });
  console.log("  ✓ Assignment submissions");
  
  await prisma.certificate.deleteMany({ where: { userId: { in: userIds } } });
  console.log("  ✓ Certificates");
  
  await prisma.notification.deleteMany({ where: { userId: { in: userIds } } });
  console.log("  ✓ Notifications");
  
  await prisma.gradeEntry.deleteMany({ where: { userId: { in: userIds } } });
  console.log("  ✓ Grade entries");
  
  await prisma.supportTicket.deleteMany({ where: { userId: { in: userIds } } });
  console.log("  ✓ Support tickets");
  
  await prisma.announcement.deleteMany({ where: { createdById: { in: userIds } } });
  console.log("  ✓ Announcements");
  
  await prisma.dashboardWidgetPreference.deleteMany({ where: { userId: { in: userIds } } });
  console.log("  ✓ Dashboard preferences");
  
  await prisma.userAvatar.deleteMany({ where: { userId: { in: userIds } } });
  console.log("  ✓ User avatars");
  
  // Delete enrollments (which have payments)
  const enrollments = await prisma.enrolment.findMany({
    where: { userId: { in: userIds } },
    select: { id: true }
  });
  
  const enrollmentIds = enrollments.map(e => e.id);
  
  if (enrollmentIds.length > 0) {
    await prisma.payment.deleteMany({ where: { enrolmentId: { in: enrollmentIds } } });
    console.log("  ✓ Payments");
    
    await prisma.instalment.deleteMany({ where: { enrolmentId: { in: enrollmentIds } } });
    console.log("  ✓ Instalments");
    
    await prisma.ledgerEntry.deleteMany({ where: { enrolmentId: { in: enrollmentIds } } });
    console.log("  ✓ Ledger entries");
    
    await prisma.manualPaymentClaim.deleteMany({ where: { enrolmentId: { in: enrollmentIds } } });
    console.log("  ✓ Payment claims");
    
    await prisma.enrolment.deleteMany({ where: { id: { in: enrollmentIds } } });
    console.log("  ✓ Enrollments");
  }
  
  // Delete user accounts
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
  
  console.log("=== Remaining accounts ===\n");
  for (const user of remaining) {
    console.log(`${user.role.padEnd(12)} ${(user.email || "NO EMAIL").padEnd(30)} ${user.name}`);
  }
  console.log(`\nTotal: ${remaining.length} accounts`);
  
  await prisma.$disconnect();
}

main();
