import { expect, test } from "@playwright/test";

const publicPages = [
  "/",
  "/about",
  "/about/accreditation",
  "/about/trainers",
  "/admissions/fees",
  "/admissions/how-to-enrol",
  "/admissions/payment-options",
  "/apply",
  "/contact",
  "/courses",
  "/courses/advanced-first-aid",
  "/courses/advanced-life-support",
  "/courses/basic-home-caregiver",
  "/courses/basic-life-support-first-aid",
  "/courses/babysitting-childcare-safety",
  "/courses/care-older-persons-disability",
  "/courses/medical-home-caregiver",
  "/courses/mental-health-support-advocacy",
  "/faq",
  "/impact",
  "/learning/exams",
  "/learning/how-you-learn",
  "/learning/live-classes",
  "/privacy",
  "/refund",
  "/resources",
  "/terms",
];

const unauthenticatedAccountPages = [
  "/login",
  "/register",
  "/forgot-password",
  "/resend-verification",
  "/check-email",
  "/otp",
  "/reset-password",
];

test("homepage sections remain aligned across phone, tablet, and desktop widths", async ({
  page,
}) => {
  await page.goto("/", { waitUntil: "domcontentloaded" });

  for (const [width, expectedColumns] of [
    [320, 1],
    [375, 1],
    [768, 2],
    [1024, 4],
    [1440, 4],
  ]) {
    await page.setViewportSize({ width, height: 900 });
    const layout = await page.locator('[aria-label="Key facts"]').evaluate((grid) => ({
      columns: getComputedStyle(grid).gridTemplateColumns.trim().split(/\s+/).length,
      overflow: document.documentElement.scrollWidth - window.innerWidth,
      heroCtaOverflow: (() => {
        const cards = Array.from(
          document.querySelectorAll(
            '[aria-label="Welcome to Musawo Training Center"] h1',
          ),
        );
        const heading = cards.find(
          (element) => element.getBoundingClientRect().width > 0,
        );
        const card = heading?.closest(".rounded-2xl");
        if (!card) return true;

        const cardBounds = card.getBoundingClientRect();
        return Array.from(card.querySelectorAll("a")).some((link) => {
          const bounds = link.getBoundingClientRect();
          return bounds.left < cardBounds.left - 1 || bounds.right > cardBounds.right + 1;
        });
      })(),
      centeredTabletTestimonial: (() => {
        const grid = document.querySelector('[aria-label="Our graduates"] .grid');
        const lastCard = grid?.lastElementChild;
        if (!grid || !lastCard) return false;

        const gridBounds = grid.getBoundingClientRect();
        const cardBounds = lastCard.getBoundingClientRect();
        return Math.abs(
          (gridBounds.left + gridBounds.right) / 2 -
            (cardBounds.left + cardBounds.right) / 2,
        ) <= 2;
      })(),
    }));

    expect(layout.columns, `key facts columns at ${width}px`).toBe(expectedColumns);
    expect(layout.overflow, `homepage overflow at ${width}px`).toBeLessThanOrEqual(2);
    expect(layout.heroCtaOverflow, `hero CTA bounds at ${width}px`).toBe(false);
    if (width >= 640 && width < 1024) {
      expect(
        layout.centeredTabletTestimonial,
        `last testimonial alignment at ${width}px`,
      ).toBe(true);
    }
  }
});

