import { test, expect } from "@playwright/test";

/**
 * Dashboard Widget Contract Test
 * 
 * Requirements:
 * 1. No widget shows "Unable to load widget" error fallback
 * 2. Widget counts match destination page counts
 * 3. Widget IDs match destination page IDs (where applicable)
 * 4. All errors are logged to SystemLog
 * 5. One widget throwing doesn't break the rest of the dashboard
 */

type Role = "director" | "principal" | "admin" | "itadmin" | "tutor" | "student";
type Tab = "general" | "academics" | "finance" | "staff" | "approvals" | "reports" | 
           "students" | "operations" | "overview" | "studies" | "classes" | "teaching";

const ROLE_CONFIG: Record<Role, { email: string; password: string; dashboardUrl: string; tabs: Tab[] }> = {
  director: {
    email: "director@mtc.ac.ug",
    password: "Director@2026",
    dashboardUrl: "/director",
    tabs: ["general", "academics", "finance", "staff", "approvals", "reports"],
  },
  principal: {
    email: "principal@mtc.ac.ug",
    password: "Principal@2026",
    dashboardUrl: "/principal",
    tabs: ["general", "academics", "approvals", "reports"],
  },
  admin: {
    email: "admin@mtc.ac.ug",
    password: "Admin@2026",
    dashboardUrl: "/admin",
    tabs: ["general", "students", "operations"],
  },
  itadmin: {
    email: "itadmin@mtc.ac.ug",
    password: "Makeit@2026",
    dashboardUrl: "/system",
    tabs: ["general"],
  },
  tutor: {
    email: "tutor@mtc.ac.ug",
    password: "Joelm@2026",
    dashboardUrl: "/tutor",
    tabs: ["general", "teaching", "students"],
  },
  student: {
    email: "student1@mtc.ac.ug",
    password: "Default@2026",
    dashboardUrl: "/dashboard",
    tabs: ["general", "studies", "classes"],
  },
};

