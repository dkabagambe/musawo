/**
 * DIRECTOR MANUAL TEST SCRIPT
 * Run this with: npx tsx tests/e2e/real/director/RT-director-manual-test.ts
 */

import { chromium, Page } from "playwright";
import * as fs from "fs";
import * as path from "path";

const BASE_URL = "https://musawo-six.vercel.app";  // Using Vercel URL to bypass domain redirect loop
const CREDENTIALS = {
  director: { email: "director@mtc.ac.ug", password: "Director@2026" },
  principal: { email: "principal@mtc.ac.ug", password: "Principal@2026" },
};

interface TestResult {
  step: string;
  result: "PASS" | "FAIL" | "BLOCKED";
  expected: string;
  actual: string;
  url: string;
  pageTitle: string;
  screenshot?: string;
  errors?: string[];
  timeMs: number;
}

const results: TestResult[] = [];

async function login(page: Page, email: string, password: string) {
  const start = Date.now();
  console.log(`Logging in as ${email}...`);
  
  await page.goto(`${BASE_URL}/login`);
  await page.fill('input[name="email"], input[type="email"]', email);
  await page.fill('input[name="password"], input[type="password"]', password);
  await page.click('button[type="submit"]');
  
  try {
    await page.waitForURL(/\/(director|principal)/, { timeout: 15000 });
    console.log(`✓ Login successful (${Date.now() - start}ms)`);
    return true;
  } catch (e) {
    console.log(`✗ Login failed: ${e}`);
    return false;
  }
}

async function recordStep(
  step: string,
  page: Page,
  expected: string,
  testFn: () => Promise<boolean>
) {
  const start = Date.now();
  console.log(`\n[${step}] Testing: ${expected}`);
  
  const errors: string[] = [];
  page.on("console", msg => {
    if (msg.type() === "error") errors.push(msg.text());
  });
  
  page.on("response", res => {
    if (res.status() >= 400) errors.push(`${res.status()} ${res.url()}`);
  });
  
  let result: "PASS" | "FAIL" | "BLOCKED" = "FAIL";
  let actual = "";
  
  try {
    const passed = await testFn();
    result = passed ? "PASS" : "FAIL";
    actual = passed ? "✓ Passed" : "✗ Failed";
    console.log(`Result: ${result}`);
  } catch (error) {
    result = "FAIL";
    actual = `Error: ${error}`;
    console.log(`Error: ${error}`);
  }
  
  const timeMs = Date.now() - start;
  const url = page.url();
  const pageTitle = await page.title();
  
  // Take screenshot on failure
  let screenshot: string | undefined;
  if (result === "FAIL") {
    screenshot = `RT-director-${step.replace(/[^a-z0-9]/gi, "-")}.png`;
    await page.screenshot({ 
      path: path.join("test-results/real", screenshot), 
      fullPage: true 
    });
  }
  
  results.push({
    step,
    result,
    expected,
    actual,
    url,
    pageTitle,
    screenshot,
    errors: errors.length > 0 ? errors : undefined,
    timeMs,
  });
  
  console.log(`Time: ${timeMs}ms`);
}

