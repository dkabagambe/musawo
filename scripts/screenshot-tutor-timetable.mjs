#!/usr/bin/env node

import { chromium } from "@playwright/test";
import { fileURLToPath } from "url";
import { dirname, join } from "path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

async function takeScreenshot() {
  console.log("🔍 Taking tutor timetable screenshot...\n");

  const browser = await chromium.launch({ headless: false });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
  });
  const page = await context.newPage();

  try {
    // Login as instructor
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
      path: join(__dirname, "../timetable-tutor-after-fix.png"),
      fullPage: true,
    });
    console.log("✓ Screenshot saved to timetable-tutor-after-fix.png\n");

    // Check for duplicates
    const dayGroups = await page.locator("[data-testid='list-view'] > div").count();
    console.log(`Day groups found: ${dayGroups}`);

    const dayLabels = await page.locator("[data-testid='list-view'] > div > div > div > p").allTextContents();
    console.log("Day labels:", dayLabels);

    // Check for duplicate day labels
    const labelSet = new Set(dayLabels);
    if (labelSet.size < dayLabels.length) {
      console.log("\n⚠️ DUPLICATE DAY LABELS DETECTED!");
      const duplicates = dayLabels.filter((label, index) => dayLabels.indexOf(label) !== index);
      console.log("Duplicates:", [...new Set(duplicates)]);
    } else {
      console.log("\n✓ No duplicate day labels");
    }

    // Check document structure
    const structure = await page.evaluate(() => {
      const main = document.querySelector('.portal-main');
      const content = document.querySelector('.portal-content');
      const listView = document.querySelector('[data-testid="list-view"]');
      
      return {
        mainChildCount: main?.children.length || 0,
        contentChildCount: content?.children.length || 0,
        listViewChildCount: listView?.children.length || 0,
        listViewAppearances: document.querySelectorAll('[data-testid="list-view"]').length
      };
    });

    console.log("\nDocument structure:");
    console.log("  portal-main children:", structure.mainChildCount);
    console.log("  portal-content children:", structure.contentChildCount);
    console.log("  list-view children:", structure.listViewChildCount);
    console.log("  list-view appearances:", structure.listViewAppearances);

    if (structure.listViewAppearances > 1) {
      console.log("\n⚠️ MULTIPLE LIST-VIEW INSTANCES DETECTED!");
    }

    console.log("\n✅ Investigation complete!");
    console.log("\nPress Enter to close...");
    await new Promise((resolve) => process.stdin.once('data', resolve));

  } catch (error) {
    console.error("❌ Error:", error);
  } finally {
    await browser.close();
  }
}

takeScreenshot();
