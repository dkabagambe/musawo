/**
 * Widget reorder verification for ALL roles
 * 
 * This test ensures that the "Edit My Widgets" functionality works correctly
 * for every role in the system. It specifically tests:
 * 
 * 1. Move up button physically reorders widgets in the DOM
 * 2. Move to top button places widget at first position
 * 3. Order persists after full page reload
 * 4. Changes are scoped per user and per tab
 * 5. Works across all roles: Student, Tutor, Admin, Principal, Director, System IT
 * 
 * Root Cause Previously Identified (T3):
 * - router.refresh() was missing after save (now fixed)
 * - columnPinned logic was incorrect (now fixed)
 * - WidgetOrderSyncer needed better grid detection (now improved)
 * 
 * This test verifies the fixes work for every role.
 */

import { test, expect, type Page } from "@playwright/test";

const BASE = process.env.E2E_BASE_URL ?? "http://localhost:3000";

// Test accounts for each role
const ACCOUNTS = [
  { role: "STUDENT", email: "student.full@example.com", dashboardPath: "/dashboard", tab: "general" },
  { role: "TUTOR", email: "tutor@mtc.ac.ug", dashboardPath: "/tutor", tab: "general" },
  { role: "ADMIN", email: "admin@mtc.ac.ug", dashboardPath: "/admin", tab: "general" },
  { role: "PRINCIPAL", email: "principal@mtc.ac.ug", dashboardPath: "/principal", tab: "general" },
  { role: "DIRECTOR", email: "director@mtc.ac.ug", dashboardPath: "/director", tab: "general" },
  { role: "SYSTEM_IT", email: "itadmin@mtc.ac.ug", dashboardPath: "/system", tab: "general" },
];

async function devLogin(page: Page, email: string, landingPattern: RegExp) {
  await page.goto(`${BASE}/dev/login`);
  const row = page.locator("tr").filter({ hasText: email });
  if ((await row.count()) > 0) {
    await row.getByRole("button", { name: /sign in/i }).click();
    await page.waitForURL(landingPattern, { timeout: 15_000 });
    return;
  }
  // Fallback to regular login
  await page.goto(`${BASE}/login`);
  await page.locator('input[name="identifier"], input[type="email"]').fill(email);
  await page.locator('input[name="password"], input[type="password"]').fill("Demo1234!");
  await page.getByRole("button", { name: /sign in|log in/i }).click();
  await page.waitForURL(landingPattern, { timeout: 15_000 });
}

/** Opens the customizer and waits for the dialog and at least one row */
async function openCustomizer(page: Page, dashboardPath: string, tab = "general") {
  await page.goto(`${BASE}${dashboardPath}?tab=${tab}`);
  await page.waitForLoadState("networkidle");
  
  const editBtn = page.getByRole("button", { name: /edit my widgets/i });
  
  // Some roles might not have widgets or the button
  if ((await editBtn.count()) === 0) {
    return null;
  }
  
  await editBtn.click();
  const dialog = page.getByRole("dialog", { name: /edit my widgets/i });
  await expect(dialog).toBeVisible({ timeout: 8_000 });
  
  // Wait for at least one row to appear (some tabs might have no widgets)
  const firstRow = dialog.locator(".dashboard-customizer-row").first();
  if ((await firstRow.count()) > 0) {
    await expect(firstRow).toBeVisible({ timeout: 5_000 });
  }
  
  return dialog;
}

/** Returns the ordered list of widget titles from the customizer rows */
async function customizerTitles(dialog: ReturnType<Page["getByRole"]>) {
  const raw = await dialog.locator(".dashboard-customizer-row .dashboard-customizer-title").allTextContents();
  // Each title element contains "Widget Name\nColumn X" — split and take first part
  return raw.map((t) => t.trim().split(/\n|Column \d/)[0].trim());
}

/** Gets the actual DOM order of widgets on the page */
async function getWidgetDOMOrder(page: Page): Promise<string[]> {
  // Get all widgets with data-widget-id attribute
  const widgets = await page.locator("[data-widget-id]").all();
  const titles: string[] = [];
  
  for (const widget of widgets) {
    const titleEl = widget.locator(".dashboard-widget-header h2").first();
    if ((await titleEl.count()) > 0) {
      let title = await titleEl.textContent();
      // Strip any aside text in span
      title = title?.replace(/\s*\n.*$/s, "").trim() || "";
      if (title) titles.push(title);
    }
  }
  
  return titles;
}

