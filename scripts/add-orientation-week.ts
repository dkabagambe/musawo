#!/usr/bin/env tsx
/**
 * Add Orientation Week Programme to Calendar
 * November 30 - December 4, 2026
 */

import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("📅 Adding Orientation Week Programme...\n");

  // Get the principal (for overview session)
  const principal = await prisma.user.findFirst({
    where: { email: "principal@mtc.ac.ug" },
  });

  // Get administrator
  const admin = await prisma.user.findFirst({
    where: { email: "admin@mtc.ac.ug" },
  });

  // Get Dr Joel Mirembe
  const drJoel = await prisma.user.findFirst({
    where: { email: "tutor@mtc.ac.ug" },
  });

  // Get Ms Shanitah
  const msShanitah = await prisma.user.findFirst({
    where: { email: "shanitah.tutor@mtc.ac.ug" },
  });

  // Get Dr Mathius
  const drMathius = await prisma.user.findFirst({
    where: { email: "mathias.tutor@mtc.ac.ug" },
  });

  if (!admin) {
    console.error("❌ Administrator not found");
    process.exit(1);
  }

  const orientationEvents = [
    // Monday, November 30, 2026
    {
      title: "Orientation Week: Reporting Day",
      description: "Student reporting and registration day. All new students to report between 08:00am - 05:00pm.",
      eventDate: new Date(2026, 10, 30, 8, 0), // Nov 30, 08:00
      endDate: new Date(2026, 10, 30, 17, 0), // Nov 30, 17:00
      eventType: "ORIENTATION",
      isAllDay: false,
      createdById: admin.id,
    },
    
    // Tuesday, December 1, 2026
    {
      title: "Orientation Week: School Tour",
      description: "Campus tour and facilities orientation for new students. Led by Administrator.",
      eventDate: new Date(2026, 11, 1, 8, 0), // Dec 1, 08:00
      endDate: new Date(2026, 11, 1, 13, 0), // Dec 1, 13:00
      eventType: "ORIENTATION",
      isAllDay: false,
      createdById: admin.id,
    },
    
    // Wednesday, December 2, 2026
    {
      title: "Orientation Week: ICT Session",
      description: "ICT orientation covering online learning platforms, email setup, and digital tools. Led by Daniel (Administrator).",
      eventDate: new Date(2026, 11, 2, 8, 0), // Dec 2, 08:00
      endDate: new Date(2026, 11, 2, 17, 0), // Dec 2, 17:00
      eventType: "ORIENTATION",
      isAllDay: false,
      createdById: admin.id,
    },
    
    // Friday, December 4, 2026 - Main Overview Session
    {
      title: "Orientation Week: Overview of Courses",
      description: `Comprehensive course overview session:
- Why BHC (Basic Home Care) & Future Opportunities (Dr Joel Mirembe)
- Program Delivery and Teaching Modalities - Online and Physical (Ms Shanitah)
- School Rules and Welfare (Administrator)
- Ethics and Professionalism (Dr Joel Mirembe & Ms Shanitah)
- Communication Channels and Final Remarks (Dr Mathius)

Led by Principal, Directors, and Senior Faculty.`,
      eventDate: new Date(2026, 11, 4, 14, 0), // Dec 4, 14:00
      endDate: new Date(2026, 11, 4, 17, 0), // Dec 4, 17:00
      eventType: "ORIENTATION",
      isAllDay: false,
      createdById: principal?.id || admin.id,
    },
  ];

  // Create all orientation events
  let created = 0;
  for (const event of orientationEvents) {
    await prisma.calendarEvent.create({
      data: event,
    });
    created++;
    console.log(`✅ Created: ${event.title}`);
  }

  console.log(`\n📊 Summary:`);
  console.log(`   Created: ${created} orientation events`);
  console.log(`   Period: Nov 30 - Dec 4, 2026`);
  console.log(`   Type: Orientation Week Programme`);
  console.log(`\n✅ Orientation week added to calendar!`);

  await prisma.$disconnect();
}

main().catch((e) => {
  console.error("❌ Error:", e);
  process.exit(1);
});
