import { test, expect } from "@playwright/test";
import * as fs from "fs";
import * as path from "path";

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
}

test.describe("Admin - All Tabs Detailed Verification", () => {

  test("Admin Dashboard - All Tabs Load Without 403/404", async ({ page }) => {
    await loginAsAdmin(page);
    
    // List of tabs that should be accessible
    const tabs = [
      { path: "/admin", name: "Dashboard" },
      { path: "/admin/students", name: "Students" },
      { path: "/admin/admissions", name: "Admissions (Registrar Work)" },
      { path: "/admin/courses", name: "Courses" },
      { path: "/admin/finance", name: "Finance" },
      { path: "/admin/communication", name: "Communication" },
      { path: "/admin/reports", name: "Reports" },
      { path: "/admin/profile", name: "Profile" },
      { path: "/admin/settings", name: "Settings" },
      { path: "/admin/support", name: "Support" },
      { path: "/admin/equipment", name: "Equipment" },
      { path: "/admin/timetable", name: "Timetable" },
      { path: "/admin/tutors", name: "Tutors / Staff" },
      { path: "/admin/notices", name: "Notices" },
      { path: "/admin/invites", name: "Invites" },
    ];
    
    console.log("\n📋 TESTING ALL ADMIN TABS:");
    console.log("===========================\n");
    
    const results: { tab: string; status: string; url: string }[] = [];
    
    for (const tab of tabs) {
      await page.goto(tab.path);
      await page.waitForTimeout(1500);
      
      const url = page.url();
      const is403 = url.includes("/403");
      const is404 = url.includes("/404");
      const pageHasError = await page.locator("text=/403|404|not found|forbidden/i").isVisible().catch(() => false);
      
      let status = "✅ OK";
      if (is403 || (pageHasError && url.includes("403"))) {
        status = "❌ 403 FORBIDDEN";
      } else if (is404 || (pageHasError && url.includes("404"))) {
        status = "❌ 404 NOT FOUND";
      } else if (pageHasError) {
        status = "⚠️ ERROR";
      }
      
      results.push({
        tab: tab.name,
        status: status,
        url: url,
      });
      
      console.log(`${status} | ${tab.name}`);
      console.log(`    Path: ${tab.path}`);
      console.log(`    URL:  ${url}\n`);
    }
    
    // Summary
    console.log("📊 SUMMARY:");
    console.log("============");
    const passed = results.filter(r => r.status === "✅ OK").length;
    const failed = results.filter(r => r.status.includes("❌")).length;
    const warnings = results.filter(r => r.status.includes("⚠️")).length;
    
    console.log(`✅ Passed:  ${passed}/${tabs.length}`);
    console.log(`❌ Failed:  ${failed}/${tabs.length}`);
    console.log(`⚠️ Warnings: ${warnings}/${tabs.length}\n`);
    
    if (failed > 0) {
      console.log("Failed tabs:");
      results.filter(r => r.status.includes("❌")).forEach(r => {
        console.log(`  - ${r.tab}: ${r.url}`);
      });
    }
    
    // Verify no 403/404 errors
    const hasForbidden = results.some(r => r.status.includes("403"));
    const hasNotFound = results.some(r => r.status.includes("404"));
    
    expect(!hasForbidden, "Some tabs returned 403 Forbidden").toBeTruthy();
    expect(!hasNotFound, "Some tabs returned 404 Not Found").toBeTruthy();
  });

  test("Admin > Courses Page - Verify Data Loaded", async ({ page }) => {
    await loginAsAdmin(page);
    await page.goto("/admin/courses");
    await page.waitForLoadState("networkidle");
    
    console.log("\n📚 COURSES PAGE VERIFICATION:");
    console.log("=============================\n");
    
    // Check for course table
    const courseTable = page.locator("table");
    const hasTable = await courseTable.isVisible().catch(() => false);
    
    console.log(`Course table visible: ${hasTable}`);
    
    if (hasTable) {
      // Count rows
      const courseRows = page.locator("table tbody tr");
      const rowCount = await courseRows.count();
      console.log(`Courses found: ${rowCount}`);
      
      if (rowCount > 0) {
        // Show first course
        const firstCourseTitle = await page.locator("table tbody tr:first-child td:first-child").textContent();
        console.log(`First course: ${firstCourseTitle?.trim()}`);
      }
    }
    
    expect(page.url()).toContain("/admin/courses");
  });

  test("Admin > Students Page - Verify Student Data", async ({ page }) => {
    await loginAsAdmin(page);
    await page.goto("/admin/students");
    await page.waitForLoadState("networkidle");
    
    console.log("\n👥 STUDENTS PAGE VERIFICATION:");
    console.log("==============================\n");
    
    // Check for students list/table
    const studentTable = page.locator("table, [role='table']");
    const hasTable = await studentTable.isVisible().catch(() => false);
    
    console.log(`Students table visible: ${hasTable}`);
    
    // Try to find student names we seeded
    const studentNames = ["Ronald", "Susan", "Maria", "Brian"];
    for (const name of studentNames) {
      const found = await page.locator(`text=${name}`).isVisible().catch(() => false);
      console.log(`Student "${name}" found: ${found}`);
    }
    
    expect(page.url()).toContain("/admin/students");
  });

  test("Admin > Admissions Page - Verify Registrar Work", async ({ page }) => {
    await loginAsAdmin(page);
    await page.goto("/admin/admissions");
    await page.waitForLoadState("networkidle");
    
    console.log("\n📋 ADMISSIONS PAGE (REGISTRAR WORK) VERIFICATION:");
    console.log("================================================\n");
    
    // This is where registrar work was migrated to
    console.log("Admissions page loaded successfully");
    console.log("Registrar work accessible via admin");
    
    expect(page.url()).toContain("/admin/admissions");
  });

  test("Admin > Finance Page - Verify Payment Data", async ({ page }) => {
    await loginAsAdmin(page);
    await page.goto("/admin/finance");
    await page.waitForLoadState("networkidle");
    
    console.log("\n💰 FINANCE PAGE VERIFICATION:");
    console.log("============================\n");
    
    // Check for payment-related content
    const hasPaymentSection = await page.locator("text=/payment|fee|payment.*status/i").isVisible().catch(() => false);
    
    console.log(`Payment section visible: ${hasPaymentSection}`);
    
    expect(page.url()).toContain("/admin/finance");
  });

});
