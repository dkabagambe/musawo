import { test, expect } from "@playwright/test";

test("Debug: Detailed login test with error checking", async ({ page }) => {
  await page.goto("/login");
  await page.waitForLoadState("networkidle");
  
  const emailInput = page.locator('input[type="email"]');
  const passwordInput = page.locator('input[type="password"]');
  const submitBtn = page.locator('button[type="submit"]');
  
  console.log("Current URL:", page.url());
  console.log("Email input visible:", await emailInput.isVisible());
  console.log("Password input visible:", await passwordInput.isVisible());
  console.log("Submit button visible:", await submitBtn.isVisible());
  
  // Fill form
  await emailInput.fill("director@mtc.ac.ug");
  await passwordInput.fill("Director@2026");
  
  // Check form is filled
  console.log("Email value:", await emailInput.inputValue());
  console.log("Password value:", await passwordInput.inputValue());
  
  // Click submit
  await submitBtn.click();
  
  // Wait and check for errors or messages
  await page.waitForTimeout(3000);
  
  // Check for error messages
  const errors = page.locator('[role="alert"]');
  const errorCount = await errors.count();
  console.log("Error alerts found:", errorCount);
  
  if (errorCount > 0) {
    for (let i = 0; i < errorCount; i++) {
      const errorText = await errors.nth(i).textContent();
      console.log(`Error ${i + 1}:`, errorText);
    }
  }
  
  // Check for any visible text with error keywords
  const pageText = await page.textContent("body");
  if (pageText.includes("error") || pageText.includes("Error") || pageText.includes("incorrect")) {
    console.log("Page contains error text");
  }
  
  console.log("Final URL:", page.url());
  console.log("Page title:", await page.title());
  
  // Take screenshot
  await page.screenshot({ path: '/tmp/login-after-submit.png' });
  console.log("Screenshot saved");
});
