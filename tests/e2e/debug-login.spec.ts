import { test, expect } from '@playwright/test';

const BASE_URL = 'http://localhost:3000';

test('Debug Login Page', async ({ page }) => {
  await page.goto(`${BASE_URL}/login`, { waitUntil: 'domcontentloaded' });
  
  // Wait a bit for hydration
  await page.waitForTimeout(3000);
  
  // Take a screenshot
  await page.screenshot({ path: 'login-page-debug.png', fullPage: true });
  
  // Get all input fields
  const inputs = await page.locator('input').all();
  console.log(`Found ${inputs.length} input fields`);
  
  for (let i = 0; i < inputs.length; i++) {
    const name = await inputs[i].getAttribute('name');
    const type = await inputs[i].getAttribute('type');
    const placeholder = await inputs[i].getAttribute('placeholder');
    console.log(`Input ${i}: name="${name}", type="${type}", placeholder="${placeholder}"`);
  }
  
  // Get all buttons
  const buttons = await page.locator('button').all();
  console.log(`\nFound ${buttons.length} buttons`);
  
  for (let i = 0; i < buttons.length; i++) {
    const type = await buttons[i].getAttribute('type');
    const text = await buttons[i].textContent();
    console.log(`Button ${i}: type="${type}", text="${text?.trim()}"`);
  }
  
  // Try filling and submitting
  console.log('\n=== Attempting login ===');
  
  try {
    await page.fill('input[name="email"], input[type="email"]', 'director@mtc.ac.ug');
    console.log('✓ Filled email');
  } catch (e) {
    console.log('✗ Failed to fill email:', e);
  }
  
  try {
    await page.fill('input[name="password"], input[type="password"]', 'Director@2026');
    console.log('✓ Filled password');
  } catch (e) {
    console.log('✗ Failed to fill password:', e);
  }
  
  // Take screenshot after filling
  await page.screenshot({ path: 'login-page-filled.png', fullPage: true });
  
  try {
    await page.click('button[type="submit"]');
    console.log('✓ Clicked submit');
  } catch (e) {
    console.log('✗ Failed to click submit:', e);
  }
  
  // Wait and see what happens
  await page.waitForTimeout(5000);
  
  const finalUrl = page.url();
  console.log(`\nFinal URL: ${finalUrl}`);
  
  // Take final screenshot
  await page.screenshot({ path: 'login-after-submit.png', fullPage: true });
  
  // Check for any error messages - look for specific error elements
  const errorSelectors = [
    '[role="alert"]',
    '.error',
    '.alert-error',
    '[class*="error"]',
    '[class*="alert"]',
  ];
  
  for (const selector of errorSelectors) {
    const errorElement = await page.locator(selector).first();
    if (await errorElement.isVisible().catch(() => false)) {
      const errorText = await errorElement.textContent();
      console.log(`\n⚠️  Found error element (${selector}): ${errorText}`);
    }
  }
  
  // Check entire page text for common error phrases
  const pageText = await page.textContent('body');
  const errorPhrases = ['invalid', 'incorrect', 'wrong', 'error', 'failed', 'not found'];
  
  for (const phrase of errorPhrases) {
    if (pageText?.toLowerCase().includes(phrase)) {
      console.log(`\n⚠️  Page contains "${phrase}"`);
      // Extract context around the phrase
      const index = pageText.toLowerCase().indexOf(phrase);
      const context = pageText.substring(Math.max(0, index - 50), Math.min(pageText.length, index + 150));
      console.log(`Context: ...${context}...`);
      break;
    }
  }
});
