#!/usr/bin/env node

import { chromium } from "@playwright/test";
import { fileURLToPath } from "url";
import { dirname, join } from "path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

async function checkWidth() {
  console.log("🔍 Checking timetable width issue...\n");

  const browser = await chromium.launch({ headless: false });
  const context = await browser.newContext({
    viewport: { width: 1920, height: 1080 },
  });
  const page = await context.newPage();

  try {
    // Login
    console.log("1. Logging in...");
    await page.goto("http://localhost:3000/login");
    await page.fill('input[type="email"]', "tutor@mtc.ac.ug");
    await page.fill('input[type="password"]', "Joelm@2026");
    await page.click('button[type="submit"]');
    await page.waitForURL(/\/tutor/, { timeout: 10000 });
    console.log("✓ Logged in\n");

    // Go to timetable
    console.log("2. Navigating to timetable...");
    await page.goto("http://localhost:3000/tutor/timetable");
    await page.waitForLoadState("networkidle");
    await page.waitForTimeout(2000); // Wait for any animations
    console.log("✓ Page loaded\n");

    // Take screenshot
    console.log("3. Taking screenshot...");
    await page.screenshot({
      path: join(__dirname, "../timetable-width-current.png"),
      fullPage: false,
    });
    console.log("✓ Screenshot: timetable-width-current.png\n");

    // Analyze width
    console.log("4. Analyzing widths...\n");
    
    const widthInfo = await page.evaluate(() => {
      const viewport = { width: window.innerWidth, height: window.innerHeight };
      
      function getInfo(selector) {
        const el = document.querySelector(selector);
        if (!el) return null;
        const rect = el.getBoundingClientRect();
        const style = window.getComputedStyle(el);
        return {
          offsetWidth: el.offsetWidth,
          clientWidth: el.clientWidth,
          rectWidth: Math.round(rect.width),
          rectLeft: Math.round(rect.left),
          rectRight: Math.round(rect.right),
          maxWidth: style.maxWidth,
          width: style.width,
          paddingLeft: style.paddingLeft,
          paddingRight: style.paddingRight,
          marginLeft: style.marginLeft,
          marginRight: style.marginRight,
        };
      }

      return {
        viewport,
        shell: getInfo('.portal-shell'),
        sidebar: getInfo('.portal-desktop-sidebar'),
        mainColumn: getInfo('.portal-main-column'),
        topbar: getInfo('.portal-topbar'),
        main: getInfo('.portal-main'),
        content: getInfo('.portal-content'),
        wrapper: getInfo('.portal-content > div'), // The w-full div
        pageHeader: getInfo('.portal-content > div > div:first-child'),
        timetableView: getInfo('.portal-content > div > div:last-child'),
      };
    });

    console.log("Viewport:", widthInfo.viewport);
    console.log("\n=== ELEMENT WIDTHS ===\n");

    Object.entries(widthInfo).forEach(([key, info]) => {
      if (key === 'viewport' || !info) return;
      console.log(`${key}:`);
      console.log(`  Offset width: ${info.offsetWidth}px`);
      console.log(`  Client width: ${info.clientWidth}px`);
      console.log(`  Rect: left=${info.rectLeft}px, right=${info.rectRight}px, width=${info.rectWidth}px`);
      console.log(`  CSS width: ${info.width}`);
      console.log(`  CSS max-width: ${info.maxWidth}`);
      console.log(`  Padding: ${info.paddingLeft} / ${info.paddingRight}`);
      console.log(`  Margin: ${info.marginLeft} / ${info.marginRight}`);
      console.log();
    });

    // Calculate usage
    const viewportWidth = widthInfo.viewport.width;
    const sidebarWidth = widthInfo.sidebar.offsetWidth;
    const availableWidth = viewportWidth - sidebarWidth;
    const contentWidth = widthInfo.content.offsetWidth;
    const actualUsage = widthInfo.wrapper?.rectWidth || 0;
    
    console.log("=== ANALYSIS ===");
    console.log(`Viewport: ${viewportWidth}px`);
    console.log(`Sidebar: ${sidebarWidth}px`);
    console.log(`Available (viewport - sidebar): ${availableWidth}px`);
    console.log(`Portal-content width: ${contentWidth}px`);
    console.log(`Wrapper (w-full div) width: ${actualUsage}px`);
    console.log(`Usage: ${((actualUsage / availableWidth) * 100).toFixed(1)}%`);
    
    const emptySpace = availableWidth - actualUsage;
    console.log(`\nEmpty space on right: ~${emptySpace}px`);
    
    if (emptySpace > 50) {
      console.log("\n⚠️  ISSUE CONFIRMED: Significant empty space on right!");
    }

    console.log("\n✅ Done! Check timetable-width-current.png");
    console.log("\nPress Enter to close...");
    await new Promise((resolve) => process.stdin.once('data', resolve));

  } catch (error) {
    console.error("❌ Error:", error);
  } finally {
    await browser.close();
  }
}

checkWidth();
