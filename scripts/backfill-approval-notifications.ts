#!/usr/bin/env tsx
/**
 * Backfill missing notifications for existing pending approvals
 * 
 * Usage:
 *   tsx scripts/backfill-approval-notifications.ts
 *   
 * OR with npm:
 *   npm run backfill:approvals
 */

import { db } from "../src/lib/db";
import { backfillApprovalNotifications } from "../src/lib/notifications/approval-notifications";

async function main() {
  console.log("Starting approval notifications backfill...\n");
  
  try {
    const result = await backfillApprovalNotifications();
    
    console.log("\n✅ Backfill completed successfully!");
    console.log(`   Total pending approvals: ${result.total}`);
    console.log(`   Notifications created: ${result.created}`);
    console.log(`   Already had notifications (skipped): ${result.skipped}`);
    
    if (result.created > 0) {
      console.log("\n🔔 Users with new notifications should see them in their bell icon within 10 seconds.");
    }
    
    process.exit(0);
  } catch (error) {
    console.error("\n❌ Backfill failed:", error);
    process.exit(1);
  } finally {
    await db.$disconnect();
  }
}

main();
