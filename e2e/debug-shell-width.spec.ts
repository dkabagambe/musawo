/**
 * Deep diagnostic: find exactly what consumes the 103px gap in the Tutor shell.
 */
import { test, expect } from "@playwright/test";

const CREDS: Record<string, string> = JSON.parse(
  process.env.PRESENTATION_PASSWORD ?? "{}",
);

async function login(page: import("@playwright/test").Page, email: string) {
  const password = CREDS[email];
  if (!password) throw new Error(`No password for ${email}`);
  await page.goto("/login", { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(500);
  await page.locator('input[type="email"]').fill(email);
  await page.locator('input[type="password"]').fill(password);
  await page.locator("form").evaluate((f: HTMLFormElement) => f.requestSubmit());
  await Promise.race([
    page.waitForURL((u) => !u.pathname.startsWith("/login"), { timeout: 30_000 }),
    page.waitForResponse((r) => r.url().includes("/api/auth/session"), { timeout: 30_000 }),
  ]);
  if (page.url().includes("/login")) await page.waitForTimeout(2000);
}

test("deep shell width diagnosis — Tutor @1363", async ({ page }) => {
  await page.setViewportSize({ width: 1363, height: 900 });
  await login(page, "tutor@mtc.ac.ug");
  await page.goto("/tutor", { waitUntil: "networkidle" });
  await page.waitForTimeout(500);

  const result = await page.evaluate(() => {
    const iW = window.innerWidth;
    const cW = document.documentElement.clientWidth;

    function info(sel: string) {
      const el = document.querySelector(sel);
      if (!el) return { sel, found: false };
      const r = el.getBoundingClientRect();
      const cs = window.getComputedStyle(el);
      return {
        sel,
        found: true,
        left: Math.round(r.left),
        right: Math.round(r.right),
        width: Math.round(r.width),
        offsetWidth: (el as HTMLElement).offsetWidth,
        scrollWidth: (el as HTMLElement).scrollWidth,
        clientWidth: (el as HTMLElement).clientWidth,
        computedWidth: cs.width,
        flex: cs.flex,
        flexBasis: cs.flexBasis,
        flexGrow: cs.flexGrow,
        flexShrink: cs.flexShrink,
        minWidth: cs.minWidth,
        maxWidth: cs.maxWidth,
        overflowX: cs.overflowX,
        overflowY: cs.overflowY,
        display: cs.display,
        position: cs.position,
        marginLeft: cs.marginLeft,
        marginRight: cs.marginRight,
        paddingLeft: cs.paddingLeft,
        paddingRight: cs.paddingRight,
        boxSizing: cs.boxSizing,
      };
    }

    // Walk the ancestors of portal-main-column
    const mainCol = document.querySelector(".portal-main-column");
    const ancestors: { tag: string; classes: string; right: number; width: number; offsetWidth: number }[] = [];
    let el: Element | null = mainCol?.parentElement ?? null;
    while (el && el !== document.documentElement) {
      const r = el.getBoundingClientRect();
      ancestors.push({
        tag: el.tagName.toLowerCase(),
        classes: el.className.toString().slice(0, 80),
        right: Math.round(r.right),
        width: Math.round(r.width),
        offsetWidth: (el as HTMLElement).offsetWidth,
      });
      el = el.parentElement;
    }

    // Measure the scrollbar width of portal-main
    const portalMain = document.querySelector(".portal-main") as HTMLElement | null;
    const scrollbarW = portalMain
      ? portalMain.offsetWidth - portalMain.clientWidth
      : -1;

    return {
      iW, cW,
      scrollbarW,
      shell: info(".portal-shell"),
      sidebar: info(".portal-desktop-sidebar"),
      mainCol: info(".portal-main-column"),
      topbar: info(".portal-topbar"),
      portalMain: info(".portal-main"),
      content: info(".portal-content"),
      ancestors,
      // The flex container that holds sidebar + main column
      shellFlexChildren: (() => {
        const shell = document.querySelector(".portal-shell");
        if (!shell) return [];
        return Array.from(shell.children).map(c => {
          const r = c.getBoundingClientRect();
          const cs = window.getComputedStyle(c);
          return {
            tag: c.tagName,
            classes: c.className.toString().slice(0, 60),
            right: Math.round(r.right),
            width: Math.round(r.width),
            flex: cs.flex,
            flexGrow: cs.flexGrow,
            display: cs.display,
          };
        });
      })(),
    };
  });

  console.log(`\niW=${result.iW} cW=${result.cW} scrollbarW=${result.scrollbarW}`);
  console.log("\n=== Shell flex children ===");
  for (const c of result.shellFlexChildren) {
    console.log(`  ${c.tag} ${c.classes.slice(0,50).padEnd(50)} right=${c.right} width=${c.width} flex=${c.flex} flexGrow=${c.flexGrow} display=${c.display}`);
  }
  console.log("\n=== Key elements ===");
  for (const [name, m] of Object.entries({ shell: result.shell, sidebar: result.sidebar, mainCol: result.mainCol, topbar: result.topbar, portalMain: result.portalMain, content: result.content })) {
    if (!m.found) { console.log(`  ${name}: NOT FOUND`); continue; }
    const gap = result.cW - m.right;
    console.log(`  ${name.padEnd(14)}: right=${m.right} width=${m.width} offsetWidth=${m.offsetWidth} clientWidth=${m.clientWidth} scrollWidth=${m.scrollWidth} gap=${gap}`);
    console.log(`    computed: width=${m.computedWidth} flex=${m.flex} flexBasis=${m.flexBasis} flexGrow=${m.flexGrow} flexShrink=${m.flexShrink} minWidth=${m.minWidth} maxWidth=${m.maxWidth}`);
    console.log(`    overflow: ${m.overflowX}/${m.overflowY} display=${m.display} position=${m.position}`);
    console.log(`    margins: L=${m.marginLeft} R=${m.marginRight} padding: L=${m.paddingLeft} R=${m.paddingRight} boxSizing=${m.boxSizing}`);
  }
  console.log("\n=== Ancestors of .portal-main-column up to <html> ===");
  for (const a of result.ancestors) {
    console.log(`  <${a.tag}> classes="${a.classes}" right=${a.right} width=${a.width} offsetWidth=${a.offsetWidth}`);
  }

  expect(true).toBe(true);
});
