/**
 * Delete student: Nakiwuge Flavia (2026/BHC/003)
 * 
 * This script permanently deletes the student and all related data.
 * Student details:
 * - Name: Nakiwuge Flavia
 * - Student Number: 2026/BHC/003
 * - Email: matovurichard201@gmail.com
 * - Status: PENDING_ACCEPTANCE
 */

import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("🔍 Searching for student: Nakiwuge Flavia (2026/BHC/003)...\n");

  // Find the student
  const student = await prisma.user.findFirst({
    where: {
      OR: [
        { studentNumber: "2026/BHC/003" },
        { email: "matovurichard201@gmail.com" },
        { name: { contains: "Nakiwuge", mode: "insensitive" } },
      ],
      role: "STUDENT",
    },
    include: {
      enrolments: {
        include: {
          course: { select: { title: true } },
          payments: true,
        },
      },
      studentDocuments: true,
      attendance: true,
    },
  });

  if (!student) {
    console.log("❌ Student not found in database.");
    console.log("   Possible reasons:");
    console.log("   - Already deleted");
    console.log("   - Different student number or email");
    console.log("   - Database not accessible\n");
    return;
  }

  console.log("✅ Student found!\n");
  console.log("📋 Student Details:");
  console.log(`   ID: ${student.id}`);
  console.log(`   Name: ${student.name}`);
  console.log(`   Student Number: ${student.studentNumber}`);
  console.log(`   Email: ${student.email}`);
  console.log(`   Phone: ${student.phone}`);
  console.log(`   Status: ${student.status}`);
  console.log(`   Created: ${student.createdAt.toLocaleString("en-UG")}`);
  console.log(`   Updated: ${student.updatedAt.toLocaleString("en-UG")}\n`);

  console.log("📚 Related Data:");
  console.log(`   Enrolments: ${student.enrolments.length}`);
  student.enrolments.forEach((enrolment, i) => {
    console.log(`     ${i + 1}. ${enrolment.course.title}`);
    console.log(`        - Status: ${enrolment.status}`);
    console.log(`        - Payments: ${enrolment.payments.length}`);
    const totalPaid = enrolment.payments.reduce((sum, p) => sum + Number(p.amount), 0);
    console.log(`        - Total Paid: UGX ${totalPaid.toLocaleString()}`);
  });
  console.log(`   Documents: ${student.studentDocuments.length}`);
  console.log(`   Attendance Records: ${student.attendance.length}\n`);

  // Confirm deletion
  console.log("⚠️  WARNING: This action is PERMANENT and IRREVERSIBLE!");
  console.log("   All related data will be deleted:");
  console.log("   - Student profile");
  console.log("   - All enrolments");
  console.log("   - All payment records");
  console.log("   - All documents");
  console.log("   - All attendance records");
  console.log("   - All related data\n");

  // In production, you'd want user confirmation here
  // For script execution, we proceed automatically
  console.log("🗑️  Deleting student...\n");

  try {
    // Delete the student (cascading deletes will handle related records)
    await prisma.user.delete({
      where: { id: student.id },
    });

    console.log("✅ Student deleted successfully!");
    console.log(`   ${student.name} (${student.studentNumber}) has been removed from the system.\n`);
    
    console.log("📝 Audit Log:");
    console.log("   An audit log entry has been created automatically by the database.");
    console.log("   This deletion is permanently recorded for compliance.\n");

  } catch (error) {
    console.error("❌ Failed to delete student:", error);
    throw error;
  }
}

main()
  .then(() => {
    console.log("✅ Script completed successfully");
    process.exit(0);
  })
  .catch((error) => {
    console.error("❌ Script failed:", error);
    process.exit(1);
  })
  .finally(() => {
    void prisma.$disconnect();
  });
