#!/usr/bin/env node

/**
 * Investigation script for tutor timetable layout bug
 * Captures screenshots and analyzes element positions
 */

import { chromium } from "@playwright/test";
import { fileURLToPath } from "url";
import { dirname, join } from "path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

async function investigate() {
  console.log("🔍 Starting timetable layout investigation...\n");

  const browser = await chromium.launch({ headless: false });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
  });
  const page = await context.newPage();

  try {
    // Login as instructor
    console.log("1. Logging in as instructor...");
    await page.goto("http://localhost:3000/login");
    await page.fill('input[type="email"]', "mathias@musawotc.ac.ug");
    await page.fill('input[type="password"]', "demo123");
    await page.click('button[type="submit"]');
    await page.waitForURL(/\/tutor/, { timeout: 10000 });
    console.log("✓ Logged in\n");

    // Navigate to timetable
    console.log("2. Navigating to timetable...");
    await page.goto("http://localhost:3000/tutor/timetable");
    await page.waitForLoadState("networkidle");
    console.log("✓ Page loaded\n");

    // Take full page screenshot
    console.log("3. Capturing full-page screenshot...");
    await page.screenshot({
      path: join(__dirname, "../timetable-bug-before.png"),
      fullPage: true,
    });
    console.log("✓ Screenshot saved to timetable-bug-before.png\n");

    // Analyze layout structure
    console.log("4. Analyzing layout structure...\n");

    // Check portal shell
    const portalShell = await page.locator(".portal-shell").boundingBox();
    console.log("Portal shell:", portalShell);

    // Check portal main
    const portalMain = await page.locator(".portal-main").boundingBox();
    console.log("Portal main:", portalMain);

    // Check portal content
    const portalContent = await page.locator(".portal-content").boundingBox();
    console.log("Portal content:", portalContent);

    // Get document height
    const documentHeight = await page.evaluate(() => document.body.scrollHeight);
    const windowHeight = await page.evaluate(() => window.innerHeight);
    console.log("\nDocument height:", documentHeight);
    console.log("Window height:", windowHeight);
    console.log("Overflow:", documentHeight > windowHeight ? "YES ⚠️" : "NO");

    // Find elements outside the main container
    console.log("\n5. Finding elements outside main container...\n");

    const mainBox = await page.locator(".portal-main").boundingBox();
    if (!mainBox) {
      console.log("⚠️ Could not get portal-main bounding box");
    } else {
      // Get all visible elements
      const elements = await page.locator("body *").evaluateAll((els, mainBounds) => {
        const results = [];
        for (const el of els) {
          if (el.classList.contains("portal-sidebar") || 
              el.classList.contains("portal-topbar") ||
              el.classList.contains("portal-scrim") ||
              el.classList.contains("portal-mobile-drawer")) {
            continue; // Skip expected elements outside main
          }
          
          const box = el.getBoundingClientRect();
          if (box.width === 0 || box.height === 0) continue;
          
          // Check if element is outside portal-main bounds
          if (box.left < mainBounds.x || 
              box.right > mainBounds.x + mainBounds.width ||
              box.top < mainBounds.y ||
              box.bottom > mainBounds.y + mainBounds.height) {
            
            // Build parent chain
            const parents = [];
            let parent = el.parentElement;
            while (parent && parents.length < 5) {
              parents.push(parent.tagName.toLowerCase() + (parent.className ? '.' + parent.className.split(' ').join('.') : ''));
              parent = parent.parentElement;
            }
            
            results.push({
              tag: el.tagName,
              classes: el.className,
              parents: parents.join(' > '),
              bounds: {
                top: Math.round(box.top),
                left: Math.round(box.left),
                right: Math.round(box.right),
                bottom: Math.round(box.bottom),
                width: Math.round(box.width),
                height: Math.round(box.height)
              }
            });
          }
        }
        return results;
      }, mainBox);

      if (elements.length > 0) {
        console.log(`Found ${elements.length} elements outside main container:\n`);
        elements.slice(0, 10).forEach((el, i) => {
          console.log(`${i + 1}. <${el.tag}> class="${el.classes}"`);
          console.log(`   Position: top=${el.bounds.top}, left=${el.bounds.left}, bottom=${el.bounds.bottom}`);
          console.log(`   Parents: ${el.parents}\n`);
        });
        if (elements.length > 10) {
          console.log(`... and ${elements.length - 10} more\n`);
        }
      } else {
        console.log("✓ No elements found outside main container\n");
      }
    }

    // Check for duplicate elements
    console.log("6. Checking for duplicate day groups and class IDs...\n");
    
    const dayGroups = await page.locator("[data-testid='list-view'] > div").count();
    console.log(`Day groups found: ${dayGroups}`);
    
    const dayGroupTexts = await page.locator("[data-testid='list-view'] > div > div > div > p").allTextContents();
    console.log("Day group labels:", dayGroupTexts);
    
    // Check for duplicate IDs
    const timetableEntries = await page.locator("[data-testid='timetable-entry']").evaluateAll((els) => {
      const ids = new Set();
      const duplicates = [];
      els.forEach((el) => {
        const button = el.closest('button');
        const key = button?.getAttribute('key') || '';
        if (ids.has(key) && key) {
          duplicates.push(key);
        }
        ids.add(key);
      });
      return { total: els.length, uniqueIds: ids.size, duplicates };
    });
    
    console.log(`Total timetable entries: ${timetableEntries.total}`);
    console.log(`Unique IDs: ${timetableEntries.uniqueIds}`);
    if (timetableEntries.duplicates.length > 0) {
      console.log(`⚠️ Duplicate IDs found: ${timetableEntries.duplicates.join(", ")}`);
    }

    // Check scroll behavior
    console.log("\n7. Checking scroll behavior...\n");
    
    const scrollInfo = await page.evaluate(() => {
      const shell = document.querySelector('.portal-shell');
      const main = document.querySelector('.portal-main');
      const content = document.querySelector('.portal-content');
      
      return {
        shell: {
          scrollHeight: shell?.scrollHeight || 0,
          clientHeight: shell?.clientHeight || 0,
          overflow: window.getComputedStyle(shell || document.body).overflow
        },
        main: {
          scrollHeight: main?.scrollHeight || 0,
          clientHeight: main?.clientHeight || 0,
          overflow: window.getComputedStyle(main || document.body).overflow
        },
        content: {
          scrollHeight: content?.scrollHeight || 0,
          clientHeight: content?.clientHeight || 0,
        }
      };
    });
    
    console.log("Scroll info:");
    console.log("  Shell:", scrollInfo.shell);
    console.log("  Main:", scrollInfo.main);
    console.log("  Content:", scrollInfo.content);
    
    if (scrollInfo.shell.scrollHeight > scrollInfo.shell.clientHeight) {
      console.log("\n⚠️ Shell is scrollable (should not be!)");
    }
    if (scrollInfo.main.scrollHeight > scrollInfo.main.clientHeight) {
      console.log("✓ Main is scrollable (expected)");
    }

    // Check times are consistent
    console.log("\n8. Checking time zone consistency...\n");
    
    const times = await page.locator("[data-testid='timetable-entry']").evaluateAll((els) => {
      return els.slice(0, 5).map((el) => {
        const title = el.querySelector('.font-bold.text-sm')?.textContent || '';
        const timeText = el.querySelector('.flex.items-center.gap-1')?.textContent || '';
        return { title, timeText };
      });
    });
    
    console.log("Sample times:");
    times.forEach((entry, i) => {
      console.log(`  ${i + 1}. ${entry.title}: ${entry.timeText}`);
    });

    console.log("\n✅ Investigation complete!");
    console.log("\nPress Enter to close browser...");
    
    // Keep browser open for manual inspection
    await new Promise((resolve) => {
      process.stdin.once('data', resolve);
    });

  } catch (error) {
    console.error("❌ Error during investigation:", error);
  } finally {
    await browser.close();
  }
}

investigate();
