/**
 * STEP 1 — Layout measurement script.
 *
 * For each role / page combination at five viewport widths, this script:
 *   - Prints window.innerWidth, document.documentElement.clientWidth
 *   - Gets getBoundingClientRect() left+right for html, body, .portal-shell,
 *     .portal-desktop-sidebar, .portal-main-column, .portal-topbar,
 *     .portal-main, .portal-content
 *   - Gets computed styles (width, max-width, flex, margin, display, position,
 *     overflow) for every node
 *   - Reports which element's right edge < clientWidth
 *   - Takes a full-page screenshot at 1363px wide
 *
 * Run:
 *   PRESENTATION_PASSWORD='{"student1@mtc.ac.ug":"Default@2026","tutor@mtc.ac.ug":"Joelm@2026","director@mtc.ac.ug":"Director@2026","principal@mtc.ac.ug":"Principal@2026"}' \
 *   npx playwright test e2e/layout-measure.spec.ts --reporter=line
 */
import { test, expect } from "@playwright/test";

const CREDS: Record<string, string> = JSON.parse(
  process.env.PRESENTATION_PASSWORD ?? "{}",
);

const PAGES: {
  role: string;
  email: string;
  pages: { label: string; url: string }[];
}[] = [
  {
    role: "Tutor",
    email: "tutor@mtc.ac.ug",
    pages: [
      { label: "Tutor dashboard", url: "/tutor" },
      { label: "Tutor timetable", url: "/tutor/timetable" },
    ],
  },
  {
    role: "Director",
    email: "director@mtc.ac.ug",
    pages: [{ label: "Director dashboard", url: "/director" }],
  },
  {
    role: "Principal",
    email: "principal@mtc.ac.ug",
    pages: [{ label: "Principal timetable", url: "/principal/timetable" }],
  },
];

const WIDTHS = [1280, 1363, 1440, 1536, 1920];

const SELECTORS: Record<string, string> = {
  html: "html",
  body: "body",
  "portal-shell": ".portal-shell",
  "portal-desktop-sidebar": ".portal-desktop-sidebar",
  "portal-main-column": ".portal-main-column",
  "portal-topbar": ".portal-topbar",
  "portal-main": ".portal-main",
  "portal-content": ".portal-content",
};

