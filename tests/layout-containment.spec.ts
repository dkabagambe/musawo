/**
 * Layout Containment Test
 * 
 * Ensures that all portal pages render content within the shell container
 * and prevent the timetable layout bug from regressing.
 * 
 * This test was added after the timetable layout bug was reintroduced
 * by UI/UX refinement changes that reverted critical CSS properties.
 */

import { test, expect, type Page } from "@playwright/test";

// Test configuration
const ROLES = [
  { 
    name: "tutor", 
    email: "tutor@test.musawo.ug",
    pages: [
      "/tutor",
      "/tutor/courses",
      "/tutor/classes",
      "/tutor/timetable",
      "/tutor/materials",
      "/tutor/students",
      "/tutor/attendance",
      "/tutor/assignments",
      "/tutor/exams",
      "/tutor/results",
    ]
  },
  {
    name: "student",
    email: "student@test.musawo.ug",
    pages: [
      "/dashboard",
      "/dashboard/courses",
      "/dashboard/classes",
      "/dashboard/timetable",
      "/dashboard/assignments",
      "/dashboard/grades",
    ]
  },
  {
    name: "principal",
    email: "principal@test.musawo.ug",
    pages: [
      "/principal",
      "/principal/students",
      "/principal/timetable",
      "/principal/results",
    ]
  },
  {
    name: "director",
    email: "director@test.musawo.ug",
    pages: [
      "/director",
      "/director/staff",
      "/director/finance",
    ]
  },
  {
    name: "admin",
    email: "admin@test.musawo.ug",
    pages: [
      "/admin",
      "/admin/students",
      "/admin/timetable",
      "/admin/courses",
    ]
  },
  {
    name: "itadmin",
    email: "itadmin@test.musawo.ug",
    pages: [
      "/system",
      "/system/settings",
    ]
  },
];

const VIEWPORTS = [
  { width: 1440, height: 900, name: "desktop" },
  { width: 390, height: 844, name: "mobile" },
];

async function login(page: Page, email: string) {
  await page.goto("/login");
  await page.fill('input[name="email"]', email);
  await page.fill('input[name="password"]', "Test123!");
  await page.click('button[type="submit"]');
  await page.waitForURL(/\/(tutor|dashboard|principal|director|admin|system)/);
}

async function checkLayoutContainment(page: Page, pagePath: string, viewport: { width: number; height: number; name: string }) {
  const errors: string[] = [];

  // Get the main container bounds
  const mainContainer = page.locator(".portal-main, .portal-content, main").first();
  const mainBox = await mainContainer.boundingBox();
  
  if (!mainBox) {
    errors.push(`No main container found on ${pagePath}`);
    return errors;
  }

  // Check all visible elements
  const allElements = await page.locator("body *").all();
  
  for (const element of allElements) {
    const box = await element.boundingBox();
    if (!box) continue;

    // Skip elements that are allowed outside (sidebar, topbar, portals/dialogs)
    const classes = await element.getAttribute("class") || "";
    const isAllowedOutside = 
      classes.includes("portal-sidebar") ||
      classes.includes("portal-desktop-sidebar") ||
      classes.includes("portal-topbar") ||
      classes.includes("portal-mobile-drawer") ||
      classes.includes("portal-bottom-nav") ||
      classes.includes("portal-scrim") ||
      element.evaluate(el => {
        // Check if element is in a portal (dialog, drawer)
        let parent = el.parentElement;
        while (parent) {
          const role = parent.getAttribute("role");
          if (role === "dialog" || role === "alertdialog") return true;
          parent = parent.parentElement;
        }
        return false;
      });

    if (await isAllowedOutside) continue;

    // Check if element is outside the main container
    if (box.x < mainBox.x - 5 || box.x + box.width > mainBox.x + mainBox.width + 5) {
      const tag = await element.evaluate(el => el.tagName.toLowerCase());
      const text = await element.textContent();
      const excerpt = text ? text.substring(0, 50) : "";
      
      errors.push(
        `Element outside main container at ${viewport.name}:\n` +
        `  Tag: ${tag}\n` +
        `  Classes: ${classes}\n` +
        `  Text: ${excerpt}\n` +
        `  Box: x=${box.x}, width=${box.width}\n` +
        `  Container: x=${mainBox.x}, width=${mainBox.width}`
      );
    }
  }

  return errors;
}

async function checkScrollAreas(page: Page, pagePath: string) {
  const errors: string[] = [];

  // Check if document scrolls (it shouldn't - only portal-main should scroll)
  const documentScrollHeight = await page.evaluate(() => document.documentElement.scrollHeight);
  const documentClientHeight = await page.evaluate(() => document.documentElement.clientHeight);
  
  if (documentScrollHeight > documentClientHeight + 5) {
    errors.push(
      `Document has scroll (${documentScrollHeight}px > ${documentClientHeight}px) on ${pagePath}. ` +
      `Only .portal-main should scroll.`
    );
  }

  // Check if portal-main exists and has overflow-y: auto
  const portalMainOverflow = await page.locator(".portal-main").first().evaluate(
    el => window.getComputedStyle(el).overflowY
  ).catch(() => null);

  if (portalMainOverflow !== "auto" && portalMainOverflow !== "scroll") {
    errors.push(
      `.portal-main does not have overflow-y: auto on ${pagePath} (found: ${portalMainOverflow})`
    );
  }

  return errors;
}

