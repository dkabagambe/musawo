import { test, expect, type Page } from "@playwright/test";

const BASE = process.env.E2E_BASE_URL ?? "http://localhost:3000";
const passwordsByEmail: Record<string, string> = JSON.parse(
  process.env.PRESENTATION_PASSWORD ?? "{}",
);
const ACCOUNTS = [
  { role: "Student", email: "student1@mtc.ac.ug", dashboard: "/dashboard" },
  { role: "Tutor", email: "tutor@mtc.ac.ug", dashboard: "/tutor" },
  { role: "Admin", email: "admin@mtc.ac.ug", dashboard: "/admin" },
  { role: "Principal", email: "principal@mtc.ac.ug", dashboard: "/principal" },
  { role: "Director", email: "director@mtc.ac.ug", dashboard: "/director" },
  { role: "System IT", email: "itadmin@mtc.ac.ug", dashboard: "/system" },
];

async function login(page: Page, email: string, dashboard: string) {
  const password = passwordsByEmail[email];
  if (!password) return false;
  await page.goto(`${BASE}/login`);
  await page.locator('input[type="email"]').fill(email);
  await page.locator('input[type="password"]').fill(password);
  await page.getByRole("button", { name: "Sign in" }).click();
  await page.waitForURL(new RegExp(`${dashboard.replace("/", "\\/")}(?:\\?|$)`));
  return true;
}

for (const account of ACCOUNTS) {
  test(`${account.role} dashboard fits a mobile viewport`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    if (!(await login(page, account.email, account.dashboard))) {
      test.skip();
    }

    await page.goto(`${BASE}${account.dashboard}?tab=general`);
    await page.waitForLoadState("domcontentloaded");
    await expect(page.locator(".dashboard-widget-skeleton")).toHaveCount(0, {
      timeout: 15_000,
    });

    for (const width of [320, 375]) {
      await page.setViewportSize({ width, height: 844 });
      const overflow = await page.evaluate(() => {
        const viewportWidth = document.documentElement.clientWidth;
        const tabsOutsideViewport = Array.from(
          document.querySelectorAll<HTMLElement>(".dashboard-page-header .portal-tab"),
        )
          .filter((tab) => {
            const rect = tab.getBoundingClientRect();
            return rect.left < -1 || rect.right > viewportWidth + 1;
          })
          .map((tab) => tab.textContent?.trim());
        const rowsOutsideWidgets = Array.from(
          document.querySelectorAll<HTMLElement>(".dashboard-widget"),
        ).flatMap((widget) => {
          const widgetRight = widget.getBoundingClientRect().right;
          return Array.from(
            widget.querySelectorAll<HTMLElement>(".dashboard-list-row"),
          )
            .filter((row) => row.getBoundingClientRect().right > widgetRight + 1)
            .map((row) => row.textContent?.trim());
        });
        const labelsOverflow = Array.from(
          document.querySelectorAll<HTMLElement>(".dashboard-list-label"),
        )
          .filter((label) => label.scrollWidth > label.clientWidth + 1)
          .map((label) => label.textContent?.trim());

        return {
          document: document.documentElement.scrollWidth - viewportWidth,
          tabsOutsideViewport,
          rowsOutsideWidgets,
          labelsOverflow,
        };
      });

      expect(overflow.document, `${width}px document has horizontal overflow`).toBeLessThanOrEqual(1);
      expect(overflow.tabsOutsideViewport, `${width}px tabs extend past the viewport`).toEqual([]);
      expect(overflow.rowsOutsideWidgets, `${width}px rows extend past their cards`).toEqual([]);
      expect(overflow.labelsOverflow, `${width}px row labels are clipped`).toEqual([]);
    }
  });
}
