/**
 * ST1 & ST2 Screenshot Verification
 * Takes screenshots of representative pages at 1440px and 390px
 * Verifies typography, tokens, buttons, badges, and inputs
 */

import { test, expect } from '@playwright/test';

const BASE_URL = 'http://localhost:3000';

test.setTimeout(60000); // 60 second timeout per test

// Login credentials from user
const CREDENTIALS = {
  director: { email: 'director@mtc.ac.ug', password: 'Director@2026' },
  principal: { email: 'principal@mtc.ac.ug', password: 'Principal@2026' },
  admin: { email: 'admin@mtc.ac.ug', password: 'Admin@2026' },
  student: { email: 'student1@mtc.ac.ug', password: 'Default@2026' },
};

async function login(page: any, email: string, password: string) {
  await page.goto(`${BASE_URL}/login`);
  await page.waitForLoadState('domcontentloaded');
  await page.waitForTimeout(500);
  await page.locator('input[type="email"]').fill(email);
  await page.locator('input[type="password"]').fill(password);
  await page.locator('button[type="submit"]:has-text("Sign in")').click();
  await page.waitForURL(/\/(dashboard|principal|director|admin)/, { timeout: 20000 });
}

test.describe('ST1-ST2 Screenshots - Desktop 1440px', () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test('Principal Students page', async ({ page }) => {
    await login(page, CREDENTIALS.principal.email, CREDENTIALS.principal.password);
    await page.goto(`${BASE_URL}/principal/students`);
    await page.waitForLoadState('networkidle');
    await page.screenshot({ path: 'screenshots/st2-principal-students-1440px.png', fullPage: true });
  });

  test('Principal User Management page', async ({ page }) => {
    await login(page, CREDENTIALS.principal.email, CREDENTIALS.principal.password);
    await page.goto(`${BASE_URL}/principal/user-management`);
    await page.waitForLoadState('networkidle');
    await page.screenshot({ path: 'screenshots/st2-principal-user-management-1440px.png', fullPage: true });
  });

  test('Principal Dashboard', async ({ page }) => {
    await login(page, CREDENTIALS.principal.email, CREDENTIALS.principal.password);
    await page.goto(`${BASE_URL}/principal`);
    await page.waitForLoadState('networkidle');
    await page.screenshot({ path: 'screenshots/st2-principal-dashboard-1440px.png', fullPage: true });
  });

  test('Admin Students page', async ({ page }) => {
    await login(page, CREDENTIALS.admin.email, CREDENTIALS.admin.password);
    await page.goto(`${BASE_URL}/admin/students`);
    await page.waitForLoadState('networkidle');
    await page.screenshot({ path: 'screenshots/st2-admin-students-1440px.png', fullPage: true });
  });

  test('Admin Payment Proofs page', async ({ page }) => {
    await login(page, CREDENTIALS.admin.email, CREDENTIALS.admin.password);
    await page.goto(`${BASE_URL}/admin/payments/proofs`);
    await page.waitForLoadState('networkidle');
    await page.screenshot({ path: 'screenshots/st2-admin-payments-proofs-1440px.png', fullPage: true });
  });

  test('Student Dashboard', async ({ page }) => {
    await login(page, CREDENTIALS.student.email, CREDENTIALS.student.password);
    await page.goto(`${BASE_URL}/dashboard`);
    await page.waitForLoadState('networkidle');
    await page.screenshot({ path: 'screenshots/st2-student-dashboard-1440px.png', fullPage: true });
  });
});

test.describe('ST1-ST2 Screenshots - Mobile 390px', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test('Principal Students page - mobile', async ({ page }) => {
    await login(page, CREDENTIALS.principal.email, CREDENTIALS.principal.password);
    await page.goto(`${BASE_URL}/principal/students`);
    await page.waitForLoadState('networkidle');
    await page.screenshot({ path: 'screenshots/st2-principal-students-390px.png', fullPage: true });
  });

  test('Admin Students page - mobile', async ({ page }) => {
    await login(page, CREDENTIALS.admin.email, CREDENTIALS.admin.password);
    await page.goto(`${BASE_URL}/admin/students`);
    await page.waitForLoadState('networkidle');
    await page.screenshot({ path: 'screenshots/st2-admin-students-390px.png', fullPage: true });
  });

  test('Student Dashboard - mobile', async ({ page }) => {
    await login(page, CREDENTIALS.student.email, CREDENTIALS.student.password);
    await page.goto(`${BASE_URL}/dashboard`);
    await page.waitForLoadState('networkidle');
    await page.screenshot({ path: 'screenshots/st2-student-dashboard-390px.png', fullPage: true });
  });
});
