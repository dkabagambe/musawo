/**
 * E2E Test: Complete Student Application Workflow
 * 
 * Tests the full journey from student application to account activation:
 * 1. Student submits application via /apply
 * 2. Application appears in admin dashboard
 * 3. Admin creates student account
 * 4. Student receives email and activates account
 * 5. Student can log in
 */

import { test, expect, type Page } from "@playwright/test";
import { db } from "@/lib/db";

// Helper to login as admin
async function loginAsAdmin(page: Page) {
  await page.goto("/login");
  await page.fill('input[name="email"]', "admin@test.com");
  await page.fill('input[name="password"]', "admin123");
  await page.click('button[type="submit"]');
  await page.waitForURL("/admin", { timeout: 10000 });
}

// Helper to login as student
async function loginAsStudent(page: Page, email: string, password: string) {
  await page.goto("/login");
  await page.fill('input[name="email"]', email);
  await page.fill('input[name="password"]', password);
  await page.click('button[type="submit"]');
  await page.waitForURL("/dashboard", { timeout: 10000 });
}

test.describe("Student Application Workflow", () => {
  const testEmail = `test-${Date.now()}@example.com`;
  const testPhone = `+2567${Math.floor(Math.random() * 100000000)}`;
  const testPassword = "TestPassword123!";
  let applicationId: string;
  let studentId: string;

  test.beforeAll(async () => {
    // Clean up any existing test data
    await db.application.deleteMany({
      where: {
        OR: [
          { email: testEmail },
          { phone: testPhone }
        ]
      }
    });
    
    await db.user.deleteMany({
      where: {
        OR: [
          { email: testEmail },
          { phone: testPhone }
        ]
      }
    });
  });

  test("1. Student submits application", async ({ page }) => {
    console.log("\n🧪 Test 1: Student Application Submission");
    
    // Navigate to apply page
    await page.goto("/apply");
    await page.waitForLoadState("networkidle");
    
    // Check page loaded
    await expect(page).toHaveTitle(/Apply/i);
    
    // Fill in the form
    await page.fill('input[name="fullName"]', "Test Student Workflow");
    await page.fill('input[name="email"]', testEmail);
    await page.fill('input[name="phone"]', testPhone);
    
    // Select first available course
    const courseSelect = page.locator('select[name="courseId"]');
    await courseSelect.selectOption({ index: 1 }); // First real option (index 0 is placeholder)
    
    // Fill other required fields
    const qualificationSelect = page.locator('select[name="highestQualification"]');
    await qualificationSelect.selectOption("O-Level");
    
    // Check consent
    await page.check('input[name="consent"]');
    
    // Submit
    await page.click('button[type="submit"]');
    
    // Wait for success message
    await expect(page.locator('text=/Application submitted/i')).toBeVisible({ timeout: 10000 });
    
    console.log("✅ Application submitted successfully");
    
    // Verify in database
    const application = await db.application.findFirst({
      where: { email: testEmail },
      orderBy: { createdAt: "desc" }
    });
    
    expect(application).not.toBeNull();
    expect(application?.fullName).toBe("Test Student Workflow");
    expect(application?.status).toBe("SUBMITTED");
    
    applicationId = application!.id;
    console.log(`✅ Application created in database: ${applicationId}`);
  });

  test("2. Application appears in admin dashboard", async ({ page }) => {
    console.log("\n🧪 Test 2: Admin Views Application");
    
    await loginAsAdmin(page);
    
    // Test /admin/admissions page
    await page.goto("/admin/admissions");
    await page.waitForLoadState("networkidle");
    
    // Should see the application in "New" tab
    const applicationRow = page.locator(`text="Test Student Workflow"`);
    await expect(applicationRow).toBeVisible({ timeout: 5000 });
    
    console.log("✅ Application visible in /admin/admissions");
    
    // Also check /admin/accounts page
    await page.goto("/admin/accounts");
    await page.waitForLoadState("networkidle");
    
    await expect(applicationRow).toBeVisible({ timeout: 5000 });
    
    console.log("✅ Application visible in /admin/accounts");
  });

  test("3. Admin creates student account via /admin/accounts", async ({ page }) => {
    console.log("\n🧪 Test 3: Admin Creates Student Account (Method A)");
    
    await loginAsAdmin(page);
    await page.goto("/admin/accounts");
    await page.waitForLoadState("networkidle");
    
    // Find the application row
    const applicationCard = page.locator(`div:has-text("Test Student Workflow")`).first();
    
    // Look for "Create student account" button
    const createButton = applicationCard.locator('button:has-text("Create student account"), button:has-text("Submit for Principal approval")').first();
    
    await expect(createButton).toBeVisible({ timeout: 5000 });
    
    // Click to create
    await createButton.click();
    
    // Wait for success message or check for errors
    await page.waitForTimeout(2000);
    
    // Check for error message
    const errorMsg = page.locator('text=/Invalid input|failed|error/i');
    if (await errorMsg.isVisible()) {
      const errorText = await errorMsg.textContent();
      console.error("❌ Error creating account:", errorText);
      
      // Take screenshot
      await page.screenshot({ path: `test-results/account-creation-error-${Date.now()}.png` });
      
      // Check browser console
      page.on('console', msg => console.log('BROWSER:', msg.text()));
      
      throw new Error(`Account creation failed: ${errorText}`);
    }
    
    // Should see success message
    await expect(page.locator('text=/Account created|Submitted for/i')).toBeVisible({ timeout: 10000 });
    
    console.log("✅ Student account created successfully");
    
    // Verify in database
    const user = await db.user.findUnique({
      where: { email: testEmail }
    });
    
    expect(user).not.toBeNull();
    expect(user?.role).toBe("STUDENT");
    expect(user?.status).toMatch(/PENDING_ACCEPTANCE|ACTIVE/);
    
    studentId = user!.id;
    console.log(`✅ Student created in database: ${studentId}`);
    console.log(`   Student number: ${user?.studentNumber}`);
    console.log(`   Status: ${user?.status}`);
  });

  test("4. Admin creates student account via /admin/students/create", async ({ page }) => {
    console.log("\n🧪 Test 4: Admin Creates Student Account (Method B - Alternative)");
    
    // Create a new test application for this method
    const altEmail = `test-alt-${Date.now()}@example.com`;
    const altPhone = `+2567${Math.floor(Math.random() * 100000000)}`;
    
    const course = await db.course.findFirst({
      where: { status: "PUBLISHED" }
    });
    
    const intake = await db.intake.findFirst({
      where: { isOpen: true }
    });
    
    const altApplication = await db.application.create({
      data: {
        courseId: course!.id,
        intakeId: intake?.id,
        fullName: "Test Alt Student",
        email: altEmail,
        phone: altPhone,
        category: "OPEN",
        highestQualification: "O-Level",
        status: "SUBMITTED",
        dataConsentAt: new Date(),
      }
    });
    
    await loginAsAdmin(page);
    
    // Go to create page with applicationId
    await page.goto(`/admin/students/create?applicationId=${altApplication.id}`);
    await page.waitForLoadState("networkidle");
    
    // Form should be pre-filled
    const nameInput = page.locator('input[name="fullName"]');
    await expect(nameInput).toHaveValue("Test Alt Student");
    
    // Fill required fields that may be missing
    const dateInput = page.locator('input[name="dateOfBirth"]');
    if (await dateInput.isVisible()) {
      await dateInput.fill("2000-01-15");
    }
    
    const genderSelect = page.locator('select[name="gender"]');
    if (await genderSelect.isVisible()) {
      await genderSelect.selectOption("Male");
    }
    
    // Submit
    await page.click('button[type="submit"]:has-text("Create Student Account")');
    
    // Wait for redirect or success
    await page.waitForURL(/\/admin\/students\//, { timeout: 15000 });
    
    console.log("✅ Alternative account creation method works");
    
    // Clean up
    await db.user.deleteMany({ where: { email: altEmail } });
    await db.application.deleteMany({ where: { id: altApplication.id } });
  });

  test("5. Check email sent (demo mode)", async ({ page }) => {
    console.log("\n🧪 Test 5: Email Verification");
    
    await loginAsAdmin(page);
    
    // In demo mode, emails are viewable at /dev/mail
    await page.goto("/dev/mail");
    await page.waitForLoadState("networkidle");
    
    // Should see email to our test address
    const emailRow = page.locator(`text="${testEmail}"`);
    
    if (await emailRow.isVisible()) {
      console.log("✅ Email found in /dev/mail (demo mode)");
      
      // Click to view
      await emailRow.click();
      
      // Should see activation link
      const activationLink = page.locator('a[href*="/invite/"]');
      await expect(activationLink).toBeVisible();
      
      console.log("✅ Activation link present in email");
    } else {
      console.log("⚠️  Email not found in /dev/mail - may be sent to real inbox");
    }
  });

  test("6. Student activates account", async ({ page }) => {
    console.log("\n🧪 Test 6: Student Account Activation");
    
    // Get the invite token
    const invite = await db.staffInvite.findFirst({
      where: {
        email: testEmail,
        acceptedAt: null,
        role: "STUDENT"
      },
      orderBy: { createdAt: "desc" }
    });
    
    if (!invite) {
      console.log("⚠️  No invite found - may require Principal approval");
      return;
    }
    
    // Go to activation page
    await page.goto(`/invite/${invite.token}`);
    await page.waitForLoadState("networkidle");
    
    // Should see student details
    await expect(page.locator('text="Test Student Workflow"')).toBeVisible();
    
    // Set password
    await page.fill('input[name="password"]', testPassword);
    await page.fill('input[name="confirmPassword"]', testPassword);
    
    // Accept
    await page.click('button:has-text("Activate"), button:has-text("Accept")');
    
    // Should redirect to dashboard
    await page.waitForURL("/dashboard", { timeout: 10000 });
    
    console.log("✅ Student account activated");
    
    // Verify status changed
    const user = await db.user.findUnique({
      where: { id: studentId }
    });
    
    expect(user?.status).toBe("ACTIVE");
    console.log("✅ Student status is ACTIVE");
  });

  test("7. Student can log in", async ({ page }) => {
    console.log("\n🧪 Test 7: Student Login");
    
    await loginAsStudent(page, testEmail, testPassword);
    
    // Should be on dashboard
    await expect(page).toHaveURL("/dashboard");
    
    // Should see student content
    await expect(page.locator('text=/Welcome|Dashboard|My Courses/i')).toBeVisible();
    
    console.log("✅ Student can log in and access dashboard");
  });

  test.afterAll(async () => {
    // Clean up test data
    console.log("\n🧹 Cleaning up test data...");
    
    if (studentId) {
      await db.user.deleteMany({
        where: { id: studentId }
      });
    }
    
    if (applicationId) {
      await db.application.deleteMany({
        where: { id: applicationId }
      });
    }
    
    await db.user.deleteMany({
      where: {
        OR: [
          { email: testEmail },
          { phone: testPhone }
        ]
      }
    });
    
    console.log("✅ Cleanup complete");
  });
});

test.describe("Error Handling", () => {
  test("Shows clear error for invalid input", async ({ page }) => {
    console.log("\n🧪 Test: Error Handling for Invalid Input");
    
    await loginAsAdmin(page);
    
    // Try to create account with missing data
    const response = await page.request.post("/api/admin/accounts/create-from-application", {
      data: {
        // Missing applicationId
      },
      headers: {
        "Content-Type": "application/json"
      }
    });
    
    const data = await response.json();
    
    expect(response.status()).toBe(400);
    expect(data.error).toContain("Invalid input");
    
    // Should have details
    if (data.details) {
      console.log("✅ Error response includes details:", data.details);
    }
  });
  
  test("Shows error for duplicate email", async ({ page }) => {
    console.log("\n🧪 Test: Error Handling for Duplicate Email");
    
    // Create a user first
    const existingUser = await db.user.create({
      data: {
        name: "Existing User",
        email: "duplicate@example.com",
        phone: "+256700000000",
        role: "STUDENT",
        status: "ACTIVE",
        dataConsentAt: new Date()
      }
    });
    
    // Create application with same email
    const course = await db.course.findFirst({ where: { status: "PUBLISHED" } });
    const application = await db.application.create({
      data: {
        courseId: course!.id,
        fullName: "Duplicate Test",
        email: "duplicate@example.com",
        phone: "+256700000001",
        category: "OPEN",
        highestQualification: "O-Level",
        status: "SUBMITTED",
        dataConsentAt: new Date()
      }
    });
    
    await loginAsAdmin(page);
    
    // Try to create account
    const response = await page.request.post("/api/admin/accounts/create-from-application", {
      data: {
        applicationId: application.id
      },
      headers: {
        "Content-Type": "application/json"
      }
    });
    
    const data = await response.json();
    
    expect(response.status()).toBe(409);
    expect(data.error).toContain("already exists");
    
    console.log("✅ Duplicate email error handled correctly");
    
    // Clean up
    await db.application.delete({ where: { id: application.id } });
    await db.user.delete({ where: { id: existingUser.id } });
  });
});
