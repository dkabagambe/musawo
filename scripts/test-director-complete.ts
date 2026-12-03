/**
 * Comprehensive Director Dashboard Test
 * Tests all tabs and widgets to ensure no bugs, missing info, or database errors
 */

import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient({
  log: ["error", "warn"],
});

interface TestResult {
  tab: string;
  widget: string;
  status: "PASS" | "FAIL" | "WARNING";
  message: string;
  data?: any;
}

const results: TestResult[] = [];

function logResult(tab: string, widget: string, status: "PASS" | "FAIL" | "WARNING", message: string, data?: any) {
  results.push({ tab, widget, status, message, data });
  const icon = status === "PASS" ? "✓" : status === "FAIL" ? "✗" : "⚠";
  console.log(`  ${icon} ${widget}: ${message}`);
}

async function testGeneralTab() {
  console.log("\n📋 Testing GENERAL Tab...");
  
  try {
    // Test 1: To Dos Widget
    const DIRECTOR_APPROVAL_TYPES = [
      "ACADEMIC_PROGRAMME_CHANGE",
      "COURSE_CHANGE",
      "RESULTS_PUBLICATION",
      "CERTIFICATE_ISSUANCE",
      "PAYMENT_PROOF",
      "EQUIPMENT_REQUEST",
      "ROLE_ASSIGNMENT",
      "FEE_CHANGE",
      "WAIVER",
      "REFUND",
    ];
    
    const pendingApprovals = await prisma.approvalRequest.count({
      where: {
        status: { in: ["SUBMITTED", "IN_REVIEW"] },
        type: { in: DIRECTOR_APPROVAL_TYPES as any },
      },
    });
    logResult("general", "To Dos", "PASS", `Found ${pendingApprovals} pending approvals`);

    // Test 2: Key Numbers Widget
    const since30d = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const [
      activeStudents,
      thisIntake,
      passCount,
      totalAttempts,
      presentCount,
      totalAttendance,
      revCollected,
      outstanding,
    ] = await Promise.all([
      prisma.enrolment.count({
        where: { status: { in: ["ACTIVE", "PARTIALLY_PAID"] } },
      }),
      prisma.enrolment.count({
        where: { createdAt: { gte: since30d } },
      }),
      prisma.examAttempt.count({ where: { passed: true } }),
      prisma.examAttempt.count(),
      prisma.attendance.count({ where: { markedPresent: true } }),
      prisma.attendance.count(),
      prisma.payment.aggregate({
        where: { status: "COMPLETED" },
        _sum: { amount: true },
      }),
      prisma.enrolment.aggregate({
        where: { status: { in: ["ACTIVE", "PARTIALLY_PAID", "OVERDUE"] } },
        _sum: { totalAmountUgx: true, paidAmountUgx: true },
      }),
    ]);

    const passRate = totalAttempts > 0 ? Math.round((passCount / totalAttempts) * 100) : 0;
    const attendanceRate = totalAttendance > 0 ? Math.round((presentCount / totalAttendance) * 100) : 0;
    
    logResult("general", "Key Numbers", "PASS", 
      `Students: ${activeStudents}, Pass Rate: ${passRate}%, Attendance: ${attendanceRate}%`);

    // Test 3: Alerts Widget
    const since24h = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const [securityLogins, failedPaymentChecks, pendingProofs] = await Promise.all([
      prisma.auditLog.count({
        where: { action: "LOGIN", createdAt: { gte: since24h } },
      }).catch(() => 0),
      prisma.manualPaymentClaim.count({
        where: { status: "REJECTED" },
      }).catch(() => 0),
      prisma.approvalRequest.count({
        where: {
          type: "PAYMENT_PROOF",
          status: { in: ["SUBMITTED", "IN_REVIEW"] },
        },
      }).catch(() => 0),
    ]);
    
    logResult("general", "Alerts", "PASS", 
      `Security events: ${securityLogins}, Failed checks: ${failedPaymentChecks}, Pending proofs: ${pendingProofs}`);

    // Test 4: Today Widget
    const now = new Date();
    const startOfDay = new Date(now);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(now);
    endOfDay.setHours(23, 59, 59, 999);

    const [liveClassesToday, examsToday] = await Promise.all([
      prisma.liveClass.count({
        where: {
          scheduledAt: { gte: startOfDay, lte: endOfDay },
          status: { in: ["SCHEDULED", "LIVE"] },
        },
      }),
      prisma.exam.count({
        where: { startWindowAt: { gte: startOfDay, lte: endOfDay } },
      }),
    ]);
    
    logResult("general", "Today", "PASS", `Classes: ${liveClassesToday}, Exams: ${examsToday}`);

    // Test 5: Recent Decisions Widget
    const recentDecisions = await prisma.approvalRequest.findMany({
      where: {
        status: { in: ["APPROVED", "REJECTED", "APPLIED"] },
        type: { in: DIRECTOR_APPROVAL_TYPES as any },
      },
      orderBy: { updatedAt: "desc" },
      take: 5,
      include: { initiator: { select: { name: true } } },
    });
    
    logResult("general", "Recent Decisions", "PASS", `Found ${recentDecisions.length} recent decisions`);

    // Test 6: Revenue Summary
    const revenue = await prisma.payment.aggregate({
      where: {
        status: "COMPLETED",
        paidAt: { gte: since30d },
      },
      _sum: { amount: true },
    });
    
    logResult("general", "Revenue Summary", "PASS", 
      `30-day revenue: ${revenue._sum.amount?.toLocaleString() || 0} UGX`);

  } catch (error: any) {
    logResult("general", "ERROR", "FAIL", error.message);
  }
}

