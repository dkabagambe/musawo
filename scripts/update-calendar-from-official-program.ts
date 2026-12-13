#!/usr/bin/env tsx
/**
 * Update calendar with official MTC SCHOOL PROGRAM dates
 * Based on: docs/MTC SCHOOL PROGRAM plus timetables.pdf
 * Academic Programme: 2026/2027 - November Intake
 */

import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("🗓️  Updating calendar with official MTC School Program...\n");

  // Find or create a system user for calendar events
  const systemUser = await prisma.user.findFirst({
    where: { email: "admin@mtc.ac.ug" },
  });

  if (!systemUser) {
    console.error("❌ System user (admin@mtc.ac.ug) not found");
    process.exit(1);
  }

  // Delete all existing calendar events
  await prisma.calendarEvent.deleteMany({});
  console.log("🗑️  Cleared existing calendar events\n");

  // Official MTC Academic Programme 2026/2027 - November Intake
  const events = [
    {
      title: "Orientation Week",
      description: "Welcome and orientation for new students. School tour, ICT session, program overview, and introduction to MTC.",
      eventDate: new Date(2026, 10, 30), // Nov 30, 2026
      endDate: new Date(2026, 11, 6),    // Dec 6, 2026
      eventType: "ORIENTATION",
      isAllDay: true,
    },
    {
      title: "Theory Block 1",
      description: "First theory block - classroom instruction and coursework",
      eventDate: new Date(2026, 11, 7),  // Dec 7, 2026
      endDate: new Date(2026, 11, 23),   // Dec 23, 2026
      eventType: "OTHER",
      isAllDay: true,
    },
    {
      title: "Christmas Break",
      description: "Holiday break for Christmas",
      eventDate: new Date(2026, 11, 24), // Dec 24, 2026
      endDate: new Date(2026, 11, 27),   // Dec 27, 2026
      eventType: "HOLIDAY",
      isAllDay: true,
    },
    {
      title: "Theory Block 1 (Continued)",
      description: "Continuation of Theory Block 1 after Christmas break",
      eventDate: new Date(2026, 11, 28), // Dec 28, 2026
      endDate: new Date(2026, 11, 31),   // Dec 31, 2026
      eventType: "OTHER",
      isAllDay: true,
    },
    {
      title: "Theory Block 1 (Final)",
      description: "Final phase of Theory Block 1",
      eventDate: new Date(2027, 0, 4),   // Jan 4, 2027
      endDate: new Date(2027, 0, 24),    // Jan 24, 2027
      eventType: "OTHER",
      isAllDay: true,
    },
    {
      title: "Clinical Placement",
      description: "Practical clinical placement and hands-on training",
      eventDate: new Date(2027, 0, 25),  // Jan 25, 2027
      endDate: new Date(2027, 1, 21),    // Feb 21, 2027
      eventType: "OTHER",
      isAllDay: true,
    },
    {
      title: "Post-Placement Debriefs & Revision",
      description: "Post-placement debriefs, theory review and exam revision",
      eventDate: new Date(2027, 1, 22),  // Feb 22, 2027
      endDate: new Date(2027, 1, 27),    // Feb 27, 2027
      eventType: "OTHER",
      isAllDay: true,
    },
    {
      title: "End of Semester Examinations Briefing",
      description: "Briefing session for end of semester examinations",
      eventDate: new Date(2027, 1, 28),  // Feb 28, 2027
      endDate: null,
      eventType: "OTHER",
      isAllDay: true,
    },
    {
      title: "End of Semester Examinations",
      description: "Final examinations for the semester",
      eventDate: new Date(2027, 2, 1),   // Mar 1, 2027
      endDate: new Date(2027, 2, 7),     // Mar 7, 2027
      eventType: "EXAM_PERIOD",
      isAllDay: true,
    },
    {
      title: "Marking, Results & Closure",
      description: "Exam marking, results processing, clearance and semester closure",
      eventDate: new Date(2027, 2, 8),   // Mar 8, 2027
      endDate: new Date(2027, 2, 14),    // Mar 14, 2027
      eventType: "OTHER",
      isAllDay: true,
    },
  ];

  let created = 0;

  for (const event of events) {
    await prisma.calendarEvent.create({
      data: {
        ...event,
        createdById: systemUser.id,
      },
    });

    const dateStr = event.endDate
      ? `${event.eventDate.toLocaleDateString("en-UG", { month: "short", day: "numeric" })} - ${event.endDate.toLocaleDateString("en-UG", { month: "short", day: "numeric", year: "numeric" })}`
      : event.eventDate.toLocaleDateString("en-UG", { month: "short", day: "numeric", year: "numeric" });

    console.log(`✅ ${event.title}: ${dateStr}`);
    created++;
  }

  console.log(`\n📊 Summary:`);
  console.log(`   Created: ${created} calendar events`);
  console.log(`\n✅ Calendar updated with official MTC School Program!`);
  console.log(`   Source: docs/MTC SCHOOL PROGRAM plus timetables.pdf`);

  await prisma.$disconnect();
}

main().catch((e) => {
  console.error("❌ Error:", e);
  process.exit(1);
});