async function checkDuplicateContent(page: Page, pagePath: string) {
  const errors: string[] = [];

  // Check for duplicate day headings (sign of duplicate timetable rendering)
  const dayHeadings = await page.locator('text=/^(Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday)\\s+\\d/').all();
  const headingTexts = await Promise.all(dayHeadings.map(h => h.textContent()));
  const uniqueHeadings = new Set(headingTexts);
  
  if (headingTexts.length > uniqueHeadings.size) {
    errors.push(
      `Duplicate day headings found on ${pagePath}: ` +
      `${headingTexts.length} headings, ${uniqueHeadings.size} unique`
    );
  }

  // Check for duplicate class cards by ID
  const classCards = await page.locator('[data-class-id]').all();
  const classIds = await Promise.all(classCards.map(c => c.getAttribute("data-class-id")));
  const uniqueIds = new Set(classIds.filter(id => id !== null));
  
  if (classIds.length > uniqueIds.size) {
    errors.push(
      `Duplicate class cards found on ${pagePath}: ` +
      `${classIds.length} cards, ${uniqueIds.size} unique`
    );
  }

  return errors;
}

async function checkTimetableLeakage(page: Page, pagePath: string) {
  const errors: string[] = [];

  // If not on a timetable page, check that timetable components aren't rendered
  if (!pagePath.includes("timetable")) {
    const upcomingWeek = await page.locator('text="Upcoming this week"').count();
    const weekView = await page.locator('.week-view, [data-testid="week-view"]').count();
    
    if (upcomingWeek > 0) {
      errors.push(`"Upcoming this week" section found on non-timetable page ${pagePath}`);
    }
    
    if (weekView > 0) {
      errors.push(`Week view component found on non-timetable page ${pagePath}`);
    }
  }

  return errors;
}

// Main test suite
for (const role of ROLES) {
  test.describe(`${role.name} layout containment`, () => {
    test.beforeEach(async ({ page }) => {
      await login(page, role.email);
    });

    for (const viewport of VIEWPORTS) {
      test(`should contain all content at ${viewport.name} (${viewport.width}x${viewport.height})`, async ({ page }) => {
        await page.setViewportSize(viewport);

        const allErrors: string[] = [];

        for (const pagePath of role.pages) {
          await page.goto(pagePath, { waitUntil: "networkidle" });
          
          // Wait for any loading states to complete
          await page.waitForTimeout(500);

          // Check layout containment
          const containmentErrors = await checkLayoutContainment(page, pagePath, viewport);
          allErrors.push(...containmentErrors);

          // Check scroll areas (desktop only)
          if (viewport.width >= 1024) {
            const scrollErrors = await checkScrollAreas(page, pagePath);
            allErrors.push(...scrollErrors);
          }

          // Check for duplicate content
          const duplicateErrors = await checkDuplicateContent(page, pagePath);
          allErrors.push(...duplicateErrors);

          // Check for timetable leakage
          const leakageErrors = await checkTimetableLeakage(page, pagePath);
          allErrors.push(...leakageErrors);
        }

        // Report all errors at once
        if (allErrors.length > 0) {
          throw new Error(
            `Layout containment failures for ${role.name} at ${viewport.name}:\n\n` +
            allErrors.join("\n\n")
          );
        }
      });
    }
  });
}

// Specific regression test for the timetable bug
test.describe("Timetable layout regression prevention", () => {
  test("should have correct CSS properties on portal-shell and portal-main", async ({ page }) => {
    await login(page, "tutor@test.musawo.ug");
    await page.goto("/tutor/timetable");

    // Check portal-shell
    const shellHeight = await page.locator(".portal-shell").first().evaluate(
      el => window.getComputedStyle(el).height
    );
    const shellOverflow = await page.locator(".portal-shell").first().evaluate(
      el => window.getComputedStyle(el).overflow
    );

    expect(shellHeight).not.toBe("auto");
    expect(shellOverflow).toBe("hidden");

    // Check portal-main
    const mainOverflowY = await page.locator(".portal-main").first().evaluate(
      el => window.getComputedStyle(el).overflowY
    );
    const mainOverflowX = await page.locator(".portal-main").first().evaluate(
      el => window.getComputedStyle(el).overflowX
    );

    expect(mainOverflowY).toBe("auto");
    expect(mainOverflowX).toBe("hidden");
  });

  test("should not have double scrollbars on tutor attendance", async ({ page }) => {
    await login(page, "tutor@test.musawo.ug");
    await page.goto("/tutor/attendance");

    const documentScrollable = await page.evaluate(() => {
      return document.documentElement.scrollHeight > document.documentElement.clientHeight;
    });

    expect(documentScrollable).toBe(false);
  });
});
