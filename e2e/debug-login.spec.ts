import { test, expect } from "@playwright/test";

test("Debug: Check login page loads", async ({ page }) => {
  await page.goto("/login");
  await page.waitForLoadState("networkidle");
  
  console.log("Current URL:", page.url());
  console.log("Page title:", await page.title());
  
  // Check for form elements
  const emailInput = page.locator('input[type="email"]');
  const passwordInput = page.locator('input[type="password"]');
  const submitBtn = page.locator('button[type="submit"]');
  
  console.log("Email input visible:", await emailInput.isVisible());
  console.log("Password input visible:", await passwordInput.isVisible());
  console.log("Submit button visible:", await submitBtn.isVisible());
  
  // Take screenshot
  await page.screenshot({ path: '/tmp/login-page.png' });
  console.log("Screenshot saved to /tmp/login-page.png");
  
  expect(await emailInput.isVisible()).toBe(true);
});

test("Debug: Try to login with Director account", async ({ page }) => {
  await page.goto("/login");
  await page.waitForLoadState("networkidle");
  
  const emailInput = page.locator('input[type="email"]');
  const passwordInput = page.locator('input[type="password"]');
  const submitBtn = page.locator('button[type="submit"]');
  
  if (await emailInput.isVisible()) {
    console.log("Filling email...");
    await emailInput.fill("director@mtc.ac.ug");
    
    console.log("Filling password...");
    await passwordInput.fill("Director@2026");
    
    console.log("Clicking submit...");
    await submitBtn.click();
    
    console.log("Waiting for navigation (20s)...");
    await page.waitForURL(/\/(director|principal|admin|tutor|student)/, { timeout: 20000 }).catch(() => {
      console.log("Navigation timeout or not reached dashboard");
    });
    
    console.log("Final URL:", page.url());
  }
});