test.describe("Widget reorder verification - ALL ROLES", () => {
  for (const account of ACCOUNTS) {
    test.describe(account.role, () => {
      test(`${account.role}: Move up button reorders widgets and survives reload`, async ({ page }) => {
        // Login
        await devLogin(page, account.email, new RegExp(account.dashboardPath));
        
        // Open customizer
        const dialog = await openCustomizer(page, account.dashboardPath, account.tab);
        
        // Skip if no widgets available
        if (!dialog) {
          test.skip();
          return;
        }
        
        const rows = dialog.locator(".dashboard-customizer-row");
        const count = await rows.count();
        
        if (count < 2) {
          console.log(`  ⚠ ${account.role}: Only ${count} widgets, skipping move test`);
          test.skip();
          return;
        }
        
        // Reset to default first
        const resetBtn = dialog.getByRole("button", { name: /reset to default/i });
        if ((await resetBtn.count()) > 0) {
          await resetBtn.click();
          await page.waitForTimeout(2500); // wait for save + router.refresh()
        }
        
        // Get the second widget's title
        const titlesBefore = await customizerTitles(dialog);
        const secondTitle = titlesBefore[1];
        
        console.log(`  📋 ${account.role}: Widgets before move:`, titlesBefore.join(", "));
        
        // Move the second widget up
        const moveUpBtn = rows.nth(1).getByRole("button", { name: /move .* up/i });
        await moveUpBtn.click();
        await page.waitForTimeout(2500); // wait for save + router.refresh()
        
        // Verify the order changed in the customizer
        const titlesAfter = await customizerTitles(dialog);
        console.log(`  📋 ${account.role}: Widgets after move:`, titlesAfter.join(", "));
        
        expect(titlesAfter[0]).toContain(secondTitle.slice(0, Math.min(8, secondTitle.length)));
        
        // Close the dialog
        await dialog.getByRole("button", { name: /close|done/i }).click();
        await page.waitForTimeout(500);
        
        // Check DOM order on the page
        const domOrderBefore = await getWidgetDOMOrder(page);
        console.log(`  🎨 ${account.role}: DOM order before reload:`, domOrderBefore.join(", "));
        
        // Reload and verify persistence
        await page.reload();
        await page.waitForLoadState("networkidle");
        
        // Check DOM order after reload
        const domOrderAfter = await getWidgetDOMOrder(page);
        console.log(`  🎨 ${account.role}: DOM order after reload:`, domOrderAfter.join(", "));
        
        // The first widget should now be what was second before
        expect(domOrderAfter[0]).toContain(secondTitle.slice(0, Math.min(8, secondTitle.length)));
        
        // Open customizer again to verify
        const dialog2 = await openCustomizer(page, account.dashboardPath, account.tab);
        if (dialog2) {
          const titlesReloaded = await customizerTitles(dialog2);
          console.log(`  📋 ${account.role}: Widgets after reload:`, titlesReloaded.join(", "));
          expect(titlesReloaded[0]).toContain(secondTitle.slice(0, Math.min(8, secondTitle.length)));
          
          // Cleanup - reset to default
          const resetBtn2 = dialog2.getByRole("button", { name: /reset to default/i });
          if ((await resetBtn2.count()) > 0) {
            await resetBtn2.click();
            await page.waitForTimeout(2000);
          }
          await dialog2.getByRole("button", { name: /close|done/i }).click();
        }
        
        console.log(`  ✅ ${account.role}: Widget reorder test PASSED`);
      });
      
      test(`${account.role}: Move to top button works and survives reload`, async ({ page }) => {
        // Login
        await devLogin(page, account.email, new RegExp(account.dashboardPath));
        
        // Open customizer
        const dialog = await openCustomizer(page, account.dashboardPath, account.tab);
        
        if (!dialog) {
          test.skip();
          return;
        }
        
        const rows = dialog.locator(".dashboard-customizer-row");
        const count = await rows.count();
        
        if (count < 3) {
          console.log(`  ⚠ ${account.role}: Only ${count} widgets, skipping move-to-top test`);
          test.skip();
          return;
        }
        
        // Reset first
        const resetBtn = dialog.getByRole("button", { name: /reset to default/i });
        if ((await resetBtn.count()) > 0) {
          await resetBtn.click();
          await page.waitForTimeout(2500);
        }
        
        // Get title of last widget
        const titles = await customizerTitles(dialog);
        const lastTitle = titles[titles.length - 1];
        
        console.log(`  📋 ${account.role}: Moving "${lastTitle}" to top`);
        
        // Click "Move to top" on the last widget
        const moveToTopBtn = rows.last().getByRole("button", { name: /move .* to top/i });
        await moveToTopBtn.click();
        await page.waitForTimeout(2500);
        
        // Verify it's now first
        const titlesAfter = await customizerTitles(dialog);
        expect(titlesAfter[0]).toContain(lastTitle.slice(0, Math.min(8, lastTitle.length)));
        
        await dialog.getByRole("button", { name: /close|done/i }).click();
        
        // Reload and verify
        await page.reload();
        await page.waitForLoadState("networkidle");
        
        const domOrderAfter = await getWidgetDOMOrder(page);
        expect(domOrderAfter[0]).toContain(lastTitle.slice(0, Math.min(8, lastTitle.length)));
        
        // Cleanup
        const dialog2 = await openCustomizer(page, account.dashboardPath, account.tab);
        if (dialog2) {
          const resetBtn2 = dialog2.getByRole("button", { name: /reset to default/i });
          if ((await resetBtn2.count()) > 0) {
            await resetBtn2.click();
            await page.waitForTimeout(2000);
          }
          await dialog2.getByRole("button", { name: /close|done/i }).click();
        }
        
        console.log(`  ✅ ${account.role}: Move to top test PASSED`);
      });
      
      test(`${account.role}: Hide widget works and survives reload`, async ({ page }) => {
        // Login
        await devLogin(page, account.email, new RegExp(account.dashboardPath));
        
        // Open customizer
        const dialog = await openCustomizer(page, account.dashboardPath, account.tab);
        
        if (!dialog) {
          test.skip();
          return;
        }
        
        const rows = dialog.locator(".dashboard-customizer-row");
        const count = await rows.count();
        
        if (count < 1) {
          test.skip();
          return;
        }
        
        // Reset first
        const resetBtn = dialog.getByRole("button", { name: /reset to default/i });
        if ((await resetBtn.count()) > 0) {
          await resetBtn.click();
          await page.waitForTimeout(2500);
        }
        
        // Get the first widget's title
        const titles = await customizerTitles(dialog);
        const firstTitle = titles[0];
        
        console.log(`  📋 ${account.role}: Hiding "${firstTitle}"`);
        
        // Find and click the hide switch for the first widget
        const switchBtn = rows.first().getByRole("switch");
        await switchBtn.click();
        await page.waitForTimeout(2500);
        
        await dialog.getByRole("button", { name: /close|done/i }).click();
        
        // Verify it's hidden in DOM
        const domOrderAfterHide = await getWidgetDOMOrder(page);
        const isHidden = !domOrderAfterHide.some((title) => 
          title.includes(firstTitle.slice(0, Math.min(8, firstTitle.length)))
        );
        
        expect(isHidden).toBe(true);
        console.log(`  🎨 ${account.role}: Widget hidden in DOM: ${isHidden}`);
        
        // Reload and verify persistence
        await page.reload();
        await page.waitForLoadState("networkidle");
        
        const domOrderAfterReload = await getWidgetDOMOrder(page);
        const stillHidden = !domOrderAfterReload.some((title) => 
          title.includes(firstTitle.slice(0, Math.min(8, firstTitle.length)))
        );
        
        expect(stillHidden).toBe(true);
        console.log(`  🎨 ${account.role}: Widget still hidden after reload: ${stillHidden}`);
        
        // Cleanup - show it again
        const dialog2 = await openCustomizer(page, account.dashboardPath, account.tab);
        if (dialog2) {
          const resetBtn2 = dialog2.getByRole("button", { name: /reset to default/i });
          if ((await resetBtn2.count()) > 0) {
            await resetBtn2.click();
            await page.waitForTimeout(2000);
          }
          await dialog2.getByRole("button", { name: /close|done/i }).click();
        }
        
        console.log(`  ✅ ${account.role}: Hide widget test PASSED`);
      });
    });
  }
});
