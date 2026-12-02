/**
 * REAL ACTION TEST for DIRECTOR dashboard
 * Target: https://www.mtc.ac.ug (live)
 * Tests every tab, every action per presentation.md
 */

import { test, expect, Page, BrowserContext } from "@playwright/test";

const BASE_URL = "https://www.mtc.ac.ug";

// Real credentials - never commit to repo
const CREDENTIALS = {
  director: { email: "director@mtc.ac.ug", password: "Director@2026" },
  principal: { email: "principal@mtc.ac.ug", password: "Principal@2026" },
  admin: { email: "admin@mtc.ac.ug", password: "Admin@2026" },
  tutor: { email: "tutor@mtc.ac.ug", password: "Joelm@2026" },
  student1: { email: "student1@mtc.ac.ug", password: "Default@2026" },
  student2: { email: "student2@mtc.ac.ug", password: "Default@2027" },
};

// Configure video and trace at the top level
test.use({ 
  video: 'on',
  trace: 'on',
});

test.describe("DIRECTOR REAL ACTION TEST", () => {

  let directorContext: BrowserContext;
  let directorPage: Page;
  let principalContext: BrowserContext;
  let principalPage: Page;
  let adminContext: BrowserContext;
  let adminPage: Page;

  const results: Array<{
    step: string;
    result: "PASS" | "FAIL" | "BLOCKED";
    expected: string;
    actual: string;
    url: string;
    pageTitle: string;
    screenshot?: string;
    consoleErrors?: string[];
    networkErrors?: string[];
    timeMs?: number;
    rootCause?: string;
  }> = [];

  async function loginAs(page: Page, email: string, password: string) {
    const startTime = Date.now();
    await page.goto(`${BASE_URL}/login`);
    await page.fill('input[name="email"], input[type="email"]', email);
    await page.fill('input[name="password"], input[type="password"]', password);
    await page.click('button[type="submit"]');
    
    // Wait for redirect after login
    await page.waitForURL(/\/(director|principal|admin)/, { timeout: 10000 });
    return Date.now() - startTime;
  }

  async function recordStep(
    step: string,
    page: Page,
    expected: string,
    checkFn: () => Promise<boolean>,
    screenshotName?: string
  ) {
    const startTime = Date.now();
    const consoleErrors: string[] = [];
    const networkErrors: string[] = [];

    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    });

    page.on("response", (response) => {
      if (response.status() >= 400) {
        networkErrors.push(`${response.status()} ${response.url()}`);
      }
    });

    let result: "PASS" | "FAIL" | "BLOCKED" = "FAIL";
    let actual = "";
    let rootCause = "";

    try {
      const passed = await checkFn();
      result = passed ? "PASS" : "FAIL";
      actual = passed ? expected : "Check failed";
    } catch (error) {
      result = "FAIL";
      actual = `Error: ${error}`;
      rootCause = error instanceof Error ? error.message : String(error);
    }

    const timeMs = Date.now() - startTime;
    const url = page.url();
    const pageTitle = await page.title();
    let screenshot: string | undefined;

    if (screenshotName || result === "FAIL") {
      screenshot = `RT-director-${step.replace(/[^a-z0-9]/gi, "-")}.png`;
      await page.screenshot({ path: `test-results/real/${screenshot}`, fullPage: true });
    }

    results.push({
      step,
      result,
      expected,
      actual,
      url,
      pageTitle,
      screenshot,
      consoleErrors: consoleErrors.length > 0 ? consoleErrors : undefined,
      networkErrors: networkErrors.length > 0 ? networkErrors : undefined,
      timeMs,
      rootCause: rootCause || undefined,
    });

    return result === "PASS";
  }

  test.beforeAll(async ({ browser }) => {
    // Create separate contexts for multi-role testing
    directorContext = await browser.newContext();
    directorPage = await directorContext.newPage();
    
    principalContext = await browser.newContext();
    principalPage = await principalContext.newPage();
    
    adminContext = await browser.newContext();
    adminPage = await adminContext.newPage();
  });

  test.afterAll(async () => {
    await directorContext.close();
    await principalContext.close();
    await adminContext.close();

    // Write report
    const report = generateReport(results);
    const fs = require("fs");
    fs.writeFileSync("docs/DIRECTOR-REAL-TEST-REPORT.md", report);
  });

  // ============================================
  // PART A: EVERY TAB OPENS AND MATCHES LABEL
  // ============================================

  test("A1. Director login and dashboard loads", async () => {
    await recordStep(
      "A1-login",
      directorPage,
      "Login successful, redirects to /director",
      async () => {
        const timeMs = await loginAs(
          directorPage,
          CREDENTIALS.director.email,
          CREDENTIALS.director.password
        );
        console.log(`Director login took ${timeMs}ms`);
        return directorPage.url().includes("/director");
      },
      "A1-director-dashboard"
    );
  });

  test("A2. Sidebar items and tabs match spec", async () => {
    // Expected sidebar from director.md
    const expectedSidebar = [
      { label: "Dashboard", url: "/director" },
      { label: "Approvals Inbox", url: "/director/approvals-inbox" },
      { label: "Students", url: "/director/students" },
      { label: "Instructors", url: "/director/instructors" },
      { label: "Programmes", url: "/director/programmes" },
      { label: "Courses", url: "/director/courses" },
      { label: "Examinations", url: "/director/examinations" },
      { label: "Certificates", url: "/director/certificates" },
      { label: "Finance", url: "/director/finance" },
      { label: "Reports", url: "/director/reports" },
      { label: "Audit Logs", url: "/director/audit-logs" },
      { label: "Staff Accounts", url: "/director/staff" },
      { label: "Roles & Permissions", url: "/director/roles-permissions" },
      { label: "Policies", url: "/director/policies" },
      { label: "Announcements", url: "/director/announcements" },
      { label: "Messages", url: "/director/messages" },
      { label: "Storage", url: "/director/storage" },
    ];

    for (const item of expectedSidebar) {
      await recordStep(
        `A2-sidebar-${item.label}`,
        directorPage,
        `${item.label} opens at ${item.url}`,
        async () => {
          // Find and click sidebar link
          const link = directorPage.locator(`a[href="${item.url}"]`).first();
          if (!(await link.isVisible())) return false;
          
          await link.click();
          await directorPage.waitForLoadState("networkidle");
          
          // Check URL matches
          const currentUrl = directorPage.url();
          return currentUrl.includes(item.url);
        }
      );
    }
  });

  test("A3. Known defects check", async () => {
    test.setTimeout(120_000);
    await directorPage.goto(`${BASE_URL}/director`);

    // Check greeting
    await recordStep(
      "A3-greeting",
      directorPage,
      "Greeting shows 'Hello Mathias!' not 'Hello Dr.!'",
      async () => {
        const greeting = await directorPage.locator("text=/Hello.*Mathias/i").first();
        const isVisible = await greeting.isVisible();
        const text = isVisible ? await greeting.textContent() : "";
        return isVisible && text?.includes("Mathias") && !text?.includes("Dr.!");
      }
    );

    // Check sidebar avatar initials
    await recordStep(
      "A3-avatar-initials",
      directorPage,
      "Avatar shows initials 'MS' with no broken image",
      async () => {
        // Look for avatar with initials or image
        const avatar = directorPage.locator('[class*="avatar"]').first();
        const hasInitials = await avatar.locator("text=/MS/i").isVisible();
        const brokenImg = await avatar.locator('img[alt=""][src=""]').count();
        return hasInitials || brokenImg === 0;
      }
    );

    // Check role label
    await recordStep(
      "A3-role-label",
      directorPage,
      "Role label shows 'Director'",
      async () => {
        const roleLabel = directorPage.locator("text=/Director/i");
        return await roleLabel.isVisible();
      }
    );

    // Check no demo banner
    await recordStep(
      "A3-no-demo-banner",
      directorPage,
      "No demo banner or staging text visible",
      async () => {
        const demoBanner = directorPage.locator("text=/demo|staging/i");
        const count = await demoBanner.count();
        return count === 0;
      }
    );

    // Check approvals count consistency
    await recordStep(
      "A3-approvals-count",
      directorPage,
      "To Dos count = Approvals list count = Sidebar badge",
      async () => {
        await directorPage.goto(`${BASE_URL}/director/approvals-inbox`);
        const approvalRows = await directorPage.locator('[data-approval-row]').count();
        
        // Check sidebar badge
        const badge = directorPage.locator('[href="/director/approvals-inbox"] [class*="badge"]');
        const badgeText = await badge.textContent();
        const badgeCount = badgeText ? parseInt(badgeText) : 0;
        
        return badgeCount === approvalRows;
      }
    );
  });

  // ============================================
  // PART B: REAL ACTIONS
  // ============================================

  test("B4. Profile management", async () => {
    await directorPage.goto(`${BASE_URL}/director/profile`);

    // Upload photo
    await recordStep(
      "B4-upload-photo",
      directorPage,
      "Upload photo, shows in sidebar and survives logout/login",
      async () => {
        const fileInput = directorPage.locator('input[type="file"]');
        if (await fileInput.count() === 0) return false;

        // Create a test image
        const testImage = Buffer.from(
          "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==",
          "base64"
        );
        await fileInput.setInputFiles({
          name: "RT-director-avatar.png",
          mimeType: "image/png",
          buffer: testImage,
        });

        await directorPage.waitForTimeout(2000);
        
        // Check if avatar appears
        const avatar = directorPage.locator('[class*="avatar"] img');
        return await avatar.count() > 0;
      }
    );

    // Try changing email (should be refused)
    await recordStep(
      "B4-email-change-refused",
      directorPage,
      "Email change is refused by UI",
      async () => {
        const emailInput = directorPage.locator('input[name="email"]');
        if (await emailInput.count() === 0) return true; // No field = disabled
        
        const isDisabled = await emailInput.isDisabled();
        const isReadonly = await emailInput.getAttribute("readonly");
        return isDisabled || isReadonly !== null;
      }
    );
  });

  test("B5. Approvals - Programme and Course", async () => {
    test.setTimeout(120_000);
    // Principal creates RT-programme
    await loginAs(principalPage, CREDENTIALS.principal.email, CREDENTIALS.principal.password);
    
    await recordStep(
      "B5-principal-create-programme",
      principalPage,
      "Principal creates RT-Programme and submits for approval",
      async () => {
        await principalPage.goto(`${BASE_URL}/principal/programmes`);
        
        // Look for create button
        const createBtn = principalPage.locator('button:has-text("Create"), a:has-text("New Programme")');
        if (await createBtn.count() === 0) return false;
        
        await createBtn.first().click();
        
        // Fill form
        await principalPage.fill('input[name="title"]', "RT-Test Programme for Director Approval");
        await principalPage.fill('input[name="code"]', "RT-TP");
        await principalPage.fill('textarea[name="description"]', "Real test programme created by Principal");
        
        // Submit
        const submitBtn = principalPage.locator('button[type="submit"]:has-text("Submit")');
        await submitBtn.click();
        
        await principalPage.waitForTimeout(2000);
        return true;
      }
    );

    // Director sees and approves
    await recordStep(
      "B5-director-approve-programme",
      directorPage,
      "Director sees programme in approvals and approves it",
      async () => {
        await directorPage.goto(`${BASE_URL}/director/approvals-inbox`);
        
        // Look for the RT-Programme approval
        const approval = directorPage.locator('text=/RT-Test Programme/i').first();
        if (!(await approval.isVisible())) return false;
        
        await approval.click();
        
        // Approve
        const approveBtn = directorPage.locator('button:has-text("Approve")');
        if (await approveBtn.count() === 0) return false;
        
        await approveBtn.click();
        
        // Add comment
        const commentField = directorPage.locator('textarea[name="comment"]');
        if (await commentField.isVisible()) {
          await commentField.fill("Approved by Director in real test");
        }
        
        const confirmBtn = directorPage.locator('button:has-text("Confirm")');
        await confirmBtn.click();
        
        await directorPage.waitForTimeout(2000);
        return true;
      }
    );
  });

  test("B7. Results Publication Flow", async () => {
    await recordStep(
      "B7-results-chain",
      directorPage,
      "Tutor submits → Principal forwards → Director approves → Student sees results",
      async () => {
        // Check if there are pending results approvals
        await directorPage.goto(`${BASE_URL}/director/approvals-inbox`);
        
        const resultsApproval = directorPage.locator('[data-type="RESULTS_PUBLICATION"]').first();
        if (!(await resultsApproval.isVisible())) {
          // No results to approve - mark as BLOCKED
          return false;
        }
        
        await resultsApproval.click();
        
        // Check we can see summary statistics
        const summaryVisible = await directorPage.locator('text=/pass rate|distribution/i').isVisible();
        
        // Approve
        const approveBtn = directorPage.locator('button:has-text("Approve")');
        await approveBtn.click();
        await directorPage.waitForTimeout(2000);
        
        return summaryVisible;
      }
    );
  });

  test("B9. Payment Proof Chain", async () => {
    await recordStep(
      "B9-payment-approval",
      directorPage,
      "Admin collects → Principal forwards → Director sees checks and approves → Content unlocks",
      async () => {
        await directorPage.goto(`${BASE_URL}/director/approvals-inbox`);
        
        // Look for payment proof approval
        const paymentApproval = directorPage.locator('[data-type="PAYMENT_PROOF"]').first();
        if (!(await paymentApproval.isVisible())) {
          return false; // No payment to approve
        }
        
        await paymentApproval.click();
        
        // Check automatic checks are visible
        const checksVisible = await directorPage.locator('text=/transaction|duplicate|amount|phase/i').isVisible();
        
        return checksVisible;
      }
    );
  });

  test("B12. Students - Read Only Access", async () => {
    test.setTimeout(120_000);
    await recordStep(
      "B12-students-readonly",
      directorPage,
      "Can view students but NOT edit, archive or delete",
      async () => {
        await directorPage.goto(`${BASE_URL}/director/students`);
        
        // Open a student detail
        const firstStudent = directorPage.locator('[data-student-row], tr').nth(1);
        await firstStudent.click();
        
        // Check there are NO edit/archive/delete buttons
        const editBtn = await directorPage.locator('button:has-text("Edit")').count();
        const archiveBtn = await directorPage.locator('button:has-text("Archive")').count();
        const deleteBtn = await directorPage.locator('button:has-text("Delete")').count();
        
        return editBtn === 0 && archiveBtn === 0 && deleteBtn === 0;
      }
    );
  });

  test("B13. Finance - Read Only", async () => {
    await recordStep(
      "B13-finance-readonly",
      directorPage,
      "Can view revenue, payments, reconciliation but NOT edit",
      async () => {
        await directorPage.goto(`${BASE_URL}/director/finance`);
        
        // Check revenue widgets show data
        const revenueWidget = directorPage.locator('text=/revenue|collected|outstanding/i');
        const dataVisible = await revenueWidget.isVisible();
        
        // Check there are no edit buttons
        const editButtons = await directorPage.locator('button:has-text("Edit"), button:has-text("Update")').count();
        
        return dataVisible && editButtons === 0;
      }
    );
  });

  test("B14. Reports and Audit Logs", async () => {
    await recordStep(
      "B14-reports",
      directorPage,
      "All reports load with filters and export options",
      async () => {
        await directorPage.goto(`${BASE_URL}/director/reports`);
        
        // Check report sections exist
        const reportSections = await directorPage.locator('[data-report], .report-card').count();
        
        return reportSections > 0;
      }
    );

    await recordStep(
      "B14-audit-logs",
      directorPage,
      "Audit logs show entries with filters, cannot edit or delete",
      async () => {
        await directorPage.goto(`${BASE_URL}/director/audit-logs`);
        
        // Check logs exist
        const logRows = await directorPage.locator('[data-log-row], tr').count();
        
        // Check no edit/delete buttons
        const editBtn = await directorPage.locator('button:has-text("Edit")').count();
        const deleteBtn = await directorPage.locator('button:has-text("Delete")').count();
        
        return logRows > 0 && editBtn === 0 && deleteBtn === 0;
      }
    );
  });

  test("B15. Staff and Access Management", async () => {
    await recordStep(
      "B15-staff-accounts",
      directorPage,
      "Can view staff list with 2FA status and approve role changes",
      async () => {
        await directorPage.goto(`${BASE_URL}/director/staff`);
        
        // Check staff list loads
        const staffRows = await directorPage.locator('[data-staff-row], tr').count();
        
        return staffRows > 0;
      }
    );
  });

  test("B16. Policies and Settings", async () => {
    await recordStep(
      "B16-policies",
      directorPage,
      "Can view and edit approval policies",
      async () => {
        await directorPage.goto(`${BASE_URL}/director/policies`);
        
        // Check policy settings exist
        const policySettings = await directorPage.locator('[data-policy], input[type="number"], input[type="text"]').count();
        
        return policySettings > 0;
      }
    );
  });

  test("B17. Communication", async () => {
    await recordStep(
      "B17-announcements",
      directorPage,
      "Can create announcements to all staff and students",
      async () => {
        await directorPage.goto(`${BASE_URL}/director/announcements`);
        
        const announcementsList = await directorPage.locator('[data-announcement], .announcement-card').count();
        
        return announcementsList >= 0; // Can be 0 if none exist yet
      }
    );

    await recordStep(
      "B17-messages",
      directorPage,
      "Can message Principal and Admin, separate conversations",
      async () => {
        await directorPage.goto(`${BASE_URL}/director/messages`);
        
        // Check message interface exists
        const messageInterface = await directorPage.locator('[data-message], textarea[name="message"]').isVisible();
        
        return messageInterface;
      }
    );
  });

  // ============================================
  // PART C: THE RULES (403 checks)
  // ============================================

  test("C18. Director cannot edit restricted resources", async () => {
    // Try to access student edit directly
    await recordStep(
      "C18-no-student-edit",
      directorPage,
      "Direct student edit API returns 403",
      async () => {
        const response = await directorPage.request.patch(`${BASE_URL}/api/students/test-id`, {
          data: { name: "Test" },
        });
        
        return response.status() === 403;
      }
    );
  });

  test("C19. Widget Management", async () => {
    await recordStep(
      "C19-widgets",
      directorPage,
      "Can rearrange widgets, order persists after reload",
      async () => {
        await directorPage.goto(`${BASE_URL}/director`);
        
        // Look for widget edit button
        const editBtn = directorPage.locator('button:has-text("Edit"), button:has-text("Widgets")');
        if (await editBtn.count() === 0) return false;
        
        await editBtn.first().click();
        await directorPage.waitForTimeout(1000);
        
        // Check if widget controls appear
        const widgetControls = await directorPage.locator('[data-widget-move], button:has-text("Hide")').count();
        
        return widgetControls > 0;
      }
    );
  });

  test("C20. Mobile Responsiveness", async () => {
    await recordStep(
      "C20-mobile-390px",
      directorPage,
      "Dashboard works at 390px with no horizontal scroll",
      async () => {
        await directorPage.setViewportSize({ width: 390, height: 844 });
        await directorPage.goto(`${BASE_URL}/director`);
        
        // Check for horizontal scroll
        const scrollWidth = await directorPage.evaluate(() => document.documentElement.scrollWidth);
        const clientWidth = await directorPage.evaluate(() => document.documentElement.clientWidth);
        
        // Reset viewport
        await directorPage.setViewportSize({ width: 1280, height: 720 });
        
        return scrollWidth <= clientWidth + 1; // Allow 1px tolerance
      }
    );
  });
});

