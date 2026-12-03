/**
 * Quick Check - All Roles All Tabs
 * 
 * Fast verification that all tabs load for all roles
 * Just checks page loads and has content, no deep assertions
 */

import { test, expect, type Page } from "@playwright/test";

const presentationPassword = process.env.PRESENTATION_PASSWORD || "{}";
let passwords: Record<string, string> = {};

try {
  passwords = JSON.parse(presentationPassword);
} catch (error) {
  console.warn("Failed to parse PRESENTATION_PASSWORD");
}

async function login(page: Page, email: string, password: string) {
  await page.goto("/login");
  await page.waitForLoadState("domcontentloaded");
  await page.waitForTimeout(500);
  
  await page.locator('input[type="email"]').fill(email);
  await page.locator('input[type="password"]').fill(password);
  
  await page.locator('button[type="submit"]:has-text("Sign in")').click();
  
  // Wait for any dashboard/portal page
  await page.waitForURL(/\/(tutor|dashboard|admin|principal|director|system)/, { timeout: 20000 });
}

const tutorTabs = [
  "/tutor",
  "/tutor/courses",
  "/tutor/classes",
  "/tutor/students",
  "/tutor/attendance",
  "/tutor/materials",
  "/tutor/assignments",
  "/tutor/exams",
  "/tutor/results",
  "/tutor/announcements",
  "/tutor/reports",
  "/tutor/notifications",
  "/tutor/forum",
  "/tutor/support",
  "/tutor/profile"
];

const studentTabs = [
  "/student",
  "/student/courses",
  "/student/classes",
  "/student/attendance",
  "/student/materials",
  "/student/assignments",
  "/student/exams",
  "/student/results",
  "/student/payments",
  "/student/certificates",
  "/student/announcements",
  "/student/notifications",
  "/student/forum",
  "/student/support",
  "/student/profile"
];

const adminTabs = [
  "/admin",
  "/admin/students",
  "/admin/tutors",
  "/admin/courses",
  "/admin/admissions",
  "/admin/classes",
  "/admin/attendance",
  "/admin/documents",
  "/admin/examinations",
  "/admin/payments",
  "/admin/certificates",
  "/admin/announcements",
  "/admin/reports",
  "/admin/support",
  "/admin/notifications"
];

const principalTabs = [
  "/principal",
  "/principal/user-management",
  "/principal/courses",
  "/principal/admissions",
  "/principal/classes",
  "/principal/attendance",
  "/principal/results",
  "/principal/finance",
  "/principal/certificates",
  "/principal/approvals-inbox",
  "/principal/reports",
  "/principal/support"
];

const directorTabs = [
  "/director",
  "/director/audit",
  "/director/courses",
  "/director/students",
  "/director/examinations",
  "/director/finance",
  "/director/certificates",
  "/director/approvals",
  "/director/reports"
];

test.describe("TUTOR - All Tabs Load", () => {
  test("All tutor tabs load successfully", async ({ page }) => {
    if (!passwords["tutor@mtc.ac.ug"]) {
      test.skip();
    }
    
    await login(page, "tutor@mtc.ac.ug", passwords["tutor@mtc.ac.ug"]);
    
    const results = [];
    for (const tab of tutorTabs) {
      try {
        await page.goto(tab, { timeout: 10000 });
        await page.waitForLoadState("domcontentloaded");
        const hasHeading = await page.locator('h1, h2').first().isVisible({ timeout: 3000 });
        results.push({ tab, status: hasHeading ? "✓" : "⚠" });
      } catch (error) {
        results.push({ tab, status: "✗" });
      }
    }
    
    console.log("\nTUTOR TABS:");
    results.forEach(r => console.log(`${r.status} ${r.tab}`));
    
    const failed = results.filter(r => r.status === "✗");
    expect(failed.length).toBe(0);
  });
});

test.describe("STUDENT - All Tabs Load", () => {
  test("All student tabs load successfully", async ({ page }) => {
    if (!passwords["student1@mtc.ac.ug"]) {
      test.skip();
    }
    
    await login(page, "student1@mtc.ac.ug", passwords["student1@mtc.ac.ug"]);
    
    const results = [];
    for (const tab of studentTabs) {
      try {
        await page.goto(tab, { timeout: 10000 });
        await page.waitForLoadState("domcontentloaded");
        const hasHeading = await page.locator('h1, h2').first().isVisible({ timeout: 3000 });
        results.push({ tab, status: hasHeading ? "✓" : "⚠" });
      } catch (error) {
        results.push({ tab, status: "✗" });
      }
    }
    
    console.log("\nSTUDENT TABS:");
    results.forEach(r => console.log(`${r.status} ${r.tab}`));
    
    const failed = results.filter(r => r.status === "✗");
    expect(failed.length).toBe(0);
  });
});

