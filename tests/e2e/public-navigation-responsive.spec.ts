import { expect, test } from "@playwright/test";

const viewports = [
  { width: 320, height: 740 },
  { width: 375, height: 812 },
  { width: 768, height: 1024 },
  { width: 1024, height: 768 },
  { width: 1279, height: 800 },
  { width: 1280, height: 800 },
  { width: 1440, height: 900 },
];

for (const viewport of viewports) {
  test(`public navigation works at ${viewport.width}px`, async ({ page }) => {
    test.setTimeout(60_000);
    await page.setViewportSize(viewport);
    await page.goto("/", { waitUntil: "domcontentloaded" });

    await expect
      .poll(
        () =>
          page
            .locator("body")
            .evaluate((body) => getComputedStyle(body).fontFamily),
        { timeout: 15_000 },
      )
      .toContain("geistSans");
    await page.waitForLoadState("networkidle");

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(overflow).toBeLessThanOrEqual(2);

    const mainNavigation = page.getByRole("navigation", {
      name: "Main navigation",
    });

    if (viewport.width >= 1280) {
      await expect(
        mainNavigation.getByRole("link", { name: "Courses", exact: true }),
      ).toBeVisible();
      await expect(
        page.getByRole("button", { name: "Open menu" }),
      ).toBeHidden();
      await expect(
        mainNavigation.getByRole("link", { name: "How to Enrol", exact: true }),
      ).toHaveCSS("white-space", "nowrap");
      return;
    }

    const menuButton = page.getByRole("button", { name: "Open menu" });
    await expect(menuButton).toBeVisible();
    const drawer = page.locator("#mobile-drawer");
    await expect(drawer).toHaveAttribute("aria-hidden", "true");
    await expect(drawer.locator('a[href="/courses"]')).toHaveAttribute(
      "tabindex",
      "-1",
    );

    await menuButton.click();
    await expect(drawer).toHaveAttribute("aria-modal", "true");
    await expect(
      drawer.getByRole("link", { name: "Courses", exact: true }),
    ).toBeVisible();
    await expect(
      drawer.getByRole("link", { name: "Musawo Training Center home" }),
    ).toBeFocused();

    await page.keyboard.press("Shift+Tab");
    await expect(drawer.getByRole("link", { name: "Log in" })).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(
      drawer.getByRole("link", { name: "Musawo Training Center home" }),
    ).toBeFocused();

    await page.keyboard.press("Escape");
    await expect(drawer).toHaveAttribute("aria-hidden", "true");
    await expect(menuButton).toBeFocused();

    await menuButton.click();
    await drawer.getByRole("link", { name: "Courses", exact: true }).click();
    await page.waitForURL(/\/courses$/, { timeout: 30_000 });
  });
}