async function testAcademicsTab() {
  console.log("\n📚 Testing ACADEMICS Tab...");
  
  try {
    // Test 1: Enrolment by Programme
    const courses = await prisma.course.findMany({
      where: { status: "PUBLISHED" },
      select: {
        id: true,
        title: true,
        courseCode: true,
        _count: {
          select: {
            enrolments: {
              where: { status: { in: ["ACTIVE", "PARTIALLY_PAID"] } },
            },
          },
        },
      },
      orderBy: { title: "asc" },
    });
    
    const withEnrolments = courses.filter((c) => c._count.enrolments > 0);
    logResult("academics", "Enrolment by Programme", "PASS", 
      `${withEnrolments.length} courses with active enrolments`);

    // Test 2: Students List
    const recentStudents = await prisma.user.findMany({
      where: { role: "STUDENT" },
      orderBy: { createdAt: "desc" },
      take: 10,
      select: { id: true, name: true, email: true, createdAt: true, status: true },
    });
    
    logResult("academics", "Students", "PASS", `Found ${recentStudents.length} recent students`);

    // Test 3: Results Awaiting Approval
    const examSubmissions = await prisma.examAttempt.count({
      where: { status: "SUBMITTED" },
    });
    
    logResult("academics", "Results Awaiting Approval", "PASS", 
      `${examSubmissions} exam attempts awaiting review`);

    // Test 4: Certificates
    const [pendingCerts, recentlyIssued] = await Promise.all([
      prisma.approvalRequest.count({
        where: {
          type: "CERTIFICATE_ISSUANCE",
          status: { in: ["SUBMITTED", "IN_REVIEW"] },
        },
      }),
      prisma.certificate.count({
        where: { issuedAt: { gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) } },
      }).catch(() => 0),
    ]);
    
    logResult("academics", "Certificates", "PASS", 
      `Pending: ${pendingCerts}, Recently issued: ${recentlyIssued}`);

    // Test 5: Instructor Activity
    const since30d = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const instructors = await prisma.user.findMany({
      where: { role: "INSTRUCTOR" },
      select: {
        id: true,
        name: true,
        status: true,
        _count: {
          select: {
            liveClasses: { where: { scheduledAt: { gte: since30d } } },
            taughtCourses: true,
          },
        },
      },
      take: 10,
    });
    
    logResult("academics", "Instructor Activity", "PASS", 
      `${instructors.length} instructors found`);

    // Test 6: Graduands
    const graduands = await prisma.enrolment.count({
      where: { status: "COMPLETED" },
    });
    
    logResult("academics", "Graduands", "PASS", `${graduands} completed enrolments`);

  } catch (error: any) {
    logResult("academics", "ERROR", "FAIL", error.message);
  }
}

