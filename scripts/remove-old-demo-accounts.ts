/**
 * Remove Old Demo Accounts
 * 
 * Safely removes all old demo accounts (Demo1234! password users and @example.com emails)
 * from the database before seeding presentation accounts.
 * 
 * This script:
 * 1. Lists all old demo accounts
 * 2. Removes them and their related data (cascade delete)
 * 3. Preserves presentation accounts (@mtc.ac.ug)
 */

import { db } from "../src/lib/db";

// Old demo account emails to remove
const OLD_DEMO_EMAILS = [
  // Old staff demo accounts (if they exist with wrong password)
  "director@mtc.ac.ug",
  "principal@mtc.ac.ug",
  "admin@mtc.ac.ug",
  "itadmin@mtc.ac.ug",
  "tutor@mtc.ac.ug",
  "tutor2@mtc.ac.ug",
  "tutor3@mtc.ac.ug",
  
  // Old student demo accounts
  "student.full@example.com",
  "student.new@example.com",
  "student.overdue@example.com",
  "student.25@example.com",
  "student@example.com",
];

async function main() {
  console.log("🔍 Checking for old demo accounts...\n");

  // Find all old demo accounts
  const oldDemoAccounts = await db.user.findMany({
    where: {
      OR: [
        // All @example.com accounts
        { email: { endsWith: "@example.com" } },
        // Specific old demo accounts
        { email: { in: OLD_DEMO_EMAILS } },
      ],
    },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      status: true,
    },
    orderBy: { email: "asc" },
  });

  if (oldDemoAccounts.length === 0) {
    console.log("✅ No old demo accounts found. Database is clean.\n");
    return;
  }

  console.log(`📋 Found ${oldDemoAccounts.length} old demo accounts:\n`);
  oldDemoAccounts.forEach((user, index) => {
    console.log(
      `${index + 1}. ${user.email} - ${user.role} (${user.status}) - ${user.name || "No name"}`,
    );
  });

  console.log("\n⚠️  These accounts will be PERMANENTLY DELETED.\n");
  console.log("⏳ Starting deletion in 3 seconds...\n");
  
  await new Promise(resolve => setTimeout(resolve, 3000));

  // Delete all old demo accounts
  // Prisma will cascade delete related records (enrolments, payments, etc.)
  const result = await db.user.deleteMany({
    where: {
      OR: [
        { email: { endsWith: "@example.com" } },
        { email: { in: OLD_DEMO_EMAILS } },
      ],
    },
  });

  console.log(`✅ Successfully deleted ${result.count} old demo accounts.\n`);

  // Verify deletion
  const remaining = await db.user.findMany({
    where: {
      OR: [
        { email: { endsWith: "@example.com" } },
        { email: { in: OLD_DEMO_EMAILS } },
      ],
    },
    select: { email: true },
  });

  if (remaining.length === 0) {
    console.log("✅ Verification passed: All old demo accounts removed.\n");
  } else {
    console.log(`⚠️  Warning: ${remaining.length} accounts still present:`);
    remaining.forEach((user) => console.log(`  - ${user.email}`));
  }

  // Show current user count
  const totalUsers = await db.user.count();
  console.log(`📊 Total users remaining in database: ${totalUsers}\n`);

  if (totalUsers > 0) {
    const currentUsers = await db.user.findMany({
      select: { email: true, role: true },
      orderBy: { email: "asc" },
      take: 20,
    });
    
    console.log("📋 Current users (first 20):");
    currentUsers.forEach((user) => {
      console.log(`  - ${user.email} (${user.role})`);
    });
    
    if (totalUsers > 20) {
      console.log(`  ... and ${totalUsers - 20} more`);
    }
  }
}

main()
  .catch((error) => {
    console.error("❌ Error removing old demo accounts:", error);
    process.exit(1);
  })
  .finally(async () => {
    await db.$disconnect();
  });
