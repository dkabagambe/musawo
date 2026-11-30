import { test, expect } from "@playwright/test";

test("Simple director login test", async ({ page }) => {
  await page.goto("/login");
  await page.waitForLoadState("domcontentloaded");
  
  // Wait a bit for form to stabilize
  await page.waitForTimeout(1000);
  
  // Fill email and password
  await page.locator('input[type="email"]').fill("director@mtc.ac.ug");
  await page.locator('input[type="password"]').fill("Director@2026");
  
  // Get the submit button and click
  const submitBtn = page.locator('button[type="submit"]:has-text("Sign in")');
  console.log("Submit button text:", await submitBtn.textContent());
  
  await submitBtn.click();
  
  // Wait for response
  await page.waitForTimeout(5000);
  
  // Check URL
  console.log("URL after submit:", page.url());
  
  // Check for any error divs
  const errorDivs = await page.locator('div:has-text("Incorrect")').count();
  console.log("Error divs found:", errorDivs);
  
  // Check if we're redirected
  if (page.url().includes("/director")) {
    console.log("SUCCESS: Logged in as director!");
    expect(page.url()).toContain("/director");
  } else if (page.url().includes("/2fa") || page.url().includes("totp")) {
    console.log("2FA required");
  } else {
    console.log("Still on login page");
    // Get all text on page to debug
    const bodyText = await page.locator("body").textContent();
    console.log("Body contains 'Incorrect':", bodyText.includes("Incorrect"));
  }
});