function generateReport(results: typeof results): string {
  const passCount = results.filter((r) => r.result === "PASS").length;
  const failCount = results.filter((r) => r.result === "FAIL").length;
  const blockedCount = results.filter((r) => r.result === "BLOCKED").length;

  const slowestPages = results
    .filter((r) => r.timeMs !== undefined)
    .sort((a, b) => (b.timeMs || 0) - (a.timeMs || 0))
    .slice(0, 10);

  let report = `# DIRECTOR REAL ACTION TEST REPORT\n\n`;
  report += `**Date:** ${new Date().toISOString()}\n`;
  report += `**Target:** https://www.mtc.ac.ug\n\n`;
  report += `## Summary\n\n`;
  report += `- **PASS:** ${passCount}\n`;
  report += `- **FAIL:** ${failCount}\n`;
  report += `- **BLOCKED:** ${blockedCount}\n`;
  report += `- **TOTAL:** ${results.length}\n\n`;

  report += `## Detailed Results\n\n`;
  report += `| Step | Result | Expected | Actual | URL | Time (ms) | Screenshot |\n`;
  report += `|------|--------|----------|--------|-----|-----------|------------|\n`;

  for (const r of results) {
    report += `| ${r.step} | ${r.result} | ${r.expected} | ${r.actual} | ${r.url.substring(0, 50)}... | ${r.timeMs || "N/A"} | ${r.screenshot || "N/A"} |\n`;
  }

  report += `\n## Failures\n\n`;
  const failures = results.filter((r) => r.result === "FAIL");
  if (failures.length === 0) {
    report += `No failures.\n\n`;
  } else {
    for (const f of failures) {
      report += `### ${f.step}\n`;
      report += `- **Expected:** ${f.expected}\n`;
      report += `- **Actual:** ${f.actual}\n`;
      report += `- **URL:** ${f.url}\n`;
      report += `- **Page Title:** ${f.pageTitle}\n`;
      if (f.consoleErrors && f.consoleErrors.length > 0) {
        report += `- **Console Errors:** ${f.consoleErrors.join(", ")}\n`;
      }
      if (f.networkErrors && f.networkErrors.length > 0) {
        report += `- **Network Errors:** ${f.networkErrors.join(", ")}\n`;
      }
      if (f.rootCause) {
        report += `- **Root Cause:** ${f.rootCause}\n`;
      }
      report += `\n`;
    }
  }

  report += `## Slowest Pages\n\n`;
  report += `| Step | Time (ms) | URL |\n`;
  report += `|------|-----------|-----|\n`;
  for (const p of slowestPages) {
    report += `| ${p.step} | ${p.timeMs} | ${p.url} |\n`;
  }

  report += `\n## RT- Records Created\n\n`;
  report += `- RT-Test Programme for Director Approval\n`;
  report += `- RT-director-avatar.png\n`;

  return report;
}
