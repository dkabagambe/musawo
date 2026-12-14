/**
 * Script to set password for a student
 * Usage: npx tsx scripts/set-student-password.ts
 * 
 * Student: Nakiwuge Flavia
 * Student Number: 2026/BHC/003
 * Email: matovurichard201@gmail.com
 * Password: Flavia@2026
 */

import { db } from "@/lib/db";
import { hashPassword } from "@/lib/auth/password";

async function setPassword() {
  const studentEmail = "matovurichard201@gmail.com";
  const password = "Flavia@2026";

  console.log("🔍 Finding student...");
  
  const student = await db.user.findUnique({
    where: { email: studentEmail },
    select: {
      id: true,
      name: true,
      studentNumber: true,
      email: true,
      status: true,
      passwordHash: true,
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
    status: student.status,
    hasPassword: !!student.passwordHash,
  });

  console.log("\n🔐 Hashing password...");
  const passwordHash = await hashPassword(password);

  console.log("📝 Updating student password...");
  
  await db.user.update({
    where: { id: student.id },
    data: {
      passwordHash,
      emailVerified: student.email ? new Date() : undefined,
    },
  });

  console.log("✅ Password set successfully");
  if (student.email) {
    console.log("✅ Email verified");
  }

  console.log("\n✨ Student password update complete!");
  console.log("\n📋 Login credentials:");
  console.log(`   Email: ${student.email}`);
  console.log(`   Password: ${password}`);
  console.log(`   Student Number: ${student.studentNumber}`);
  console.log(`   Status: ${student.status}`);
}

setPassword()
  .then(() => {
    console.log("\n✅ Done");
    process.exit(0);
  })
  .catch((error) => {
    console.error("❌ Error:", error);
    process.exit(1);
  });
