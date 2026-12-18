import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("\n=== COMPREHENSIVE DASHBOARD DIAGNOSTIC ===\n");

  // Get all tutors
  const tutors = await prisma.user.findMany({
    where: { role: "INSTRUCTOR" },
    select: {
      id: true,
      name: true,
      email: true,
      createdAt: true,
    },
    orderBy: { createdAt: "asc" },
  });

  console.log(`Found ${tutors.length} tutors:\n`);

  for (const tutor of tutors) {
    console.log(`\n${"=".repeat(80)}`);
    console.log(`TUTOR: ${tutor.name} (${tutor.email})`);
    console.log(`Created: ${tutor.createdAt.toISOString()}`);
    console.log(`${"=".repeat(80)}\n`);

    // Check dashboard preferences
    const prefs = await prisma.dashboardWidgetPreference.findMany({
      where: { userId: tutor.id },
      orderBy: [{ tab: "asc" }, { position: "asc" }],
    });

    console.log(`Dashboard Preferences: ${prefs.length}`);
    if (prefs.length > 0) {
      console.log("  Custom layout detected:");
      prefs.forEach((p) => {
        console.log(
          `    ${p.tab.padEnd(15)} | ${p.widgetId.padEnd(30)} | col:${p.column} pos:${p.position} visible:${p.visible}`
        );
      });
    } else {
      console.log("  Using default layout ✓");
    }

    // Check courses
    const courses = await prisma.course.findMany({
      where: {
        OR: [
          { tutorId: tutor.id },
          { coTutors: { some: { tutorId: tutor.id } } },
        ],
      },
      select: {
        id: true,
        title: true,
        courseCode: true,
        status: true,
      },
    });

    console.log(`\nCourses: ${courses.length}`);
    courses.forEach((c) => {
      console.log(`  - ${c.courseCode}: ${c.title} (${c.status})`);
    });

    // Check upcoming classes (this week)
    const now = new Date();
    const startOfDay = new Date(now);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfWeek = new Date(now);
    endOfWeek.setDate(endOfWeek.getDate() + 7);

    const classes = await prisma.liveClass.findMany({
      where: {
        course: {
          OR: [
            { tutorId: tutor.id },
            { coTutors: { some: { tutorId: tutor.id } } },
          ],
        },
        scheduledAt: { gte: startOfDay, lte: endOfWeek },
      },
      orderBy: { scheduledAt: "asc" },
      select: {
        id: true,
        title: true,
        scheduledAt: true,
        status: true,
        durationMin: true,
        course: { select: { title: true, courseCode: true } },
      },
    });

    console.log(`\nUpcoming Classes (next 7 days): ${classes.length}`);
    if (classes.length > 0) {
      classes.forEach((cls, idx) => {
        const date = new Date(cls.scheduledAt);
        console.log(
          `  ${idx + 1}. ${date.toLocaleDateString()} ${date.toLocaleTimeString()} - ${cls.title}`
        );
        console.log(`     Course: ${cls.course.courseCode} - ${cls.course.title}`);
        console.log(`     Status: ${cls.status}, Duration: ${cls.durationMin} min`);
      });

      // Check for potential issues
      console.log("\n  Analysis:");
      
      // Check for very long titles
      const longTitles = classes.filter((c) => c.title.length > 80);
      if (longTitles.length > 0) {
        console.log(`    ⚠️  ${longTitles.length} classes with very long titles (>80 chars)`);
        longTitles.forEach((c) => {
          console.log(`       - "${c.title}" (${c.title.length} chars)`);
        });
      }

      // Check for many classes on same day
      const classByDay = classes.reduce((acc, cls) => {
        const day = new Date(cls.scheduledAt).toLocaleDateString();
        acc[day] = (acc[day] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);

      const busyDays = Object.entries(classByDay).filter(([_, count]) => count > 3);
      if (busyDays.length > 0) {
        console.log(`    ℹ️  Busy days with 4+ classes:`);
        busyDays.forEach(([day, count]) => {
          console.log(`       - ${day}: ${count} classes`);
        });
      }

      if (classes.length > 10) {
        console.log(`    ⚠️  High class count: ${classes.length} classes this week`);
      }
    }

    // Check students
    const studentCount = await prisma.enrolment.count({
      where: {
        course: {
          OR: [
            { tutorId: tutor.id },
            { coTutors: { some: { tutorId: tutor.id } } },
          ],
        },
        status: "ACTIVE",
      },
    });

    console.log(`\nActive Students: ${studentCount}`);

    // Check for any anomalies
    console.log("\nData Health Check:");
    
    // Check for null/undefined values that might break rendering
    const classesWithIssues = classes.filter(
      (c) => !c.title || !c.course.title || !c.scheduledAt
    );
    
    if (classesWithIssues.length > 0) {
      console.log(`  ❌ ${classesWithIssues.length} classes with missing required data`);
      classesWithIssues.forEach((c) => {
        console.log(`     Class ID: ${c.id}`);
        if (!c.title) console.log(`       - Missing title`);
        if (!c.course.title) console.log(`       - Missing course title`);
        if (!c.scheduledAt) console.log(`       - Missing scheduled date`);
      });
    } else {
      console.log(`  ✓ All classes have required data`);
    }

    // Summary
    console.log("\nSummary:");
    console.log(`  Courses: ${courses.length}`);
    console.log(`  Classes this week: ${classes.length}`);
    console.log(`  Active students: ${studentCount}`);
    console.log(`  Dashboard preferences: ${prefs.length > 0 ? "Custom" : "Default"}`);
    
    // Calculate complexity score
    let complexityScore = 0;
    complexityScore += courses.length * 2;
    complexityScore += classes.length;
    complexityScore += prefs.length * 3;
    
    console.log(`  Complexity Score: ${complexityScore}`);
    if (complexityScore > 30) {
      console.log(`    ⚠️  High complexity - may cause layout issues`);
    } else if (complexityScore > 15) {
      console.log(`    ℹ️  Medium complexity - should work fine`);
    } else {
      console.log(`    ✓ Low complexity - optimal`);
    }
  }

  // Compare tutors
  console.log(`\n${"=".repeat(80)}`);
  console.log("COMPARISON SUMMARY");
  console.log(`${"=".repeat(80)}\n`);

  for (const tutor of tutors) {
    const courses = await prisma.course.count({
      where: {
        OR: [
          { tutorId: tutor.id },
          { coTutors: { some: { tutorId: tutor.id } } },
        ],
      },
    });

    const now = new Date();
    const startOfDay = new Date(now);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfWeek = new Date(now);
    endOfWeek.setDate(endOfWeek.getDate() + 7);

    const classes = await prisma.liveClass.count({
      where: {
        course: {
          OR: [
            { tutorId: tutor.id },
            { coTutors: { some: { tutorId: tutor.id } } },
          ],
        },
        scheduledAt: { gte: startOfDay, lte: endOfWeek },
      },
    });

    const prefs = await prisma.dashboardWidgetPreference.count({
      where: { userId: tutor.id },
    });

    console.log(
      `${tutor.name.padEnd(25)} | Courses: ${courses.toString().padStart(2)} | Classes: ${classes.toString().padStart(2)} | Prefs: ${prefs.toString().padStart(2)}`
    );
  }

  console.log("\n");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
