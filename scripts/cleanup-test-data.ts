/**
 * Cleanup Test Data Script
 * 
 * Removes test applications and accounts created during testing
 * 
 * Usage: 
 *   npx tsx scripts/cleanup-test-data.ts [applicationId]
 *   npx tsx scripts/cleanup-test-data.ts --email test@example.com
 *   npx tsx scripts/cleanup-test-data.ts --all-manual-tests
 */

import { PrismaClient } from "@prisma/client";

const db = new PrismaClient();

async function main() {
  const args = process.argv.slice(2);
  
  console.log("🧹 Cleaning up test data...\n");
  
  if (args.includes("--all-manual-tests")) {
    // Clean up all manual test applications
    console.log("Removing all 'Manual Test Student' applications...");
    
    const applications = await db.application.findMany({
      where: {
        OR: [
          { fullName: { contains: "Manual Test" } },
          { fullName: { contains: "Test Student" } },
          { notes: { contains: "manual test script" } },
        ]
      },
      include: {
        createdUser: true,
      }
    });
    
    console.log(`Found ${applications.length} test application(s)`);
    
    for (const app of applications) {
      console.log(`\n  Removing: ${app.fullName} (${app.email})`);
      
      // Delete related user if exists
      if (app.createdUserId) {
        await db.staffInvite.deleteMany({ where: { userId: app.createdUserId } });
        await db.user.delete({ where: { id: app.createdUserId } }).catch(() => {});
        console.log(`    ✅ Deleted user account`);
      }
      
      // Delete application
      await db.application.delete({ where: { id: app.id } });
      console.log(`    ✅ Deleted application`);
    }
    
    console.log(`\n✅ Cleaned up ${applications.length} test record(s)`);
    
  } else if (args[0]?.startsWith("--email=")) {
    const email = args[0].replace("--email=", "");
    console.log(`Removing data for email: ${email}`);
    
    // Delete user
    const user = await db.user.findUnique({ where: { email } });
    if (user) {
      await db.staffInvite.deleteMany({ where: { userId: user.id } });
      await db.user.delete({ where: { id: user.id } });
      console.log(`  ✅ Deleted user: ${user.name}`);
    }
    
    // Delete applications
    const deleted = await db.application.deleteMany({ where: { email } });
    console.log(`  ✅ Deleted ${deleted.count} application(s)`);
    
  } else if (args[0]) {
    const applicationId = args[0];
    console.log(`Removing application: ${applicationId}`);
    
    const app = await db.application.findUnique({
      where: { id: applicationId },
      include: { createdUser: true },
    });
    
    if (!app) {
      console.log("  ❌ Application not found");
      return;
    }
    
    console.log(`  Found: ${app.fullName} (${app.email})`);
    
    // Delete user if exists
    if (app.createdUserId) {
      await db.staffInvite.deleteMany({ where: { userId: app.createdUserId } });
      await db.user.delete({ where: { id: app.createdUserId } }).catch(() => {});
      console.log(`  ✅ Deleted user account`);
    }
    
    // Delete application
    await db.application.delete({ where: { id: applicationId } });
    console.log(`  ✅ Deleted application`);
    
  } else {
    console.log("Usage:");
    console.log("  npx tsx scripts/cleanup-test-data.ts <applicationId>");
    console.log("  npx tsx scripts/cleanup-test-data.ts --email=test@example.com");
    console.log("  npx tsx scripts/cleanup-test-data.ts --all-manual-tests");
  }
  
  await db.$disconnect();
}

main().catch(console.error);
