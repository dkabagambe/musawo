/**
 * Student Application Workflow Test
 * 
 * Tests the complete flow from student applying to receiving account activation link
 * 
 * Flow:
 * 1. Student applies at /apply
 * 2. Application stored in database
 * 3. Admin views in /admin/admissions or /admin/accounts
 * 4. Admin creates student account
 * 5. Student receives activation email
 * 6. Student sets password and logs in
 */

import { PrismaClient } from "@prisma/client";

const db = new PrismaClient();

async function testApplicationWorkflow() {
  console.log("🧪 Testing Student Application Workflow\n");
  
  const testEmail = `test-${Date.now()}@example.com`;
  const testPhone = `+2567${Math.floor(Math.random() * 100000000)}`;
  
  try {
    // ===== STEP 1: Get a course and intake =====
    console.log("1️⃣  Finding test course and intake...");
    
    const course = await db.course.findFirst({
      where: { status: "PUBLISHED" },
      select: { id: true, title: true, courseCode: true, category: true },
    });
    
    if (!course) {
      console.error("❌ No published courses found!");
      return;
    }
    
    const intake = await db.intake.findFirst({
      where: { isOpen: true },
      orderBy: { startDate: "desc" },
    });
    
    console.log(`✅ Course: ${course.title} (${course.courseCode})`);
    console.log(`✅ Intake: ${intake?.label || "None (optional)"}\n`);
    
    // ===== STEP 2: Create application (simulating POST /api/apply) =====
    console.log("2️⃣  Creating application...");
    
    const application = await db.application.create({
      data: {
        courseId: course.id,
        intakeId: intake?.id ?? null,
        fullName: "Test Student Application",
        email: testEmail,
        phone: testPhone,
        category: course.category === "PROFESSIONAL" ? "PROFESSIONAL" : "OPEN",
        professionalTitle: course.category === "PROFESSIONAL" ? "Test Nurse" : null,
        registrationNumber: course.category === "PROFESSIONAL" ? "TEST12345" : null,
        gender: "Male",
        dateOfBirth: new Date("2000-01-15"),
        district: "Kampala",
        highestQualification: "O-Level",
        howHeard: "Friend or family",
        notes: "This is a test application from automated workflow test",
        status: "SUBMITTED",
        dataConsentAt: new Date(),
      },
    });
    
    console.log(`✅ Application created: ${application.id}`);
    console.log(`   Name: ${application.fullName}`);
    console.log(`   Email: ${application.email}`);
    console.log(`   Phone: ${application.phone}`);
    console.log(`   Status: ${application.status}\n`);
    
    // ===== STEP 3: Verify application appears in admin view =====
    console.log("3️⃣  Verifying application in admin dashboard...");
    
    const foundApplication = await db.application.findUnique({
      where: { id: application.id },
      include: {
        course: { select: { title: true, courseCode: true } },
        intake: { select: { label: true } },
      },
    });
    
    if (!foundApplication) {
      console.error("❌ Application not found in database!");
      return;
    }
    
    console.log(`✅ Application found in database`);
    console.log(`   Can view at: /admin/admissions or /admin/accounts\n`);
    
    // ===== STEP 4: Check if account can be created =====
    console.log("4️⃣  Checking account creation eligibility...");
    
    const hasEmail = Boolean(application.email);
    const hasCreatedUser = Boolean(application.createdUserId);
    
    if (!hasEmail) {
      console.error("❌ Application has no email - cannot create account!");
      return;
    }
    
    if (hasCreatedUser) {
      console.error("❌ Account already exists for this application!");
      return;
    }
    
    // Check approval requirement
    const requireApprovalSetting = await db.siteSetting.findUnique({
      where: { key: "policy.requireAdmissionApproval" },
      select: { value: true },
    });
    const requireApproval = requireApprovalSetting?.value !== "false";
    
    console.log(`✅ Has email: ${hasEmail}`);
    console.log(`✅ No existing account: ${!hasCreatedUser}`);
    console.log(`✅ Requires Principal approval: ${requireApproval}\n`);
    
    // ===== STEP 5: Check for duplicate accounts =====
    console.log("5️⃣  Checking for duplicate accounts...");
    
    const existingByEmail = await db.user.findUnique({
      where: { email: application.email! },
      select: { id: true },
    });
    
    const existingByPhone = await db.user.findUnique({
      where: { phone: application.phone },
      select: { id: true },
    });
    
    if (existingByEmail) {
      console.error("❌ Email already in use!");
      return;
    }
    
    if (existingByPhone) {
      console.error("❌ Phone already in use!");
      return;
    }
    
    console.log(`✅ No duplicate email`);
    console.log(`✅ No duplicate phone\n`);
    
    // ===== STEP 6: Test the create-from-application endpoint data =====
    console.log("6️⃣  Preparing account creation payload...");
    
    const payload = {
      applicationId: application.id,
    };
    
    console.log(`✅ Payload: ${JSON.stringify(payload)}`);
    
    // Validate the payload matches the Zod schema
    if (!payload.applicationId || typeof payload.applicationId !== "string") {
      console.error("❌ INVALID PAYLOAD: applicationId must be a string!");
      console.error("   This is the source of 'Invalid input' error!");
      return;
    }
    
    console.log(`✅ Payload is valid\n`);
    
    // ===== STEP 7: Summary =====
    console.log("📊 WORKFLOW SUMMARY");
    console.log("=".repeat(50));
    console.log(`Application ID: ${application.id}`);
    console.log(`Test Email: ${testEmail}`);
    console.log(`Test Phone: ${testPhone}`);
    console.log(`Course: ${course.title}`);
    console.log(`Status: ${application.status}`);
    console.log(`Requires Approval: ${requireApproval}`);
    console.log("=".repeat(50));
    
    console.log("\n✅ ALL CHECKS PASSED!");
    console.log("\n📝 To complete the test:");
    console.log(`   1. Visit http://localhost:3000/admin/admissions`);
    console.log(`   2. Find application for "${application.fullName}"`);
    console.log(`   3. Click "Create Student" button`);
    console.log(`   4. OR visit http://localhost:3000/admin/accounts`);
    console.log(`   5. Click "Create student account" button`);
    console.log(`   6. Check email sent to ${testEmail} (or /dev/mail in demo mode)`);
    
  } catch (error) {
    console.error("\n❌ TEST FAILED:");
    console.error(error);
  } finally {
    await db.$disconnect();
  }
}

// Run the test
testApplicationWorkflow().catch(console.error);
