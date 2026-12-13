#!/usr/bin/env tsx
/**
 * Check what timetable/live class data exists
 */

import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("🔍 Checking timetable data...\n");

  // Get all live classes
  const allClasses = await prisma.liveClass.findMany({
    orderBy: { scheduledAt: "asc" },
    include: {
      course: {
        select: {
          title: true,
          courseCode: true,
        },
      },
      block: {
        select: {
          title: true,
          order: true,
        },
      },
      tutor: {
        select: {
          name: true,
        },
      },
    },
  });

  console.log(`📊 Total live classes: ${allClasses.length}\n`);

  if (allClasses.length === 0) {
    console.log("⚠️  No live classes found in the database!");
    console.log("   The timetable page will show 'No classes scheduled'");
    return;
  }

  // Group by status
  const byStatus = {
    SCHEDULED: allClasses.filter(c => c.status === "SCHEDULED"),
    LIVE: allClasses.filter(c => c.status === "LIVE"),
    COMPLETED: allClasses.filter(c => c.status === "COMPLETED"),
    CANCELLED: allClasses.filter(c => c.status === "CANCELLED"),
  };

  console.log("By Status:");
  console.log(`   SCHEDULED: ${byStatus.SCHEDULED.length}`);
  console.log(`   LIVE: ${byStatus.LIVE.length}`);
  console.log(`   COMPLETED: ${byStatus.COMPLETED.length}`);
  console.log(`   CANCELLED: ${byStatus.CANCELLED.length}\n`);

  // Check date ranges
  const now = new Date();
  const next14Days = new Date();
  next14Days.setDate(next14Days.getDate() + 14);

  const upcoming = allClasses.filter(c => 
    new Date(c.scheduledAt) >= now && 
    new Date(c.scheduledAt) <= next14Days &&
    (c.status === "SCHEDULED" || c.status === "LIVE")
  );

  console.log("Date Ranges:");
  console.log(`   Upcoming (next 14 days): ${upcoming.length}`);
  console.log(`   Past classes: ${allClasses.filter(c => new Date(c.scheduledAt) < now).length}`);
  console.log(`   Future (beyond 14 days): ${allClasses.filter(c => new Date(c.scheduledAt) > next14Days).length}\n`);

  // Show sample classes
  if (upcoming.length > 0) {
    console.log("📅 Sample upcoming classes (what admin will see):\n");
    upcoming.slice(0, 5).forEach(cls => {
      console.log(`   ${new Date(cls.scheduledAt).toLocaleString("en-UG")}`);
      console.log(`   ${cls.course.courseCode} - ${cls.title}`);
      console.log(`   Tutor: ${cls.tutor.name}`);
      console.log(`   Status: ${cls.status}`);
      console.log();
    });
  } else {
    console.log("⚠️  No upcoming classes in the next 14 days!");
    console.log("   This is why the admin sees an empty timetable.\n");
    
    // Show when the nearest class is
    const future = allClasses.filter(c => new Date(c.scheduledAt) > now);
    if (future.length > 0) {
      const nearest = future[0];
      console.log("   Nearest scheduled class:");
      console.log(`   ${new Date(nearest.scheduledAt).toLocaleString("en-UG")}`);
      console.log(`   ${nearest.course.courseCode} - ${nearest.title}`);
    }
  }

  await prisma.$disconnect();
}

main().catch((e) => {
  console.error("❌ Error:", e);
  process.exit(1);
});
