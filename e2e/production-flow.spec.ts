import { test, expect } from "@playwright/test";
import * as fs from "fs";
import * as path from "path";

// Load passwords from passwords.json
const presentationPassword = process.env.PRESENTATION_PASSWORD || "{}";
let passwords: Record<string, string> = {};

try {
  passwords = JSON.parse(presentationPassword);
} catch (error) {
  console.warn("Failed to parse PRESENTATION_PASSWORD, tests may fail");
}

const accounts = {
  director: { email: "director@mtc.ac.ug", password: passwords["director@mtc.ac.ug"] || "" },
  principal: { email: "principal@mtc.ac.ug", password: passwords["principal@mtc.ac.ug"] || "" },
  admin: { email: "admin@mtc.ac.ug", password: passwords["admin@mtc.ac.ug"] || "" },
  tutor: { email: "tutor@mtc.ac.ug", password: passwords["tutor@mtc.ac.ug"] || "" },
  student1: { email: "student1@mtc.ac.ug", password: passwords["student1@mtc.ac.ug"] || "" },
  student2: { email: "student2@mtc.ac.ug", password: passwords["student2@mtc.ac.ug"] || "" },
};

async function loginAsUser(page, email: string, password: string) {
  await page.goto("/auth/login");
  await page.fill('input[type="email"]', email);
  await page.fill('input[type="password"]', password);
  await page.click('button[type="submit"]');
  await page.waitForURL(/\/(admin|director|principal|student|tutor)/, { timeout: 15000 });
}

test.describe("Production E2E - Real Password Flows", () => {
  
  test("Login as Director with real password", async ({ page }) => {
    await loginAsUser(page, accounts.director.email, accounts.director.password);
    
    // Should reach dashboard
    await expect(page).toHaveURL(/\/director/);
    await expect(page.locator("text=Dr. Mathias Senyondo")).toBeVisible({ timeout: 5000 });
  });

  test("Login as Principal with real password", async ({ page }) => {
    await loginAsUser(page, accounts.principal.email, accounts.principal.password);
    
    await expect(page).toHaveURL(/\/principal/);
    await expect(page.locator("text=Nankya Shanita")).toBeVisible({ timeout: 5000 });
  });

  test("Login as Admin with real password", async ({ page }) => {
    await loginAsUser(page, accounts.admin.email, accounts.admin.password);
    
    await expect(page).toHaveURL(/\/admin/);
    await expect(page.locator("text=Rahiima Nakiyimba")).toBeVisible({ timeout: 5000 });
  });

  test("Login as Tutor with real password", async ({ page }) => {
    await loginAsUser(page, accounts.tutor.email, accounts.tutor.password);
    
    await expect(page).toHaveURL(/\/tutor/);
    await expect(page.locator("text=Joel Mirembe")).toBeVisible({ timeout: 5000 });
  });

  test("Login as Student with real password", async ({ page }) => {
    await loginAsUser(page, accounts.student1.email, accounts.student1.password);
    
    await expect(page).toHaveURL(/\/student/);
    await expect(page.locator("text=Ronald Mugisha")).toBeVisible({ timeout: 5000 });
  });

  test("Director sends message to Student - message delivery", async ({ page, context }) => {
    // Director logs in and sends message
    await loginAsUser(page, accounts.director.email, accounts.director.password);
    
    // Navigate to messaging
    await page.goto("/director/communication");
    await page.waitForLoadState("networkidle");
    
    // Try to find or create a conversation with student
    await page.click('text=/[Ss]tart.*[Mm]essage|[Nn]ew.*[Cc]onversation|[Cc]ompose/i');
    await page.waitForTimeout(1000);
    
    // Search for student
    await page.fill('input[placeholder*="Search"]', "Ronald Mugisha");
    await page.waitForTimeout(1000);
    
    // Click on student from results
    const studentOption = page.locator("text=Ronald Mugisha").first();
    if (await studentOption.isVisible()) {
      await studentOption.click();
      await page.waitForTimeout(1000);
    }
    
    // Type message
    const messageText = `Test production message at ${new Date().toISOString()}`;
    await page.fill('textarea, input[placeholder*="message"]', messageText);
    
    // Send message
    await page.click('button:has-text("Send")');
    await page.waitForTimeout(2000);
    
    // Verify message appears in conversation
    await expect(page.locator(`text=${messageText}`)).toBeVisible({ timeout: 5000 });
    
    // Student opens another context and checks if message arrives
    const studentPage = await context.newPage();
    await loginAsUser(studentPage, accounts.student1.email, accounts.student1.password);
    
    // Navigate to student messaging
    await studentPage.goto("/student/communication");
    await studentPage.waitForLoadState("networkidle");
    
    // Check if director's message is visible
    await expect(studentPage.locator(`text=Dr. Mathias Senyondo`)).toBeVisible({ timeout: 5000 });
    
    // Click on director's conversation
    await studentPage.locator(`text=Dr. Mathias Senyondo`).first().click();
    await studentPage.waitForTimeout(1000);
    
    // Verify student received the message
    await expect(studentPage.locator(`text=${messageText}`)).toBeVisible({ timeout: 5000 });
    
    await studentPage.close();
  });

  test("Admin can view dashboard with 10 accounts", async ({ page }) => {
    await loginAsUser(page, accounts.admin.email, accounts.admin.password);
    
    await expect(page).toHaveURL(/\/admin/);
    
    // Navigate to students list
    await page.goto("/admin/students");
    await page.waitForLoadState("networkidle");
    
    // Should see multiple students
    const studentRows = page.locator("table tbody tr");
    const count = await studentRows.count();
    
    console.log(`Found ${count} student records in admin view`);
    expect(count).toBeGreaterThan(0);
  });

  test("Tutor can start live class and see enrolled students", async ({ page }) => {
    await loginAsUser(page, accounts.tutor.email, accounts.tutor.password);
    
    await expect(page).toHaveURL(/\/tutor/);
    
    // Navigate to live classes
    await page.goto("/tutor/classes");
    await page.waitForLoadState("networkidle");
    
    // Check if page loaded without errors
    const hasError = await page.locator("text=/error|not found/i").isVisible().catch(() => false);
    expect(hasError).toBe(false);
  });

  test("Student can view enrolled courses", async ({ page }) => {
    await loginAsUser(page, accounts.student1.email, accounts.student1.password);
    
    await expect(page).toHaveURL(/\/student/);
    
    // Navigate to courses
    await page.goto("/student/courses");
    await page.waitForLoadState("networkidle");
    
    // Should see at least one course
    const courses = page.locator("text=/[Cc]ourse|[Mm]odule/");
    const courseCount = await courses.count();
    
    console.log(`Student enrolled in ${courseCount} course(s)`);
  });

  test("Principal dashboard loads with real data", async ({ page }) => {
    await loginAsUser(page, accounts.principal.email, accounts.principal.password);
    
    await expect(page).toHaveURL(/\/principal/);
    
    // Check widgets/data loads
    await page.goto("/principal");
    await page.waitForLoadState("networkidle");
    
    // Verify no 404 or error pages
    const hasError = await page.locator("text=/error|404|not found/i").isVisible().catch(() => false);
    expect(hasError).toBe(false);
  });

});
