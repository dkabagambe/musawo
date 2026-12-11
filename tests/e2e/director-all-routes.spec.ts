/**
 * E2E Test: Director All Routes
 * Comprehensive test of all Director portal routes and features
 */

import { test, expect, type Page } from '@playwright/test';

const BASE_URL = 'http://localhost:3000';
const DIRECTOR = {
  email: 'director@mtc.ac.ug',
  password: 'Director@2026',
  name: 'Dr. Mathias Senyondo'
};

async function loginDirector(page: Page): Promise<boolean> {
  try {
    console.log(`  🔐 Logging in as Director...`);
    await page.goto(`${BASE_URL}/login`, { waitUntil: 'networkidle', timeout: 60000 });
    await page.waitForTimeout(2000);
    
    const emailField = page.locator('input[type="email"], input[name="identifier"]').first();
    await emailField.waitFor({ state: 'visible', timeout: 10000 });
    await emailField.fill(DIRECTOR.email);
    await page.waitForTimeout(1500);
    
    const passwordField = page.locator('input[type="password"]').first();
    await passwordField.waitFor({ state: 'visible', timeout: 10000 });
    await passwordField.fill(DIRECTOR.password);
    await page.waitForTimeout(1500);
    
    const submitButton = page.locator('button[type="submit"]').first();
    await submitButton.click();
    
    await page.waitForURL((url) => !url.pathname.includes('/login'), { timeout: 120000 });
    await page.waitForLoadState('networkidle', { timeout: 60000 });
    await page.waitForTimeout(3000);
    
    console.log(`  ✓ Logged in: ${page.url()}`);
    return true;
  } catch (error) {
    console.log(`  ✗ Login failed: ${error}`);
    await page.screenshot({ path: 'test-results/director-login-failed.png' });
    return false;
  }
}

async function testRoute(page: Page, route: string, name: string): Promise<boolean> {
  try {
    console.log(`\n  Testing: ${name} (${route})`);
    
    await page.goto(`${BASE_URL}${route}`, { 
      waitUntil: 'domcontentloaded', 
      timeout: 60000 
    });
    await page.waitForTimeout(2000);
    
    const url = page.url();
    
    // Check if redirected to login (access denied)
    if (url.includes('/login')) {
      console.log(`  ✗ FAILED: Redirected to login (access denied)`);
      return false;
    }
    
    // Check if redirected to error page
    if (url.includes('/error') || url.includes('/404')) {
      console.log(`  ✗ FAILED: Error page or 404`);
      return false;
    }
    
    // Get page content
    const pageText = await page.textContent('body');
    const hasContent = pageText && pageText.length > 100;
    
    if (!hasContent) {
      console.log(`  ✗ FAILED: No content on page`);
      return false;
    }
    
    console.log(`  ✓ PASSED: Page loaded (${pageText.length} chars)`);
    return true;
  } catch (error) {
    console.log(`  ✗ FAILED: ${error}`);
    return false;
  }
}

