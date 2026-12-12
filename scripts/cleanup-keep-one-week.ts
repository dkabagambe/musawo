/**
 * Script to keep only 1 week of upcoming classes
 * Deletes all classes scheduled more than 1 week from now
 * 
 * Run with: npx ts-node --compiler-options '{"module":"CommonJS"}' scripts/cleanup-keep-one-week.ts
 */

import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("🔍 Cleaning up classes - keeping only 1 week ahead...\n");

  try {
    const now = new Date();
    const oneWeekFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
    
    console.log(`📅 Current time: ${now.toISOString()}`);
    console.log(`📅 One week from now: ${oneWeekFromNow.toISOString()}\n`);

    // Find all classes scheduled more than 1 week from now
    const futureClasses = await prisma.liveClass.findMany({
      where: {
        scheduledAt: { gt: oneWeekFromNow },
        status: { in: ["SCHEDULED", "RESCHEDULED", "LIVE"] }
      },
      select: {
        id: true,
        title: true,
        scheduledAt: true,
        status: true,
        _count: {
          select: {
            attendance: true,
            presentations: true,
            groups: true,
            reminders: true,
            announcements: true,
            forumThreads: true
          }
        }
      },
      orderBy: { scheduledAt: "asc" }
    });

    console.log(`📊 Found ${futureClasses.length} classes scheduled beyond 1 week\n`);

    if (futureClasses.length === 0) {
      console.log("✅ No classes beyond 1 week found. Database is already clean!\n");
      return;
    }

    // Show summary
    console.log("Classes to be deleted (beyond 1 week):");
    console.log("─".repeat(80));
    futureClasses.forEach((cls, idx) => {
      const daysFromNow = Math.ceil((new Date(cls.scheduledAt).getTime() - now.getTime()) / (24 * 60 * 60 * 1000));
      console.log(`${idx + 1}. ${cls.title}`);
      console.log(`   Status: ${cls.status} | Scheduled: ${cls.scheduledAt.toISOString()} (${daysFromNow} days from now)`);
      console.log(`   Related data: ${cls._count.attendance} attendance, ${cls._count.presentations} presentations, ${cls._count.groups} groups`);
    });
    console.log("─".repeat(80));
    console.log();

    const classIds = futureClasses.map(cls => cls.id);

    console.log("🗑️  Starting deletion process...\n");

    // Delete in transaction
    await prisma.$transaction(async (tx) => {
      // Delete related data first
      const deletedThreads = await tx.forumThread.deleteMany({
        where: { liveClassId: { in: classIds } }
      });
      console.log(`✅ Deleted ${deletedThreads.count} forum threads`);

      const deletedAnnouncements = await tx.announcement.deleteMany({
        where: { liveClassId: { in: classIds } }
      });
      console.log(`✅ Deleted ${deletedAnnouncements.count} announcements`);

      const deletedGroupWork = await tx.groupWorkSubmission.deleteMany({
        where: { liveClassId: { in: classIds } }
      });
      console.log(`✅ Deleted ${deletedGroupWork.count} group work submissions`);

      const deletedGroupMembers = await tx.classGroupMember.deleteMany({
        where: { group: { liveClassId: { in: classIds } } }
      });
      console.log(`✅ Deleted ${deletedGroupMembers.count} group members`);

      const deletedGroups = await tx.classGroup.deleteMany({
        where: { liveClassId: { in: classIds } }
      });
      console.log(`✅ Deleted ${deletedGroups.count} class groups`);

      const deletedPresentations = await tx.classPresentation.deleteMany({
        where: { liveClassId: { in: classIds } }
      });
      console.log(`✅ Deleted ${deletedPresentations.count} presentations`);

      const deletedReminders = await tx.liveClassReminder.deleteMany({
        where: { liveClassId: { in: classIds } }
      });
      console.log(`✅ Deleted ${deletedReminders.count} reminders`);

      const deletedAttendance = await tx.attendance.deleteMany({
        where: { liveClassId: { in: classIds } }
      });
      console.log(`✅ Deleted ${deletedAttendance.count} attendance records`);

      const deletedClasses = await tx.liveClass.deleteMany({
        where: { id: { in: classIds } }
      });
      console.log(`✅ Deleted ${deletedClasses.count} live classes`);
    });

    console.log("\n🎉 Successfully cleaned up! Only keeping classes within 1 week.\n");

    // Show what's remaining
    const remaining = await prisma.liveClass.findMany({
      where: {
        scheduledAt: { gte: now },
        status: { in: ["SCHEDULED", "RESCHEDULED", "LIVE"] }
      },
      select: {
        id: true,
        title: true,
        scheduledAt: true,
        status: true
      },
      orderBy: { scheduledAt: "asc" }
    });

    console.log(`📋 Remaining ${remaining.length} classes (within next 7 days):\n`);
    remaining.forEach((cls, idx) => {
      const daysFromNow = Math.ceil((new Date(cls.scheduledAt).getTime() - now.getTime()) / (24 * 60 * 60 * 1000));
      console.log(`${idx + 1}. ${cls.title}`);
      console.log(`   ${cls.scheduledAt.toISOString()} (${daysFromNow} days from now) - ${cls.status}`);
    });

  } catch (error) {
    console.error("\n❌ Error during cleanup:", error);
    throw error;
  }
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
