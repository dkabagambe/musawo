/**
 * E2E Test: Message Button Routing
 * 
 * Verifies that clicking Message on different people opens different conversations
 * Tests the fix for systemic routing bug where all Message buttons linked to same page
 */

import { test, expect } from '@playwright/test';

// Test credentials
const TEST_USERS = {
  admin: { email: 'admin@mtc.ac.ug', password: 'Admin@2026' },
  instructor: { email: 'tutor@mtc.ac.ug', password: 'Joelm@2026' },
};

test.describe('Message Button Routing - Admin Dashboard', () => {
  test.beforeEach(async ({ page }) => {
    // Login as admin — wait for hydrated form
    await page.goto('/login');
    await page.waitForSelector('input[type="email"], input[name="email"]', { timeout: 20000 });
    await page.fill('input[type="email"], input[name="email"]', TEST_USERS.admin.email);
    await page.fill('input[type="password"], input[name="password"]', TEST_USERS.admin.password);
    await page.click('button[type="submit"]');
    await page.waitForURL(/\/admin/, { timeout: 30000 });
  });

  test('Message buttons on staff cards open different conversations', async ({ page }) => {
    // Navigate to admin Staff tab where the staff widget lives
    await page.goto('/admin/dashboard');
    // Click the "Staff" tab if present
    const staffTab = page.locator('[role="tab"]:has-text("Staff"), button:has-text("Staff")').first();
    if (await staffTab.isVisible()) await staffTab.click();

    // Find the Staff widget — admin widget IDs are hr-staff-general or hr-staff-tab
    const staffWidget = page.locator('[data-widget-id="hr-staff-tab"], [data-widget-id="hr-staff-general"], [data-widget-id*="staff"]').first();
    const isVisible = await staffWidget.isVisible({ timeout: 10000 }).catch(() => false);
    if (!isVisible) {
      test.skip('Staff widget not visible on this dashboard');
      return;
    }

    // Get all Message buttons in the staff widget
    const messageButtons = staffWidget.locator('a:has-text("Message")');
    const buttonCount = await messageButtons.count();
    
    // Need at least 2 staff members to test
    expect(buttonCount).toBeGreaterThanOrEqual(2);

    // Click first Message button
    const firstButton = messageButtons.nth(0);
    const firstHref = await firstButton.getAttribute('href');
    await firstButton.click();
    await page.waitForURL(/\/messages\?with=/);
    const firstUrl = page.url();
    
    // Extract userId from URL
    const firstUserId = new URL(firstUrl).searchParams.get('with');
    expect(firstUserId).toBeTruthy();
    console.log(`First conversation with user: ${firstUserId}`);

    // Go back to dashboard
    await page.goto('/admin/dashboard');
    await expect(staffWidget).toBeVisible();

    // Click second Message button
    const secondButton = messageButtons.nth(1);
    const secondHref = await secondButton.getAttribute('href');
    await secondButton.click();
    await page.waitForURL(/\/messages\?with=/);
    const secondUrl = page.url();
    
    // Extract userId from URL
    const secondUserId = new URL(secondUrl).searchParams.get('with');
    expect(secondUserId).toBeTruthy();
    console.log(`Second conversation with user: ${secondUserId}`);

    // CRITICAL: The two conversations must be DIFFERENT
    expect(firstUserId).not.toBe(secondUserId);
    expect(firstHref).not.toBe(secondHref);
    
    // Verify both hrefs contain the with parameter
    expect(firstHref).toContain('/messages?with=');
    expect(secondHref).toContain('/messages?with=');
  });

  test('Message button hrefs are unique per staff member', async ({ page }) => {
    await page.goto('/admin/dashboard');
    const staffTab = page.locator('[role="tab"]:has-text("Staff"), button:has-text("Staff")').first();
    if (await staffTab.isVisible()) await staffTab.click();

    const staffWidget = page.locator('[data-widget-id="hr-staff-tab"], [data-widget-id="hr-staff-general"], [data-widget-id*="staff"]').first();
    const isVisible = await staffWidget.isVisible({ timeout: 10000 }).catch(() => false);
    if (!isVisible) {
      test.skip('Staff widget not visible on this dashboard');
      return;
    }

    const messageButtons = staffWidget.locator('a:has-text("Message")');
    const buttonCount = await messageButtons.count();
    
    // Collect all hrefs
    const hrefs: string[] = [];
    for (let i = 0; i < Math.min(buttonCount, 5); i++) {
      const href = await messageButtons.nth(i).getAttribute('href');
      if (href) hrefs.push(href);
    }

    // All hrefs should be unique
    const uniqueHrefs = new Set(hrefs);
    expect(uniqueHrefs.size).toBe(hrefs.length);
    
    // All hrefs should contain /messages?with=
    hrefs.forEach(href => {
      expect(href).toContain('/messages?with=');
    });
  });
});

