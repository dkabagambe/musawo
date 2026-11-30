import { test, expect } from "@playwright/test";
import * as fs from "fs";
import * as path from "path";

const presentationPassword = process.env.PRESENTATION_PASSWORD || "{}";
let passwords: Record<string, string> = {};
try {
  passwords = JSON.parse(presentationPassword);
} catch (error) {
  console.warn("Failed to parse PRESENTATION_PASSWORD, tests may fail");
}

test("Quick: Admin > Courses Page Access", async ({ page }) => {
  const adminEmail = "admin@mtc.ac.ug";
  const adminPassword = passwords[adminEmail];

  // Login
  await page.goto("/login");
  await page.waitForLoadState("domcontentloaded");
  await page.locator('input[type="email"]').fill(adminEmail);
  await page.locator('input[type="password"]').fill(adminPassword);
  await page.locator('button[type="submit"]').click();
  await page.waitForURL("**/admin", { timeout: 20000 });

  // Navigate to courses
  await page.goto("/admin/courses");
  await page.waitForLoadState("networkidle");

  console.log("URL after navigation:", page.url());
  
  const isForbidden = page.url().includes("/403");
  const isNotFound = page.url().includes("/404");
  
  console.log("Is 403:", isForbidden);
  console.log("Is 404:", isNotFound);

  if (!isForbidden && !isNotFound) {
    console.log("✅ Courses page accessible!");
    
    // Check for course table
    const hasTable = await page.locator("table").isVisible().catch(() => false);
    console.log("Course table visible:", hasTable);
    
    // Count courses
    const courseRows = await page.locator("table tbody tr").count().catch(() => 0);
    console.log("Courses found:", courseRows);
  }

  expect(page.url()).toContain("/admin/courses");
  expect(!isForbidden).toBeTruthy();
  expect(!isNotFound).toBeTruthy();
});
