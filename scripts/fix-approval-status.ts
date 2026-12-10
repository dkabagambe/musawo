/**
 * Fix inconsistent approval request statuses
 * 
 * Finds approval requests that have decidedById set (meaning they were decided)
 * but status is still "SUBMITTED" or "IN_REVIEW" (should be APPROVED or REJECTED)
 * 
 * Run with: npx tsx scripts/fix-approval-status.ts
 */

import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("🔍 Checking for approval requests with inconsistent status...\n");

  // Find requests that have been decided but status not updated
  const inconsistentRequests = await prisma.approvalRequest.findMany({
    where: {
      decidedById: { not: null },
      status: { in: ["SUBMITTED", "IN_REVIEW"] },
    },
    select: {
      id: true,
      type: true,
      status: true,
      decidedById: true,
      decidedAt: true,
      decisionNote: true,
      initiator: { select: { name: true } },
      decidedBy: { select: { name: true } },
    },
  });

  if (inconsistentRequests.length === 0) {
    console.log("✅ No inconsistent approval requests found. All clean!");
    return;
  }

  console.log(`⚠️  Found ${inconsistentRequests.length} inconsistent approval request(s):\n`);

  // Display them
  inconsistentRequests.forEach((req, index) => {
    console.log(`${index + 1}. ID: ${req.id.substring(0, 8)}...`);
    console.log(`   Type: ${req.type}`);
    console.log(`   Current Status: ${req.status} (should be APPROVED or REJECTED)`);
    console.log(`   Decided By: ${req.decidedBy?.name || "Unknown"}`);
    console.log(`   Decided At: ${req.decidedAt || "Unknown"}`);
    console.log(`   Decision Note: ${req.decisionNote || "None"}`);
    console.log("");
  });

  // Ask for confirmation (in a real CLI, you'd use readline or similar)
  console.log("⚠️  These requests have decidedById set but wrong status.");
  console.log("   This script will check the decisionNote to determine the correct status:");
  console.log("   - If decisionNote contains 'reject', 'denied', or 'sent back' → REJECTED");
  console.log("   - Otherwise → APPROVED");
  console.log("");

  // Fix each one based on decision note
  let fixedCount = 0;
  let approvedCount = 0;
  let rejectedCount = 0;

  for (const req of inconsistentRequests) {
    const note = (req.decisionNote || "").toLowerCase();
    
    // Determine correct status from decision note
    let correctStatus: "APPROVED" | "REJECTED";
    if (note.includes("reject") || note.includes("denied") || note.includes("sent back")) {
      correctStatus = "REJECTED";
      rejectedCount++;
    } else {
      correctStatus = "APPROVED";
      approvedCount++;
    }

    // Update the status
    await prisma.approvalRequest.update({
      where: { id: req.id },
      data: { status: correctStatus },
    });

    console.log(`✅ Fixed ${req.id.substring(0, 8)}... → ${correctStatus}`);
    fixedCount++;
  }

  console.log("");
  console.log("📊 Summary:");
  console.log(`   Total fixed: ${fixedCount}`);
  console.log(`   Set to APPROVED: ${approvedCount}`);
  console.log(`   Set to REJECTED: ${rejectedCount}`);
  console.log("");
  console.log("✅ All approval request statuses have been corrected!");
}

main()
  .catch((e) => {
    console.error("❌ Error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
