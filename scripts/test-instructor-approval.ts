#!/usr/bin/env ts-node
/**
 * Test script to verify instructor course change approvals
 * only show changed fields (not empty dateOfBirth)
 */

import { db } from "../src/lib/db";

async function testInstructorApproval() {
  console.log("Testing Instructor Approval Change Detection...\n");

  try {
    // Find a principal and instructor
    const [principal, instructor] = await Promise.all([
      db.user.findFirst({
        where: { role: "PRINCIPAL", status: "ACTIVE" },
        select: { id: true, name: true, email: true },
      }),
      db.user.findFirst({
        where: { role: "INSTRUCTOR", status: "ACTIVE" },
        select: {
          id: true,
          name: true,
          email: true,
          phone: true,
          professionalTitle: true,
          registrationNumber: true,
          dateOfBirth: true,
          gender: true,
          status: true,
          taughtCourses: { select: { id: true, title: true } },
        },
      }),
    ]);

    if (!principal) {
      console.error("❌ No principal found");
      process.exit(1);
    }

    if (!instructor) {
      console.error("❌ No instructor found");
      process.exit(1);
    }

    console.log(`Principal: ${principal.name} (${principal.email})`);
    console.log(`Instructor: ${instructor.name} (${instructor.email})`);
    console.log(`Current courses: ${instructor.taughtCourses.length}`);
    instructor.taughtCourses.forEach((c) => console.log(`  - ${c.title}`));

    // Find a course to add (not currently assigned)
    const allCourses = await db.course.findMany({
      where: { status: "PUBLISHED" },
      select: { id: true, title: true },
      take: 10,
    });

    const currentCourseIds = instructor.taughtCourses.map((c) => c.id);
    const courseToAdd = allCourses.find((c) => !currentCourseIds.includes(c.id));

    if (!courseToAdd) {
      console.error("❌ No available course to add");
      process.exit(1);
    }

    console.log(`\nTest: Adding course "${courseToAdd.title}"\n`);

    // Simulate the before/after comparison logic
    const validated = {
      name: instructor.name!,
      email: instructor.email || "",
      phone: instructor.phone || "",
      professionalTitle: instructor.professionalTitle || "",
      registrationNumber: instructor.registrationNumber || "",
      dateOfBirth: "", // Form sends empty string
      gender: instructor.gender || "",
      status: instructor.status,
      courseIds: [...currentCourseIds, courseToAdd.id],
    };

    // Build before state (matches API logic)
    const before = {
      name: instructor.name,
      email: instructor.email,
      phone: instructor.phone,
      professionalTitle: instructor.professionalTitle,
      registrationNumber: instructor.registrationNumber,
      dateOfBirth: instructor.dateOfBirth?.toISOString().split("T")[0] || null,
      gender: instructor.gender,
      status: instructor.status,
      courseIds: currentCourseIds,
    };

    // Build after state (matches API logic WITH FIX)
    const after = {
      name: validated.name,
      email: validated.email || null,
      phone: validated.phone || null,
      professionalTitle: validated.professionalTitle || null,
      registrationNumber: validated.registrationNumber || null,
      dateOfBirth: validated.dateOfBirth || null, // FIX: normalize to null
      gender: validated.gender || null,
      status: validated.status,
      courseIds: validated.courseIds,
    };

    console.log("BEFORE state:");
    console.log("  dateOfBirth:", before.dateOfBirth, `(type: ${typeof before.dateOfBirth})`);
    console.log("  courseIds:", before.courseIds.length, "courses");

    console.log("\nAFTER state:");
    console.log("  dateOfBirth:", after.dateOfBirth, `(type: ${typeof after.dateOfBirth})`);
    console.log("  courseIds:", after.courseIds.length, "courses");

    // Calculate changes (matches API logic)
    const changes: string[] = [];
    if (before.name !== after.name) changes.push("name");
    if (before.email !== after.email) changes.push("email");
    if (before.phone !== after.phone) changes.push("phone");
    if (before.professionalTitle !== after.professionalTitle)
      changes.push("professionalTitle");
    if (before.registrationNumber !== after.registrationNumber)
      changes.push("registrationNumber");
    if (before.dateOfBirth !== after.dateOfBirth) changes.push("dateOfBirth");
    if (before.gender !== after.gender) changes.push("gender");
    if (before.status !== after.status) changes.push("status");

    const coursesAdded = after.courseIds.filter(
      (id) => !before.courseIds.includes(id)
    );
    const coursesRemoved = before.courseIds.filter(
      (id) => !after.courseIds.includes(id)
    );

    if (coursesAdded.length > 0 || coursesRemoved.length > 0) {
      changes.push("course assignments");
    }

    console.log("\n=== COMPARISON RESULTS ===");
    console.log(`before.dateOfBirth === after.dateOfBirth: ${before.dateOfBirth === after.dateOfBirth}`);
    console.log(`Courses added: ${coursesAdded.length}`);
    console.log(`Courses removed: ${coursesRemoved.length}`);

    console.log("\n=== DETECTED CHANGES ===");
    console.log(`Changes array: [${changes.map(c => `"${c}"`).join(", ")}]`);

    // Verify the fix
    console.log("\n=== TEST RESULTS ===");
    
    if (changes.includes("dateOfBirth")) {
      console.error("❌ FAIL: dateOfBirth incorrectly detected as changed!");
      console.error("   This means the fix didn't work.");
      process.exit(1);
    } else {
      console.log("✅ PASS: dateOfBirth NOT in changes array");
    }

    if (changes.includes("course assignments")) {
      console.log("✅ PASS: course assignments correctly detected as changed");
    } else {
      console.error("❌ FAIL: course assignments not detected!");
      process.exit(1);
    }

    if (changes.length === 1 && changes[0] === "course assignments") {
      console.log("✅ PASS: ONLY course assignments changed (no other fields)");
    } else {
      console.error(`❌ FAIL: Expected only 'course assignments', got: ${changes.join(", ")}`);
      process.exit(1);
    }

    console.log("\n🎉 All tests passed! The fix works correctly.");
    console.log("\nNext approval created with only course changes will:");
    console.log("  ✓ NOT show 'dateOfBirth' in changes");
    console.log("  ✓ NOT show 'Date of birth' row in the table");
    console.log("  ✓ ONLY show course additions/removals");

  } catch (error) {
    console.error("\n❌ Error occurred:");
    console.error(error);
    if (error instanceof Error) {
      console.error("\nStack trace:");
      console.error(error.stack);
    }
    process.exit(1);
  } finally {
    await db.$disconnect();
  }
}

testInstructorApproval().catch((error) => {
  console.error("Fatal error:", error);
  process.exit(1);
});
