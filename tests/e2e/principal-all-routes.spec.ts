/**
 * E2E Test: Principal All Routes
 * Comprehensive test of all Principal portal routes and features
 */

import { test, expect, type Page } from '@playwright/test';

const BASE_URL = 'http://localhost:3000';
const PRINCIPAL = {
  email: 'principal@mtc.ac.ug',
  password: 'Principal@2026',
  name: 'Nankya Shanita'
};

async function loginPrincipal(page: Page): Promise<boolean> {
  try {
    console.log(`  🔐 Logging in as Principal...`);
    await page.goto(`${BASE_URL}/login`, { waitUntil: 'networkidle', timeout: 60000 });
    await page.waitForTimeout(2000);
    
    const emailField = page.locator('input[type="email"], input[name="identifier"]').first();
    await emailField.waitFor({ state: 'visible', timeout: 10000 });
    await emailField.fill(PRINCIPAL.email);
    await page.waitForTimeout(1500);
    
    const passwordField = page.locator('input[type="password"]').first();
    await passwordField.waitFor({ state: 'visible', timeout: 10000 });
    await passwordField.fill(PRINCIPAL.password);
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
    await page.screenshot({ path: 'test-results/principal-login-failed.png' });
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
    
    if (url.includes('/login')) {
      console.log(`  ✗ FAILED: Redirected to login (access denied)`);
      return false;
    }
    
    if (url.includes('/error') || url.includes('/404')) {
      console.log(`  ✗ FAILED: Error page or 404`);
      return false;
    }
    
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

test.describe('Principal Portal - All Routes Test', () => {
  test.setTimeout(900000); // 15 minutes

  test('Complete Principal Routes Test', async ({ browser }) => {
    console.log('\n' + '='.repeat(90));
    console.log('🎓 PRINCIPAL PORTAL - COMPREHENSIVE ROUTE TEST');
    console.log('='.repeat(90) + '\n');

    const context = await browser.newContext();
    const page = await context.newPage();

    // ═══════════════════════════════════════════════════════════════════════
    // PHASE 1: LOGIN
    // ═══════════════════════════════════════════════════════════════════════
    console.log('📝 PHASE 1: PRINCIPAL LOGIN\n');
    
    const loggedIn = await loginPrincipal(page);
    
    if (!loggedIn) {
      console.log('❌ CRITICAL: Principal login failed. Cannot continue test.\n');
      await context.close();
      throw new Error('Principal login failed');
    }
    
    await page.screenshot({ path: 'test-results/principal-01-logged-in.png' });
    console.log('✅ PHASE 1 COMPLETE: Principal logged in\n');

    // ═══════════════════════════════════════════════════════════════════════
    // PHASE 2: TEST ALL ROUTES
    // ═══════════════════════════════════════════════════════════════════════
    console.log('📝 PHASE 2: TESTING ALL PRINCIPAL ROUTES\n');
    
    const routes = [
      // Overview
      { route: '/principal', name: 'Dashboard' },
      { route: '/principal/approvals-inbox', name: 'Approvals Inbox' },
      { route: '/principal/approval-tracking', name: 'Approval Tracking' },
      { route: '/principal/reports', name: 'Reports and Analytics' },
      { route: '/principal/audit', name: 'Audit Logs' },
      
      // People
      { route: '/principal/students', name: 'Students' },
      { route: '/principal/admissions', name: 'Admissions' },
      { route: '/principal/instructors', name: 'Instructors' },
      { route: '/principal/user-management', name: 'User Management' },
      
      // Academics
      { route: '/principal/programmes', name: 'Academic Programmes' },
      { route: '/principal/departments', name: 'Departments' },
      { route: '/principal/courses', name: 'Courses and Subjects' },
      { route: '/principal/classes', name: 'Classes and Groups' },
      { route: '/principal/semesters', name: 'Terms' },
      { route: '/principal/calendar', name: 'Academic Calendar' },
      { route: '/principal/timetable', name: 'Timetable' },
      
      // Teaching and Assessment
      { route: '/principal/attendance', name: 'Attendance' },
      { route: '/principal/examinations', name: 'Examinations' },
      { route: '/principal/results', name: 'Results and Grading' },
      { route: '/principal/certificates', name: 'Certificates' },
      { route: '/principal/materials', name: 'Learning Materials' },
      { route: '/principal/forum', name: 'Discussion Forum' },
      
      // Operations
      { route: '/principal/finance', name: 'Finance and Fees' },
      { route: '/principal/equipment', name: 'Equipment' },
      { route: '/principal/support', name: 'Support' },
      { route: '/principal/complaints', name: 'Complaints' },
      { route: '/principal/graduands', name: 'Graduands' },
      { route: '/principal/storage', name: 'Storage' },
      
      // Communication
      { route: '/principal/announcements', name: 'Announcements' },
      { route: '/principal/messages', name: 'Messages' },
      { route: '/principal/notifications', name: 'Notifications' },
      
      // Account
      { route: '/principal/profile', name: 'Profile and Settings' },
    ];

    const results: Array<{ route: string; name: string; passed: boolean }> = [];

    for (const { route, name } of routes) {
      const passed = await testRoute(page, route, name);
      results.push({ route, name, passed });
      await page.waitForTimeout(500); // Pause between tests
    }

    console.log('\n✅ PHASE 2 COMPLETE: All routes tested\n');

    // ═══════════════════════════════════════════════════════════════════════
    // PHASE 3: TEST KEY FEATURES
    // ═══════════════════════════════════════════════════════════════════════
    console.log('📝 PHASE 3: TESTING KEY FEATURES\n');

    // Test Dashboard
    console.log('  Testing Dashboard...');
    await page.goto(`${BASE_URL}/principal`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(2000);
    
    const dashboardText = await page.textContent('body');
    const hasDashboard = dashboardText?.toLowerCase().includes('dashboard') ||
                        dashboardText?.toLowerCase().includes('overview');
    
    console.log(`  - Dashboard content: ${hasDashboard ? '✓ PASS' : '✗ FAIL'}`);
    await page.screenshot({ path: 'test-results/principal-02-dashboard.png', fullPage: true });

    // Test Students Page
    console.log('\n  Testing Students Page...');
    await page.goto(`${BASE_URL}/principal/students`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(2000);
    
    const studentsText = await page.textContent('body');
    const hasStudents = studentsText?.toLowerCase().includes('student');
    
    console.log(`  - Students content: ${hasStudents ? '✓ PASS' : '✗ FAIL'}`);
    await page.screenshot({ path: 'test-results/principal-03-students.png', fullPage: true });

    // Test Approvals
    console.log('\n  Testing Approvals Inbox...');
    await page.goto(`${BASE_URL}/principal/approvals-inbox`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(2000);
    
    const approvalsText = await page.textContent('body');
    const hasApprovals = approvalsText?.toLowerCase().includes('approval');
    
    console.log(`  - Approvals content: ${hasApprovals ? '✓ PASS' : '✗ FAIL'}`);
    await page.screenshot({ path: 'test-results/principal-04-approvals.png', fullPage: true });

    // Test Attendance
    console.log('\n  Testing Attendance...');
    await page.goto(`${BASE_URL}/principal/attendance`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(2000);
    
    const attendanceText = await page.textContent('body');
    const hasAttendance = attendanceText?.toLowerCase().includes('attendance');
    
    console.log(`  - Attendance content: ${hasAttendance ? '✓ PASS' : '✗ FAIL'}`);
    await page.screenshot({ path: 'test-results/principal-05-attendance.png', fullPage: true });

    console.log('\n✅ PHASE 3 COMPLETE: Key features tested\n');

    // ═══════════════════════════════════════════════════════════════════════
    // FINAL SUMMARY
    // ═══════════════════════════════════════════════════════════════════════
    console.log('\n' + '='.repeat(90));
    console.log('🎉 PRINCIPAL PORTAL TEST COMPLETE - SUMMARY');
    console.log('='.repeat(90) + '\n');

    const passedRoutes = results.filter(r => r.passed).length;
    const totalRoutes = results.length;
    const passRate = Math.round((passedRoutes / totalRoutes) * 100);

    console.log(`✅ ROUTES TESTED: ${passedRoutes}/${totalRoutes} passed (${passRate}%)\n`);

    // Group results by category
    const categories = {
      'Overview': results.filter(r => ['Dashboard', 'Approvals Inbox', 'Approval Tracking', 'Reports and Analytics', 'Audit Logs'].includes(r.name)),
      'People': results.filter(r => ['Students', 'Admissions', 'Instructors', 'User Management'].includes(r.name)),
      'Academics': results.filter(r => ['Academic Programmes', 'Departments', 'Courses and Subjects', 'Classes and Groups', 'Terms', 'Academic Calendar', 'Timetable'].includes(r.name)),
      'Assessment': results.filter(r => ['Attendance', 'Examinations', 'Results and Grading', 'Certificates', 'Learning Materials', 'Discussion Forum'].includes(r.name)),
      'Operations': results.filter(r => ['Finance and Fees', 'Equipment', 'Support', 'Complaints', 'Graduands', 'Storage'].includes(r.name)),
      'Communication': results.filter(r => ['Announcements', 'Messages', 'Notifications'].includes(r.name)),
      'Account': results.filter(r => ['Profile and Settings'].includes(r.name)),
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
    console.log('  - test-results/principal-01-logged-in.png');
    console.log('  - test-results/principal-02-dashboard.png');
    console.log('  - test-results/principal-03-students.png');
    console.log('  - test-results/principal-04-approvals.png');
    console.log('  - test-results/principal-05-attendance.png');

    console.log('\n' + '='.repeat(90) + '\n');

    await context.close();

    // Test should pass if at least 90% of routes work
    expect(passRate).toBeGreaterThanOrEqual(90);
  });
});