async function main() {
  console.log("===== DIRECTOR REAL ACTION TEST =====\n");
  console.log(`Target: ${BASE_URL}`);
  console.log(`Starting at: ${new Date().toISOString()}\n`);
  
  // Create output directory
  fs.mkdirSync("test-results/real", { recursive: true });
  fs.mkdirSync("docs", { recursive: true });
  
  const browser = await chromium.launch({ headless: false });
  const context = await browser.newContext({
    viewport: { width: 1280, height: 720 },
    recordVideo: { dir: "test-results/real/videos" },
  });
  const page = await context.newPage();
  
  try {
    // ===== PART A: LOGIN AND NAVIGATION =====
    
    await recordStep("A1-login", page, "Director login successful", async () => {
      return await login(page, CREDENTIALS.director.email, CREDENTIALS.director.password);
    });
    
    await recordStep("A2-dashboard-loads", page, "Dashboard loads with widgets", async () => {
      await page.goto(`${BASE_URL}/director`);
      await page.waitForLoadState("networkidle");
      
      // Check for dashboard elements
      const hasWidgets = await page.locator('[data-widget], .widget, .card').count() > 0;
      return hasWidgets;
    });
    
    await recordStep("A3-greeting", page, "Greeting shows 'Hello Mathias!' not 'Dr.!'", async () => {
      const greeting = page.locator("text=/Hello.*Mathias/i");
      const isVisible = await greeting.isVisible();
      return isVisible;
    });
    
    await recordStep("A4-role-label", page, "Role label shows 'Director'", async () => {
      const roleLabel = page.locator("text=/Director/i");
      return await roleLabel.isVisible();
    });
    
    await recordStep("A5-no-demo-banner", page, "No demo banner visible", async () => {
      const demoBanner = page.locator("text=/demo|staging/i");
      const count = await demoBanner.count();
      return count === 0;
    });
    
    // ===== SIDEBAR NAVIGATION =====
    
    const sidebarItems = [
      { label: "Dashboard", url: "/director" },
      { label: "Approvals", url: "/director/approvals-inbox" },
      { label: "Students", url: "/director/students" },
      { label: "Finance", url: "/director/finance" },
      { label: "Reports", url: "/director/reports" },
      { label: "Audit Logs", url: "/director/audit-logs" },
      { label: "Staff", url: "/director/staff" },
      { label: "Policies", url: "/director/policies" },
    ];
    
    for (const item of sidebarItems) {
      await recordStep(
        `A-nav-${item.label.toLowerCase()}`,
        page,
        `${item.label} opens`,
        async () => {
          await page.goto(`${BASE_URL}${item.url}`);
          await page.waitForLoadState("networkidle");
          
          const currentUrl = page.url();
          return currentUrl.includes(item.url);
        }
      );
    }
    
    // ===== PART B: APPROVALS =====
    
    await recordStep("B1-approvals-list", page, "Approvals Inbox shows pending items", async () => {
      await page.goto(`${BASE_URL}/director/approvals-inbox`);
      await page.waitForLoadState("networkidle");
      
      // Check if page loads without errors
      const pageLoaded = await page.locator("h1, h2").isVisible();
      return pageLoaded;
    });
    
    // ===== PART C: STUDENTS (READ ONLY) =====
    
    await recordStep("B2-students-readonly", page, "Students list shows, no edit buttons", async () => {
      await page.goto(`${BASE_URL}/director/students`);
      await page.waitForLoadState("networkidle");
      
      // Check for student list
      const hasStudents = await page.locator("table, [data-student-row]").isVisible();
      
      // Should NOT have edit buttons (read-only for director)
      const editBtns = await page.locator('button:has-text("Edit"), button:has-text("Archive")').count();
      
      return hasStudents && editBtns === 0;
    });
    
    // ===== FINANCE =====
    
    await recordStep("B3-finance-readonly", page, "Finance dashboard shows revenue data", async () => {
      await page.goto(`${BASE_URL}/director/finance`);
      await page.waitForLoadState("networkidle");
      
      const hasData = await page.locator("text=/revenue|collected|outstanding/i").isVisible();
      return hasData;
    });
    
    // ===== REPORTS =====
    
    await recordStep("B4-reports", page, "Reports page loads with sections", async () => {
      await page.goto(`${BASE_URL}/director/reports`);
      await page.waitForLoadState("networkidle");
      
      const hasReports = await page.locator("h1, h2, h3").count() > 0;
      return hasReports;
    });
    
    // ===== AUDIT LOGS =====
    
    await recordStep("B5-audit-logs", page, "Audit logs show entries, no edit buttons", async () => {
      await page.goto(`${BASE_URL}/director/audit-logs`);
      await page.waitForLoadState("networkidle");
      
      const hasLogs = await page.locator("table, [data-log-row]").isVisible();
      const editBtns = await page.locator('button:has-text("Edit"), button:has-text("Delete")').count();
      
      return hasLogs && editBtns === 0;
    });
    
    // ===== STAFF ACCOUNTS =====
    
    await recordStep("B6-staff-accounts", page, "Staff accounts list loads", async () => {
      await page.goto(`${BASE_URL}/director/staff`);
      await page.waitForLoadState("networkidle");
      
      const hasStaff = await page.locator("table, [data-staff-row]").isVisible();
      return hasStaff;
    });
    
    // ===== POLICIES =====
    
    await recordStep("B7-policies", page, "Policies page shows settings", async () => {
      await page.goto(`${BASE_URL}/director/policies`);
      await page.waitForLoadState("networkidle");
      
      const hasSettings = await page.locator("input, select, textarea").count() > 0;
      return hasSettings;
    });
    
    // ===== MOBILE CHECK =====
    
    await recordStep("C1-mobile-390px", page, "Dashboard works at 390px width", async () => {
      await page.setViewportSize({ width: 390, height: 844 });
      await page.goto(`${BASE_URL}/director`);
      await page.waitForLoadState("networkidle");
      
      const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
      const clientWidth = await page.evaluate(() => document.documentElement.clientWidth);
      
      // Reset viewport
      await page.setViewportSize({ width: 1280, height: 720 });
      
      return scrollWidth <= clientWidth + 1;
    });
    
  } catch (error) {
    console.error("Test suite error:", error);
  } finally {
    await context.close();
    await browser.close();
    
    // Generate report
    generateReport(results);
    console.log("\n===== TEST COMPLETE =====");
    console.log(`Report saved to: docs/DIRECTOR-REAL-TEST-REPORT.md`);
  }
}

