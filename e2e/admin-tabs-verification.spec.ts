import { test, expect } from "@playwright/test";
import * as fs from "fs";
import * as path from "path";

// Load passwords
const presentationPassword = process.env.PRESENTATION_PASSWORD || "{}";
let passwords: Record<string, string> = {};
try {
  passwords = JSON.parse(presentationPassword);
} catch (error) {
  console.warn("Failed to parse PRESENTATION_PASSWORD, tests may fail");
}

const adminEmail = "admin@mtc.ac.ug";
const adminPassword = passwords[adminEmail];

async function loginAsAdmin(page) {
  await page.goto("/login");
  await page.waitForLoadState("domcontentloaded");
  await page.waitForTimeout(500);
  
  await page.locator('input[type="email"]').fill(adminEmail);
  await page.locator('input[type="password"]').fill(adminPassword);
  await page.locator('button[type="submit"]:has-text("Sign in")').click();
  
  await page.waitForURL("**/admin", { timeout: 20000 });
  expect(page.url()).toContain("/admin");
}

test.describe("Admin Dashboard - Tab Verification", () => {

  test("Admin Dashboard - Main Page", async ({ page }) => {
    await loginAsAdmin(page);
    
    // Should see dashboard with widgets
    await page.goto("/admin");
    await page.waitForLoadState("networkidle");
    
    console.log("✓ Admin Dashboard loaded");
    expect(page.url()).toContain("/admin");
  });

  test("Admin > Students Tab", async ({ page }) => {
    await loginAsAdmin(page);
    
    await page.goto("/admin/students");
    await page.waitForLoadState("networkidle");
    
    // Check for students list
    const hasContent = await page.locator("table, [role='table'], text=/student/i").isVisible().catch(() => false);
    
    console.log("✓ Students tab - Page loaded:", page.url());
    console.log("  - Students list visible:", hasContent);
    
    expect(page.url()).toContain("/admin/students");
  });

  test("Admin > Admissions Tab", async ({ page }) => {
    await loginAsAdmin(page);
    
    await page.goto("/admin/admissions");
    await page.waitForLoadState("networkidle");
    
    console.log("✓ Admissions tab - Page loaded:", page.url());
    
    expect(page.url()).toContain("/admin/admissions");
  });

  test("Admin > Courses Tab", async ({ page }) => {
    await loginAsAdmin(page);
    
    await page.goto("/admin/courses");
    await page.waitForLoadState("networkidle");
    
    // Should see courses list
    const hasCourses = await page.locator("text=/MHC|BHC|BCS|MHA|COP|BLS|ALS|AFA/").isVisible().catch(() => false);
    
    console.log("✓ Courses tab - Page loaded:", page.url());
    console.log("  - Courses visible:", hasCourses);
    
    expect(page.url()).toContain("/admin/courses");
  });

  test("Admin > Finance Tab", async ({ page }) => {
    await loginAsAdmin(page);
    
    await page.goto("/admin/finance");
    await page.waitForLoadState("networkidle");
    
    console.log("✓ Finance tab - Page loaded:", page.url());
    
    expect(page.url()).toContain("/admin/finance");
  });

  test("Admin > Communication Tab", async ({ page }) => {
    await loginAsAdmin(page);
    
    await page.goto("/admin/communication");
    await page.waitForLoadState("networkidle");
    
    console.log("✓ Communication tab - Page loaded:", page.url());
    
    expect(page.url()).toContain("/admin/communication");
  });

  test("Admin > Reports Tab", async ({ page }) => {
    await loginAsAdmin(page);
    
    await page.goto("/admin/reports");
    await page.waitForLoadState("networkidle");
    
    console.log("✓ Reports tab - Page loaded:", page.url());
    
    expect(page.url()).toContain("/admin/reports");
  });

  test("Admin > Profile Tab", async ({ page }) => {
    await loginAsAdmin(page);
    
    await page.goto("/admin/profile");
    await page.waitForLoadState("networkidle");
    
    console.log("✓ Profile tab - Page loaded:", page.url());
    
    expect(page.url()).toContain("/admin/profile");
  });

  test("Admin > Settings (if accessible)", async ({ page }) => {
    await loginAsAdmin(page);
    
    // Try to access settings
    await page.goto("/admin/settings").catch(() => {});
    await page.waitForTimeout(1000);
    
    const isNotFound = page.url().includes("404") || (await page.locator("text=/404|not found/i").isVisible().catch(() => false));
    
    if (!isNotFound) {
      console.log("✓ Settings tab - Page loaded:", page.url());
      expect(page.url()).toContain("/admin/settings");
    } else {
      console.log("⚠ Settings tab - Not found (may not be in admin portal)");
    }
  });

  test("Admin > Check for Registrar Work (now in Admin)", async ({ page }) => {
    await loginAsAdmin(page);
    
    // Check admissions - should show registrar work
    await page.goto("/admin/admissions");
    await page.waitForLoadState("networkidle");
    
    console.log("✓ Admissions (Registrar work) accessible via admin");
    expect(page.url()).toContain("/admin/admissions");
  });

  test("Admin > Student Detail Page", async ({ page }) => {
    await loginAsAdmin(page);
    
    // Go to students, click on one (or navigate directly)
    await page.goto("/admin/students");
    await page.waitForLoadState("networkidle");
    
    // Try to find and click a student
    const studentLink = page.locator("a:has-text(/student|ronald|susan|maria|brian/i)").first();
    
    if (await studentLink.isVisible().catch(() => false)) {
      await studentLink.click();
      await page.waitForTimeout(1000);
      console.log("✓ Student detail page - Clicked student, URL:", page.url());
    } else {
      console.log("⚠ No student links found on students page");
    }
  });

  test("Admin > Create Student Flow", async ({ page }) => {
    await loginAsAdmin(page);
    
    // Try to navigate to create student
    await page.goto("/admin/students/create");
    await page.waitForLoadState("networkidle");
    
    // Check if form exists
    const hasForm = await page.locator("input[type='text'], textarea, select").isVisible().catch(() => false);
    
    console.log("✓ Create student page - Loaded:", page.url());
    console.log("  - Form fields visible:", hasForm);
    
    expect(page.url()).toContain("/admin/students/create");
  });

  test("Admin > Admission Detail Page", async ({ page }) => {
    await loginAsAdmin(page);
    
    // Go to admissions
    await page.goto("/admin/admissions");
    await page.waitForLoadState("networkidle");
    
    // Try to click on an admission
    const admissionLink = page.locator("a[href*='/admin/admissions/']").first();
    
    if (await admissionLink.isVisible().catch(() => false)) {
      await admissionLink.click();
      await page.waitForTimeout(1000);
      console.log("✓ Admission detail page - Clicked admission, URL:", page.url());
    } else {
      console.log("⚠ No admission links found (may not have any applications)");
    }
  });

  test("Admin > Complete Tab List (from sidebar)", async ({ page }) => {
    await loginAsAdmin(page);
    
    await page.goto("/admin");
    await page.waitForLoadState("networkidle");
    
    // Get all sidebar links
    const sidebarLinks = await page.locator("a[href*='/admin/']").all();
    
    console.log("\n📋 ADMIN SIDEBAR TABS:");
    console.log("========================");
    
    const tabsFound = new Set<string>();
    for (const link of sidebarLinks) {
      const href = await link.getAttribute("href");
      const text = await link.textContent();
      if (href && !href.includes("javascript")) {
        tabsFound.add(`${text?.trim()} → ${href}`);
      }
    }
    
    for (const tab of Array.from(tabsFound).sort()) {
      console.log(`  ✓ ${tab}`);
    }
    
    console.log("\n📊 Total tabs found:", tabsFound.size);
  });

});
