/**
 * Manual Test Script: Student Application Workflow
 * 
 * This script creates test data and verifies the database state
 * Run this, then test the UI manually
 * 
 * Usage: npx tsx scripts/test-application-workflow-manual.ts
 */

import { PrismaClient } from "@prisma/client";

const db = new PrismaClient();

async function main() {
  console.log("🧪 Manual Test Setup: Student Application Workflow\n");
  console.log("=".repeat(70));
  
  const testEmail = `manual-test-${Date.now()}@example.com`;
  const testPhone = `+2567${Math.floor(Math.random() * 100000000)}`;
  
  try {
    // Step 1: Find a course
    console.log("\n1️⃣  Finding test course...");
    const course = await db.course.findFirst({
      where: { status: "PUBLISHED" },
      select: { id: true, title: true, courseCode: true, category: true },
    });
    
    if (!course) {
      throw new Error("No published courses found! Run: npm run db:seed");
    }
    
    console.log(`   ✅ Course: ${course.title} (${course.courseCode})`);
    
    // Step 2: Find an intake
    console.log("\n2️⃣  Finding test intake...");
    const intake = await db.intake.findFirst({
      where: { isOpen: true, courseId: course.id },
      orderBy: { startDate: "desc" },
    });
    
    console.log(`   ✅ Intake: ${intake?.label || "None (optional)"}`);
    
    // Step 3: Create application
    console.log("\n3️⃣  Creating test application...");
    const application = await db.application.create({
      data: {
        courseId: course.id,
        intakeId: intake?.id ?? null,
        fullName: "Manual Test Student",
        email: testEmail,
        phone: testPhone,
        category: course.category === "PROFESSIONAL" ? "PROFESSIONAL" : "OPEN",
        professionalTitle: course.category === "PROFESSIONAL" ? "Test Professional" : null,
        registrationNumber: course.category === "PROFESSIONAL" ? "TEST99999" : null,
        gender: "Male",
        dateOfBirth: new Date("2000-01-15"),
        district: "Kampala",
        highestQualification: "O-Level",
        howHeard: "Manual Test Script",
        notes: "Created by manual test script for workflow verification",
        status: "SUBMITTED",
        dataConsentAt: new Date(),
      },
    });
    
    console.log(`   ✅ Application created: ${application.id}`);
    
    // Step 4: Verify it's in the database
    console.log("\n4️⃣  Verifying database state...");
    const found = await db.application.findUnique({
      where: { id: application.id },
      include: {
        course: { select: { title: true, courseCode: true } },
        intake: { select: { label: true } },
      },
    });
    
    if (!found) {
      throw new Error("Application not found after creation!");
    }
    
    console.log(`   ✅ Application verified in database`);
    console.log(`   Name: ${found.fullName}`);
    console.log(`   Email: ${found.email}`);
    console.log(`   Phone: ${found.phone}`);
    console.log(`   Status: ${found.status}`);
    console.log(`   Course: ${found.course?.title}`);
    console.log(`   Intake: ${found.intake?.label || "None"}`);
    
    // Step 5: Check approval settings
    console.log("\n5️⃣  Checking policy settings...");
    const approvalSetting = await db.siteSetting.findUnique({
      where: { key: "policy.requireAdmissionApproval" },
    });
    
    const requiresApproval = approvalSetting?.value !== "false";
    console.log(`   ✅ Requires Principal approval: ${requiresApproval}`);
    
    // Step 6: Check for admin users
    console.log("\n6️⃣  Checking for admin users...");
    const admins = await db.user.findMany({
      where: { role: "ADMIN", status: "ACTIVE" },
      select: { id: true, name: true, email: true },
    });
    
    console.log(`   ✅ Found ${admins.length} active admin(s)`);
    admins.forEach(admin => {
      console.log(`      - ${admin.name} (${admin.email})`);
    });
    
    // Step 7: Print manual test instructions
    console.log("\n" + "=".repeat(70));
    console.log("📋 MANUAL TEST INSTRUCTIONS");
    console.log("=".repeat(70));
    
    console.log("\n✅ TEST DATA CREATED SUCCESSFULLY!\n");
    
    console.log("Application Details:");
    console.log(`  ID: ${application.id}`);
    console.log(`  Name: ${application.fullName}`);
    console.log(`  Email: ${testEmail}`);
    console.log(`  Phone: ${testPhone}`);
    console.log(`  Course: ${course.title}`);
    console.log(`  Status: SUBMITTED\n`);
    
    console.log("📝 NEXT STEPS - Test in UI:\n");
    
    console.log("1. START THE DEV SERVER:");
    console.log("   npm run dev\n");
    
    console.log("2. LOGIN AS ADMIN:");
    console.log("   http://localhost:3000/login");
    if (admins.length > 0) {
      console.log(`   Email: ${admins[0].email}`);
      console.log("   Password: (your admin password)\n");
    }
    
    console.log("3. VIEW THE APPLICATION:");
    console.log("   Option A: http://localhost:3000/admin/admissions");
    console.log("             Look in the 'New' tab");
    console.log("   Option B: http://localhost:3000/admin/accounts");
    console.log("             Look in the 'Applications' tab\n");
    
    console.log("4. CREATE STUDENT ACCOUNT:");
    console.log("   Method A (from /admin/admissions):");
    console.log(`     Click 'Create Student' → Fill form → Submit`);
    console.log("   Method B (from /admin/accounts):");
    console.log(`     Click 'Create student account' button\n`);
    
    console.log("5. CHECK FOR ERRORS:");
    console.log("   - Open browser DevTools (F12)");
    console.log("   - Watch Console tab for errors");
    console.log("   - Watch Network tab for failed requests");
    console.log("   - If error appears, note the exact message\n");
    
    console.log("6. CHECK EMAIL SENT:");
    console.log("   In DEMO mode: http://localhost:3000/dev/mail");
    console.log("   Look for email to:", testEmail);
    console.log("   Email should contain activation link\n");
    
    console.log("7. VERIFY IN DATABASE:");
    console.log("   npx prisma studio");
    console.log("   Check 'User' table for new student");
    console.log("   Check 'StaffInvite' table for invitation token");
    console.log("   Check 'Application' status changed to 'ACCEPTED'\n");
    
    console.log("8. CLEANUP AFTER TEST:");
    console.log(`   npx tsx scripts/cleanup-test-data.ts ${application.id}\n`);
    
    console.log("=".repeat(70));
    
    // Create a cleanup script reference
    console.log("\n💡 TIP: Save these values for cleanup:");
    console.log(`   export TEST_APP_ID="${application.id}"`);
    console.log(`   export TEST_EMAIL="${testEmail}"`);
    console.log(`   export TEST_PHONE="${testPhone}"`);
    
  } catch (error) {
    console.error("\n❌ ERROR:", error);
    process.exit(1);
  } finally {
    await db.$disconnect();
  }
}

main();
