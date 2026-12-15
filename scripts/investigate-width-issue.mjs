#!/usr/bin/env node

import { chromium } from "@playwright/test";
import { fileURLToPath } from "url";
import { dirname, join } from "path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

async function investigate() {
  console.log("🔍 Investigating timetable width issue...\n");

  const browser = await chromium.launch({ headless: false });
  const context = await browser.newContext({
    viewport: { width: 1920, height: 1080 },
  });
  const page = await context.newPage();

  try {
    // Login
    console.log("1. Logging in as tutor...");
    await page.goto("http://localhost:3000/login");
    await page.fill('input[type="email"]', "tutor@mtc.ac.ug");
    await page.fill('input[type="password"]', "Joelm@2026");
    await page.click('button[type="submit"]');
    await page.waitForURL(/\/tutor/, { timeout: 10000 });
    console.log("✓ Logged in\n");

    // Navigate to timetable
    console.log("2. Navigating to timetable...");
    await page.goto("http://localhost:3000/tutor/timetable");
    await page.waitForLoadState("networkidle");
    console.log("✓ Page loaded\n");

    // Take screenshot
    console.log("3. Taking screenshot...");
    await page.screenshot({
      path: join(__dirname, "../timetable-width-issue.png"),
      fullPage: false, // Just visible viewport
    });
    console.log("✓ Screenshot saved to timetable-width-issue.png\n");

    // Analyze layout hierarchy
    console.log("4. Analyzing layout hierarchy...\n");

    const layoutInfo = await page.evaluate(() => {
      function getComputedWidth(el) {
        if (!el) return { computed: 0, offset: 0, client: 0, scroll: 0 };
        const computed = window.getComputedStyle(el);
        return {
          computed: computed.width,
          offset: el.offsetWidth,
          client: el.clientWidth,
          scroll: el.scrollWidth,
          maxWidth: computed.maxWidth,
          display: computed.display,
          flex: computed.flex,
          gridTemplateColumns: computed.gridTemplateColumns,
        };
      }

      const shell = document.querySelector('.portal-shell');
      const sidebar = document.querySelector('.portal-desktop-sidebar');
      const mainColumn = document.querySelector('.portal-main-column');
      const topbar = document.querySelector('.portal-topbar');
      const main = document.querySelector('.portal-main');
      const content = document.querySelector('.portal-content');
      const container = content?.querySelector('div'); // First div child (Container component)
      const pageHeader = document.querySelector('[class*="PageHeader"]') || content?.querySelector('div > div:first-child');
      const timetableView = content?.querySelector('div > div:last-child');

      return {
        viewport: { width: window.innerWidth, height: window.innerHeight },
        shell: getComputedWidth(shell),
        sidebar: getComputedWidth(sidebar),
        mainColumn: getComputedWidth(mainColumn),
        topbar: getComputedWidth(topbar),
        main: getComputedWidth(main),
        content: getComputedWidth(content),
        container: getComputedWidth(container),
        pageHeader: getComputedWidth(pageHeader),
        timetableView: getComputedWidth(timetableView),
      };
    });

    console.log("Viewport:", layoutInfo.viewport);
    console.log("\nLayout hierarchy widths:");
    console.log("========================");
    
    console.log("\n.portal-shell:");
    console.log("  Computed:", layoutInfo.shell.computed);
    console.log("  Offset:", layoutInfo.shell.offset, "px");
    console.log("  Display:", layoutInfo.shell.display);
    
    console.log("\n.portal-desktop-sidebar:");
    console.log("  Computed:", layoutInfo.sidebar.computed);
    console.log("  Offset:", layoutInfo.sidebar.offset, "px");
    
    console.log("\n.portal-main-column:");
    console.log("  Computed:", layoutInfo.mainColumn.computed);
    console.log("  Offset:", layoutInfo.mainColumn.offset, "px");
    console.log("  Display:", layoutInfo.mainColumn.display);
    console.log("  Flex:", layoutInfo.mainColumn.flex);
    
    console.log("\n.portal-topbar:");
    console.log("  Computed:", layoutInfo.topbar.computed);
    console.log("  Offset:", layoutInfo.topbar.offset, "px");
    
    console.log("\n.portal-main:");
    console.log("  Computed:", layoutInfo.main.computed);
    console.log("  Offset:", layoutInfo.main.offset, "px");
    console.log("  Client:", layoutInfo.main.client, "px");
    console.log("  Scroll:", layoutInfo.main.scroll, "px");
    
    console.log("\n.portal-content:");
    console.log("  Computed:", layoutInfo.content.computed);
    console.log("  Offset:", layoutInfo.content.offset, "px");
    console.log("  Max-width:", layoutInfo.content.maxWidth);
    
    console.log("\nContainer (first child of portal-content):");
    console.log("  Computed:", layoutInfo.container.computed);
    console.log("  Offset:", layoutInfo.container.offset, "px");
    console.log("  Max-width:", layoutInfo.container.maxWidth);
    
    console.log("\nPageHeader:");
    console.log("  Computed:", layoutInfo.pageHeader.computed);
    console.log("  Offset:", layoutInfo.pageHeader.offset, "px");
    
    console.log("\nTimetableView:");
    console.log("  Computed:", layoutInfo.timetableView.computed);
    console.log("  Offset:", layoutInfo.timetableView.offset, "px");

    // Calculate expected vs actual
    const viewportWidth = layoutInfo.viewport.width;
    const sidebarWidth = layoutInfo.sidebar.offset;
    const expectedMainWidth = viewportWidth - sidebarWidth;
    const actualMainWidth = layoutInfo.main.offset;
    const diff = expectedMainWidth - actualMainWidth;

    console.log("\n=== WIDTH ANALYSIS ===");
    console.log("Viewport width:", viewportWidth, "px");
    console.log("Sidebar width:", sidebarWidth, "px");
    console.log("Expected main width:", expectedMainWidth, "px");
    console.log("Actual main width:", actualMainWidth, "px");
    console.log("Difference:", diff, "px");
    
    if (diff > 10) {
      console.log("\n⚠️  ISSUE FOUND: Main content is", diff, "px narrower than expected!");
    } else {
      console.log("\n✓ Main width looks correct");
    }

    // Check if content stops at ~92%
    const contentPercentage = (actualMainWidth / expectedMainWidth) * 100;
    console.log("\nContent fills:", contentPercentage.toFixed(1), "% of available width");

    // Find restricting element
    console.log("\n=== FINDING RESTRICTING ELEMENT ===");
    
    const restrictingElements = await page.evaluate(() => {
      const elements = [];
      
      function checkElement(el, name) {
        if (!el) return;
        const computed = window.getComputedStyle(el);
        const maxW = computed.maxWidth;
        const width = computed.width;
        
        if (maxW !== 'none' && maxW !== '100%') {
          elements.push({
            name,
            selector: el.className,
            maxWidth: maxW,
            computedWidth: width,
            offsetWidth: el.offsetWidth
          });
        }
      }

      checkElement(document.querySelector('.portal-shell'), 'portal-shell');
      checkElement(document.querySelector('.portal-main-column'), 'portal-main-column');
      checkElement(document.querySelector('.portal-main'), 'portal-main');
      checkElement(document.querySelector('.portal-content'), 'portal-content');
      checkElement(document.querySelector('.portal-content > div'), 'Container');
      
      // Check all parent divs up to portal-main
      let el = document.querySelector('[data-testid="list-view"]')?.parentElement;
      let level = 0;
      while (el && level < 10) {
        const computed = window.getComputedStyle(el);
        const maxW = computed.maxWidth;
        if (maxW !== 'none' && maxW !== '100%') {
          elements.push({
            name: `Parent level ${level}`,
            selector: el.className || el.tagName,
            maxWidth: maxW,
            computedWidth: computed.width,
            offsetWidth: el.offsetWidth
          });
        }
        el = el.parentElement;
        level++;
      }

      return elements;
    });

    if (restrictingElements.length > 0) {
      console.log("\n⚠️  Elements with max-width restrictions:");
      restrictingElements.forEach(el => {
        console.log(`\n  ${el.name}:`);
        console.log(`    Selector: ${el.selector}`);
        console.log(`    Max-width: ${el.maxWidth}`);
        console.log(`    Computed width: ${el.computedWidth}`);
        console.log(`    Offset width: ${el.offsetWidth}px`);
      });
    } else {
      console.log("\n✓ No restricting max-width found");
    }

    console.log("\n✅ Investigation complete!");
    console.log("\nPress Enter to close browser...");
    await new Promise((resolve) => process.stdin.once('data', resolve));

  } catch (error) {
    console.error("❌ Error:", error);
  } finally {
    await browser.close();
  }
}

investigate();
