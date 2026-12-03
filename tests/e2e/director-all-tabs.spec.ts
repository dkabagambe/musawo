/**
 * E2E Test: Director Dashboard - All Tabs
 * Tests actual browser interaction with all director tabs
 */

import { test, expect } from '@playwright/test';

const BASE_URL = process.env.BASE_URL || 'http://localhost:3000';
const DIRECTOR_EMAIL = 'director@mtc.ac.ug';
const DIRECTOR_PASSWORD = 'Director@2026';

test.describe('Director Dashboard - All Tabs E2E', () => {
  test.beforeEach(async ({ page }) => {
    // Navigate to login page
    await page.goto(`${BASE_URL}/login`, { waitUntil: 'domcontentloaded' });
    
    // Wait for the page to fully hydrate - look for the actual form
    await page.waitForSelector('form', { state: 'visible', timeout: 30000 });
    
    // Extra wait to ensure React has fully hydrated
    await page.waitForTimeout(2000);
    
    // Make sure we're on the email tab (not phone OTP)
    const emailTabButton = page.locator('button[role="tab"]', { hasText: 'Email' });
    if (await emailTabButton.isVisible()) {
      await emailTabButton.click();
      await page.waitForTimeout(500);
    }
    
    // Fill in the email field - use placeholder as selector since name is null
    const emailInput = page.locator('input[type="email"][placeholder*="example.com"]');
    await emailInput.waitFor({ state: 'visible', timeout: 10000 });
    await emailInput.fill(DIRECTOR_EMAIL);
    
    // Fill in the password field
    const passwordInput = page.locator('input[type="password"]').first();
    await passwordInput.waitFor({ state: 'visible', timeout: 10000 });
    await passwordInput.fill(DIRECTOR_PASSWORD);
    
    // Click the sign in button
    const signInButton = page.locator('button[type="submit"]', { hasText: /sign in/i });
    await signInButton.click();
    
    // Wait for navigation - be patient
    await page.waitForTimeout(5000);
    
    // Check if we successfully logged in
    const currentUrl = page.url();
    
    if (currentUrl.includes('/login')) {
      // Still on login - check for error
      const errorElement = await page.locator('[role="alert"]').textContent().catch(() => '');
      throw new Error(`Login failed. Still on login page. Error: ${errorElement || 'No error message shown'}`);
    }
    
    // Should be on director dashboard
    if (!currentUrl.includes('/director')) {
      throw new Error(`Login succeeded but unexpected redirect. URL: ${currentUrl}`);
    }
    
    // Wait for the dashboard to fully load
    await page.waitForLoadState('networkidle', { timeout: 15000 }).catch(() => {
      // Networkidle might timeout, that's okay
    });
    
    await page.waitForTimeout(2000);
  });

  test('General Tab - should load without errors', async ({ page }) => {
    // Navigate to general tab
    await page.goto(`${BASE_URL}/director?tab=general`);
    
    // Wait for page to load
    await page.waitForLoadState('networkidle', { timeout: 10000 }).catch(() => {});
    
    // Check for console errors
    const consoleErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        consoleErrors.push(msg.text());
      }
    });
    
    await page.waitForTimeout(2000);
    
    // Verify no Prisma connection errors
    const hasPrismaError = consoleErrors.some(err => 
      err.includes('Error in PostgreSQL connection') || 
      err.includes('Error { kind: Closed')
    );
    expect(hasPrismaError, `Found Prisma errors: ${consoleErrors.join(', ')}`).toBe(false);
    
    // Check that page loaded successfully
    const pageTitle = await page.title();
    expect(pageTitle).toContain('Director');
  });

  test('All Tabs - navigate and check for errors', async ({ page }) => {
    const tabs = ['general', 'academics', 'finance', 'staff', 'approvals', 'reports'];
    
    const consoleErrors: string[] = [];
    const networkErrors: string[] = [];
    
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        consoleErrors.push(msg.text());
      }
    });
    
    page.on('response', (response) => {
      if (!response.ok() && response.url().includes('/api/')) {
        networkErrors.push(`${response.status()} ${response.url()}`);
      }
    });
    
    for (const tab of tabs) {
      await page.goto(`${BASE_URL}/director?tab=${tab}`);
      await page.waitForLoadState('networkidle', { timeout: 10000 }).catch(() => {});
      await page.waitForTimeout(1500);
      
      // Verify URL changed
      expect(page.url()).toContain(`tab=${tab}`);
    }
    
    // Check for database errors
    const hasDbError = consoleErrors.some(err => 
      err.includes('Error in PostgreSQL connection') ||
      err.includes('Error { kind: Closed') ||
      err.includes('prisma')
    );
    
    expect(hasDbError, `Database errors found: ${consoleErrors.filter(e => e.includes('Error')).join(', ')}`).toBe(false);
    expect(networkErrors, `API failures found: ${networkErrors.join(', ')}`).toHaveLength(0);
  });
});
