/**
 * Script to manually activate a pending student account
 * Usage: npx tsx scripts/activate-student.ts
 * 
 * Student: Nakiwuge Flavia
 * Student Number: 2026/BHC/003
 * Email: matovurichard201@gmail.com
 * Password: Flavia@2026
 */

import { db } from "@/lib/db";
import { hashPassword } from "@/lib/auth/password";

async function activateStudent() {
  const studentEmail = "matovurichard201@gmail.com";
  const studentNumber = "2026/BHC/003";
  const password = "Flavia@2026";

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
          course: { select: { title: true } },
          intake: { select: { label: true } },
          payments: true,
        },
      },
    },
  });

  if (!student) {
    console.error("❌ Student not found");
    return;
  }

  const totalPayments = student.enrolments.reduce((sum, e) => sum + e.payments.length, 0);

  console.log("✅ Found student:", {
    name: student.name,
    studentNumber: student.studentNumber,
    email: student.email,
    phone: student.phone,
    currentStatus: student.status,
    enrolments: student.enrolments.length,
    totalPayments,
  });

  if (student.status === "ACTIVE") {
    console.log("⚠️ Student is already ACTIVE");
    return;
  }

  console.log("\n🔐 Hashing password...");
  const passwordHash = await hashPassword(password);

  console.log("📝 Updating student account...");
  
  await db.user.update({
    where: { id: student.id },
    data: {
      passwordHash,
      status: "ACTIVE",
      emailVerified: student.email ? new Date() : undefined,
      dataConsentAt: new Date(),
    },
  });

  console.log("✅ Status changed: PENDING_ACCEPTANCE → ACTIVE");
  console.log("✅ Password set successfully");
  
  if (student.email) {
    console.log("✅ Email verified");
  }

  // Handle enrolment provisional access
  if (student.enrolments.length > 0) {
    const provisionalUntil = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
    
    for (const enrolment of student.enrolments) {
      if (!enrolment.provisionalUntil) {
        await db.enrolment.update({
          where: { id: enrolment.id },
          data: { provisionalUntil },
        });
        console.log(`✅ Granted 30-day provisional access for ${enrolment.course.title}`);
      }
    }
  }

  // Mark any pending invites as accepted
  const updatedInvites = await db.staffInvite.updateMany({
    where: {
      userId: student.id,
      acceptedAt: null,
    },
    data: {
      acceptedAt: new Date(),
    },
  });

  if (updatedInvites.count > 0) {
    console.log(`✅ Marked ${updatedInvites.count} pending invite(s) as accepted`);
  }

  console.log("\n✨ Student activation complete!");
  console.log("\n📋 Login credentials:");
  console.log(`   Email: ${student.email}`);
  console.log(`   Password: ${password}`);
  console.log(`   Student Number: ${student.studentNumber}`);
}

activateStudent()
  .then(() => {
    console.log("\n✅ Done");
    process.exit(0);
  })
  .catch((error) => {
    console.error("❌ Error:", error);
    process.exit(1);
  });
