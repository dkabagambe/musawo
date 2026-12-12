import { PrismaClient, ApprovalRequestType } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const PRINCIPAL_TYPES: ApprovalRequestType[] = [
    "ADMISSION", "MARKS_CHANGE", "PAYMENT_PROOF",
    "RESULTS_PUBLICATION", "EQUIPMENT_REQUEST",
    "STORAGE_CLEARING", "CERTIFICATE_ISSUANCE",
  ];

  console.log("📊 Checking Principal approval requests...\n");

  // Count what the badge shows
  const badgeCount = await prisma.approvalRequest.count({
    where: {
      status: { in: ["SUBMITTED", "IN_REVIEW"] },
      type: { in: PRINCIPAL_TYPES },
      decidedById: null,
    },
  });

  console.log(`Badge count (SUBMITTED/IN_REVIEW, decidedById=null): ${badgeCount}`);

  // Count what the page shows (without decidedById filter)
  const pageCountWithDecided = await prisma.approvalRequest.count({
    where: {
      status: { in: ["SUBMITTED", "IN_REVIEW"] },
      type: { in: PRINCIPAL_TYPES },
    },
  });

  console.log(`All SUBMITTED/IN_REVIEW items: ${pageCountWithDecided}`);

  // Show the difference
  const difference = pageCountWithDecided - badgeCount;
  console.log(`Difference: ${difference}\n`);

  if (difference > 0) {
    console.log(`⚠️  ${difference} items have decidedById set but are still SUBMITTED/IN_REVIEW:\n`);
    
    const items = await prisma.approvalRequest.findMany({
      where: {
        status: { in: ["SUBMITTED", "IN_REVIEW"] },
        type: { in: PRINCIPAL_TYPES },
        decidedById: { not: null },
      },
      select: {
        id: true,
        type: true,
        status: true,
        decidedById: true,
        decidedAt: true,
        reviewerId: true,
        reviewedAt: true,
        decisionNote: true,
      },
    });

    items.forEach((item, i) => {
      console.log(`${i + 1}. ${item.id.substring(0, 10)}...`);
      console.log(`   Type: ${item.type}`);
      console.log(`   Status: ${item.status}`);
      console.log(`   decidedById: ${item.decidedById?.substring(0, 10) || 'null'}`);
      console.log(`   reviewerId: ${item.reviewerId?.substring(0, 10) || 'null'}`);
      console.log(`   decidedAt: ${item.decidedAt || 'null'}`);
      console.log(`   decisionNote: ${item.decisionNote || 'none'}`);
      console.log(``);
    });
  } else {
    console.log("✅ All counts match! No inconsistencies found.");
  }
}

main()
  .catch((e) => {
    console.error("Error:", e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
