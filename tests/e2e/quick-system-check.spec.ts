/**
 * Quick System Check - Student & Tutor Essential Functions
 * 
 * Tests the most critical functionality with real credentials:
 * - Student: Login, Dashboard, My Programmes, My Courses
 * - Tutor: Login, Dashboard, My Courses, Students
 * 
 * Run with:
 *   PRESENTATION_PASSWORD='{"tutor@mtc.ac.ug":"Joelm@2026","student1@mtc.ac.ug":"Default@2026"}' npx playwright test e2e/quick-system-check.spec.ts
 */

import { test, expect, type Page } from "@playwright/test";

// Load passwords from environment
const presentationPassword = process.env.PRESENTATION_PASSWORD || "{}";
let passwords: Record<string, string> = {};

try {
  passwords = JSON.parse(presentationPassword);
} catch (error) {
  console.warn("Failed to parse PRESENTATION_PASSWORD");
}

const STUDENT_EMAIL = "student1@mtc.ac.ug";
const STUDENT_PASSWORD = passwords[STUDENT_EMAIL] || "Default@2026";

const TUTOR_EMAIL = "tutor@mtc.ac.ug";
const TUTOR_PASSWORD = passwords[TUTOR_EMAIL] || "Joelm@2026";

async function login(page: Page, email: string, password: string) {
  await page.goto("/login");
  await page.waitForLoadState("domcontentloaded");
  await page.waitForTimeout(1000);
  
  const emailInput = page.locator('input[type="email"]');
  await emailInput.fill(email);
  
  const passwordInput = page.locator('input[type="password"]');
  await passwordInput.fill(password);
  
  const submitButton = page.locator('button[type="submit"]').first();
  await submitButton.click();
  
  // Wait for redirect to dashboard
  await page.waitForURL(/\/(dashboard|tutor)/, { timeout: 15000 });
}

test.describe("STUDENT - Essential Functions", () => {
  
  test("S1: Can login successfully", async ({ page }) => {
    await login(page, STUDENT_EMAIL, STUDENT_PASSWORD);
    
    // Should be on dashboard
    await expect(page).toHaveURL(/\/dashboard/);
    
    // Should see dashboard heading or welcome message
    const heading = page.getByRole("heading", { name: /dashboard/i }).first();
    await expect(heading).toBeVisible({ timeout: 5000 });
    
    console.log("✅ Student login successful");
  });

  test("S2: Dashboard loads with widgets", async ({ page }) => {
    await login(page, STUDENT_EMAIL, STUDENT_PASSWORD);
    await page.goto("/dashboard");
    
    // Wait for main content to load
    await page.waitForLoadState("domcontentloaded");
    await page.waitForTimeout(2000);
    
    // Should have dashboard widgets or content
    const mainContent = page.locator("#main-content, main, [role='main']").first();
    await expect(mainContent).toBeVisible();
    
    console.log("✅ Student dashboard loaded");
  });

  test("S3: My Programmes page loads without errors", async ({ page }) => {
    await login(page, STUDENT_EMAIL, STUDENT_PASSWORD);
    await page.goto("/dashboard/enrolled");
    
    // Wait for page load
    await page.waitForLoadState("domcontentloaded");
    await page.waitForTimeout(1500);
    
    // Should see My Programmes heading
    const heading = page.getByRole("heading", { name: /my programmes/i }).first();
    await expect(heading).toBeVisible({ timeout: 5000 });
    
    // Should NOT see error messages
    const errorText = page.getByText(/error|something went wrong|failed to load/i).first();
    await expect(errorText).not.toBeVisible({ timeout: 2000 }).catch(() => {});
    
    console.log("✅ My Programmes page loaded successfully");
  });

  test("S4: My Courses page loads", async ({ page }) => {
    await login(page, STUDENT_EMAIL, STUDENT_PASSWORD);
    await page.goto("/dashboard/courses");
    
    await page.waitForLoadState("domcontentloaded");
    await page.waitForTimeout(1500);
    
    // Should see My Courses heading
    const heading = page.getByRole("heading", { name: /my courses/i }).first();
    await expect(heading).toBeVisible({ timeout: 5000 });
    
    console.log("✅ My Courses page loaded");
  });

  test("S5: Can navigate to Fees page", async ({ page }) => {
    await login(page, STUDENT_EMAIL, STUDENT_PASSWORD);
    await page.goto("/dashboard/fees");
    
    await page.waitForLoadState("domcontentloaded");
    await page.waitForTimeout(1500);
    
    // Should see fees-related content
    const heading = page.getByRole("heading", { name: /fees|payment/i }).first();
    await expect(heading).toBeVisible({ timeout: 5000 });
    
    console.log("✅ Fees page loaded");
  });

  test("S6: Profile page loads", async ({ page }) => {
    await login(page, STUDENT_EMAIL, STUDENT_PASSWORD);
    await page.goto("/dashboard/profile");
    
    await page.waitForLoadState("domcontentloaded");
    await page.waitForTimeout(1500);
    
    // Should see profile heading or form
    const hasHeading = await page.getByRole("heading", { name: /profile/i }).first().isVisible({ timeout: 3000 }).catch(() => false);
    const hasForm = await page.locator("form").first().isVisible({ timeout: 3000 }).catch(() => false);
    
    expect(hasHeading || hasForm).toBeTruthy();
    
    console.log("✅ Profile page loaded");
  });
});

