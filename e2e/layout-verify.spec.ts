/**
 * STEP 4 — Permanent layout regression guard.
 *
 * For every role and page listed below, at five viewport widths:
 *   ✓ portal-main-column right edge === document.documentElement.clientWidth (±1 px)
 *   ✓ portal-topbar right edge === document.documentElement.clientWidth (±1 px)
 *   ✓ No horizontal scrollbar (scrollWidth === clientWidth on documentElement)
 *   ✓ Exactly one scrollbar: either the window (body/documentElement scrollable)
 *     or no scrollbar at all; never a nested overflow-y container that sits
 *     inside the main column.
 *
 * Run:
 *   PRESENTATION_PASSWORD='{"tutor@mtc.ac.ug":"Joelm@2026","director@mtc.ac.ug":"Director@2026","principal@mtc.ac.ug":"Principal@2026"}' \
 *   npx playwright test e2e/layout-verify.spec.ts --reporter=line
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

async function login(page: import("@playwright/test").Page, email: string) {
  const password = CREDS[email];
  if (!password) throw new Error(`No password for ${email}`);
  await page.goto("/login", { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(500);
  await page.locator('input[type="email"]').fill(email);
  await page.locator('input[type="password"]').fill(password);
  await page.locator("form").evaluate((f: HTMLFormElement) => f.requestSubmit());
  // Wait up to 30s for the URL to leave /login
  await page.waitForURL((u) => !u.pathname.startsWith("/login"), { timeout: 30_000 });
}

test.describe("Shell layout — no white strip, scrollbar at window edge", () => {
  test.setTimeout(300_000); // 5 minutes for all widths × roles
  for (const { role, email, pages: rolePages } of PAGES) {
    test.describe(role, () => {
      test(`${role} — verify layout at all widths`, async ({ page }) => {
        await login(page, email);

        for (const { label, url } of rolePages) {
          for (const vw of WIDTHS) {
            await page.setViewportSize({ width: vw, height: 900 });
            await page.goto(url, { waitUntil: "networkidle" });
            await page.waitForTimeout(400);

            const data = await page.evaluate(() => {
              const cW = document.documentElement.clientWidth;
              const rect = (sel: string) => {
                const el = document.querySelector(sel);
                if (!el) return { found: false, right: -1, left: -1 };
                const r = el.getBoundingClientRect();
                return { found: true, right: Math.round(r.right), left: Math.round(r.left) };
              };
              const mainCol = rect(".portal-main-column");
              const topbar = rect(".portal-topbar");
              const hasHorizScroll = document.documentElement.scrollWidth > cW;

              // The portal-main element must NOT be a scroll container:
              // window scroll is the one and only scroll axis.
              const portalMain = document.querySelector(".portal-main");
              const portalMainOverflowY = portalMain
                ? window.getComputedStyle(portalMain).overflowY
                : "not-found";

              return { cW, mainCol, topbar, hasHorizScroll, portalMainOverflowY };
            });

            const ctx = `[${role}] ${label} @${vw}px`;

            // Main column reaches the right edge
            expect(
              data.mainCol.found,
              `${ctx}: .portal-main-column not found`,
            ).toBe(true);
            expect(
              data.mainCol.right,
              `${ctx}: main-column right=${data.mainCol.right} clientWidth=${data.cW} — gap=${data.cW - data.mainCol.right}px`,
            ).toBeGreaterThanOrEqual(data.cW - 1);
            expect(
              data.mainCol.right,
              `${ctx}: main-column right=${data.mainCol.right} exceeds clientWidth=${data.cW}`,
            ).toBeLessThanOrEqual(data.cW + 1);

            // Topbar reaches the right edge
            expect(
              data.topbar.found,
              `${ctx}: .portal-topbar not found`,
            ).toBe(true);
            expect(
              data.topbar.right,
              `${ctx}: topbar right=${data.topbar.right} clientWidth=${data.cW} — gap=${data.cW - data.topbar.right}px`,
            ).toBeGreaterThanOrEqual(data.cW - 1);
            expect(
              data.topbar.right,
              `${ctx}: topbar right=${data.topbar.right} exceeds clientWidth=${data.cW}`,
            ).toBeLessThanOrEqual(data.cW + 1);

            // No horizontal scrollbar
            expect(
              data.hasHorizScroll,
              `${ctx}: horizontal scrollbar present (scrollWidth > clientWidth)`,
            ).toBe(false);

            // portal-main must not be a scroll container (overflow-y should be visible or clip)
            expect(
              ["visible", "clip"].includes(data.portalMainOverflowY),
              `${ctx}: .portal-main has overflow-y="${data.portalMainOverflowY}" — it should be visible or clip so the window scrollbar is used`,
            ).toBe(true);
          }
        }
      });
    });
  }
});

// ── AFTER-fix measurement table (always passes, prints numbers) ──────────────
test.describe("Shell layout — AFTER fix measurements", () => {
  test.setTimeout(300_000); // 5 minutes for all widths × roles
  for (const { role, email, pages: rolePages } of PAGES) {
    test.describe(role, () => {
      test(`${role} — measure at all widths`, async ({ page }) => {
        await login(page, email);

        console.log(`\n${"═".repeat(80)}\nROLE: ${role}\n${"═".repeat(80)}`);

        for (const { label, url } of rolePages) {
          console.log(`\nPAGE: ${label}  URL: ${url}`);
          console.log(
            `${"selector".padEnd(24)} ${"right".padStart(6)}  ${"gap from clientW".padStart(16)}`,
          );
          console.log("─".repeat(55));

          for (const vw of WIDTHS) {
            await page.setViewportSize({ width: vw, height: 900 });
            await page.goto(url, { waitUntil: "networkidle" });
            await page.waitForTimeout(400);

            const d = await page.evaluate(() => {
              const cW = document.documentElement.clientWidth;
              const iW = window.innerWidth;
              const r = (sel: string) => {
                const el = document.querySelector(sel);
                if (!el) return -1;
                return Math.round(el.getBoundingClientRect().right);
              };
              return {
                iW, cW,
                shellRight: r(".portal-shell"),
                mainColRight: r(".portal-main-column"),
                topbarRight: r(".portal-topbar"),
                hasHorizScroll: document.documentElement.scrollWidth > cW,
                scrollbarWidth: iW - cW,
              };
            });

            const mainGap = d.cW - d.mainColRight;
            const topbarGap = d.cW - d.topbarRight;
            console.log(
              `@${String(vw).padStart(4)}  cW=${d.cW}  scrollbarW=${d.scrollbarWidth}  horizScroll=${d.hasHorizScroll}`,
            );
            console.log(
              `  shell   right=${d.shellRight}  gap=${d.cW - d.shellRight}`,
            );
            console.log(
              `  mainCol right=${d.mainColRight}  gap=${mainGap}${mainGap > 1 ? " ← FAIL" : " ✓"}`,
            );
            console.log(
              `  topbar  right=${d.topbarRight}  gap=${topbarGap}${topbarGap > 1 ? " ← FAIL" : " ✓"}`,
            );
          }

          // Screenshot at 1363
          const screenshotPath = `e2e/screenshots/after-fix-${role.toLowerCase()}-${label.replace(/\s+/g, "-").toLowerCase()}-1363.png`;
          await page.setViewportSize({ width: 1363, height: 900 });
          await page.goto(url, { waitUntil: "networkidle" });
          await page.waitForTimeout(400);
          await page.screenshot({ path: screenshotPath, fullPage: false });
          console.log(`  📷 ${screenshotPath}`);
        }

        expect(true).toBe(true);
      });
    });
  }
});
