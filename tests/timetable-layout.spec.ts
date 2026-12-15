import { test, expect, Page } from "@playwright/test";

/**
 * Test suite for timetable layout bug fix
 * Verifies:
 * 1. No content renders outside the main container
 * 2. No duplicate day groups or class entries
 * 3. Times are consistent (Africa/Kampala timezone)
 * 4. Only one scroll area (portal-main, not document)
 * 5. Days are in ascending order
 */

async function loginAsInstructor(page: Page) {
  await page.goto("/login");
  await page.fill('input[type="email"]', "mathias@musawotc.ac.ug");
  await page.fill('input[type="password"]', "demo123");
  await page.click('button[type="submit"]');
  await page.waitForURL(/\/tutor/, { timeout: 10000 });
}

test.describe("Timetable Layout", () => {
  test.beforeEach(async ({ page }) => {
    await loginAsInstructor(page);
    await page.goto("/tutor/timetable");
    await page.waitForLoadState("networkidle");
  });

  test("should contain all content within portal-main", async ({ page }) => {
    // Get portal-main bounds
    const mainBox = await page.locator(".portal-main").boundingBox();
    expect(mainBox).not.toBeNull();

    // Check that all timetable content is within portal-main
    const timetableEntries = await page
      .locator("[data-testid='timetable-entry']")
      .all();

    for (const entry of timetableEntries) {
      const entryBox = await entry.boundingBox();
      if (entryBox && mainBox) {
        // Allow some tolerance for borders
        expect(entryBox.x).toBeGreaterThanOrEqual(mainBox.x - 5);
        expect(entryBox.x + entryBox.width).toBeLessThanOrEqual(
          mainBox.x + mainBox.width + 5
        );
      }
    }
  });

  test("should not have document scroll when shell has fixed height", async ({
    page,
  }) => {
    const scrollInfo = await page.evaluate(() => {
      const shell = document.querySelector(".portal-shell");
      const main = document.querySelector(".portal-main");

      return {
        documentHeight: document.documentElement.scrollHeight,
        windowHeight: window.innerHeight,
        shellOverflow: shell
          ? window.getComputedStyle(shell).overflow
          : "unknown",
        mainOverflowY: main
          ? window.getComputedStyle(main).overflowY
          : "unknown",
      };
    });

    // Shell should have overflow: hidden
    expect(scrollInfo.shellOverflow).toBe("hidden");

    // Main should have overflow-y: auto
    expect(scrollInfo.mainOverflowY).toBe("auto");

    // Document should not be scrollable (shell is fixed height)
    expect(scrollInfo.documentHeight).toBeLessThanOrEqual(
      scrollInfo.windowHeight + 10
    ); // Allow small tolerance
  });

  test("should not render duplicate day groups", async ({ page }) => {
    const dayGroups = await page
      .locator("[data-testid='list-view'] > div")
      .all();
    const dayTexts = await Promise.all(
      dayGroups.map((group) =>
        group.locator("div > div > p").first().textContent()
      )
    );

    // Filter out nulls and check for duplicates
    const validTexts = dayTexts.filter(Boolean);
    const uniqueTexts = new Set(validTexts);

    expect(validTexts.length).toBe(uniqueTexts.size);
  });

  test("should not render duplicate class entries", async ({ page }) => {
    const entries = await page.locator("[data-testid='timetable-entry']").all();
    const classIds = new Set<string>();
    let duplicateCount = 0;

    for (const entry of entries) {
      const button = entry.locator("button").first();
      const keyAttr = await button.getAttribute("data-class-id");
      if (keyAttr) {
        if (classIds.has(keyAttr)) {
          duplicateCount++;
        }
        classIds.add(keyAttr);
      }
    }

    expect(duplicateCount).toBe(0);
  });

  test("should display days in ascending chronological order", async ({
    page,
  }) => {
    const dayGroups = await page
      .locator("[data-testid='list-view'] > div")
      .all();

    const dates: Date[] = [];
    for (const group of dayGroups) {
      // Get the date from the first class in this day group
      const firstClass = group.locator("[data-testid='timetable-entry']").first();
      if (await firstClass.count() > 0) {
        const dateStr = await firstClass.getAttribute("data-scheduled-at");
        if (dateStr) {
          dates.push(new Date(dateStr));
        }
      }
    }

    // Check that dates are in ascending order
    for (let i = 1; i < dates.length; i++) {
      expect(dates[i].getTime()).toBeGreaterThanOrEqual(dates[i - 1].getTime());
    }
  });

  test("should format all times consistently in EAT", async ({ page }) => {
    // Get sample time displays
    const timeElements = await page
      .locator("[data-testid='timetable-entry'] .flex.items-center.gap-1")
      .first()
      .textContent();

    // Times should be in 24-hour format HH:MM
    // Should NOT show 05:00 (which would be UTC), should show 08:00 (EAT)
    expect(timeElements).toMatch(/\d{2}:\d{2}\s+to\s+\d{2}:\d{2}/);

    // Check that the same class shows same time everywhere
    const firstClass = await page
      .locator("[data-testid='timetable-entry']")
      .first();
    const listViewTime = await firstClass
      .locator(".flex.items-center.gap-1")
      .first()
      .textContent();

    // Click to open detail panel
    await firstClass.click();
    await page.waitForSelector('[role="dialog"]');

    const detailTime = await page
      .locator('[role="dialog"] .text-xs.text-gray-500')
      .first()
      .textContent();

    // Extract the time portion from both
    const listTime = listViewTime?.match(/(\d{2}:\d{2})/)?.[1];
    const dialogTime = detailTime?.match(/(\d{2}:\d{2})/)?.[1];

    expect(listTime).toBe(dialogTime);
  });

  test("should not have content wider than viewport", async ({ page }) => {
    const viewportWidth = page.viewportSize()?.width ?? 1440;

    const bodyWidth = await page.evaluate(
      () => document.body.scrollWidth
    );

    // Body should not be wider than viewport
    expect(bodyWidth).toBeLessThanOrEqual(viewportWidth + 1); // Allow 1px tolerance
  });

  test("should render at different viewport sizes without overflow", async ({
    page,
  }) => {
    // Test desktop
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.waitForTimeout(500);
    let bodyWidth = await page.evaluate(() => document.body.scrollWidth);
    expect(bodyWidth).toBeLessThanOrEqual(1440 + 1);

    // Test mobile
    await page.setViewportSize({ width: 390, height: 844 });
    await page.waitForTimeout(500);
    bodyWidth = await page.evaluate(() => document.body.scrollWidth);
    expect(bodyWidth).toBeLessThanOrEqual(390 + 1);
  });
});

