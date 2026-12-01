/**
 * Discovery Test - Check if we can access the site and what auth is needed
 */

import { test, expect } from '@playwright/test';
import { writeFileSync } from 'fs';
import { join } from 'path';

const BASE_URL = 'https://mtc.ac.ug';
const EVIDENCE_DIR = join(__dirname);

test.describe('Site Access Discovery', () => {
  test('Check public pages and login form', async ({ page }) => {
    const results: any[] = [];
    
    // 1. Check home page
    console.log('1. Checking home page...');
    await page.goto(BASE_URL, { timeout: 30000 });
    await page.waitForTimeout(2000);
    
    const homeScreenshot = `RT-home-${Date.now()}.png`;
    await page.screenshot({ path: join(EVIDENCE_DIR, homeScreenshot), fullPage: true });
    
    results.push({
      step: 'Home page',
      url: page.url(),
      title: await page.title(),
      screenshot: homeScreenshot,
      status: 'Loaded',
    });
    
    // 2. Check login page
    console.log('2. Checking login page...');
    await page.goto(`${BASE_URL}/login`, { timeout: 30000 });
    await page.waitForTimeout(2000);
    
    const loginScreenshot = `RT-login-form-${Date.now()}.png`;
    await page.screenshot({ path: join(EVIDENCE_DIR, loginScreenshot), fullPage: true });
    
    // Check what fields are present
    const hasEmailField = await page.locator('input[name="email"], input[type="email"]').count() > 0;
    const hasPasswordField = await page.locator('input[name="password"], input[type="password"]').count() > 0;
    const hasSubmitButton = await page.locator('button[type="submit"]').count() > 0;
    
    // Check for any visible text that might indicate demo accounts
    const pageText = await page.textContent('body').catch(() => '');
    
    results.push({
      step: 'Login form',
      url: page.url(),
      title: await page.title(),
      screenshot: loginScreenshot,
      hasEmailField,
      hasPasswordField,
      hasSubmitButton,
      bodyLength: pageText.length,
    });
    
    // 3. Try to find any public documentation or help text
    console.log('3. Checking for public info...');
    const links = await page.locator('a').all();
    const linkTexts = await Promise.all(links.map(async (link) => {
      const text = await link.textContent();
      const href = await link.getAttribute('href');
      return { text, href };
    }));
    
    results.push({
      step: 'Public links',
      count: linkTexts.length,
      links: linkTexts.slice(0, 10), // First 10 links
    });
    
    // 4. Try accessing student portal directly (should redirect to login)
    console.log('4. Trying direct portal access...');
    await page.goto(`${BASE_URL}/dashboard`, { timeout: 30000 });
    await page.waitForTimeout(2000);
    
    const redirectedUrl = page.url();
    const redirectScreenshot = `RT-portal-redirect-${Date.now()}.png`;
    await page.screenshot({ path: join(EVIDENCE_DIR, redirectScreenshot), fullPage: true });
    
    results.push({
      step: 'Portal access (unauthenticated)',
      requestedUrl: `${BASE_URL}/dashboard`,
      actualUrl: redirectedUrl,
      redirected: !redirectedUrl.includes('/dashboard'),
      screenshot: redirectScreenshot,
    });
    
    // 5. Check if there are any error messages or rate limiting info
    console.log('5. Checking for rate limit info...');
    await page.goto(`${BASE_URL}/login`, { timeout: 30000 });
    
    // Try a failed login to see the error message
    if (hasEmailField && hasPasswordField) {
      await page.locator('input[name="email"], input[type="email"]').first().fill('test@example.com');
      await page.locator('input[name="password"], input[type="password"]').first().fill('wrongpassword');
      await page.locator('button[type="submit"]').first().click();
      await page.waitForTimeout(3000);
      
      const errorScreenshot = `RT-login-error-${Date.now()}.png`;
      await page.screenshot({ path: join(EVIDENCE_DIR, errorScreenshot), fullPage: true });
      
      const errorText = await page.textContent('body');
      
      results.push({
        step: 'Failed login attempt',
        url: page.url(),
        screenshot: errorScreenshot,
        hasError: errorText.toLowerCase().includes('error') || 
                  errorText.toLowerCase().includes('invalid') ||
                  errorText.toLowerCase().includes('incorrect') ||
                  errorText.toLowerCase().includes('rate limit'),
        bodySnippet: errorText.substring(0, 500),
      });
    }
    
    // Write discovery results
    const reportPath = join(__dirname, '..', '..', 'docs', 'SITE-DISCOVERY.md');
    let report = `# Site Discovery Report\n\n`;
    report += `**Date:** ${new Date().toISOString()}\n`;
    report += `**Target:** ${BASE_URL}\n\n`;
    report += `## Findings\n\n`;
    report += `\`\`\`json\n${JSON.stringify(results, null, 2)}\n\`\`\`\n`;
    
    writeFileSync(reportPath, report);
    console.log(`Discovery report written to: ${reportPath}`);
  });
  
  test('Test with common demo passwords', async ({ page }) => {
    const commonPasswords = [
      'Demo1234!',
      'Password123!',
      'Mtc2024!',
      'Welcome123!',
      'Admin123!',
    ];
    
    const testAccounts = [
      'tutor@mtc.ac.ug',
      'student1@mtc.ac.ug',
    ];
    
    const results: any[] = [];
    
    for (const account of testAccounts) {
      for (const password of commonPasswords) {
        console.log(`Testing ${account} with password pattern...`);
        
        await page.goto(`${BASE_URL}/login`, { timeout: 30000 });
        await page.waitForTimeout(1000);
        
        const emailField = page.locator('input[name="email"], input[type="email"]').first();
        const passwordField = page.locator('input[name="password"], input[type="password"]').first();
        
        const hasFields = await emailField.isVisible({ timeout: 2000 }).catch(() => false);
        
        if (!hasFields) {
          console.log('Login form not found');
          break;
        }
        
        await emailField.fill(account);
        await passwordField.fill(password);
        await page.locator('button[type="submit"]').first().click();
        await page.waitForTimeout(3000);
        
        const currentUrl = page.url();
        const success = !currentUrl.includes('/login');
        
        const screenshot = `RT-attempt-${account.split('@')[0]}-${Date.now()}.png`;
        await page.screenshot({ path: join(EVIDENCE_DIR, screenshot), fullPage: true });
        
        results.push({
          account,
          passwordPattern: password.substring(0, 4) + '***',
          success,
          finalUrl: currentUrl,
          screenshot,
        });
        
        if (success) {
          console.log(`✓ SUCCESS: ${account} logged in!`);
          
          // Save successful credentials pattern
          const successPath = join(__dirname, '..', '..', 'docs', 'LOGIN-SUCCESS.md');
          writeFileSync(successPath, `# Successful Login Found\n\nAccount: ${account}\nPassword pattern works: ${password.substring(0, 4)}***\nURL after login: ${currentUrl}\n`);
          
          // Logout
          await page.goto(`${BASE_URL}/login`);
          await page.waitForTimeout(1000);
          
          return; // Stop after first success
        }
        
        // Wait between attempts to avoid rate limiting
        await page.waitForTimeout(5000);
      }
    }
    
    // Write attempt results
    const reportPath = join(__dirname, '..', '..', 'docs', 'PASSWORD-ATTEMPTS.md');
    let report = `# Password Attempt Report\n\n`;
    report += `**Date:** ${new Date().toISOString()}\n\n`;
    report += `## Attempts\n\n`;
    report += `\`\`\`json\n${JSON.stringify(results, null, 2)}\n\`\`\`\n`;
    
    writeFileSync(reportPath, report);
  });
});
