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
    // Login as director
    await page.goto(`${BASE_URL}/login`, { waitUntil: 'domcontentloaded' });
    
    // Wait for form to hydrate (inputs appear)
    await page.waitForSelector('input[type="email"]', { timeout: 20000 });
    await page.waitForTimeout(1000); // Extra wait for full hydration
    
    // Fill credentials using type selectors (name attributes are null)
    await page.fill('input[type="email"]', DIRECTOR_EMAIL);
    await page.fill('input[type="password"]', DIRECTOR_PASSWORD);
    
    // Click submit button
    await page.click('button[type="submit"]');
    
    // Wait for navigation after login
    await page.waitForTimeout(3000);
    
    const currentUrl = page.url();
    
    // Check if login was successful
    if (currentUrl.includes('/login')) {
      // Still on login page - check for error message
      const pageText = await page.textContent('body');
      throw new Error(`Login failed - still on login page. URL: ${currentUrl}. Page might have error.`);
    }
    
    // Should be on director dashboard now
    if (!currentUrl.includes('/director')) {
      throw new Error(`Login succeeded but not on director page. URL: ${currentUrl}`);
    }
    
    // Wait for page to fully load
    await page.waitForLoadState('networkidle', { timeout: 10000 }).catch(() => {
      // networkidle might timeout, that's okay
    });
    await page.waitForTimeout(1000);
  });

  test('General Tab - should load without errors', async ({ page }) => {
    // Navigate to general tab
    await page.goto(`${BASE_URL}/director?tab=general`);
    
    // Wait for page to load
    await page.waitForLoadState('networkidle');
    
    // Check for database connection errors in console
    const consoleErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        consoleErrors.push(msg.text());
      }
    });
    
    // Wait a bit to catch any errors
    await page.waitForTimeout(2000);
    
    // Verify no Prisma connection errors
    const hasPrismaError = consoleErrors.some(err => 
      err.includes('Error in PostgreSQL connection') || 
      err.includes('Error { kind: Closed')
    );
    expect(hasPrismaError, `Found Prisma errors: ${consoleErrors.join(', ')}`).toBe(false);
    
    // Check that widgets are present
    const widgetCount = await page.locator('[class*="dashboard-widget"]').count();
    expect(widgetCount, 'General tab should have widgets').toBeGreaterThan(0);
    
    // Check for "To Dos" widget
    const todosWidget = page.locator('text=/To Dos/i');
    await expect(todosWidget).toBeVisible({ timeout: 5000 });
    
    // Check for "Key Numbers" widget
    const keyNumbersWidget = page.locator('text=/Key Numbers/i');
    await expect(keyNumbersWidget).toBeVisible({ timeout: 5000 });
  });

  test('Academics Tab - should load without errors', async ({ page }) => {
    // Navigate to academics tab
    await page.goto(`${BASE_URL}/director?tab=academics`);
    
    // Wait for page to load
    await page.waitForLoadState('networkidle');
    
    // Check for console errors
    const consoleErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        consoleErrors.push(msg.text());
      }
    });
    
    await page.waitForTimeout(2000);
    
    // Verify no connection errors
    const hasError = consoleErrors.some(err => 
      err.includes('Error in PostgreSQL connection') ||
      err.includes('Error { kind: Closed')
    );
    expect(hasError, `Found errors: ${consoleErrors.join(', ')}`).toBe(false);
    
    // Check widgets are present
    const widgetCount = await page.locator('[class*="dashboard-widget"]').count();
    expect(widgetCount, 'Academics tab should have widgets').toBeGreaterThan(0);
    
    // Check for specific widgets
    const enrolmentWidget = page.locator('text=/Enrolment by Programme/i');
    await expect(enrolmentWidget).toBeVisible({ timeout: 5000 });
    
    const studentsWidget = page.locator('text=/Students/i');
    await expect(studentsWidget).toBeVisible({ timeout: 5000 });
  });

  test('Finance Tab - should load without errors', async ({ page }) => {
    // Navigate to finance tab
    await page.goto(`${BASE_URL}/director?tab=finance`);
    
    // Wait for page to load
    await page.waitForLoadState('networkidle');
    
    // Check for console errors
    const consoleErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        consoleErrors.push(msg.text());
      }
    });
    
    await page.waitForTimeout(2000);
    
    // Verify no errors
    const hasError = consoleErrors.some(err => 
      err.includes('Error in PostgreSQL connection') ||
      err.includes('Error { kind: Closed')
    );
    expect(hasError, `Found errors: ${consoleErrors.join(', ')}`).toBe(false);
    
    // Check widgets are present
    const widgetCount = await page.locator('[class*="dashboard-widget"]').count();
    expect(widgetCount, 'Finance tab should have widgets').toBeGreaterThan(0);
    
    // Check for specific widgets
    const paymentsWidget = page.locator('text=/Recent Payments/i');
    await expect(paymentsWidget).toBeVisible({ timeout: 5000 });
    
    const revenueWidget = page.locator('text=/Revenue/i');
    await expect(revenueWidget).toBeVisible({ timeout: 5000 });
  });

  test('Staff Tab - should load without errors', async ({ page }) => {
    // Navigate to staff tab
    await page.goto(`${BASE_URL}/director?tab=staff`);
    
    // Wait for page to load
    await page.waitForLoadState('networkidle');
    
    // Check for console errors
    const consoleErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        consoleErrors.push(msg.text());
      }
    });
    
    await page.waitForTimeout(2000);
    
    // Verify no errors
    const hasError = consoleErrors.some(err => 
      err.includes('Error in PostgreSQL connection') ||
      err.includes('Error { kind: Closed')
    );
    expect(hasError, `Found errors: ${consoleErrors.join(', ')}`).toBe(false);
    
    // Check widgets are present
    const widgetCount = await page.locator('[class*="dashboard-widget"]').count();
    expect(widgetCount, 'Staff tab should have widgets').toBeGreaterThan(0);
    
    // Check for Staff widget
    const staffWidget = page.locator('text=/Staff/i');
    await expect(staffWidget).toBeVisible({ timeout: 5000 });
    
    // Check for Audit Log widget
    const auditWidget = page.locator('text=/Audit Log/i');
    await expect(auditWidget).toBeVisible({ timeout: 5000 });
  });

  test('Approvals Tab - should load without errors', async ({ page }) => {
    // Navigate to approvals tab
    await page.goto(`${BASE_URL}/director?tab=approvals`);
    
    // Wait for page to load
    await page.waitForLoadState('networkidle');
    
    // Check for console errors
    const consoleErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        consoleErrors.push(msg.text());
      }
    });
    
    await page.waitForTimeout(2000);
    
    // Verify no errors
    const hasError = consoleErrors.some(err => 
      err.includes('Error in PostgreSQL connection') ||
      err.includes('Error { kind: Closed')
    );
    expect(hasError, `Found errors: ${consoleErrors.join(', ')}`).toBe(false);
    
    // Check widgets are present
    const widgetCount = await page.locator('[class*="dashboard-widget"]').count();
    expect(widgetCount, 'Approvals tab should have widgets').toBeGreaterThan(0);
    
    // Check for Pending Approvals widget
    const approvalsWidget = page.locator('text=/Pending Approvals/i');
    await expect(approvalsWidget).toBeVisible({ timeout: 5000 });
  });

  test('Reports Tab - should load without errors', async ({ page }) => {
    // Navigate to reports tab
    await page.goto(`${BASE_URL}/director?tab=reports`);
    
    // Wait for page to load
    await page.waitForLoadState('networkidle');
    
    // Check for console errors
    const consoleErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        consoleErrors.push(msg.text());
      }
    });
    
    await page.waitForTimeout(2000);
    
    // Verify no errors
    const hasError = consoleErrors.some(err => 
      err.includes('Error in PostgreSQL connection') ||
      err.includes('Error { kind: Closed')
    );
    expect(hasError, `Found errors: ${consoleErrors.join(', ')}`).toBe(false);
    
    // Check widgets are present
    const widgetCount = await page.locator('[class*="dashboard-widget"]').count();
    expect(widgetCount, 'Reports tab should have widgets').toBeGreaterThan(0);
    
    // Check for Financial Reports widget
    const financialWidget = page.locator('text=/Financial Reports/i');
    await expect(financialWidget).toBeVisible({ timeout: 5000 });
    
    // Check for Academic Reports widget
    const academicWidget = page.locator('text=/Academic Reports/i');
    await expect(academicWidget).toBeVisible({ timeout: 5000 });
  });

  test('Tab Switching - should work without errors', async ({ page }) => {
    // Start at general tab
    await page.goto(`${BASE_URL}/director?tab=general`);
    await page.waitForLoadState('networkidle');
    
    // Track console errors
    const consoleErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        consoleErrors.push(msg.text());
      }
    });
    
    // Test switching between tabs
    const tabs = ['academics', 'finance', 'staff', 'approvals', 'reports', 'general'];
    
    for (const tab of tabs) {
      // Click tab or navigate
      await page.goto(`${BASE_URL}/director?tab=${tab}`);
      await page.waitForLoadState('networkidle');
      await page.waitForTimeout(1000);
      
      // Verify URL changed
      expect(page.url()).toContain(`tab=${tab}`);
    }
    
    // Check for any errors during tab switching
    const hasError = consoleErrors.some(err => 
      err.includes('Error in PostgreSQL connection') ||
      err.includes('Error { kind: Closed')
    );
    expect(hasError, `Found errors during tab switching: ${consoleErrors.join(', ')}`).toBe(false);
  });

  test('API Calls - should all succeed', async ({ page }) => {
    // Track failed network requests
    const failedRequests: string[] = [];
    
    page.on('response', (response) => {
      if (!response.ok() && response.url().includes('/api/')) {
        failedRequests.push(`${response.status()} ${response.url()}`);
      }
    });
    
    // Navigate through all tabs
    const tabs = ['general', 'academics', 'finance', 'staff', 'approvals', 'reports'];
    
    for (const tab of tabs) {
      await page.goto(`${BASE_URL}/director?tab=${tab}`);
      await page.waitForLoadState('networkidle');
      await page.waitForTimeout(1500);
    }
    
    // Verify no failed API calls
    expect(failedRequests, `Failed API calls: ${failedRequests.join(', ')}`).toHaveLength(0);
  });
});