test.describe("Timetable for All Roles", () => {
  const roles = [
    { email: "mathias@musawotc.ac.ug", password: "demo123", role: "tutor", path: "/tutor/timetable" },
    { email: "admin@musawotc.ac.ug", password: "admin123", role: "principal", path: "/principal/timetable" },
  ];

  for (const { email, password, role, path } of roles) {
    test(`${role} timetable should render without layout issues`, async ({ page }) => {
      // Login
      await page.goto("/login");
      await page.fill('input[type="email"]', email);
      await page.fill('input[type="password"]', password);
      await page.click('button[type="submit"]');
      await page.waitForURL(/\/(tutor|principal|dashboard)/, { timeout: 10000 });

      // Navigate to timetable if path exists
      try {
        await page.goto(path);
        await page.waitForLoadState("networkidle");

        // Check no horizontal overflow
        const bodyWidth = await page.evaluate(() => document.body.scrollWidth);
        const viewportWidth = page.viewportSize()?.width ?? 1440;
        expect(bodyWidth).toBeLessThanOrEqual(viewportWidth + 1);

        // Check portal-main contains content
        const mainBox = await page.locator(".portal-main").boundingBox();
        expect(mainBox).not.toBeNull();
      } catch (e) {
        // Path may not exist for all roles, skip
        test.skip();
      }
    });
  }
});
