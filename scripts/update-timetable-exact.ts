#!/usr/bin/env tsx
/**
 * Update timetable with EXACT schedule as submitted
 * This Week: Mon Dec 16, Tue Dec 17, Wed Dec 18
 * Next Week: Fri Dec 20, Sat Dec 21, Sun Dec 22
 */

import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("📅 Updating timetable with exact schedule...\n");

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
    console.error("❌ Courses not found");
    process.exit(1);
  }

  // Get instructors
  const msAngella = await prisma.user.findFirst({
    where: { email: "tutor1@mtc.ac.ug" },
  });

  const msShanitah = await prisma.user.findFirst({
    where: { email: "shanitah.tutor@mtc.ac.ug" },
  });

  const drJoel = await prisma.user.findFirst({
    where: { email: "tutor@mtc.ac.ug" },
  });

  const drMathias = await prisma.user.findFirst({
    where: { email: "mathias.tutor@mtc.ac.ug" },
  });

  if (!msAngella || !msShanitah || !drJoel || !drMathias) {
    console.error("❌ Instructors not found");
    process.exit(1);
  }

  // Delete existing classes
  await prisma.liveClass.deleteMany({});
  console.log("🗑️  Cleared existing timetable\n");

  let created = 0;

  // THIS WEEK: Monday Dec 16, 2026
  const classes = [
    // MONDAY, December 16, 2026
    {
      date: new Date(2026, 11, 16, 8, 0),
      title: "Basics of Home-Based Care (Personal and Basic Nursing Care) (BHC 103)",
      tutor: msAngella,
      course: bhcCourse,
      venue: "Physical",
      duration: 120,
    },
    {
      date: new Date(2026, 11, 16, 11, 0),
      title: "First Aid and Emergency Care (BHC 104)",
      tutor: msAngella,
      course: bhcCourse,
      venue: "Physical",
      duration: 120,
    },
    {
      date: new Date(2026, 11, 16, 14, 0),
      title: "Basic Human Body Structure and Function (BHC 102)",
      tutor: drJoel,
      course: bhcCourse,
      venue: "Online",
      duration: 120,
    },

    // TUESDAY, December 17, 2026
    {
      date: new Date(2026, 11, 17, 8, 0),
      title: "Nutrition, Feeding and Hydration Support (BHC 105)",
      tutor: msAngella,
      course: bhcCourse,
      venue: "Physical",
      duration: 120,
    },
    {
      date: new Date(2026, 11, 17, 11, 0),
      title: "Practical Home-Based Care Skills (Integration and Assessment) (BHC 108)",
      tutor: msAngella,
      course: bhcCourse,
      venue: "Physical",
      duration: 120,
    },
    {
      date: new Date(2026, 11, 17, 14, 0),
      title: "Personal, Family and Community Health (BHC 107)",
      tutor: msShanitah,
      course: bhcCourse,
      venue: "Online",
      duration: 120,
    },

    // WEDNESDAY, December 18, 2026
    {
      date: new Date(2026, 11, 18, 8, 0),
      title: "Care of Older Persons, Chronic Illness, Disability and End of Life (BHC 106)",
      tutor: msAngella,
      course: bhcCourse,
      venue: "Physical",
      duration: 120,
    },
    {
      date: new Date(2026, 11, 18, 14, 0),
      title: "Introduction to Home-Based Care, Ethics, Communication and Safeguarding (BHC 101)",
      tutor: msShanitah,
      course: bhcCourse,
      venue: "Online",
      duration: 120,
    },

    // NEXT WEEK: Friday Dec 20, 2026
    {
      date: new Date(2026, 11, 20, 14, 0),
      title: "Medication Safety, Basic Life Support and Home Emergencies (BHC 207)",
      tutor: msShanitah,
      course: mhcCourse,
      venue: "Online",
      duration: 120,
    },
    {
      date: new Date(2026, 11, 20, 16, 0),
      title: "Family Teaching, Supervision and Home-Care Service Management (BHC 208)",
      tutor: msShanitah,
      course: mhcCourse,
      venue: "Online",
      duration: 120,
    },

    // SATURDAY, December 21, 2026
    {
      date: new Date(2026, 11, 21, 8, 0),
      title: "Home-Based Care Practice, Assessment and Care Planning (BHC 201)",
      tutor: msShanitah,
      course: mhcCourse,
      venue: "Physical",
      duration: 120,
    },
    {
      date: new Date(2026, 11, 21, 11, 0),
      title: "Introduction to Home-Based Care, Ethics, Communication and Safeguarding (BHC 101)",
      tutor: msShanitah,
      course: mhcCourse,
      venue: "Physical",
      duration: 120,
    },
    {
      date: new Date(2026, 11, 21, 14, 0),
      title: "Care of Older Persons, Dementia and Mental Health at Home (BHC 202)",
      tutor: drJoel,
      course: mhcCourse,
      venue: "Physical",
      duration: 120,
    },

    // SUNDAY, December 22, 2026
    {
      date: new Date(2026, 11, 22, 8, 0),
      title: "Stroke, Immobility and Rehabilitation at Home (BHC 203)",
      tutor: drMathias,
      course: mhcCourse,
      venue: "Physical",
      duration: 120,
    },
    {
      date: new Date(2026, 11, 22, 11, 0),
      title: "Chronic Disease Management at Home (BHC 204)",
      tutor: drMathias,
      course: mhcCourse,
      venue: "Physical",
      duration: 120,
    },
    {
      date: new Date(2026, 11, 22, 14, 0),
      title: "Palliative and End-of-Life Care at Home (BHC 206)",
      tutor: msShanitah,
      course: mhcCourse,
      venue: "Physical",
      duration: 120,
    },
  ];

  // Create all classes
  for (const cls of classes) {
    await prisma.liveClass.create({
      data: {
        title: cls.title,
        courseId: cls.course.id,
        blockId: cls.course.blocks[0]?.id || null,
        tutorId: cls.tutor.id,
        scheduledAt: cls.date,
        durationMin: cls.duration,
        venue: cls.venue,
        joinUrl: cls.venue === "Online" ? "https://zoom.us/j/mtc-class" : "",
        status: "SCHEDULED",
      },
    });
    created++;
    const dateStr = cls.date.toLocaleDateString("en-UG", {
      weekday: "short",
      day: "numeric",
      month: "short",
    });
    console.log(`✅ ${dateStr} ${cls.date.getHours()}:00 - ${cls.title.substring(0, 50)}...`);
  }

  console.log(`\n📊 Summary:`);
  console.log(`   Created: ${created} classes`);
  console.log(`   This Week: Mon 16, Tue 17, Wed 18 Dec (8 classes)`);
  console.log(`   Next Week: Fri 20, Sat 21, Sun 22 Dec (8 classes)`);
  console.log(`\n✅ Exact timetable updated!`);

  await prisma.$disconnect();
}

main().catch((e) => {
  console.error("❌ Error:", e);
  process.exit(1);
});