test.describe('Message Button Routing - Instructor Dashboard', () => {
  test.beforeEach(async ({ page }) => {
    // Login as instructor — wait for hydrated form
    await page.goto('/login');
    await page.waitForSelector('input[type="email"], input[name="email"]', { timeout: 20000 });
    await page.fill('input[type="email"], input[name="email"]', TEST_USERS.instructor.email);
    await page.fill('input[type="password"], input[name="password"]', TEST_USERS.instructor.password);
    await page.click('button[type="submit"]');
    await page.waitForURL(/\/tutor/, { timeout: 30000 });
  });

  test('Message buttons on student cards open different conversations', async ({ page }) => {
    // Navigate to students tab
    await page.goto('/tutor/students');
    
    // Find student cards with Message buttons
    const messageButtons = page.locator('a:has-text("Message")');
    const buttonCount = await messageButtons.count();
    
    if (buttonCount < 2) {
      test.skip('Not enough students to test - need at least 2');
      return;
    }

    // Click first Message button
    const firstButton = messageButtons.nth(0);
    await firstButton.click();
    await page.waitForURL(/\/messages\?with=/);
    const firstUrl = page.url();
    const firstUserId = new URL(firstUrl).searchParams.get('with');

    // Go back
    await page.goto('/tutor/students');

    // Click second Message button
    const secondButton = messageButtons.nth(1);
    await secondButton.click();
    await page.waitForURL(/\/messages\?with=/);
    const secondUrl = page.url();
    const secondUserId = new URL(secondUrl).searchParams.get('with');

    // CRITICAL: Must be different
    expect(firstUserId).not.toBe(secondUserId);
  });
});

test.describe('Widget Row Routing - All Roles', () => {
  test('Announcement rows link to individual announcements', async ({ page }) => {
    // Login as admin — wait for hydrated form
    await page.goto('/login');
    await page.waitForSelector('input[type="email"], input[name="email"]', { timeout: 20000 });
    await page.fill('input[type="email"], input[name="email"]', TEST_USERS.admin.email);
    await page.fill('input[type="password"], input[name="password"]', TEST_USERS.admin.password);
    await page.click('button[type="submit"]');
    await page.waitForURL(/\/admin/, { timeout: 30000 });

    await page.goto('/admin/dashboard');
    
    // Find announcements widget
    const announcementsWidget = page.locator('[data-widget-id="announcements"], [data-widget-id*="announcement"]').first();
    if (!(await announcementsWidget.isVisible())) {
      test.skip('No announcements widget visible');
      return;
    }

    // Get all announcement rows
    const rows = announcementsWidget.locator('a[href*="/announcements/"]');
    const rowCount = await rows.count();
    
    if (rowCount < 2) {
      test.skip('Not enough announcements to test');
      return;
    }

    // Collect hrefs
    const href1 = await rows.nth(0).getAttribute('href');
    const href2 = await rows.nth(1).getAttribute('href');

    // Must be different
    expect(href1).not.toBe(href2);
    
    // Must NOT be just the list page
    expect(href1).not.toBe('/admin/announcements');
    expect(href2).not.toBe('/admin/announcements');
    
    // Must contain an ID
    expect(href1).toMatch(/\/announcements\/[a-zA-Z0-9-]+/);
    expect(href2).toMatch(/\/announcements\/[a-zA-Z0-9-]+/);
  });

  test('Payment rows link to individual payments', async ({ page }) => {
    await page.goto('/login');
    await page.waitForSelector('input[type="email"], input[name="email"]', { timeout: 20000 });
    await page.fill('input[type="email"], input[name="email"]', TEST_USERS.admin.email);
    await page.fill('input[type="password"], input[name="password"]', TEST_USERS.admin.password);
    await page.click('button[type="submit"]');
    await page.waitForURL(/\/admin/, { timeout: 30000 });

    await page.goto('/admin/dashboard');
    
    const paymentsWidget = page.locator('[data-widget-id="payments"], [data-widget-id*="payment"]').first();
    if (!(await paymentsWidget.isVisible())) {
      test.skip('No payments widget visible');
      return;
    }

    const rows = paymentsWidget.locator('a[href*="/payments/"]');
    const rowCount = await rows.count();
    
    if (rowCount < 2) {
      test.skip('Not enough payments to test');
      return;
    }

    const href1 = await rows.nth(0).getAttribute('href');
    const href2 = await rows.nth(1).getAttribute('href');

    expect(href1).not.toBe(href2);
    expect(href1).not.toBe('/admin/payments');
    expect(href2).not.toBe('/admin/payments');
  });
});
