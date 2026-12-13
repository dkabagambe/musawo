#!/usr/bin/env tsx
/**
 * Update timetable with official MTC SCHOOL PROGRAM schedule
 * Based on: docs/MTC SCHOOL PROGRAM plus timetables.pdf
 * Creates classes for Theory Block 1: December 7-23, 2026
 */

import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("📅 Updating timetable with official MTC School Program...\n");

  // Get courses
  const bhcCourse = await prisma.course.findFirst({
    where: { courseCode: "BHC" },
    include: { blocks: { orderBy: { order: "asc" } } },
  });

  const mhcCourse = await prisma.course.findFirst({
    where: { courseCode: "MHC" },
    include: { blocks: { orderBy: { order: "asc" } } },
  });

  if (!bhcCourse || !mhcCourse) {
    console.error("❌ Courses not found. Make sure BHC and MHC courses exist.");
    process.exit(1);
  }

  // Get instructors
  const msAngella = await prisma.user.findFirst({
    where: { email: "tutor1@mtc.ac.ug" }, // Angella Namwanje
  });

  const msShanitah = await prisma.user.findFirst({
    where: { email: "shanitah.tutor@mtc.ac.ug" }, // Nankya Shanita
  });

  const drJoel = await prisma.user.findFirst({
    where: { email: "tutor@mtc.ac.ug" }, // Mirembe Joel
  });

  const drMathias = await prisma.user.findFirst({
    where: { email: "mathias.tutor@mtc.ac.ug" }, // Mathias Senyondo
  });

  if (!msAngella || !msShanitah || !drJoel || !drMathias) {
    console.error("❌ Instructors not found");
    process.exit(1);
  }

  // Delete existing classes
  await prisma.liveClass.deleteMany({});
  console.log("🗑️  Cleared existing timetable\n");

  // Theory Block 1: Mon Dec 7 - Wed Dec 23, 2026
  const startDate = new Date(2026, 11, 7); // Dec 7, 2026
  const endDate = new Date(2026, 11, 23); // Dec 23, 2026

  let created = 0;

  // BASIC HOME CARE TIMETABLE (Monday to Friday)
  // Monday: 08:00-10:00, 11:00-13:00, 14:00-16:00
  // Tuesday: 08:00-10:00, 11:00-13:00, 14:00-16:00
  // Wednesday: 08:00-10:00, 11:00-13:00, 14:00-16:00
  // Thursday: 11:00-13:00, 14:00-16:00
  // Friday: 11:00-13:00, 14:00-16:00

  const bhcSchedule = [
    // Monday
    { day: 1, time: "08:00", duration: 120, title: "Basics of Home-Based Care (HBC 103)", tutor: msAngella, venue: "Physical" },
    { day: 1, time: "11:00", duration: 120, title: "First Aid and Emergency Care (HBC 104)", tutor: msAngella, venue: "Physical" },
    { day: 1, time: "14:00", duration: 120, title: "Personal, Family and Community Health (HBC 107)", tutor: msShanitah, venue: "Online" },
    
    // Tuesday
    { day: 2, time: "08:00", duration: 120, title: "Nutrition, Feeding and Hydration Support (HBC 105)", tutor: msAngella, venue: "Physical" },
    { day: 2, time: "11:00", duration: 120, title: "Basic Human Body Structure and Function (HBC 102)", tutor: drJoel, venue: "Online" },
    { day: 2, time: "14:00", duration: 120, title: "Introduction to Home-Based Care (HBC 101)", tutor: msShanitah, venue: "Online" },
    
    // Wednesday
    { day: 3, time: "08:00", duration: 120, title: "Care of Older Persons, Chronic Illness (HBC 106)", tutor: msAngella, venue: "Physical" },
    { day: 3, time: "11:00", duration: 120, title: "Practical Home-Based Care Skills (HBC 108)", tutor: msAngella, venue: "Physical" },
    
    // Thursday
    { day: 4, time: "11:00", duration: 120, title: "Practical Home-Based Care Skills (HBC 108)", tutor: msAngella, venue: "Physical" },
  ];

  // Generate BHC classes for all weekdays in Theory Block 1
  for (let d = new Date(startDate); d <= endDate; d.setDate(d.getDate() + 1)) {
    const dayOfWeek = d.getDay(); // 0=Sunday, 1=Monday, etc.
    
    // Skip weekends
    if (dayOfWeek === 0 || dayOfWeek === 6) continue;

    for (const session of bhcSchedule) {
      if (session.day === dayOfWeek) {
        const [hours, minutes] = session.time.split(":");
        const scheduledAt = new Date(d);
        scheduledAt.setHours(parseInt(hours), parseInt(minutes), 0, 0);

        await prisma.liveClass.create({
          data: {
            title: session.title,
            courseId: bhcCourse.id,
            blockId: bhcCourse.blocks[0]?.id || null,
            tutorId: session.tutor.id,
            scheduledAt,
            durationMin: session.duration,
            venue: session.venue,
            joinUrl: session.venue === "Online" ? "https://zoom.us/j/mtc-class" : "",
            status: "SCHEDULED",
          },
        });
        created++;
      }
    }
  }

  // MEDICAL HOME CARE TIMETABLE (Saturday & Sunday)
  const mhcSchedule = [
    // Saturday
    { day: 6, time: "08:00", duration: 120, title: "Home-Based Care Practice, Assessment (HBC 201)", tutor: msShanitah, venue: "Physical" },
    { day: 6, time: "11:00", duration: 120, title: "Stroke, Immobility and Rehabilitation (HBC 203)", tutor: drMathias, venue: "Physical" },
    { day: 6, time: "14:00", duration: 120, title: "Care of Older Persons, Dementia (HBC 202)", tutor: drJoel, venue: "Physical" },
    { day: 6, time: "16:00", duration: 120, title: "Palliative and End-of-Life Care (HBC 206)", tutor: drMathias, venue: "Physical" },
    
    // Sunday
    { day: 0, time: "08:00", duration: 120, title: "Introduction to Home-Based Care (HBC 101)", tutor: msShanitah, venue: "Physical" },
    { day: 0, time: "11:00", duration: 120, title: "Medication Safety, Basic Life Support (HBC 207)", tutor: msShanitah, venue: "Online" },
    { day: 0, time: "14:00", duration: 120, title: "Chronic Disease Management at Home (HBC 204)", tutor: msShanitah, venue: "Online" },
    { day: 0, time: "16:00", duration: 120, title: "Family Teaching and Service Management (HBC 208)", tutor: msShanitah, venue: "Physical" },
  ];

  // Generate MHC classes for all weekends in Theory Block 1
  for (let d = new Date(startDate); d <= endDate; d.setDate(d.getDate() + 1)) {
    const dayOfWeek = d.getDay();
    
    // Only weekends
    if (dayOfWeek !== 0 && dayOfWeek !== 6) continue;

    for (const session of mhcSchedule) {
      if (session.day === dayOfWeek) {
        const [hours, minutes] = session.time.split(":");
        const scheduledAt = new Date(d);
        scheduledAt.setHours(parseInt(hours), parseInt(minutes), 0, 0);

        await prisma.liveClass.create({
          data: {
            title: session.title,
            courseId: mhcCourse.id,
            blockId: mhcCourse.blocks[0]?.id || null,
            tutorId: session.tutor.id,
            scheduledAt,
            durationMin: session.duration,
            venue: session.venue,
            joinUrl: session.venue === "Online" ? "https://zoom.us/j/mtc-class" : "",
            status: "SCHEDULED",
          },
        });
        created++;
      }
    }
  }

  console.log(`\n📊 Summary:`);
  console.log(`   Created: ${created} classes`);
  console.log(`   Period: Dec 7-23, 2026 (Theory Block 1)`);
  console.log(`   Courses: Basic Home Care (Mon-Fri), Medical Home Care (Sat-Sun)`);
  console.log(`\n✅ Timetable updated with official MTC School Program!`);

  await prisma.$disconnect();
}

main().catch((e) => {
  console.error("❌ Error:", e);
  process.exit(1);
});
