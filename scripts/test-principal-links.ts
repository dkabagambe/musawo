/**
 * Test all Principal dashboard links to ensure no errors
 * Usage: npx tsx scripts/test-principal-links.ts
 */

import { chromium, Browser, Page } from "@playwright/test";

const BASE_URL = process.env.BASE_URL || "http://localhost:3000";
const EMAIL = "principal@mtc.ac.ug";
const PASSWORD = "Principal@2026";

// All navigation links from the Principal layout
const NAV_LINKS = [
  // Overview
  { path: "/principal", label: "Dashboard" },
  { path: "/principal/approvals-inbox", label: "Approvals Inbox" },
  { path: "/principal/approval-tracking", label: "Approval Tracking" },
  { path: "/principal/reports", label: "Reports and Analytics" },
  { path: "/principal/audit", label: "Audit Logs" },
  
  // People
  { path: "/principal/students", label: "Students" },
  { path: "/principal/admissions", label: "Admissions" },
  { path: "/principal/instructors", label: "Instructors" },
  { path: "/principal/user-management", label: "User Management" },
  
  // Academics
  { path: "/principal/programmes", label: "Academic Programmes" },
  { path: "/principal/departments", label: "Departments" },
  { path: "/principal/courses", label: "Courses and Subjects" },
  { path: "/principal/classes", label: "Classes and Groups" },
  { path: "/principal/semesters", label: "Terms" },
  { path: "/principal/calendar", label: "Academic Calendar" },
  { path: "/principal/timetable", label: "Timetable" },
  
  // Teaching and Assessment
  { path: "/principal/attendance", label: "Attendance" },
  { path: "/principal/examinations", label: "Examinations" },
  { path: "/principal/results", label: "Results and Grading" },
  { path: "/principal/certificates", label: "Certificates" },
  { path: "/principal/materials", label: "Learning Materials" },
  { path: "/principal/forum", label: "Discussion Forum" },
  
  // Operations
  { path: "/principal/finance", label: "Finance and Fees" },
  { path: "/principal/equipment", label: "Equipment" },
  { path: "/principal/storage", label: "Storage" },
  { path: "/principal/support", label: "Support" },
  
  // Communication
  { path: "/principal/announcements", label: "Announcements" },
  { path: "/principal/messages", label: "Messages" },
  { path: "/principal/notifications", label: "Notifications" },
  
  // Account
  { path: "/principal/profile", label: "Profile and Settings" },
];

interface TestResult {
  path: string;
  label: string;
  status: "✅ PASS" | "❌ FAIL" | "⚠️ WARN";
  statusCode?: number;
  error?: string;
  loadTime?: number;
}

async function login(page: Page): Promise<void> {
  console.log("\n🔐 Logging in as Principal...");
  await page.goto(`${BASE_URL}/login`);
  await page.fill('input[type="email"]', EMAIL);
  await page.fill('input[type="password"]', PASSWORD);
  await page.click('button[type="submit"]');
  
  // Handle 2FA setup if required
  await page.waitForTimeout(2000);
  const url = page.url();
  
  if (url.includes("2fa-setup")) {
    console.log("⚠️  2FA setup required - skipping for now");
    // Skip 2FA for testing purposes
    await page.goto(`${BASE_URL}/principal`);
  }
  
  await page.waitForURL(/\/principal/, { timeout: 10000 });
  console.log("✅ Login successful\n");
}

