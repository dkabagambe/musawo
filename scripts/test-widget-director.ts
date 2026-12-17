#!/usr/bin/env ts-node
/**
 * Test script to simulate widget loading and catch errors
 */

import { db } from "../src/lib/db";
import { getPendingFor, countPendingFor } from "../src/lib/data/approvals";

async function testDirectorWidgets() {
  console.log("Testing Director Dashboard Widgets...\n");

  // Find director user
  const director = await db.user.findFirst({
    where: { email: "director@example.com" },
  });

  if (!director) {
    console.error("No director user found");
    process.exit(1);
  }

  console.log(`Testing for user: ${director.name} (${director.email})`);
  console.log(`Role: ${director.role}\n`);

  try {
    // Test 1: Count pending approvals
    console.log("Test 1: countPendingFor...");
    const count = await countPendingFor(director.id, director.role);
    console.log(`✓ Count: ${count}\n`);

    // Test 2: Get pending approvals
    console.log("Test 2: getPendingFor...");
    const approvals = await getPendingFor(director.id, director.role);
    console.log(`✓ Found ${approvals.length} pending approvals`);
    
    if (approvals.length > 0) {
      console.log("\nFirst 3 approvals:");
      approvals.slice(0, 3).forEach((apr, i) => {
        console.log(`  ${i + 1}. Type: ${apr.type}`);
        console.log(`     Created: ${apr.createdAt.toISOString()}`);
        console.log(`     Status: ${apr.status}`);
        console.log(`     Has initiator: ${'initiator' in apr}`);
      });
    }

    // Test 3: Try the DirectorTodosBody logic
    console.log("\nTest 3: DirectorTodosBody logic...");
    const [pendingApprovals, pendingPaymentProofs, pendingCertificates, securityAlerts] = await Promise.all([
      countPendingFor(director.id, director.role),
      db.approvalRequest.count({
        where: {
          type: "PAYMENT_PROOF",
          status: { in: ["SUBMITTED", "IN_REVIEW"] },
        },
      }),
      db.approvalRequest.count({
        where: {
          type: "CERTIFICATE_ISSUANCE",
          status: { in: ["SUBMITTED", "IN_REVIEW"] },
        },
      }),
      db.systemLog.count({
        where: {
          level: "ERROR",
          createdAt: { gte: new Date(Date.now() - 24 * 60 * 60 * 1000) },
        },
      }).catch(() => 0),
    ]);
    
    console.log(`  Pending approvals: ${pendingApprovals}`);
    console.log(`  Payment proofs: ${pendingPaymentProofs}`);
    console.log(`  Certificates: ${pendingCertificates}`);
    console.log(`  Security alerts (24h): ${securityAlerts}`);
    
    const totalItems = pendingApprovals + (securityAlerts > 5 ? 1 : 0);
    console.log(`  Total items: ${totalItems}`);
    console.log(`✓ DirectorTodosBody logic succeeded\n`);

    // Test 4: Try the ApprovalListBody logic
    console.log("Test 4: ApprovalListBody logic...");
    const approvalsForWidget = await getPendingFor(director.id, director.role);
    console.log(`  Found ${approvalsForWidget.length} approvals`);
    
    if (approvalsForWidget.length > 0) {
      const visible = approvalsForWidget.slice(0, 5);
      console.log(`  Visible in widget: ${visible.length}`);
      visible.forEach((apr, i) => {
        const age = Math.floor((Date.now() - apr.createdAt.getTime()) / 86400000);
        console.log(`    ${i + 1}. ${apr.type} - ${age} days old`);
      });
    }
    console.log(`✓ ApprovalListBody logic succeeded\n`);

    console.log("✅ All tests passed!");

  } catch (error) {
    console.error("\n❌ Error occurred:");
    console.error(error);
    if (error instanceof Error) {
      console.error("\nStack trace:");
      console.error(error.stack);
    }
    process.exit(1);
  } finally {
    await db.$disconnect();
  }
}

testDirectorWidgets().catch((error) => {
  console.error("Fatal error:", error);
  process.exit(1);
});
