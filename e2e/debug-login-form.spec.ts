/**
 * Debug: check what's on the login page DOM and test actual login
 */
import { test, expect } from "@playwright/test";

test("debug login page DOM", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto("/login", { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(2000);

  const info = await page.evaluate(() => {
    const inputs = Array.from(document.querySelectorAll("input")).map(i => ({
      type: i.type,
      name: i.name,
      id: i.id,
      placeholder: i.placeholder,
      visible: i.offsetParent !== null,
    }));
    const buttons = Array.from(document.querySelectorAll("button")).map(b => ({
      type: b.type,
      text: b.innerText.trim().slice(0, 40),
      visible: b.offsetParent !== null,
    }));
    const forms = Array.from(document.querySelectorAll("form")).map(f => ({
      action: f.action,
      inputs: f.querySelectorAll("input").length,
    }));
    return { inputs, buttons, forms, url: location.href };
  });

  console.log("URL:", info.url);
  console.log("Inputs:", JSON.stringify(info.inputs, null, 2));
  console.log("Buttons:", JSON.stringify(info.buttons, null, 2));
  console.log("Forms:", JSON.stringify(info.forms, null, 2));

  // Now try to actually log in and see what happens
  await page.locator('input[type="email"]').fill("director@mtc.ac.ug");
  await page.locator('input[type="password"]').fill("Director@2026");
  
  // Listen to network requests
  const responses: string[] = [];
  page.on("response", r => {
    if (r.url().includes("auth") || r.url().includes("signin") || r.url().includes("callback")) {
      responses.push(`${r.status()} ${r.url()}`);
    }
  });

  await page.locator('form').evaluate((form: HTMLFormElement) => form.requestSubmit());
  await page.waitForTimeout(5000);
  
  const afterUrl = page.url();
  const errorText = await page.locator('[role="alert"], .auth-banner-error, [class*="error"]').allInnerTexts().catch(() => []);
  
  console.log("After submit URL:", afterUrl);
  console.log("Auth responses:", responses);
  console.log("Error texts:", errorText);
  
  await page.screenshot({ path: "e2e/screenshots/debug-login-after-submit.png", fullPage: true });
  expect(true).toBe(true);
});
