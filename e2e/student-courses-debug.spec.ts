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

test("Student Courses Page - Debug", async ({ page }) => {
  const email = "student1@mtc.ac.ug";
  const password = passwords[email];

  // Login
  await page.goto("/login");
  await page.waitForLoadState("domcontentloaded");
  await page.locator('input[type="email"]').fill(email);
  await page.locator('input[type="password"]').fill(password);
  await page.locator('button[type="submit"]').click();
  await page.waitForURL(/dashboard|student/, { timeout: 20000 });

  // Go to courses
  await page.goto("/student/courses");
  await page.waitForLoadState("networkidle");

  console.log("\n📚 STUDENT COURSES PAGE DEBUG");
  console.log("============================\n");

  console.log("URL:", page.url());
  
  // Get page content
  const bodyText = await page.locator("body").textContent();
  
  // Check for key elements
  const hasCoursesHeading = bodyText?.includes("course") || bodyText?.includes("Course");
  const hasExplore = bodyText?.includes("explore") || bodyText?.includes("Explore");
  const hasApply = bodyText?.includes("apply") || bodyText?.includes("Apply");
  const hasNoCourses = bodyText?.includes("no course") || bodyText?.includes("No course");
  
  console.log("Page Content Indicators:");
  console.log(`  - Has 'course' text: ${hasCoursesHeading ? "✅" : "❌"}`);
  console.log(`  - Has 'explore' text: ${hasExplore ? "✅" : "❌"}`);
  console.log(`  - Has 'apply' text: ${hasApply ? "✅" : "❌"}`);
  console.log(`  - Has 'no course' text: ${hasNoCourses ? "✅" : "❌"}`);
  
  // Check for card/grid elements
  const courseCards = await page.locator("[class*='course'], [class*='card'], article").count();
  console.log(`  - Course cards found: ${courseCards}`);
  
  // Check for specific course codes
  const courseCodes = ["MHC", "BHC", "BCS", "MHA", "COP", "BLS", "ALS", "AFA"];
  console.log("\nSearching for specific courses:");
  
  for (const code of courseCodes) {
    const found = await page.locator(`text=${code}`).isVisible().catch(() => false);
    console.log(`  ${found ? "✅" : "❌"} ${code}`);
  }
  
  // Try to find the main content area and log its text
  const mainContent = await page.locator("main, [role='main'], .content, .container").first().textContent();
  
  if (mainContent) {
    console.log("\nMain content (first 500 chars):");
    console.log(mainContent.substring(0, 500));
  }
  
  // Check if page has an error or message
  const errorMsg = await page.locator("text=/error|not found|empty|no course/i").isVisible().catch(() => false);
  if (errorMsg) {
    const msg = await page.locator("text=/error|not found|empty|no course/i").textContent();
    console.log("\nMessage found:", msg);
  }
  
  expect(page.url()).toContain("/student/courses");
});
