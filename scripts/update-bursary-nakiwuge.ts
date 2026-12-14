/**
 * Script to update bursary status for Nakiwuge Flavia
 * Usage: npx tsx scripts/update-bursary-nakiwuge.ts
 * 
 * Student: Nakiwuge Flavia
 * Student Number: 2026/BHC/003
 * Email: matovurichard201@gmail.com
 * Course: Certificate in Basic Home Care - November 2026
 */

import { db } from "@/lib/db";

async function updateBursary() {
  const studentEmail = "matovurichard201@gmail.com";
  const studentNumber = "2026/BHC/003";

  console.log("🔍 Finding student...");
  
  const student = await db.user.findFirst({
    where: {
      OR: [
        { email: studentEmail },
        { studentNumber: studentNumber },
      ],
    },
    include: {
      enrolments: {
        include: {
          course: { select: { title: true, courseCode: true } },
          intake: { select: { label: true } },
          payments: {
            select: {
              id: true,
              amount: true,
              status: true,
              paidAt: true,
            },
          },
        },
      },
    },
  });

  if (!student) {
    console.error("❌ Student not found");
    return;
  }

  console.log("✅ Found student:", {
    name: student.name,
    studentNumber: student.studentNumber,
    email: student.email,
    phone: student.phone,
    status: student.status,
    enrolments: student.enrolments.length,
  });

  if (student.enrolments.length === 0) {
    console.error("❌ No enrolments found for this student");
    return;
  }

  console.log("\n📚 Current Enrolments:");
  for (const enrolment of student.enrolments) {
    console.log(`\n  Course: ${enrolment.course.title}`);
    console.log(`  Code: ${enrolment.course.courseCode || "N/A"}`);
    console.log(`  Intake: ${enrolment.intake?.label || "N/A"}`);
    console.log(`  Status: ${enrolment.status}`);
    console.log(`  Total Fee: UGX ${enrolment.totalAmountUgx.toLocaleString()}`);
    console.log(`  Paid: UGX ${enrolment.paidAmountUgx.toLocaleString()}`);
    console.log(`  Discount: UGX ${enrolment.discountAmountUgx.toLocaleString()}`);
    console.log(`  Bursary Applied: ${enrolment.bursaryApplied ? "✅ YES" : "❌ NO"}`);
    console.log(`  Payments: ${enrolment.payments.length}`);
  }

  // Find BHC November 2026 enrolment
  const bhcEnrolment = student.enrolments.find(
    (e) => e.course.courseCode === "BHC" && e.intake?.label?.includes("November 2026")
  );

  if (!bhcEnrolment) {
    console.error("\n❌ Could not find BHC November 2026 enrolment");
    console.log("Available enrolments:");
    student.enrolments.forEach((e) => {
      console.log(`  - ${e.course.title} (${e.intake?.label || "No intake"})`);
    });
    return;
  }

  if (bhcEnrolment.bursaryApplied) {
    console.log("\n⚠️ Bursary is already applied for this enrolment!");
    return;
  }

  console.log("\n📝 Updating bursary status...");
  
  const updated = await db.enrolment.update({
    where: { id: bhcEnrolment.id },
    data: {
      bursaryApplied: true,
    },
  });

  console.log("✅ Bursary status updated successfully!");
  console.log("\n📊 Updated Enrolment:");
  console.log(`  Course: ${bhcEnrolment.course.title}`);
  console.log(`  Bursary Applied: ${updated.bursaryApplied ? "✅ YES" : "❌ NO"}`);
  console.log(`  Total Fee: UGX ${updated.totalAmountUgx.toLocaleString()}`);
  console.log(`  Paid: UGX ${updated.paidAmountUgx.toLocaleString()}`);
  console.log(`  Balance: UGX ${(updated.totalAmountUgx - updated.paidAmountUgx).toLocaleString()}`);

  console.log("\n✨ Bursary update complete!");
}

updateBursary()
  .then(() => {
    console.log("\n✅ Done");
    process.exit(0);
  })
  .catch((error) => {
    console.error("❌ Error:", error);
    process.exit(1);
  });
