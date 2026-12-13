#!/usr/bin/env tsx
/**
 * Reschedule all past classes to start from next Monday
 * This will make them appear in the timetable
 */

import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("🔄 Rescheduling classes to start from next week...\n");

  // Get all classes
  const allClasses = await prisma.liveClass.findMany({
    orderBy: { scheduledAt: "asc" },
    include: {
      course: {
        select: {
          title: true,
          courseCode: true,
        },
      },
      tutor: {
        select: {
          name: true,
        },
      },
    },
  });

  if (allClasses.length === 0) {
    console.log("⚠️  No classes found!");
    return;
  }

  // Find the next Monday
  const today = new Date();
  const nextMonday = new Date(today);
  nextMonday.setDate(today.getDate() + ((1 + 7 - today.getDay()) % 7 || 7));
  nextMonday.setHours(0, 0, 0, 0);

  console.log(`📅 Today: ${today.toLocaleDateString()}`);
  console.log(`📅 Next Monday: ${nextMonday.toLocaleDateString()}\n`);

  // Calculate the time difference
  const oldestClass = new Date(allClasses[0].scheduledAt);
  const oldestMonday = new Date(oldestClass);
  oldestMonday.setDate(oldestClass.getDate() - oldestClass.getDay()); // Get Monday of that week
  oldestMonday.setHours(0, 0, 0, 0);

  const daysDiff = Math.floor((nextMonday.getTime() - oldestMonday.getTime()) / (1000 * 60 * 60 * 24));

  console.log(`⏰ Moving all classes forward by ${daysDiff} days\n`);
  console.log("Classes to reschedule:\n");

  let updated = 0;

  for (const cls of allClasses) {
    const oldDate = new Date(cls.scheduledAt);
    const newDate = new Date(oldDate);
    newDate.setDate(oldDate.getDate() + daysDiff);

    console.log(`📚 ${cls.course.courseCode} - ${cls.title}`);
    console.log(`   Tutor: ${cls.tutor.name}`);
    console.log(`   OLD: ${oldDate.toLocaleString("en-UG")}`);
    console.log(`   NEW: ${newDate.toLocaleString("en-UG")}`);

    await prisma.liveClass.update({
      where: { id: cls.id },
      data: { scheduledAt: newDate },
    });

    updated++;
    console.log(`   ✅ Updated\n`);
  }

  console.log(`\n✅ Successfully rescheduled ${updated} classes!`);
  console.log(`\nClasses now start from: ${nextMonday.toLocaleDateString()}`);

  await prisma.$disconnect();
}

main().catch((e) => {
  console.error("❌ Error:", e);
  process.exit(1);
});