async function testLink(page: Page, link: typeof NAV_LINKS[0]): Promise<TestResult> {
  const startTime = Date.now();
  
  try {
    const response = await page.goto(`${BASE_URL}${link.path}`, {
      waitUntil: "domcontentloaded",
      timeout: 15000,
    });
    
    const loadTime = Date.now() - startTime;
    
    if (!response) {
      return {
        path: link.path,
        label: link.label,
        status: "❌ FAIL",
        error: "No response received",
        loadTime,
      };
    }
    
    const statusCode = response.status();
    
    // Check for console errors
    const errors: string[] = [];
    page.on("pageerror", (error) => {
      errors.push(error.message);
    });
    
    // Wait a bit for any async errors to appear
    await page.waitForTimeout(500);
    
    // Check if page has error boundary or error message
    const hasError = await page.locator('text=/error|failed|not found/i').count() > 0;
    const hasErrorBoundary = await page.locator('[data-testid*="error"], [class*="error-boundary"]').count() > 0;
    
    if (statusCode >= 400) {
      return {
        path: link.path,
        label: link.label,
        status: "❌ FAIL",
        statusCode,
        error: `HTTP ${statusCode}`,
        loadTime,
      };
    }
    
    if (hasErrorBoundary) {
      return {
        path: link.path,
        label: link.label,
        status: "❌ FAIL",
        error: "Error boundary detected",
        loadTime,
      };
    }
    
    if (errors.length > 0) {
      return {
        path: link.path,
        label: link.label,
        status: "⚠️ WARN",
        statusCode,
        error: `Console errors: ${errors[0]}`,
        loadTime,
      };
    }
    
    return {
      path: link.path,
      label: link.label,
      status: "✅ PASS",
      statusCode,
      loadTime,
    };
    
  } catch (error: any) {
    const loadTime = Date.now() - startTime;
    return {
      path: link.path,
      label: link.label,
      status: "❌ FAIL",
      error: error.message,
      loadTime,
    };
  }
}

async function main() {
  console.log("╔═══════════════════════════════════════════════════════════════╗");
  console.log("║     PRINCIPAL DASHBOARD LINK VERIFICATION TEST                ║");
  console.log("╚═══════════════════════════════════════════════════════════════╝");
  console.log(`\n🌐 Base URL: ${BASE_URL}`);
  console.log(`📧 Email: ${EMAIL}`);
  console.log(`🔗 Testing ${NAV_LINKS.length} links...\n`);
  
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext();
  const page = await context.newPage();
  
  // Collect console errors
  const consoleErrors: string[] = [];
  page.on("console", (msg) => {
    if (msg.type() === "error") {
      consoleErrors.push(msg.text());
    }
  });
  
  try {
    // Login first
    await login(page);
    
    // Test each link
    const results: TestResult[] = [];
    
    for (const link of NAV_LINKS) {
      process.stdout.write(`Testing: ${link.label.padEnd(30)} `);
      const result = await testLink(page, link);
      results.push(result);
      
      const timeStr = result.loadTime ? `(${result.loadTime}ms)` : "";
      console.log(`${result.status} ${timeStr}`);
      
      if (result.error) {
        console.log(`         └─ ${result.error}`);
      }
    }
    
    // Summary
    console.log("\n" + "═".repeat(70));
    console.log("📊 TEST SUMMARY");
    console.log("═".repeat(70));
    
    const passed = results.filter((r) => r.status === "✅ PASS").length;
    const failed = results.filter((r) => r.status === "❌ FAIL").length;
    const warnings = results.filter((r) => r.status === "⚠️ WARN").length;
    
    console.log(`\n✅ Passed:   ${passed}/${NAV_LINKS.length}`);
    console.log(`❌ Failed:   ${failed}/${NAV_LINKS.length}`);
    console.log(`⚠️  Warnings: ${warnings}/${NAV_LINKS.length}`);
    
    if (failed > 0) {
      console.log("\n❌ FAILED PAGES:");
      console.log("─".repeat(70));
      results
        .filter((r) => r.status === "❌ FAIL")
        .forEach((r) => {
          console.log(`  ${r.path}`);
          console.log(`    Label: ${r.label}`);
          console.log(`    Error: ${r.error || "Unknown error"}`);
          console.log("");
        });
    }
    
    if (warnings > 0) {
      console.log("\n⚠️  WARNINGS:");
      console.log("─".repeat(70));
      results
        .filter((r) => r.status === "⚠️ WARN")
        .forEach((r) => {
          console.log(`  ${r.path}`);
          console.log(`    Label: ${r.label}`);
          console.log(`    Issue: ${r.error || "Unknown issue"}`);
          console.log("");
        });
    }
    
    const avgLoadTime = results.reduce((sum, r) => sum + (r.loadTime || 0), 0) / results.length;
    console.log(`\n⏱️  Average load time: ${avgLoadTime.toFixed(0)}ms`);
    
    console.log("\n" + "═".repeat(70));
    
    if (failed === 0) {
      console.log("✅ ALL TESTS PASSED! Principal dashboard is working correctly.");
    } else {
      console.log("❌ SOME TESTS FAILED. Please review the errors above.");
      process.exit(1);
    }
    
  } catch (error: any) {
    console.error("\n❌ Test suite error:", error.message);
    process.exit(1);
  } finally {
    await browser.close();
  }
}

main();