test.describe('Director Portal - All Routes Test', () => {
  test.setTimeout(900000); // 15 minutes

  test('Complete Director Routes Test', async ({ browser }) => {
    console.log('\n' + '='.repeat(90));
    console.log('👑 DIRECTOR PORTAL - COMPREHENSIVE ROUTE TEST');
    console.log('='.repeat(90) + '\n');

    const context = await browser.newContext();
    const page = await context.newPage();

    // ═══════════════════════════════════════════════════════════════════════
    // PHASE 1: LOGIN
    // ═══════════════════════════════════════════════════════════════════════
    console.log('📝 PHASE 1: DIRECTOR LOGIN\n');
    
    const loggedIn = await loginDirector(page);
    
    if (!loggedIn) {
      console.log('❌ CRITICAL: Director login failed. Cannot continue test.\n');
      await context.close();
      throw new Error('Director login failed');
    }
    
    await page.screenshot({ path: 'test-results/director-01-logged-in.png' });
    console.log('✅ PHASE 1 COMPLETE: Director logged in\n');

    // ═══════════════════════════════════════════════════════════════════════
    // PHASE 2: TEST ALL ROUTES
    // ═══════════════════════════════════════════════════════════════════════
    console.log('📝 PHASE 2: TESTING ALL DIRECTOR ROUTES\n');
    
    const routes = [
      // Overview
      { route: '/director', name: 'Dashboard' },
      { route: '/director/approvals', name: 'Approvals' },
      { route: '/director/reports', name: 'Reports & Analytics' },
      { route: '/director/audit', name: 'Audit Logs' },
      
      // Academics
      { route: '/director/students', name: 'Students' },
      { route: '/director/instructors', name: 'Instructors' },
      { route: '/director/programmes', name: 'Academic Programmes' },
      { route: '/director/courses', name: 'Courses' },
      { route: '/director/examinations', name: 'Examinations & Results' },
      { route: '/director/certificates', name: 'Certificates' },
      { route: '/director/graduates', name: 'Graduates' },
      
      // Finance
      { route: '/director/finance', name: 'Finance Overview' },
      { route: '/director/finance/approvals', name: 'Finance Approvals' },
      { route: '/director/finance/ledger', name: 'Finance Ledger' },
      
      // Governance
      { route: '/director/staff', name: 'Staff Accounts' },
      { route: '/director/roles', name: 'Roles & Permissions' },
      { route: '/director/access-review', name: 'Access Review' },
      { route: '/director/storage', name: 'Storage Management' },
      
      // Communication
      { route: '/director/announcements', name: 'Announcements' },
      { route: '/director/notifications', name: 'Notifications' },
      
      // Account
      { route: '/director/profile', name: 'Profile & Settings' },
      { route: '/director/reauth', name: 'Re-authentication' },
    ];

    const results: Array<{ route: string; name: string; passed: boolean }> = [];

    for (const { route, name } of routes) {
      const passed = await testRoute(page, route, name);
      results.push({ route, name, passed });
      await page.waitForTimeout(1000); // Pause between tests
    }

    console.log('\n✅ PHASE 2 COMPLETE: All routes tested\n');

    // ═══════════════════════════════════════════════════════════════════════
    // PHASE 3: TEST KEY FEATURES
    // ═══════════════════════════════════════════════════════════════════════
    console.log('📝 PHASE 3: TESTING KEY FEATURES\n');

    // Test Dashboard Widgets
    console.log('  Testing Dashboard...');
    await page.goto(`${BASE_URL}/director`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(2000);
    
    const dashboardText = await page.textContent('body');
    const hasDashboardContent = dashboardText?.toLowerCase().includes('dashboard') ||
                                dashboardText?.toLowerCase().includes('overview') ||
                                dashboardText?.toLowerCase().includes('welcome');
    
    console.log(`  - Dashboard content: ${hasDashboardContent ? '✓ PASS' : '✗ FAIL'}`);
    await page.screenshot({ path: 'test-results/director-02-dashboard.png', fullPage: true });

    // Test Students Page
    console.log('\n  Testing Students Page...');
    await page.goto(`${BASE_URL}/director/students`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(2000);
    
    const studentsText = await page.textContent('body');
    const hasStudents = studentsText?.toLowerCase().includes('student');
    const hasSearch = studentsText?.toLowerCase().includes('search') ||
                     await page.locator('input[type="search"], input[placeholder*="earch"]').count() > 0;
    
    console.log(`  - Students listed: ${hasStudents ? '✓ PASS' : '✗ FAIL'}`);
    console.log(`  - Search functionality: ${hasSearch ? '✓ PASS' : '✗ FAIL'}`);
    await page.screenshot({ path: 'test-results/director-03-students.png', fullPage: true });

    // Test Approvals Page
    console.log('\n  Testing Approvals Page...');
    await page.goto(`${BASE_URL}/director/approvals`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(2000);
    
    const approvalsText = await page.textContent('body');
    const hasApprovals = approvalsText?.toLowerCase().includes('approval') ||
                        approvalsText?.toLowerCase().includes('request');
    const hasTabs = await page.locator('[role="tab"], button').filter({ 
      hasText: /pending|approved|rejected/i 
    }).count() > 0;
    
    console.log(`  - Approvals content: ${hasApprovals ? '✓ PASS' : '✗ FAIL'}`);
    console.log(`  - Filter tabs: ${hasTabs ? '✓ PASS' : '✗ FAIL'}`);
    await page.screenshot({ path: 'test-results/director-04-approvals.png', fullPage: true });

    // Test Finance Page
    console.log('\n  Testing Finance Page...');
    await page.goto(`${BASE_URL}/director/finance`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(2000);
    
    const financeText = await page.textContent('body');
    const hasFinance = financeText?.toLowerCase().includes('finance') ||
                      financeText?.toLowerCase().includes('payment') ||
                      financeText?.toLowerCase().includes('revenue');
    
    console.log(`  - Finance content: ${hasFinance ? '✓ PASS' : '✗ FAIL'}`);
    await page.screenshot({ path: 'test-results/director-05-finance.png', fullPage: true });

    // Test Certificates Page
    console.log('\n  Testing Certificates Page...');
    await page.goto(`${BASE_URL}/director/certificates`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(2000);
    
    const certificatesText = await page.textContent('body');
    const hasCertificates = certificatesText?.toLowerCase().includes('certificate');
    
    console.log(`  - Certificates content: ${hasCertificates ? '✓ PASS' : '✗ FAIL'}`);
    await page.screenshot({ path: 'test-results/director-06-certificates.png', fullPage: true });

    // Test Instructors Page
    console.log('\n  Testing Instructors Page...');
    await page.goto(`${BASE_URL}/director/instructors`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(2000);
    
    const instructorsText = await page.textContent('body');
    const hasInstructors = instructorsText?.toLowerCase().includes('instructor') ||
                          instructorsText?.toLowerCase().includes('tutor');
    
    console.log(`  - Instructors content: ${hasInstructors ? '✓ PASS' : '✗ FAIL'}`);
    await page.screenshot({ path: 'test-results/director-07-instructors.png', fullPage: true });

    console.log('\n✅ PHASE 3 COMPLETE: Key features tested\n');

    // ═══════════════════════════════════════════════════════════════════════
    // PHASE 4: TEST NAVIGATION
    // ═══════════════════════════════════════════════════════════════════════
    console.log('📝 PHASE 4: TESTING NAVIGATION\n');

    await page.goto(`${BASE_URL}/director`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(2000);

    // Count navigation items
    const navLinks = await page.locator('nav a, [role="navigation"] a').count();
    console.log(`  - Navigation links found: ${navLinks}`);

    // Check for key nav items
    const pageHtml = await page.content();
    const hasOverviewNav = /dashboard|overview/i.test(pageHtml);
    const hasAcademicsNav = /students|instructors|programmes/i.test(pageHtml);
    const hasFinanceNav = /finance/i.test(pageHtml);
    const hasGovernanceNav = /staff|roles|access/i.test(pageHtml);

    console.log(`  - Overview section: ${hasOverviewNav ? '✓ PASS' : '✗ FAIL'}`);
    console.log(`  - Academics section: ${hasAcademicsNav ? '✓ PASS' : '✗ FAIL'}`);
    console.log(`  - Finance section: ${hasFinanceNav ? '✓ PASS' : '✗ FAIL'}`);
    console.log(`  - Governance section: ${hasGovernanceNav ? '✓ PASS' : '✗ FAIL'}`);

    console.log('\n✅ PHASE 4 COMPLETE: Navigation tested\n');

    // ═══════════════════════════════════════════════════════════════════════
    // FINAL SUMMARY
    // ═══════════════════════════════════════════════════════════════════════
    console.log('\n' + '='.repeat(90));
    console.log('🎉 DIRECTOR PORTAL TEST COMPLETE - SUMMARY');
    console.log('='.repeat(90) + '\n');

    const passedRoutes = results.filter(r => r.passed).length;
    const totalRoutes = results.length;
    const passRate = Math.round((passedRoutes / totalRoutes) * 100);

    console.log(`✅ ROUTES TESTED: ${passedRoutes}/${totalRoutes} passed (${passRate}%)\n`);

    // Group results by category
    const categories = {
      'Overview': results.filter(r => ['Dashboard', 'Approvals', 'Reports & Analytics', 'Audit Logs'].includes(r.name)),
      'Academics': results.filter(r => ['Students', 'Instructors', 'Academic Programmes', 'Courses', 'Examinations & Results', 'Certificates', 'Graduates'].includes(r.name)),
      'Finance': results.filter(r => r.name.includes('Finance')),
      'Governance': results.filter(r => ['Staff Accounts', 'Roles & Permissions', 'Access Review', 'Storage Management'].includes(r.name)),
      'Communication': results.filter(r => ['Announcements', 'Notifications'].includes(r.name)),
      'Account': results.filter(r => ['Profile & Settings', 'Re-authentication'].includes(r.name)),
    };

    Object.entries(categories).forEach(([category, routes]) => {
      const passed = routes.filter(r => r.passed).length;
      const total = routes.length;
      console.log(`${category}: ${passed}/${total} passed`);
      routes.forEach(r => {
        const icon = r.passed ? '  ✓' : '  ✗';
        console.log(`${icon} ${r.name} (${r.route})`);
      });
      console.log('');
    });

    console.log('📸 SCREENSHOTS CAPTURED:');
    console.log('  - test-results/director-01-logged-in.png');
    console.log('  - test-results/director-02-dashboard.png');
    console.log('  - test-results/director-03-students.png');
    console.log('  - test-results/director-04-approvals.png');
    console.log('  - test-results/director-05-finance.png');
    console.log('  - test-results/director-06-certificates.png');
    console.log('  - test-results/director-07-instructors.png');

    console.log('\n' + '='.repeat(90) + '\n');

    await context.close();

    // Test should pass if at least 90% of routes work
    expect(passRate).toBeGreaterThanOrEqual(90);
  });
});
