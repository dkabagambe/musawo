/**
 * Script to delete all past/completed live classes and their related data
 * This ensures a clean database with only upcoming classes
 * 
 * Run with: npx ts-node --compiler-options '{"module":"CommonJS"}' scripts/delete-past-classes.ts
 */

import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("🔍 Starting past classes cleanup...\n");

  try {
    // Get current timestamp
    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);
    
    console.log(`📅 Today: ${startOfToday.toISOString()}\n`);

    // Find all past/completed classes
    const pastClasses = await prisma.liveClass.findMany({
      where: {
        OR: [
          // Completed classes (regardless of date)
          { status: "COMPLETED" },
          // Cancelled classes (regardless of date)
          { status: "CANCELLED" },
          // Classes scheduled before today that are still marked as scheduled/live
          { 
            scheduledAt: { lt: startOfToday },
            status: { in: ["SCHEDULED", "RESCHEDULED", "LIVE"] }
          }
        ]
      },
      select: {
        id: true,
        title: true,
        scheduledAt: true,
        status: true,
        courseId: true,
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
      orderBy: { scheduledAt: "desc" }
    });

    console.log(`📊 Found ${pastClasses.length} past classes to delete\n`);

    if (pastClasses.length === 0) {
      console.log("✅ No past classes found. Database is clean!\n");
      return;
    }

    // Show summary
    console.log("Classes to be deleted:");
    console.log("─".repeat(80));
    pastClasses.forEach((cls, idx) => {
      console.log(`${idx + 1}. ${cls.title}`);
      console.log(`   Status: ${cls.status} | Scheduled: ${cls.scheduledAt.toISOString()}`);
      console.log(`   Related data: ${cls._count.attendance} attendance, ${cls._count.presentations} presentations, ${cls._count.groups} groups, ${cls._count.reminders} reminders, ${cls._count.announcements} announcements, ${cls._count.forumThreads} forum threads`);
    });
    console.log("─".repeat(80));
    console.log();

    const totalAttendance = pastClasses.reduce((sum, cls) => sum + cls._count.attendance, 0);
    const totalPresentations = pastClasses.reduce((sum, cls) => sum + cls._count.presentations, 0);
    const totalGroups = pastClasses.reduce((sum, cls) => sum + cls._count.groups, 0);
    const totalReminders = pastClasses.reduce((sum, cls) => sum + cls._count.reminders, 0);
    const totalAnnouncements = pastClasses.reduce((sum, cls) => sum + cls._count.announcements, 0);
    const totalForumThreads = pastClasses.reduce((sum, cls) => sum + cls._count.forumThreads, 0);

    console.log("📈 Total related data:");
    console.log(`   - ${totalAttendance} attendance records`);
    console.log(`   - ${totalPresentations} presentations`);
    console.log(`   - ${totalGroups} class groups`);
    console.log(`   - ${totalReminders} reminders`);
    console.log(`   - ${totalAnnouncements} announcements`);
    console.log(`   - ${totalForumThreads} forum threads`);
    console.log();

    // Confirm deletion
    console.log("⚠️  This will permanently delete all past classes and related data.");
    console.log("⚠️  This action CANNOT be undone.\n");

    // Extract class IDs
    const classIds = pastClasses.map(cls => cls.id);

    console.log("🗑️  Starting deletion process...\n");

    // Delete in transaction for safety
    await prisma.$transaction(async (tx) => {
      // 1. Delete forum threads (may reference classes)
      if (totalForumThreads > 0) {
        const deletedThreads = await tx.forumThread.deleteMany({
          where: { liveClassId: { in: classIds } }
        });
        console.log(`✅ Deleted ${deletedThreads.count} forum threads`);
      }

      // 2. Delete announcements (may reference classes)
      if (totalAnnouncements > 0) {
        const deletedAnnouncements = await tx.announcement.deleteMany({
          where: { liveClassId: { in: classIds } }
        });
        console.log(`✅ Deleted ${deletedAnnouncements.count} announcements`);
      }

      // 3. Delete group work submissions (references both group and liveClass)
      const deletedGroupWork = await tx.groupWorkSubmission.deleteMany({
        where: { liveClassId: { in: classIds } }
      });
      console.log(`✅ Deleted ${deletedGroupWork.count} group work submissions`);

      // 4. Delete class group members (foreign key to groups)
      const deletedGroupMembers = await tx.classGroupMember.deleteMany({
        where: { group: { liveClassId: { in: classIds } } }
      });
      console.log(`✅ Deleted ${deletedGroupMembers.count} group members`);

      // 5. Delete class groups (CASCADE will handle remaining references)
      if (totalGroups > 0) {
        const deletedGroups = await tx.classGroup.deleteMany({
          where: { liveClassId: { in: classIds } }
        });
        console.log(`✅ Deleted ${deletedGroups.count} class groups`);
      }

      // 6. Delete presentations (CASCADE should handle this, but explicit is safer)
      if (totalPresentations > 0) {
        const deletedPresentations = await tx.classPresentation.deleteMany({
          where: { liveClassId: { in: classIds } }
        });
        console.log(`✅ Deleted ${deletedPresentations.count} presentations`);
      }

      // 7. Delete reminders (CASCADE should handle this)
      if (totalReminders > 0) {
        const deletedReminders = await tx.liveClassReminder.deleteMany({
          where: { liveClassId: { in: classIds } }
        });
        console.log(`✅ Deleted ${deletedReminders.count} reminders`);
      }

      // 8. Delete attendance records (CASCADE should handle this)
      if (totalAttendance > 0) {
        const deletedAttendance = await tx.attendance.deleteMany({
          where: { liveClassId: { in: classIds } }
        });
        console.log(`✅ Deleted ${deletedAttendance.count} attendance records`);
      }

      // 9. Finally, delete the live classes themselves
      const deletedClasses = await tx.liveClass.deleteMany({
        where: { id: { in: classIds } }
      });
      console.log(`✅ Deleted ${deletedClasses.count} live classes`);
    });

    console.log("\n🎉 Successfully cleaned up all past classes and related data!");
    console.log("✨ Your database now contains only upcoming classes.\n");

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
