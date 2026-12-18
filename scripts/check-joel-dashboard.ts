import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  // Find Joel's account
  const joel = await prisma.user.findFirst({
    where: { email: "tutor@mtc.ac.ug" },
    select: { id: true, name: true, email: true, role: true },
  });

  if (!joel) {
    console.log("Joel not found");
    return;
  }

  console.log("\n=== JOEL'S ACCOUNT ===");
  console.log(joel);

  // Find Angella's account
  const angella = await prisma.user.findFirst({
    where: { email: "tutor1@mtc.ac.ug" },
    select: { id: true, name: true, email: true, role: true },
  });

  if (angella) {
    console.log("\n=== ANGELLA'S ACCOUNT ===");
    console.log(angella);
  }

  // Check Joel's dashboard widget preferences
  const joelPrefs = await prisma.dashboardWidgetPreference.findMany({
    where: { userId: joel.id },
    orderBy: [{ tab: "asc" }, { position: "asc" }],
  });

  console.log(`\n=== JOEL'S DASHBOARD PREFERENCES (${joelPrefs.length}) ===`);
  if (joelPrefs.length > 0) {
    joelPrefs.forEach((pref) => {
      console.log(
        `  ${pref.tab.padEnd(15)} | ${pref.widgetId.padEnd(30)} | col:${pref.column} pos:${pref.position} visible:${pref.visible}`
      );
    });
  } else {
    console.log("  (using defaults)");
  }

  // Check Angella's dashboard widget preferences
  if (angella) {
    const angellaPrefs = await prisma.dashboardWidgetPreference.findMany({
      where: { userId: angella.id },
      orderBy: [{ tab: "asc" }, { position: "asc" }],
    });

    console.log(`\n=== ANGELLA'S DASHBOARD PREFERENCES (${angellaPrefs.length}) ===`);
    if (angellaPrefs.length > 0) {
      angellaPrefs.forEach((pref) => {
        console.log(
          `  ${pref.tab.padEnd(15)} | ${pref.widgetId.padEnd(30)} | col:${pref.column} pos:${pref.position} visible:${pref.visible}`
        );
      });
    } else {
      console.log("  (using defaults)");
    }
  }

  // Check Joel's courses
  const joelCourses = await prisma.course.findMany({
    where: {
      OR: [
        { tutorId: joel.id },
        { coTutors: { some: { tutorId: joel.id } } },
      ],
    },
    select: {
      id: true,
      title: true,
      courseCode: true,
      status: true,
    },
  });

  console.log(`\n=== JOEL'S COURSES (${joelCourses.length}) ===`);
  joelCourses.forEach((course) => {
    console.log(`  ${course.courseCode}: ${course.title} (${course.status})`);
  });

  // Check Angella's courses
  if (angella) {
    const angellaCourses = await prisma.course.findMany({
      where: {
        OR: [
          { tutorId: angella.id },
          { coTutors: { some: { tutorId: angella.id } } },
        ],
      },
      select: {
        id: true,
        title: true,
        courseCode: true,
        status: true,
      },
    });

    console.log(`\n=== ANGELLA'S COURSES (${angellaCourses.length}) ===`);
    angellaCourses.forEach((course) => {
      console.log(`  ${course.courseCode}: ${course.title} (${course.status})`);
    });
  }

  // Check Joel's upcoming classes
  const now = new Date();
  const startOfDay = new Date(now);
  startOfDay.setHours(0, 0, 0, 0);
  const endOfWeek = new Date(now);
  endOfWeek.setDate(endOfWeek.getDate() + 7);

  const joelClasses = await prisma.liveClass.findMany({
    where: {
      course: {
        OR: [
          { tutorId: joel.id },
          { coTutors: { some: { tutorId: joel.id } } },
        ],
      },
      scheduledAt: { gte: startOfDay, lte: endOfWeek },
    },
    orderBy: { scheduledAt: "asc" },
    take: 10,
    select: {
      id: true,
      title: true,
      scheduledAt: true,
      status: true,
      course: { select: { title: true } },
    },
  });

  console.log(`\n=== JOEL'S UPCOMING CLASSES (${joelClasses.length}) ===`);
  if (joelClasses.length > 0) {
    joelClasses.forEach((cls) => {
      console.log(`  ${cls.scheduledAt.toISOString()} - ${cls.title} (${cls.status})`);
      console.log(`    Course: ${cls.course.title}`);
    });
  } else {
    console.log("  (no classes scheduled)");
  }

  // Check Angella's upcoming classes
  if (angella) {
    const angellaClasses = await prisma.liveClass.findMany({
      where: {
        course: {
          OR: [
            { tutorId: angella.id },
            { coTutors: { some: { tutorId: angella.id } } },
          ],
        },
        scheduledAt: { gte: startOfDay, lte: endOfWeek },
      },
      orderBy: { scheduledAt: "asc" },
      take: 10,
      select: {
        id: true,
        title: true,
        scheduledAt: true,
        status: true,
        course: { select: { title: true } },
      },
    });

    console.log(`\n=== ANGELLA'S UPCOMING CLASSES (${angellaClasses.length}) ===`);
    if (angellaClasses.length > 0) {
      angellaClasses.forEach((cls) => {
        console.log(`  ${cls.scheduledAt.toISOString()} - ${cls.title} (${cls.status})`);
        console.log(`    Course: ${cls.course.title}`);
      });
    } else {
      console.log("  (no classes scheduled)");
    }
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