test("public typography stays readable without oversized body text", async ({
  page,
}) => {
  await page.goto("/", { waitUntil: "domcontentloaded" });

  for (const width of [320, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    const sizes = await page.evaluate(() => ({
      sectionLead: Number.parseFloat(
        getComputedStyle(document.querySelector("#courses .text-lg")!).fontSize,
      ),
      courseTitle: Number.parseFloat(
        getComputedStyle(document.querySelector("#courses article h3")!).fontSize,
      ),
      courseDescription: Number.parseFloat(
        getComputedStyle(document.querySelector("#courses article p.line-clamp-2")!).fontSize,
      ),
      footerLink: Number.parseFloat(
        getComputedStyle(document.querySelector('[data-testid="site-footer"] a.text-sm')!).fontSize,
      ),
      footerHeading: Number.parseFloat(
        getComputedStyle(document.querySelector('[data-testid="site-footer"] h3')!).fontSize,
      ),
    }));

    expect(sizes.sectionLead, `section lead at ${width}px`).toBeGreaterThanOrEqual(16);
    expect(sizes.sectionLead, `section lead at ${width}px`).toBeLessThanOrEqual(18);
    expect(sizes.courseTitle, `course title at ${width}px`).toBe(16);
    expect(sizes.courseDescription, `course description at ${width}px`).toBe(14);
    expect(sizes.footerLink, `footer link at ${width}px`).toBe(14);
    expect(sizes.footerHeading, `footer heading at ${width}px`).toBe(12);
  }
});

test("homepage respects reduced motion without hydration errors", async ({ page }) => {
  const hydrationErrors: string[] = [];
  page.on("pageerror", (error) => {
    if (/hydration/i.test(error.message)) hydrationErrors.push(error.message);
  });
  page.on("console", (message) => {
    if (message.type() === "error" && /hydration|did not match/i.test(message.text())) {
      hydrationErrors.push(message.text());
    }
  });

  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await expect(
    page.getByRole("region", { name: "Welcome to Musawo Training Center" }),
  ).toBeVisible();
  const initialSlide = await page.getByRole("tab", { selected: true }).getAttribute("aria-label");
  if (!initialSlide) throw new Error("Expected an active hero slide");

  await page.waitForTimeout(6_000);

  expect(hydrationErrors).toEqual([]);
  await expect(page.getByRole("tab", { name: initialSlide })).toHaveAttribute(
    "aria-selected",
    "true",
  );
});

for (const path of publicPages) {
  test(`public page ${path} renders its header, content, and footer responsively`, async ({
    page,
  }) => {
    test.setTimeout(90_000);
    await page.setViewportSize({ width: 375, height: 812 });

    const response = await page.goto(path, { waitUntil: "domcontentloaded" });
    expect(response?.status(), `${path} response status`).toBe(200);
    await expect(
      page.getByRole("navigation", { name: "Main navigation" }),
    ).toBeVisible();
    await expect(page.locator("main h1").first()).toBeVisible();
    await expect(page.getByTestId("site-footer")).toBeAttached();
    await page.waitForFunction(
      () =>
        Array.from(document.querySelectorAll("main img"))
          .filter((image) => {
            const rect = image.getBoundingClientRect();
            return rect.bottom > 0 && rect.top < innerHeight && image.loading !== "lazy";
          })
          .every((image) => image.complete && image.naturalWidth > 0),
      undefined,
      { timeout: 20_000 },
    );

    const oversizedImages = await page.locator("main img").evaluateAll((images) =>
      images
        .filter((image) => Math.max(image.naturalWidth, image.naturalHeight) > 2400)
        .map((image) => image.currentSrc || image.src),
    );
    expect(oversizedImages, `${path} image dimensions`).toEqual([]);

    const mobileLayout = await page.evaluate(() => ({
      overflow: document.documentElement.scrollWidth - window.innerWidth,
      offenders: Array.from(document.querySelectorAll("body *"))
        .filter((element) => {
          const rect = element.getBoundingClientRect();
          return (
            rect.right > innerWidth + 2 &&
            getComputedStyle(element).position !== "fixed" &&
            !element.closest('[aria-hidden="true"]')
          );
        })
        .sort((a, b) => a.getBoundingClientRect().width - b.getBoundingClientRect().width)
        .slice(0, 8)
        .map((element) => ({
          tag: element.tagName,
          className: String(element.className).slice(0, 100),
          left: Math.round(element.getBoundingClientRect().left),
          right: Math.round(element.getBoundingClientRect().right),
          width: Math.round(element.getBoundingClientRect().width),
          text: element.textContent?.trim().slice(0, 80),
          parentText: element.parentElement?.textContent?.trim().slice(0, 160),
        })),
    }));
    expect(mobileLayout.overflow, `${path} at 375px: ${JSON.stringify(mobileLayout.offenders)}`)
      .toBeLessThanOrEqual(2);

    await page.setViewportSize({ width: 1440, height: 900 });
    await expect(
      page.getByRole("navigation", { name: "Main navigation" }),
    ).toBeVisible();
    const desktopOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(desktopOverflow, `${path} at 1440px`).toBeLessThanOrEqual(2);

    const headingSize = await page.locator("main h1").first().evaluate(
      (heading) => Number.parseFloat(getComputedStyle(heading).fontSize),
    );
    expect(headingSize, `${path} heading size`).toBeGreaterThanOrEqual(24);
  });
}

for (const path of unauthenticatedAccountPages) {
  test(`unauthenticated page ${path} remains readable and responsive`, async ({
    page,
  }) => {
    test.setTimeout(60_000);
    await page.setViewportSize({ width: 375, height: 812 });

    const response = await page.goto(path, { waitUntil: "domcontentloaded" });
    expect(response?.status(), `${path} response status`).toBe(200);
    await expect(page.locator("h1").first()).toBeVisible();

    const mobileOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(mobileOverflow, `${path} at 375px`).toBeLessThanOrEqual(2);

    await page.setViewportSize({ width: 1440, height: 900 });
    const desktopOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(desktopOverflow, `${path} at 1440px`).toBeLessThanOrEqual(2);
  });
}