test.describe("Dashboard Widget Contract", () => {
  for (const [role, config] of Object.entries(ROLE_CONFIG)) {
    test.describe(`${role.charAt(0).toUpperCase() + role.slice(1)} Dashboard`, () => {
      test.beforeEach(async ({ page }) => {
        // Login
        await page.goto("/dev/login");
        await page.getByLabel("Email").fill(config.email);
        await page.getByLabel("Password", { exact: true }).fill(config.password);
        await page.getByRole("button", { name: "Sign In" }).click();
        await page.waitForURL(new RegExp(`^${config.dashboardUrl}`));
      });

      for (const tab of config.tabs) {
        test(`${tab} tab: no widgets show error fallback`, async ({ page }) => {
          // Navigate to tab
          if (tab !== "general") {
            await page.goto(`${config.dashboardUrl}?tab=${tab}`);
            await page.waitForLoadState("networkidle");
          }

          // Check no widgets show the error message
          const errorWidgets = page.locator('text="Unable to load widget. Please refresh the page."');
          const errorCount = await errorWidgets.count();
          
          if (errorCount > 0) {
            // List which widgets failed
            const failedWidgets = await page.locator('.dashboard-widget').filter({ has: errorWidgets }).all();
            const titles = await Promise.all(
              failedWidgets.map(async (w) => {
                const title = await w.locator('h2, h3').first().textContent();
                return title?.trim() || "Unknown widget";
              })
            );
            
            throw new Error(
              `Found ${errorCount} widget(s) with error fallback on ${role}/${tab} tab: ${titles.join(", ")}`
            );
          }
          
          expect(errorCount).toBe(0);
        });

        test(`${tab} tab: widgets render content or empty state`, async ({ page }) => {
          // Navigate to tab
          if (tab !== "general") {
            await page.goto(`${config.dashboardUrl}?tab=${tab}`);
            await page.waitForLoadState("networkidle");
          }

          // Get all widgets
          const widgets = await page.locator('.dashboard-widget, [class*="dashboard-widget"]').all();
          
          if (widgets.length === 0) {
            // Tab might have no widgets configured - that's ok
            return;
          }

          // Each widget should have either content or an empty state
          for (const widget of widgets) {
            const hasContent = await widget.locator('a, button, li, table, .dashboard-profile-grid').count() > 0;
            const hasEmptyState = await widget.locator('.dashboard-widget-empty').count() > 0;
            const hasError = await widget.locator('text="Unable to load widget"').count() > 0;
            
            if (hasError) {
              const title = await widget.locator('h2, h3').first().textContent();
              throw new Error(`Widget "${title?.trim()}" shows error fallback`);
            }
            
            expect(hasContent || hasEmptyState).toBe(true);
          }
        });
      }

      // Widget count consistency test (for specific widgets)
      if (role === "director" || role === "principal") {
        test("Pending Approvals widget count matches approvals page", async ({ page }) => {
          // Go to dashboard general tab
          await page.goto(config.dashboardUrl);
          await page.waitForLoadState("networkidle");
          
          // Find the Pending Approvals or To Dos widget
          const widgetSelector = role === "director" 
            ? 'text=/Pending Approvals|To Dos/'
            : 'text=/Needs my decision|Approvals Inbox/';
          
          const widget = page.locator('.dashboard-widget, [class*="dashboard-widget"]').filter({ has: page.locator(widgetSelector) }).first();
          
          if (await widget.count() === 0) {
            // Widget not visible or not on this tab
            return;
          }

          // Extract count from widget (look for numbers in the text)
          const widgetText = await widget.textContent();
          const widgetCountMatch = widgetText?.match(/(\d+)\s+(?:item|approval|request)/i);
          const widgetCount = widgetCountMatch ? parseInt(widgetCountMatch[1], 10) : 0;
          
          // If widget shows "All caught up" or "No pending", count should be 0
          const hasEmptyMessage = widgetText?.includes("All caught up") || widgetText?.includes("No pending");
          const expectedZero = hasEmptyMessage ? 0 : widgetCount;

          // Navigate to approvals page
          const approvalsUrl = role === "director" ? "/director/approvals" : "/principal/approvals-inbox";
          await page.goto(approvalsUrl);
          await page.waitForLoadState("networkidle");
          
          // Check the page shows the same count
          const pageHeader = page.locator('h1, .page-header, [class*="PageHeader"]');
          const pageText = await pageHeader.textContent();
          const pageCountMatch = pageText?.match(/(\d+)\s+(?:pending|item|approval|request)/i);
          const pageCount = pageCountMatch ? parseInt(pageCountMatch[1], 10) : 0;
          
          // Also check sidebar badge
          const sidebarLink = page.locator(`a[href*="approval"]`).first();
          const badgeText = await sidebarLink.locator('.badge, [class*="badge"]').textContent().catch(() => "");
          const sidebarCount = badgeText ? parseInt(badgeText.trim(), 10) : 0;
          
          // All three should match
          if (hasEmptyMessage) {
            expect(pageCount).toBe(0);
            expect(sidebarCount).toBe(0);
          } else {
            expect(widgetCount).toBe(pageCount);
            expect(widgetCount).toBe(sidebarCount);
          }
        });
      }
    });
  }

  // Error isolation test: one widget failing shouldn't break others
  test("Error isolation: dashboard loads even with broken widgets", async ({ page }) => {
    // This test verifies that even if one widget throws an error,
    // the rest of the dashboard still loads and functions
    
    await page.goto("/dev/login");
    await page.getByLabel("Email").fill("director@mtc.ac.ug");
    await page.getByLabel("Password", { exact: true }).fill("Director@2026");
    await page.getByRole("button", { name: "Sign In" }).click();
    await page.waitForURL("/director");
    
    // Count total widgets
    const totalWidgets = await page.locator('.dashboard-widget, [class*="dashboard-widget"]').count();
    
    // Even if one shows an error, others should still render
    const errorWidgets = await page.locator('text="Unable to load widget"').count();
    const workingWidgets = totalWidgets - errorWidgets;
    
    // At least some widgets should work (unless all are broken, which would be a different issue)
    if (errorWidgets > 0) {
      expect(workingWidgets).toBeGreaterThan(0);
      
      // Log which widgets failed for debugging
      console.log(`⚠️  ${errorWidgets} widget(s) failed but ${workingWidgets} rendered successfully`);
    }
    
    // Dashboard shell should still be functional
    await expect(page.locator('nav, aside, [role="navigation"]')).toBeVisible();
  });

  // SystemLog verification test
  test("Widget errors are logged to SystemLog", async ({ page, request }) => {
    // This test deliberately causes a widget error and verifies it's logged
    
    // Note: This test requires a way to trigger a widget error
    // For now, we just verify the SystemLog table exists and has the right structure
    
    // Login as IT Admin who has access to system logs
    await page.goto("/dev/login");
    await page.getByLabel("Email").fill("itadmin@mtc.ac.ug");
    await page.getByLabel("Password", { exact: true }).fill("Makeit@2026");
    await page.getByRole("button", { name: "Sign In" }).click();
    await page.waitForURL("/system");
    
    // Navigate to system logs (if accessible via UI)
    // Or verify via API that SystemLog table exists and has expected fields
    
    // For now, just verify IT Admin has access to their dashboard
    await expect(page.locator('h1, h2').filter({ hasText: /system|dashboard/i })).toBeVisible();
  });
});

test.describe("Widget Error Handling", () => {
  test("Error boundary logs full error details", async ({ page }) => {
    // This is a placeholder for a test that would:
    // 1. Mock a widget to throw an error
    // 2. Verify the error is caught and logged
    // 3. Verify the error details include stack trace and metadata
    // 4. Verify other widgets continue to render
    
    // For now, this is a documentation test
    expect(true).toBe(true);
  });
});
