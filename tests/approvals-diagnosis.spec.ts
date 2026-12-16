import { test, expect } from "@playwright/test";

/**
 * DIAGNOSTIC TEST: Evidence gathering for approval/notification mismatch
 * This test captures the exact data behind each widget and list to identify root causes
 */

test.describe("Approvals Data Diagnosis", () => {
  test("Director: Compare all data sources", async ({ browser }) => {
    const context = await browser.newContext();
    const page = await context.newPage();

    // Login as Director
    await page.goto("http://localhost:3000/login");
    await page.fill('input[type="email"]', "director@musawo.ug");
    await page.fill('input[type="password"]', "director123");
    await page.click('button[type="submit"]');
    await page.waitForURL("**/director/**");

    console.log("\n=== DIRECTOR DIAGNOSIS ===\n");

    // 1. Dashboard Pending Approvals widget
    await page.goto("http://localhost:3000/director");
    await page.waitForLoadState("networkidle");
    
    const pendingApprovalsText = await page.locator('text="Pending Approvals"').locator("..").textContent();
    console.log("1. PENDING APPROVALS WIDGET:");
    console.log(pendingApprovalsText);

    // 2. To Dos widget
    const toDosText = await page.locator('text="To Dos"').locator("..").textContent();
    console.log("\n2. TO DOS WIDGET:");
    console.log(toDosText);

    // 3. Recent Decisions (if visible)
    const hasRecentDecisions = await page.locator('text="Recent Decisions"').count();
    console.log("\n3. RECENT DECISIONS WIDGET:");
    console.log(hasRecentDecisions > 0 ? "Widget exists" : "Widget missing");

    // 4. Approvals list page
    await page.goto("http://localhost:3000/director/approvals");
    await page.waitForLoadState("networkidle");
    
    const approvalRows = await page.locator('[data-approval-id], tr:has(td)').count();
    console.log("\n4. APPROVALS LIST PAGE:");
    console.log(`Visible rows: ${approvalRows}`);
    
    // Try to extract approval details
    const approvalDetails = await page.locator("text=/Instructor update|Institution announcement|Programme|Course/").allTextContents();
    console.log("Types found:", approvalDetails.slice(0, 10));

    // 5. Sidebar badge
    const sidebarBadge = await page.locator('[href*="/director/approvals"]').locator("..").textContent();
    console.log("\n5. SIDEBAR BADGE:");
    console.log(sidebarBadge);

    // 6. Bell notifications
    await page.goto("http://localhost:3000/director");
    const bellBadge = await page.locator('button:has-text("Notifications") [class*="badge"], [aria-label*="notification"] span').first().textContent();
    console.log("\n6. BELL BADGE:");
    console.log(bellBadge || "No badge");

    // Click bell to see notifications
    await page.click('button:has-text("Notifications"), [aria-label*="notification"]');
    await page.waitForTimeout(1000);
    const notificationCount = await page.locator('[role="dialog"] [data-notification-id], [role="dialog"] .notification-item').count();
    console.log("Notifications in dropdown:", notificationCount);

    await context.close();
  });

  test("Principal: Compare all data sources", async ({ browser }) => {
    const context = await browser.newContext();
    const page = await context.newPage();

    await page.goto("http://localhost:3000/login");
    await page.fill('input[type="email"]', "principal@musawo.ug");
    await page.fill('input[type="password"]', "principal123");
    await page.click('button[type="submit"]');
    await page.waitForURL("**/principal/**");

    console.log("\n=== PRINCIPAL DIAGNOSIS ===\n");

    // Dashboard
    await page.goto("http://localhost:3000/principal");
    await page.waitForLoadState("networkidle");
    
    const pendingApprovalsText = await page.locator('text="Pending Approvals"').locator("..").textContent();
    console.log("PENDING APPROVALS WIDGET:", pendingApprovalsText);

    // Approvals list
    await page.goto("http://localhost:3000/principal/approvals");
    await page.waitForLoadState("networkidle");
    
    const approvalRows = await page.locator('[data-approval-id], tr:has(td)').count();
    console.log("APPROVALS LIST PAGE rows:", approvalRows);

    await context.close();
  });

  test("Inspect actual API responses and database queries", async ({ request }) => {
    console.log("\n=== API/DATABASE LAYER INSPECTION ===");
    console.log("Need to check:");
    console.log("- src/app/director/page.tsx (widget queries)");
    console.log("- src/app/director/approvals/page.tsx (list query)");
    console.log("- Notification queries");
    console.log("- Cache configurations");
  });
});