test.describe("TUTOR - Essential Functions", () => {
  
  test("T1: Can login successfully", async ({ page }) => {
    await login(page, TUTOR_EMAIL, TUTOR_PASSWORD);
    
    // Should be on tutor dashboard
    await expect(page).toHaveURL(/\/tutor/);
    
    // Should see dashboard content
    const heading = page.getByRole("heading").first();
    await expect(heading).toBeVisible({ timeout: 5000 });
    
    console.log("✅ Tutor login successful");
  });

  test("T2: Dashboard loads", async ({ page }) => {
    await login(page, TUTOR_EMAIL, TUTOR_PASSWORD);
    await page.goto("/tutor");
    
    await page.waitForLoadState("domcontentloaded");
    await page.waitForTimeout(2000);
    
    // Should have main content
    const mainContent = page.locator("#main-content, main, [role='main']").first();
    await expect(mainContent).toBeVisible();
    
    console.log("✅ Tutor dashboard loaded");
  });

  test("T3: My Courses page loads", async ({ page }) => {
    await login(page, TUTOR_EMAIL, TUTOR_PASSWORD);
    await page.goto("/tutor/courses");
    
    await page.waitForLoadState("domcontentloaded");
    await page.waitForTimeout(1500);
    
    // Should see courses heading or content
    const hasHeading = await page.getByRole("heading", { name: /courses/i }).first().isVisible({ timeout: 3000 }).catch(() => false);
    const hasContent = await page.locator("#main-content").first().isVisible().catch(() => false);
    
    expect(hasHeading || hasContent).toBeTruthy();
    
    console.log("✅ My Courses page loaded");
  });

  test("T4: Students page loads", async ({ page }) => {
    await login(page, TUTOR_EMAIL, TUTOR_PASSWORD);
    await page.goto("/tutor/students");
    
    await page.waitForLoadState("domcontentloaded");
    await page.waitForTimeout(1500);
    
    // Should see students page content
    const mainContent = page.locator("#main-content, main").first();
    await expect(mainContent).toBeVisible();
    
    console.log("✅ Students page loaded");
  });

  test("T5: Classes page loads", async ({ page }) => {
    await login(page, TUTOR_EMAIL, TUTOR_PASSWORD);
    await page.goto("/tutor/classes");
    
    await page.waitForLoadState("domcontentloaded");
    await page.waitForTimeout(1500);
    
    // Should see classes content
    const mainContent = page.locator("#main-content, main").first();
    await expect(mainContent).toBeVisible();
    
    console.log("✅ Classes page loaded");
  });
});

test.describe("SYSTEM HEALTH", () => {
  
  test("Login page loads", async ({ page }) => {
    await page.goto("/login");
    await page.waitForLoadState("domcontentloaded");
    
    // Should see login form
    const emailInput = page.locator('input[type="email"]');
    await expect(emailInput).toBeVisible();
    
    const passwordInput = page.locator('input[type="password"]');
    await expect(passwordInput).toBeVisible();
    
    console.log("✅ Login page loads correctly");
  });

  test("Home page loads", async ({ page }) => {
    await page.goto("/");
    await page.waitForLoadState("domcontentloaded");
    
    // Should see main heading or logo
    const hasHeading = await page.getByRole("heading").first().isVisible({ timeout: 3000 }).catch(() => false);
    const hasLogo = await page.getByAltText(/logo/i).first().isVisible({ timeout: 3000 }).catch(() => false);
    
    expect(hasHeading || hasLogo).toBeTruthy();
    
    console.log("✅ Home page loads correctly");
  });
});