test.describe("ADMIN - All Tabs Load", () => {
  test("All admin tabs load successfully", async ({ page }) => {
    if (!passwords["admin@mtc.ac.ug"]) {
      test.skip();
    }
    
    await login(page, "admin@mtc.ac.ug", passwords["admin@mtc.ac.ug"]);
    
    const results = [];
    for (const tab of adminTabs) {
      try {
        await page.goto(tab, { timeout: 10000 });
        await page.waitForLoadState("domcontentloaded");
        const hasHeading = await page.locator('h1, h2').first().isVisible({ timeout: 3000 });
        results.push({ tab, status: hasHeading ? "✓" : "⚠" });
      } catch (error) {
        results.push({ tab, status: "✗" });
      }
    }
    
    console.log("\nADMIN TABS:");
    results.forEach(r => console.log(`${r.status} ${r.tab}`));
    
    const failed = results.filter(r => r.status === "✗");
    expect(failed.length).toBe(0);
  });
});

test.describe("PRINCIPAL - All Tabs Load", () => {
  test("All principal tabs load successfully", async ({ page }) => {
    if (!passwords["principal@mtc.ac.ug"]) {
      test.skip();
    }
    
    await login(page, "principal@mtc.ac.ug", passwords["principal@mtc.ac.ug"]);
    
    const results = [];
    for (const tab of principalTabs) {
      try {
        await page.goto(tab, { timeout: 10000 });
        await page.waitForLoadState("domcontentloaded");
        const hasHeading = await page.locator('h1, h2').first().isVisible({ timeout: 3000 });
        results.push({ tab, status: hasHeading ? "✓" : "⚠" });
      } catch (error) {
        results.push({ tab, status: "✗" });
      }
    }
    
    console.log("\nPRINCIPAL TABS:");
    results.forEach(r => console.log(`${r.status} ${r.tab}`));
    
    const failed = results.filter(r => r.status === "✗");
    expect(failed.length).toBe(0);
  });
});

test.describe("DIRECTOR - All Tabs Load", () => {
  test("All director tabs load successfully", async ({ page }) => {
    if (!passwords["director@mtc.ac.ug"]) {
      test.skip();
    }
    
    await login(page, "director@mtc.ac.ug", passwords["director@mtc.ac.ug"]);
    
    const results = [];
    for (const tab of directorTabs) {
      try {
        await page.goto(tab, { timeout: 10000 });
        await page.waitForLoadState("domcontentloaded");
        const hasHeading = await page.locator('h1, h2').first().isVisible({ timeout: 3000 });
        results.push({ tab, status: hasHeading ? "✓" : "⚠" });
      } catch (error) {
        results.push({ tab, status: "✗" });
      }
    }
    
    console.log("\nDIRECTOR TABS:");
    results.forEach(r => console.log(`${r.status} ${r.tab}`));
    
    const failed = results.filter(r => r.status === "✗");
    expect(failed.length).toBe(0);
  });
});

test.describe("IT_ADMIN - System Tabs Load", () => {
  test("IT admin tabs load successfully", async ({ page }) => {
    if (!passwords["itadmin@mtc.ac.ug"]) {
      test.skip();
    }
    
    await login(page, "itadmin@mtc.ac.ug", passwords["itadmin@mtc.ac.ug"]);
    
    const tabs = ["/system", "/system/health", "/system/accounts", "/system/settings"];
    const results = [];
    
    for (const tab of tabs) {
      try {
        await page.goto(tab, { timeout: 10000 });
        await page.waitForLoadState("domcontentloaded");
        const hasHeading = await page.locator('h1, h2').first().isVisible({ timeout: 3000 });
        results.push({ tab, status: hasHeading ? "✓" : "⚠" });
      } catch (error) {
        results.push({ tab, status: "✗" });
      }
    }
    
    console.log("\nIT_ADMIN TABS:");
    results.forEach(r => console.log(`${r.status} ${r.tab}`));
    
    const failed = results.filter(r => r.status === "✗");
    expect(failed.length).toBe(0);
  });
});