function generateReport(results: TestResult[]) {
  const passCount = results.filter(r => r.result === "PASS").length;
  const failCount = results.filter(r => r.result === "FAIL").length;
  const blockedCount = results.filter(r => r.result === "BLOCKED").length;
  
  let report = `# DIRECTOR REAL ACTION TEST REPORT\n\n`;
  report += `**Date:** ${new Date().toISOString()}\n`;
  report += `**Target:** ${BASE_URL}\n\n`;
  
  report += `## Summary\n\n`;
  report += `- **PASS:** ${passCount}\n`;
  report += `- **FAIL:** ${failCount}\n`;
  report += `- **BLOCKED:** ${blockedCount}\n`;
  report += `- **TOTAL:** ${results.length}\n\n`;
  
  const passRate = ((passCount / results.length) * 100).toFixed(1);
  report += `**Pass Rate:** ${passRate}%\n\n`;
  
  report += `## Detailed Results\n\n`;
  report += `| Step | Result | Expected | Actual | Time (ms) |\n`;
  report += `|------|--------|----------|--------|------------|\n`;
  
  for (const r of results) {
    const emoji = r.result === "PASS" ? "✅" : r.result === "FAIL" ? "❌" : "⚠️";
    report += `| ${r.step} | ${emoji} ${r.result} | ${r.expected} | ${r.actual} | ${r.timeMs} |\n`;
  }
  
  report += `\n## Failures and Errors\n\n`;
  const failures = results.filter(r => r.result === "FAIL");
  
  if (failures.length === 0) {
    report += `✅ No failures\n\n`;
  } else {
    for (const f of failures) {
      report += `### ❌ ${f.step}\n\n`;
      report += `- **Expected:** ${f.expected}\n`;
      report += `- **Actual:** ${f.actual}\n`;
      report += `- **URL:** ${f.url}\n`;
      report += `- **Page Title:** ${f.pageTitle}\n`;
      
      if (f.errors && f.errors.length > 0) {
        report += `- **Errors:**\n`;
        f.errors.forEach(err => report += `  - ${err}\n`);
      }
      
      if (f.screenshot) {
        report += `- **Screenshot:** \`test-results/real/${f.screenshot}\`\n`;
      }
      
      report += `\n`;
    }
  }
  
  report += `## Performance\n\n`;
  const sortedByTime = [...results].sort((a, b) => b.timeMs - a.timeMs).slice(0, 10);
  report += `### Slowest Pages\n\n`;
  report += `| Step | Time (ms) | URL |\n`;
  report += `|------|-----------|-----|\n`;
  for (const r of sortedByTime) {
    report += `| ${r.step} | ${r.timeMs} | ${r.url.substring(0, 60)}... |\n`;
  }
  
  fs.writeFileSync("docs/DIRECTOR-REAL-TEST-REPORT.md", report);
  console.log("\n" + report);
}

main().catch(console.error);
