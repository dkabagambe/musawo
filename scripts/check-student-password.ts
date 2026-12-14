/**
 * Script to check if student password is set
 * Usage: npx tsx scripts/check-student-password.ts
 */

import { db } from "@/lib/db";
import { verifyPassword } from "@/lib/auth/password";

async function checkPassword() {
  const studentEmail = "matovurichard201@gmail.com";
  const testPassword = "Flavia@2026";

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
      emailVerified: true,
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
    emailVerified: !!student.emailVerified,
  });

  if (!student.passwordHash) {
    console.error("❌ No password hash set for this student");
    return;
  }

  console.log("\n🔐 Verifying password...");
  const isValid = await verifyPassword(testPassword, student.passwordHash);

  if (isValid) {
    console.log("✅ Password is correct!");
    console.log("\n📋 Login credentials:");
    console.log(`   Email: ${student.email}`);
    console.log(`   Password: ${testPassword}`);
    console.log(`   Status: ${student.status}`);
  } else {
    console.error("❌ Password does NOT match");
    console.log("\nℹ️ The password may have been set to something else.");
  }
}

checkPassword()
  .then(() => {
    console.log("\n✅ Done");
    process.exit(0);
  })
  .catch((error) => {
    console.error("❌ Error:", error);
    process.exit(1);
  });
