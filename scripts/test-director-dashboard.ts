/**
 * Test script to verify Director dashboard widgets and tabs
 * Tests all director tabs to ensure no database connection errors
 */

import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function testDirectorDashboard() {
  console.log("🧪 Testing Director Dashboard...\n");

  try {
    // Test 1: General tab widgets
    console.log("📋 Testing General Tab Widgets...");
    
    // Director Key Numbers
    const [
      totalStudents,
      activeInstructors,
      publishedCourses,
      totalRevenue30d
    ] = await Promise.all([
      prisma.user.count({ where: { role: "STUDENT", status: "ACTIVE" } }),
      prisma.user.count({ where: { role: "INSTRUCTOR", status: "ACTIVE" } }),
      prisma.course.count({ where: { status: "PUBLISHED" } }),
      prisma.payment.aggregate({
        where: {
          status: "COMPLETED",
          paidAt: { gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) },
        },
        _sum: { amount: true },
      }),
    ]);
    console.log(`  ✓ Students: ${totalStudents}`);
    console.log(`  ✓ Instructors: ${activeInstructors}`);
    console.log(`  ✓ Published Courses: ${publishedCourses}`);
    console.log(`  ✓ Revenue (30d): ${totalRevenue30d._sum.amount || 0} UGX`);

    // Pending Approvals
    const pendingApprovals = await prisma.approvalRequest.count({
      where: { status: { in: ["SUBMITTED", "IN_REVIEW"] } },
    });
    console.log(`  ✓ Pending Approvals: ${pendingApprovals}`);

    // Test 2: Academics tab widgets
    console.log("\n📚 Testing Academics Tab Widgets...");
    
    // Enrolment by Programme
    const enrolmentsByProgramme = await prisma.enrolment.groupBy({
      by: ["courseId"],
      where: { status: { in: ["ACTIVE", "PARTIALLY_PAID"] } },
      _count: true,
    });
    console.log(`  ✓ Enrolments by Programme: ${enrolmentsByProgramme.length} courses with enrolments`);

    // Students
    const recentStudents = await prisma.user.findMany({
      where: { role: "STUDENT" },
      orderBy: { createdAt: "desc" },
      take: 10,
      select: { id: true, name: true, email: true, createdAt: true },
    });
    console.log(`  ✓ Recent Students: ${recentStudents.length} records`);

    // Results Awaiting Approval
    const examSubmissions = await prisma.examAttempt.count({
      where: { status: "SUBMITTED" },
    });
    console.log(`  ✓ Exam Submissions: ${examSubmissions}`);

    // Certificates
    const certificatesIssued = await prisma.certificate.count();
    console.log(`  ✓ Certificates Issued: ${certificatesIssued}`);

    // Instructor Activity
    const instructors = await prisma.user.findMany({
      where: { role: "INSTRUCTOR", status: "ACTIVE" },
      take: 10,
      select: {
        id: true,
        name: true,
        taughtCourses: { select: { id: true } },
        liveClasses: {
          where: {
            scheduledAt: {
              gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
            },
          },
          select: { id: true },
        },
      },
    });
    console.log(`  ✓ Instructor Activity: ${instructors.length} instructors`);

    // Test 3: Finance tab widgets
    console.log("\n💰 Testing Finance Tab Widgets...");
    
    // Recent Payments
    const recentPayments = await prisma.payment.findMany({
      where: { status: "COMPLETED" },
      orderBy: { paidAt: "desc" },
      take: 10,
      select: {
        id: true,
        amount: true,
        paidAt: true,
        enrolment: {
          select: {
            user: { select: { name: true } },
            course: { select: { title: true } },
          },
        },
      },
    });
    console.log(`  ✓ Recent Payments: ${recentPayments.length} records`);

    // Revenue Summary
    const revenue7d = await prisma.payment.aggregate({
      where: {
        status: "COMPLETED",
        paidAt: { gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) },
      },
      _sum: { amount: true },
    });
    console.log(`  ✓ Revenue (7d): ${revenue7d._sum.amount || 0} UGX`);

    // Payment Proofs Awaiting Review
    const pendingProofs = await prisma.payment.count({
      where: {
        method: "BANK_TRANSFER",
        status: "PENDING_APPROVAL",
        bankReceiptS3Key: { not: null },
      },
    });
    console.log(`  ✓ Pending Payment Proofs: ${pendingProofs}`);

    // Test 4: Staff tab widgets
    console.log("\n👥 Testing Staff Tab Widgets...");
    
    // Staff List
    const staff = await prisma.user.findMany({
      where: {
        role: { in: ["DIRECTOR", "PRINCIPAL", "ADMIN", "INSTRUCTOR", "SYSTEM_IT"] },
        status: "ACTIVE",
      },
      orderBy: { name: "asc" },
      take: 10,
      select: { id: true, name: true, role: true, email: true },
    });
    console.log(`  ✓ Staff Members: ${staff.length} records`);

    // Audit Log
    const recentAuditLogs = await prisma.auditLog.findMany({
      orderBy: { createdAt: "desc" },
      take: 10,
      select: {
        id: true,
        action: true,
        createdAt: true,
        actor: { select: { name: true } },
      },
    });
    console.log(`  ✓ Audit Logs: ${recentAuditLogs.length} recent entries`);

    // Test 5: Approvals tab widgets
    console.log("\n✅ Testing Approvals Tab Widgets...");
    
    const approvalRequests = await prisma.approvalRequest.findMany({
      where: { status: { in: ["SUBMITTED", "IN_REVIEW"] } },
      orderBy: { createdAt: "desc" },
      take: 10,
      select: {
        id: true,
        type: true,
        status: true,
        createdAt: true,
        initiatedBy: { select: { name: true } },
      },
    });
    console.log(`  ✓ Approval Requests: ${approvalRequests.length} pending`);

    // Test 6: Reports tab widgets
    console.log("\n📊 Testing Reports Tab Widgets...");
    
    // Financial Reports
    const paymentsThisMonth = await prisma.payment.count({
      where: {
        status: "COMPLETED",
        paidAt: {
          gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1),
        },
      },
    });
    console.log(`  ✓ Payments This Month: ${paymentsThisMonth}`);

    // Academic Reports
    const totalEnrolments = await prisma.enrolment.count({
      where: { status: { in: ["ACTIVE", "PARTIALLY_PAID"] } },
    });
    console.log(`  ✓ Active Enrolments: ${totalEnrolments}`);

    console.log("\n✅ All Director Dashboard Tests Passed!");
    return true;
  } catch (error) {
    console.error("\n❌ Test Failed:", error);
    return false;
  } finally {
    await prisma.$disconnect();
  }
}

testDirectorDashboard()
  .then((success) => {
    process.exit(success ? 0 : 1);
  })
  .catch((error) => {
    console.error("Fatal error:", error);
    process.exit(1);
  });
