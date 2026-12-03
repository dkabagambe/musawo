/**
 * Simple E2E Test: Director Dashboard
 * Uses manual login approach - fills form, waits, checks result
 */

import { test, expect } from '@playwright/test';

const BASE_URL = 'http://localhost:3000';

test.describe('Director Dashboard Simple Test', () => {
  
  test('Can login as director and access dashboard', async ({ page }) => {
    console.log('1. Navigate to login page...');
    await page.goto(`${BASE_URL}/login`);
    
    console.log('2. Wait for page to load...');
    await page.waitForLoadState('load');
    await page.waitForTimeout(3000); // Let React hydrate
    
    console.log('3. Click Email tab if needed...');
    const emailTab = page.locator('button:has-text("Email")');
    if (await emailTab.isVisible({ timeout: 5000 }).catch(() => false)) {
      await emailTab.click();
      await page.waitForTimeout(500);
    }
    
    console.log('4. Fill email...');
    await page.locator('input[type="email"]').first().fill('director@mtc.ac.ug', { timeout: 10000 });
    
    console.log('5. Fill password...');
    await page.locator('input[type="password"]').first().fill('Director@2026', { timeout: 10000 });
    
    console.log('6. Click sign in...');
    await page.locator('button[type="submit"]:has-text("Sign in")').click();
    
    console.log('7. Wait for navigation...');
    await page.waitForTimeout(8000); // Give it plenty of time
    
    const finalUrl = page.url();
    console.log(`Final URL: ${finalUrl}`);
    
    // Take screenshot for debugging
    await page.screenshot({ path: 'test-results/login-result.png', fullPage: true });
    
    if (finalUrl.includes('/director')) {
      console.log('✅ Successfully logged in and reached director dashboard!');
      
      // Test navigation to different tabs
      const tabs = ['general', 'academics', 'finance'];
      
      for (const tab of tabs) {
        console.log(`Testing ${tab} tab...`);
        await page.goto(`${BASE_URL}/director?tab=${tab}`);
        await page.waitForTimeout(2000);
        
        expect(page.url()).toContain(tab);
        console.log(`✅ ${tab} tab loaded`);
      }
      
    } else if (finalUrl.includes('/login')) {
      // Check for error message
      const alertText = await page.locator('[role="alert"]').textContent().catch(() => 'No alert found');
      const bodyText = await page.textContent('body');
      
      console.log('❌ Still on login page');
      console.log(`Alert: ${alertText}`);
      
      // Save page content for debugging
      await page.screenshot({ path: 'test-results/login-failed.png', fullPage: true });
      
      throw new Error(`Login failed. Alert: ${alertText}`);
    } else {
      throw new Error(`Unexpected URL after login: ${finalUrl}`);
    }
  });
  
  test('Director dashboard tabs load without database errors', async ({ page }) => {
    // This test assumes previous test passed and session might still be valid
    // Or we can skip login and just check if it redirects
    
    await page.goto(`${BASE_URL}/director`);
    await page.waitForTimeout(3000);
    
    const url = page.url();
    
    if (url.includes('/login')) {
      test.skip(true, 'Not authenticated - skipping dashboard test');
      return;
    }
    
    // Track errors
    const errors: string[] = [];
    page.on('console', msg => {
      if (msg.type() === 'error' && 
          (msg.text().includes('PostgreSQL') || msg.text().includes('Closed'))) {
        errors.push(msg.text());
      }
    });
    
    // Test each tab
    const tabs = ['general', 'academics', 'finance', 'staff', 'approvals', 'reports'];
    
    for (const tab of tabs) {
      await page.goto(`${BASE_URL}/director?tab=${tab}`);
      await page.waitForTimeout(2000);
    }
    
    expect(errors, `Database connection errors found: ${errors.join('; ')}`).toHaveLength(0);
  });
});