async function login(page: import("@playwright/test").Page, email: string) {
  const password = CREDS[email];
  if (!password) throw new Error(`No password for ${email}`);
  await page.goto("/login", { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(500);
  await page.locator('input[type="email"]').fill(email);
  await page.locator('input[type="password"]').fill(password);
  // requestSubmit triggers React's onSubmit handler
  await page.locator('form').evaluate((form: HTMLFormElement) => form.requestSubmit());
  // Wait for session to be established (session API returns user) or redirect
  await Promise.race([
    page.waitForURL((u) => !u.pathname.startsWith("/login"), { timeout: 30_000 }),
    page.waitForResponse(r => r.url().includes("/api/auth/session") && r.status() === 200, { timeout: 30_000 }),
  ]);
  // If still on login, navigate manually using session redirect
  const url = page.url();
  if (url.includes("/login")) {
    // Session established but router.push may still be in flight — wait a bit
    await page.waitForTimeout(2000);
    if (page.url().includes("/login")) {
      throw new Error(`Still on login page after auth: ${page.url()}`);
    }
  }
}

type Measurement = {
  selector: string;
  left: number;
  right: number;
  width: number;
  computedWidth: string;
  computedMaxWidth: string;
  computedFlex: string;
  computedMargin: string;
  computedDisplay: string;
  computedPosition: string;
  computedOverflow: string;
  computedOverflowX: string;
  computedOverflowY: string;
  exists: boolean;
};

async function measure(
  page: import("@playwright/test").Page,
): Promise<{
  innerWidth: number;
  clientWidth: number;
  measurements: Measurement[];
  scrollbarWidth: number;
  hasHorizScrollbar: boolean;
  windowScrollbarAtEdge: boolean;
}> {
  return page.evaluate((sels) => {
    const style = (el: Element) => window.getComputedStyle(el);
    const measurements: Measurement[] = [];
    for (const [name, sel] of Object.entries(sels)) {
      const el = document.querySelector(sel);
      if (!el) {
        measurements.push({
          selector: name,
          left: -1,
          right: -1,
          width: -1,
          computedWidth: "N/A",
          computedMaxWidth: "N/A",
          computedFlex: "N/A",
          computedMargin: "N/A",
          computedDisplay: "N/A",
          computedPosition: "N/A",
          computedOverflow: "N/A",
          computedOverflowX: "N/A",
          computedOverflowY: "N/A",
          exists: false,
        });
        continue;
      }
      const rect = el.getBoundingClientRect();
      const cs = style(el);
      measurements.push({
        selector: name,
        left: Math.round(rect.left),
        right: Math.round(rect.right),
        width: Math.round(rect.width),
        computedWidth: cs.width,
        computedMaxWidth: cs.maxWidth,
        computedFlex: cs.flex,
        computedMargin: cs.margin,
        computedDisplay: cs.display,
        computedPosition: cs.position,
        computedOverflow: cs.overflow,
        computedOverflowX: cs.overflowX,
        computedOverflowY: cs.overflowY,
        exists: true,
      });
    }

    const iW = window.innerWidth;
    const cW = document.documentElement.clientWidth;
    const sbW = iW - cW; // scrollbar width
    const hScroll = document.documentElement.scrollWidth > cW;

    // The window has a scrollbar at its right edge when body or html overflows
    // and the scrollbar is NOT inside a nested container.
    // Heuristic: if document.documentElement.scrollHeight > window.innerHeight
    // the page is taller than the viewport.
    const pageIsScrollable =
      document.documentElement.scrollHeight > window.innerHeight;

    return {
      innerWidth: iW,
      clientWidth: cW,
      scrollbarWidth: sbW,
      hasHorizScrollbar: hScroll,
      measurements,
      windowScrollbarAtEdge: pageIsScrollable,
    };
  }, SELECTORS);
}

test.describe("Layout measurement — BEFORE fix", () => {
  for (const { role, email, pages } of PAGES) {
    test.describe(role, () => {
      test.use({ storageState: undefined });

      test(`${role} — measure at all widths`, async ({ page }) => {
        await login(page, email);

        for (const { label, url } of pages) {
          console.log(`\n${"═".repeat(80)}`);
          console.log(`ROLE: ${role}  PAGE: ${label}  URL: ${url}`);
          console.log("═".repeat(80));

          for (const vw of WIDTHS) {
            await page.setViewportSize({ width: vw, height: 900 });
            await page.goto(url, { waitUntil: "networkidle" });
            await page.waitForTimeout(500);

            const data = await measure(page);

            console.log(
              `\n── @${vw}px ──  innerWidth=${data.innerWidth}  clientWidth=${data.clientWidth}  scrollbarWidth=${data.scrollbarWidth}  hasHorizScrollbar=${data.hasHorizScrollbar}`,
            );

            console.log(
              `${"selector".padEnd(28)} ${"left".padStart(5)} ${"right".padStart(6)}  ${"gap from clientW".padStart(16)}  display/overflow/flex`,
            );
            console.log("─".repeat(100));
            for (const m of data.measurements) {
              if (!m.exists) {
                console.log(`${m.selector.padEnd(28)} NOT FOUND`);
                continue;
              }
              const gap = data.clientWidth - m.right;
              const flag = gap > 1 ? ` ← GAP ${gap}px` : "";
              console.log(
                `${m.selector.padEnd(28)} ${String(m.left).padStart(5)} ${String(m.right).padStart(6)}  gap=${String(gap).padStart(5)}${flag.padEnd(14)}  display:${m.computedDisplay} overflow:${m.computedOverflowX}/${m.computedOverflowY} flex:${m.computedFlex}`,
              );
            }
            console.log(
              `  computedWidth / maxWidth / margin:`,
            );
            for (const m of data.measurements) {
              if (!m.exists) continue;
              console.log(
                `    ${m.selector.padEnd(26)} width:${m.computedWidth.padEnd(8)} maxWidth:${m.computedMaxWidth.padEnd(10)} margin:${m.computedMargin}`,
              );
            }

            // Screenshot at 1363
            if (vw === 1363) {
              const screenshotPath = `e2e/screenshots/before-fix-${role.toLowerCase()}-${label.replace(/\s+/g, "-").toLowerCase()}-${vw}.png`;
              await page.screenshot({
                path: screenshotPath,
                fullPage: true,
              });
              console.log(`  📷 Screenshot: ${screenshotPath}`);
            }
          }
        }
        // mark as passing — this is a measurement, not a gate
        expect(true).toBe(true);
      });
    });
  }
});