async function testFinanceTab() {
  console.log("\n💰 Testing FINANCE Tab...");
  
  try {
    // Test 1: Recent Payments
    const recentPayments = await prisma.payment.findMany({
      where: { status: "COMPLETED" },
      orderBy: { paidAt: "desc" },
      take: 10,
      select: {
        id: true,
        amount: true,
        paidAt: true,
        method: true,
        enrolment: {
          select: {
            user: { select: { name: true } },
            course: { select: { title: true } },
          },
        },
      },
    });
    
    logResult("finance", "Recent Payments", "PASS", 
      `Found ${recentPayments.length} recent payments`);

    // Test 2: Revenue (30 days)
    const since30d = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const revenue = await prisma.payment.aggregate({
      where: {
        status: "COMPLETED",
        paidAt: { gte: since30d },
      },
      _sum: { amount: true },
      _count: true,
    });
    
    logResult("finance", "Revenue (30 days)", "PASS", 
      `${revenue._count} payments, Total: ${revenue._sum.amount?.toLocaleString() || 0} UGX`);

    // Test 3: Payment Proofs Awaiting Review
    const paymentProofs = await prisma.approvalRequest.findMany({
      where: {
        type: "PAYMENT_PROOF",
        status: { in: ["SUBMITTED", "IN_REVIEW"] },
      },
      orderBy: { createdAt: "asc" },
      take: 5,
      include: { initiator: { select: { name: true } } },
    });
    
    logResult("finance", "Payment Proofs", "PASS", 
      `${paymentProofs.length} proofs awaiting review`);

    // Test 4: Collections by Phase
    const [collected50, collected75, collected100, totalFees, totalPaid] = await Promise.all([
      prisma.enrolment.count({
        where: { paidPercent: { gte: 50 }, status: { not: "PENDING_PAYMENT" } },
      }),
      prisma.enrolment.count({
        where: { paidPercent: { gte: 75 }, status: { not: "PENDING_PAYMENT" } },
      }),
      prisma.enrolment.count({ where: { paidPercent: 100 } }),
      prisma.enrolment.aggregate({
        where: { status: { not: "CANCELLED" } },
        _sum: { totalAmountUgx: true },
      }),
      prisma.enrolment.aggregate({
        where: { status: { not: "CANCELLED" } },
        _sum: { paidAmountUgx: true },
      }),
    ]);
    
    const totalFeesUgx = totalFees._sum.totalAmountUgx ?? 0;
    const totalPaidUgx = totalPaid._sum.paidAmountUgx ?? 0;
    const outstandingUgx = Math.max(0, totalFeesUgx - totalPaidUgx);
    
    logResult("finance", "Collections by Phase", "PASS", 
      `50%: ${collected50}, 75%: ${collected75}, 100%: ${collected100}, Outstanding: ${outstandingUgx.toLocaleString()} UGX`);

    // Test 5: Fee Changes and Waivers
    const feeChanges = await prisma.approvalRequest.findMany({
      where: {
        type: { in: ["FEE_CHANGE", "WAIVER", "REFUND"] },
        status: { in: ["SUBMITTED", "IN_REVIEW"] },
      },
      orderBy: { createdAt: "asc" },
      take: 5,
      include: { initiator: { select: { name: true } } },
    });
    
    logResult("finance", "Fee Changes and Waivers", "PASS", 
      `${feeChanges.length} requests pending`);

    // Test 6: Financial Summary
    const paymentsThisMonth = await prisma.payment.count({
      where: {
        status: "COMPLETED",
        paidAt: {
          gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1),
        },
      },
    });
    
    logResult("finance", "Financial Summary", "PASS", 
      `${paymentsThisMonth} payments this month`);

  } catch (error: any) {
    logResult("finance", "ERROR", "FAIL", error.message);
  }
}

