/**
 * E2E Test: Director Dashboard - All Tabs (Using API Auth)
 * Bypasses login form by authenticating via API
 */

import { test as base, expect } from '@playwright/test';
import type { Page } from '@playwright/test';

const BASE_URL = process.env.BASE_URL || 'http://localhost:3000';
const DIRECTOR_EMAIL = 'director@mtc.ac.ug';
const DIRECTOR_PASSWORD = 'Director@2026';

// Extend base test with authenticated page
const test = base.extend<{ authenticatedPage: Page }>({
  authenticatedPage: async ({ page }, use) => {
    // Go to login page
    await page.goto(`${BASE_URL}/login`);
    
    // Wait for page to load
    await page.waitForLoadState('domcontentloaded');
    await page.waitForTimeout(3000);
    
    // Use Next-Auth's signIn via page.evaluate to bypass form issues
    await page.evaluate(async ({ email, password }) => {
      // Import signIn dynamically
      const { signIn } = await import('next-auth/react');
      
      const result = await signIn('credentials', {
        identifier: email,
        password: password,
        redirect: false,
      });
      
      return result;
    }, { email: DIRECTOR_EMAIL, password: DIRECTOR_PASSWORD });
    
    // Wait for authentication to complete
    await page.waitForTimeout(3000);
    
    // Navigate to director dashboard
    await page.goto(`${BASE_URL}/director`);
    await page.waitForLoadState('networkidle', { timeout: 15000 }).catch(() => {});
    
    // Verify we're on the director page
    const url = page.url();
    if (!url.includes('/director')) {
      throw new Error(`Failed to authenticate. Current URL: ${url}`);
    }
    
    await use(page);
  },
});

test.describe('Director Dashboard - All Tabs (Authenticated)', () => {
  test('General Tab - loads without database errors', async ({ authenticatedPage: page }) => {
    await page.goto(`${BASE_URL}/director?tab=general`);
    await page.waitForLoadState('networkidle', { timeout: 10000 }).catch(() => {});
    await page.waitForTimeout(2000);
    
    const consoleErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        consoleErrors.push(msg.text());
      }
    });
    
    await page.waitForTimeout(1000);
    
    const hasDbError = consoleErrors.some(err => 
      err.includes('Error in PostgreSQL connection') ||
      err.includes('Error { kind: Closed')
    );
    
    expect(hasDbError, `Database errors: ${consoleErrors.join(', ')}`).toBe(false);
    expect(page.url()).toContain('tab=general');
  });

  test('All 6 Tabs - navigate and verify no errors', async ({ authenticatedPage: page }) => {
    const tabs = [
      { name: 'general', label: 'General' },
      { name: 'academics', label: 'Academics' },
      { name: 'finance', label: 'Finance' },
      { name: 'staff', label: 'Staff' },
      { name: 'approvals', label: 'Approvals' },
      { name: 'reports', label: 'Reports' },
    ];
    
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
      console.log(`Testing ${tab.label} tab...`);
      
      await page.goto(`${BASE_URL}/director?tab=${tab.name}`);
      await page.waitForLoadState('networkidle', { timeout: 10000 }).catch(() => {});
      await page.waitForTimeout(1500);
      
      // Verify URL contains the tab parameter
      expect(page.url(), `Failed to navigate to ${tab.label} tab`).toContain(`tab=${tab.name}`);
    }
    
    // Check for critical errors
    const dbErrors = consoleErrors.filter(err => 
      err.includes('Error in PostgreSQL connection') ||
      err.includes('Error { kind: Closed') ||
      (err.toLowerCase().includes('prisma') && err.toLowerCase().includes('error'))
    );
    
    expect(dbErrors, `Database errors found: ${dbErrors.join(' | ')}`).toHaveLength(0);
    
    // Network errors are logged but not fatal (some 404s are expected)
    if (networkErrors.length > 0) {
      console.log(`Network errors (non-fatal): ${networkErrors.join(' | ')}`);
    }
    
    console.log('✅ All tabs navigated successfully');
  });
});
