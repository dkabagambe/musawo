/**
 * Clear seed/test notifications from the database.
 * 
 * Run this script to remove hardcoded notifications that were created by the seed script.
 * After running this, only real event-driven notifications will exist.
 * 
 * Usage:
 *   npx tsx scripts/clear-seed-notifications.ts
 * 
 * Or via npm:
 *   npm run clear-seed-notifications
 */

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🔍 Checking for seed notifications...\n');

  // These are notification types/subjects that were hardcoded in seed data
  const seedPatterns = [
    'Welcome to Musawo Training Center!',
    'Exam result available',
    'Live class in 24 hours',
    'Instalment overdue',
    'Your certificate is ready',
    'New payment claim submitted',
    'approvals awaiting your decision',
    'Exam submission pending review',
    'Tab-switch alert',
    'New assignment submission',
    'Action required: pay 50% to start your course',
    'Reminder: pay 75% to unlock',
    'Your current payment claim is under review',
    // From seed-topup.ts (removed Dec 3, 2026)
    '9 approvals pending',
    'Live class starts in 30 minutes',
    'live class now live',
    'New assignment submission',
    '5 new applications',
    'Live class in 1 hour',
    'Payment due soon',
  ];

  // Count existing notifications
  const totalNotifications = await prisma.notification.count();
  console.log(`📊 Total notifications in database: ${totalNotifications}`);

  // Find seed notifications by subject patterns
  const seedNotifications = await prisma.notification.findMany({
    where: {
      OR: seedPatterns.map(pattern => ({
        subject: { contains: pattern }
      }))
    },
    select: {
      id: true,
      subject: true,
      createdAt: true,
      userId: true,
      readAt: true,
    }
  });

  console.log(`🎯 Found ${seedNotifications.length} potential seed notifications\n`);

  if (seedNotifications.length === 0) {
    console.log('✅ No seed notifications found. Database is clean!\n');
    return;
  }

  // Show what will be deleted
  console.log('📋 Notifications to be deleted:');
  seedNotifications.forEach((notif, index) => {
    console.log(`  ${index + 1}. ${notif.subject} (${notif.readAt ? 'read' : 'unread'})`);
  });

  console.log('\n⚠️  This will DELETE these notifications permanently.');
  console.log('💡 Press Ctrl+C to cancel, or wait 5 seconds to proceed...\n');

  // Wait 5 seconds
  await new Promise(resolve => setTimeout(resolve, 5000));

  // Delete them
  console.log('🗑️  Deleting seed notifications...');
  
  const result = await prisma.notification.deleteMany({
    where: {
      OR: seedPatterns.map(pattern => ({
        subject: { contains: pattern }
      }))
    }
  });

  console.log(`✅ Deleted ${result.count} seed notifications\n`);

  // Show final count
  const remainingCount = await prisma.notification.count();
  console.log(`📊 Remaining notifications: ${remainingCount}`);
  console.log('✨ Database cleaned successfully!\n');

  console.log('📌 Note: Future notifications will only be created by real events:');
  console.log('  - Payment confirmations');
  console.log('  - Exam results');
  console.log('  - Approval decisions');
  console.log('  - Assignment submissions');
  console.log('  - Support tickets');
  console.log('  - Messages');
  console.log('  - And more...\n');
}

main()
  .catch((error) => {
    console.error('❌ Error:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