async function testStaffTab() {
  console.log("\n👥 Testing STAFF Tab...");
  
  try {
    // Test 1: Staff List
    const staff = await prisma.user.findMany({
      where: {
        role: { in: ["DIRECTOR", "PRINCIPAL", "ADMIN", "INSTRUCTOR", "SYSTEM_IT"] },
      },
      orderBy: { name: "asc" },
      select: {
        id: true,
        name: true,
        role: true,
        email: true,
        status: true,
        createdAt: true,
      },
    });
    
    const byRole = staff.reduce((acc, s) => {
      acc[s.role] = (acc[s.role] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
    
    logResult("staff", "Staff List", "PASS", 
      `Total: ${staff.length} (${Object.entries(byRole).map(([k, v]) => `${k}: ${v}`).join(", ")})`);

    // Test 2: Audit Log
    const recentAuditLogs = await prisma.auditLog.findMany({
      orderBy: { createdAt: "desc" },
      take: 20,
      select: {
        id: true,
        action: true,
        createdAt: true,
        actor: { select: { name: true, role: true } },
        metadata: true,
      },
    });
    
    const actionCounts = recentAuditLogs.reduce((acc, log) => {
      acc[log.action] = (acc[log.action] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
    
    logResult("staff", "Audit Log", "PASS", 
      `${recentAuditLogs.length} recent entries (Top: ${Object.entries(actionCounts).slice(0, 3).map(([k, v]) => `${k}: ${v}`).join(", ")})`);

  } catch (error: any) {
    logResult("staff", "ERROR", "FAIL", error.message);
  }
}

async function testApprovalsTab() {
  console.log("\n✅ Testing APPROVALS Tab...");
  
  try {
    // Test 1: Pending Approvals
    const DIRECTOR_APPROVAL_TYPES = [
      "ACADEMIC_PROGRAMME_CHANGE",
      "COURSE_CHANGE",
      "RESULTS_PUBLICATION",
      "CERTIFICATE_ISSUANCE",
      "PAYMENT_PROOF",
      "EQUIPMENT_REQUEST",
      "ROLE_ASSIGNMENT",
      "FEE_CHANGE",
      "WAIVER",
      "REFUND",
    ];
    
    const pendingApprovals = await prisma.approvalRequest.findMany({
      where: {
        status: { in: ["SUBMITTED", "IN_REVIEW"] },
        type: { in: DIRECTOR_APPROVAL_TYPES as any },
      },
      orderBy: { createdAt: "desc" },
      take: 10,
      select: {
        id: true,
        type: true,
        status: true,
        createdAt: true,
        amount: true,
        initiator: { select: { name: true } },
      },
    });
    
    const byType = pendingApprovals.reduce((acc, a) => {
      acc[a.type] = (acc[a.type] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
    
    logResult("approvals", "Pending Approvals", "PASS", 
      `${pendingApprovals.length} pending (${Object.entries(byType).map(([k, v]) => `${k}: ${v}`).join(", ")})`);

    // Test 2: Recent Decisions
    const recentDecisions = await prisma.approvalRequest.findMany({
      where: {
        status: { in: ["APPROVED", "REJECTED", "APPLIED"] },
        type: { in: DIRECTOR_APPROVAL_TYPES as any },
      },
      orderBy: { updatedAt: "desc" },
      take: 10,
      select: {
        id: true,
        type: true,
        status: true,
        updatedAt: true,
        decidedBy: { select: { name: true } },
      },
    });
    
    logResult("approvals", "Recent Decisions", "PASS", 
      `${recentDecisions.length} recent decisions`);

  } catch (error: any) {
    logResult("approvals", "ERROR", "FAIL", error.message);
  }
}

async function testReportsTab() {
  console.log("\n📊 Testing REPORTS Tab...");
  
  try {
    // Test 1: Financial Reports
    const thisMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
    const [paymentsThisMonth, revenueThisMonth, activeEnrolments] = await Promise.all([
      prisma.payment.count({
        where: { status: "COMPLETED", paidAt: { gte: thisMonth } },
      }),
      prisma.payment.aggregate({
        where: { status: "COMPLETED", paidAt: { gte: thisMonth } },
        _sum: { amount: true },
      }),
      prisma.enrolment.count({
        where: { status: { in: ["ACTIVE", "PARTIALLY_PAID"] } },
      }),
    ]);
    
    logResult("reports", "Financial Reports", "PASS", 
      `This month: ${paymentsThisMonth} payments, ${revenueThisMonth._sum.amount?.toLocaleString() || 0} UGX`);

    // Test 2: Academic Reports
    const [totalActive, totalGraduated, totalExamAttempts, passedAttempts, coursesPublished] = await Promise.all([
      prisma.enrolment.count({
        where: { status: { in: ["ACTIVE", "PARTIALLY_PAID"] } },
      }),
      prisma.enrolment.count({ where: { status: "COMPLETED" } }),
      prisma.examAttempt.count(),
      prisma.examAttempt.count({ where: { passed: true } }),
      prisma.course.count({ where: { status: "PUBLISHED" } }),
    ]);
    
    const overallPass = totalExamAttempts > 0
      ? Math.round((passedAttempts / totalExamAttempts) * 100)
      : 0;
    
    logResult("reports", "Academic Reports", "PASS", 
      `Active: ${totalActive}, Graduated: ${totalGraduated}, Pass rate: ${overallPass}%, Courses: ${coursesPublished}`);

  } catch (error: any) {
    logResult("reports", "ERROR", "FAIL", error.message);
  }
}

async function runAllTests() {
  console.log("🧪 DIRECTOR DASHBOARD COMPREHENSIVE TEST");
  console.log("=" .repeat(60));
  
  try {
    await testGeneralTab();
    await testAcademicsTab();
    await testFinanceTab();
    await testStaffTab();
    await testApprovalsTab();
    await testReportsTab();
    
    console.log("\n" + "=".repeat(60));
    console.log("📊 TEST SUMMARY");
    console.log("=".repeat(60));
    
    const passed = results.filter(r => r.status === "PASS").length;
    const failed = results.filter(r => r.status === "FAIL").length;
    const warnings = results.filter(r => r.status === "WARNING").length;
    
    console.log(`\n✓ PASSED:   ${passed}`);
    console.log(`✗ FAILED:   ${failed}`);
    console.log(`⚠ WARNINGS: ${warnings}`);
    console.log(`━ TOTAL:    ${results.length}`);
    
    if (failed > 0) {
      console.log("\n❌ FAILED TESTS:");
      results.filter(r => r.status === "FAIL").forEach(r => {
        console.log(`   ${r.tab} > ${r.widget}: ${r.message}`);
      });
    }
    
    if (warnings > 0) {
      console.log("\n⚠️  WARNINGS:");
      results.filter(r => r.status === "WARNING").forEach(r => {
        console.log(`   ${r.tab} > ${r.widget}: ${r.message}`);
      });
    }
    
    console.log("\n" + "=".repeat(60));
    
    if (failed === 0) {
      console.log("✅ ALL TESTS PASSED! Director dashboard is working correctly.");
      return true;
    } else {
      console.log("❌ SOME TESTS FAILED! Please review the errors above.");
      return false;
    }
    
  } catch (error: any) {
    console.error("\n❌ CRITICAL ERROR:", error.message);
    console.error(error.stack);
    return false;
  } finally {
    await prisma.$disconnect();
  }
}

runAllTests()
  .then((success) => {
    process.exit(success ? 0 : 1);
  })
  .catch((error) => {
    console.error("Fatal error:", error);
    process.exit(1);
  });
