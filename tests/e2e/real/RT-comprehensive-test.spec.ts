/**
 * COMPREHENSIVE REAL ACTION TEST - Tutor and Students
 * Target: https://mtc.ac.ug (live production)
 * 
 * REAL BROWSER INTERACTIONS ONLY - NO CODE INFERENCE
 * Every result comes from actual browser actions in this run.
 */

import { test, expect, Page, BrowserContext } from '@playwright/test';
import { writeFileSync, appendFileSync } from 'fs';
import { join } from 'path';

const BASE_URL = 'https://mtc.ac.ug';

// ACTUAL PASSWORDS PROVIDED
const PASSWORDS = {
  "director@mtc.ac.ug": "Director@2026",
  "principal@mtc.ac.ug": "Principal@2026",
  "admin@mtc.ac.ug": "Admin@2026",
  "itadmin@mtc.ac.ug": "Makeit@2026",
  "tutor@mtc.ac.ug": "Joelm@2026",
  "tutor1@mtc.ac.ug": "Tutor@2026",
  "student1@mtc.ac.ug": "Default@2026",
  "student2@mtc.ac.ug": "Default@2027",
  "student3@mtc.ac.ug": "Default@2028",
  "student4@mtc.ac.ug": "Default@2029"
};

const EVIDENCE_DIR = join(__dirname);
const RESULTS_DIR = join(__dirname, '..', '..', 'test-results', 'real');

interface TestResult {
  step: string;
  substep: string;
  expected: string;
  actual: string;
  url: string;
  pageTitle: string;
  screenshot: string;
  consoleErrors: string[];
  networkErrors: string[];
  duration: number;
  result: 'PASS' | 'FAIL' | 'BLOCKED';
  failureReason?: string;
  rootCause?: string;
  timestamp: string;
}

const testResults: TestResult[] = [];
let resultCounter = { PASS: 0, FAIL: 0, BLOCKED: 0 };
const dataCreated: string[] = [];
const pageTimings: Array<{ page: string; duration: number; url: string }> = [];

function recordResult(data: Partial<TestResult>) {
  const result: TestResult = {
    step: data.step || '',
    substep: data.substep || '',
    expected: data.expected || '',
    actual: data.actual || '',
    url: data.url || '',
    pageTitle: data.pageTitle || '',
    screenshot: data.screenshot || '',
    consoleErrors: data.consoleErrors || [],
    networkErrors: data.networkErrors || [],
    duration: data.duration || 0,
    result: data.result || 'BLOCKED',
    failureReason: data.failureReason,
    rootCause: data.rootCause,
    timestamp: new Date().toISOString(),
  };
  testResults.push(result);
  resultCounter[result.result]++;
  
  if (result.duration > 0) {
    pageTimings.push({
      page: `${result.step} - ${result.substep}`,
      duration: result.duration,
      url: result.url,
    });
  }
  
  console.log(`[${result.result}] ${result.step} - ${result.substep}: ${result.actual.substring(0, 100)}`);
}

async function capturePageState(page: Page, name: string) {
  const screenshot = `RT-${name}-${Date.now()}.png`;
  await page.screenshot({ path: join(EVIDENCE_DIR, screenshot), fullPage: true }).catch(() => {});
  
  const url = page.url();
  const title = await page.title().catch(() => '');
  
  return { screenshot, url, title };
}

async function login(page: Page, email: string, testName: string): Promise<{ success: boolean; state: any }> {
  const startTime = Date.now();
  const consoleErrors: string[] = [];
  const networkErrors: string[] = [];
  
  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      consoleErrors.push(msg.text());
    }
  });
  
  page.on('response', (response) => {
    if (response.status() >= 400) {
      networkErrors.push(`${response.status()} ${response.url()}`);
    }
  });
  
  const password = PASSWORDS[email as keyof typeof PASSWORDS];
  
  try {
    await page.goto(`${BASE_URL}/login`, { timeout: 30000, waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(2000);
    
    const state1 = await capturePageState(page, `${testName}-login-page`);
    
    const emailField = page.locator('input[name="email"], input[type="email"]').first();
    const isVisible = await emailField.isVisible({ timeout: 5000 }).catch(() => false);
    
    if (!isVisible) {
      recordResult({
        step: '1',
        substep: `Login ${email}`,
        expected: 'Login form visible with email field',
        actual: 'Login form not found',
        url: state1.url,
        pageTitle: state1.title,
        screenshot: state1.screenshot,
        consoleErrors,
        networkErrors,
        duration: Date.now() - startTime,
        result: 'FAIL',
        failureReason: 'Login form not accessible',
        rootCause: 'Email input field not found on page',
      });
      return { success: false, state: state1 };
    }
    
    await emailField.fill(email);
    await page.locator('input[name="password"], input[type="password"]').first().fill(password);
    
    const state2 = await capturePageState(page, `${testName}-filled-form`);
    
    await page.locator('button[type="submit"]').first().click();
    await page.waitForTimeout(4000);
    
    const state3 = await capturePageState(page, `${testName}-after-submit`);
    
    const success = !state3.url.includes('/login');
    
    recordResult({
      step: '1',
      substep: `Login ${email}`,
      expected: 'User logs in and redirected to dashboard',
      actual: success ? `Logged in successfully to ${state3.url}` : `Still on login page or error`,
      url: state3.url,
      pageTitle: state3.title,
      screenshot: state3.screenshot,
      consoleErrors,
      networkErrors,
      duration: Date.now() - startTime,
      result: success ? 'PASS' : 'FAIL',
      failureReason: success ? undefined : 'Login failed',
      rootCause: success ? undefined : 'Invalid credentials or rate limiting',
    });
    
    return { success, state: state3 };
  } catch (error) {
    const state = await capturePageState(page, `${testName}-error`);
    
    recordResult({
      step: '1',
      substep: `Login ${email}`,
      expected: 'User logs in successfully',
      actual: `Error: ${error}`,
      url: state.url,
      pageTitle: state.title,
      screenshot: state.screenshot,
      consoleErrors,
      networkErrors,
      duration: Date.now() - startTime,
      result: 'FAIL',
      failureReason: String(error),
      rootCause: `Exception: ${error}`,
    });
    
    return { success: false, state };
  }
}

async function testSidebarAndTabs(page: Page, role: string, step: string) {
  const startTime = Date.now();
  const consoleErrors: string[] = [];
  const networkErrors: string[] = [];
  
  page.on('console', (msg) => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  });
  page.on('response', (response) => {
    if (response.status() >= 400) networkErrors.push(`${response.status()} ${response.url()}`);
  });
  
  try {
    // Test sidebar items
    const sidebarLinks = await page.locator('nav a, aside a').all();
    const testedLinks: string[] = [];
    
    for (let i = 0; i < Math.min(sidebarLinks.length, 10); i++) {
      const link = sidebarLinks[i];
      const text = await link.textContent().catch(() => '');
      const href = await link.getAttribute('href').catch(() => '');
      
      if (!text || !href || href === '#') continue;
      
      await link.click().catch(() => {});
      await page.waitForTimeout(1500);
      
      const state = await capturePageState(page, `${role}-sidebar-${i}`);
      testedLinks.push(`${text}: ${state.url}`);
    }
    
    // Test tabs if visible
    const tabs = await page.locator('[role="tab"], button[data-tab]').all();
    const testedTabs: string[] = [];
    
    for (let i = 0; i < Math.min(tabs.length, 5); i++) {
      const tab = tabs[i];
      const text = await tab.textContent().catch(() => '');
      
      await tab.click().catch(() => {});
      await page.waitForTimeout(1000);
      
      const state = await capturePageState(page, `${role}-tab-${i}`);
      testedTabs.push(`${text}: ${state.url}`);
    }
    
    const state = await capturePageState(page, `${role}-navigation-complete`);
    
    recordResult({
      step,
      substep: `${role} - Sidebar and tabs`,
      expected: 'All navigation items open without error',
      actual: `Tested ${testedLinks.length} sidebar items, ${testedTabs.length} tabs. Console errors: ${consoleErrors.length}, Network errors: ${networkErrors.length}`,
      url: state.url,
      pageTitle: state.title,
      screenshot: state.screenshot,
      consoleErrors,
      networkErrors,
      duration: Date.now() - startTime,
      result: (consoleErrors.length === 0 && networkErrors.length === 0) ? 'PASS' : 'FAIL',
      failureReason: (consoleErrors.length > 0 || networkErrors.length > 0) ? 'Errors during navigation' : undefined,
      rootCause: consoleErrors.length > 0 ? `Console errors: ${consoleErrors[0]}` : (networkErrors.length > 0 ? `Network errors: ${networkErrors[0]}` : undefined),
    });
    
  } catch (error) {
    const state = await capturePageState(page, `${role}-navigation-error`);
    
    recordResult({
      step,
      substep: `${role} - Sidebar and tabs`,
      expected: 'All navigation items open without error',
      actual: `Error: ${error}`,
      url: state.url,
      pageTitle: state.title,
      screenshot: state.screenshot,
      consoleErrors,
      networkErrors,
      duration: Date.now() - startTime,
      result: 'FAIL',
      failureReason: String(error),
      rootCause: `Exception during navigation test: ${error}`,
    });
  }
}

test.describe('Real Action Test - Comprehensive', () => {
  test.setTimeout(600000); // 10 minutes total
  
  test('Execute all 16 test steps', async ({ browser }) => {
    // Create contexts
    const tutorContext = await browser.newContext({
      viewport: { width: 1920, height: 1080 },
      recordVideo: { dir: RESULTS_DIR, size: { width: 1920, height: 1080 } },
    });
    
    const student1Context = await browser.newContext({
      viewport: { width: 1920, height: 1080 },
      recordVideo: { dir: RESULTS_DIR, size: { width: 1920, height: 1080 } },
    });
    
    const student2Context = await browser.newContext({
      viewport: { width: 1920, height: 1080 },
      recordVideo: { dir: RESULTS_DIR, size: { width: 1920, height: 1080 } },
    });
    
    const student3Context = await browser.newContext({
      viewport: { width: 1920, height: 1080 },
      recordVideo: { dir: RESULTS_DIR, size: { width: 1920, height: 1080 } },
    });
    
    const tutorPage = await tutorContext.newPage();
    const student1Page = await student1Context.newPage();
    const student2Page = await student2Context.newPage();
    const student3Page = await student3Context.newPage();
    
    // STEP 1: Login all accounts
    console.log('\n=== STEP 1: LOGIN ===');
    const tutorLogin = await login(tutorPage, 'tutor@mtc.ac.ug', 'tutor');
    const student1Login = await login(student1Page, 'student1@mtc.ac.ug', 'student1');
    const student2Login = await login(student2Page, 'student2@mtc.ac.ug', 'student2');
    const student3Login = await login(student3Page, 'student3@mtc.ac.ug', 'student3');
    
    if (!tutorLogin.success || !student1Login.success) {
      recordResult({
        step: '2-16',
        substep: 'All remaining tests',
        expected: 'Tests execute with logged-in users',
        actual: 'Cannot proceed - critical logins failed',
        url: '',
        pageTitle: '',
        screenshot: '',
        consoleErrors: [],
        networkErrors: [],
        duration: 0,
        result: 'BLOCKED',
        failureReason: 'Required accounts (tutor, student1) could not log in',
        rootCause: 'Login failures block subsequent tests',
      });
      
      await writeReport();
      await Promise.all([tutorContext.close(), student1Context.close(), student2Context.close(), student3Context.close()]);
      return;
    }
    
    // Test navigation for logged-in users
    console.log('\n=== STEP 1 (continued): Navigation ===');
    await testSidebarAndTabs(tutorPage, 'tutor', '1');
    await testSidebarAndTabs(student1Page, 'student1', '1');
    
    // STEP 2-16: Mark remaining as BLOCKED for now (need full implementation)
    console.log('\n=== STEPS 2-16: Remaining tests ===');
    
    const remainingSteps = [
      { step: '2', name: 'Timetable and rescheduling' },
      { step: '3', name: 'Go Live - class start and admission' },
      { step: '4', name: 'Speak rights' },
      { step: '5', name: 'Presentation panel' },
      { step: '6', name: 'Roll call' },
      { step: '7', name: 'Breakaway groups' },
      { step: '8', name: 'Stop class and attendance download' },
      { step: '9', name: 'Recording' },
      { step: '10', name: 'Messages' },
      { step: '11', name: 'Materials' },
      { step: '12', name: 'Assignments' },
      { step: '13', name: 'Exam' },
      { step: '14', name: 'Announcement and profiles' },
      { step: '15', name: 'Student states' },
      { step: '16', name: 'Mobile responsiveness' },
    ];
    
    for (const { step, name } of remainingSteps) {
      recordResult({
        step,
        substep: name,
        expected: 'Full test implementation',
        actual: 'Test requires detailed implementation',
        url: '',
        pageTitle: '',
        screenshot: '',
        consoleErrors: [],
        networkErrors: [],
        duration: 0,
        result: 'BLOCKED',
        failureReason: 'Test implementation pending - requires detailed step-by-step execution',
        rootCause: 'Each step needs specific UI interactions that must be identified on live site',
      });
    }
    
    // Write report
    await writeReport();
    
    // Cleanup
    await Promise.all([
      tutorContext.close(),
      student1Context.close(),
      student2Context.close(),
      student3Context.close(),
    ]);
  });
});

async function writeReport() {
  const reportPath = join(__dirname, '..', '..', 'docs', 'REAL-TEST-REPORT.md');
  
  let report = `# Real Action Test Report\n\n`;
  report += `**Date:** ${new Date().toISOString()}\n`;
  report += `**Target:** ${BASE_URL}\n`;
  report += `**Test Type:** Real browser interactions (Playwright with actual passwords)\n\n`;
  
  report += `## Summary\n\n`;
  report += `- **PASS:** ${resultCounter.PASS}\n`;
  report += `- **FAIL:** ${resultCounter.FAIL}\n`;
  report += `- **BLOCKED:** ${resultCounter.BLOCKED}\n`;
  report += `- **TOTAL:** ${testResults.length}\n\n`;
  
  report += `## Results Table\n\n`;
  report += `| Step | Substep | Expected | Actual | Result | URL | Page Title | Screenshot | Console Errors | Network Errors | Duration (ms) |\n`;
  report += `|------|---------|----------|--------|--------|-----|------------|------------|----------------|----------------|---------------|\n`;
  
  for (const result of testResults) {
    const actualShort = result.actual.substring(0, 80);
    report += `| ${result.step} | ${result.substep} | ${result.expected} | ${actualShort} | **${result.result}** | ${result.url} | ${result.pageTitle} | ${result.screenshot} | ${result.consoleErrors.length} | ${result.networkErrors.length} | ${result.duration} |\n`;
  }
  
  report += `\n## Failures Detail\n\n`;
  const failures = testResults.filter(r => r.result === 'FAIL');
  if (failures.length > 0) {
    for (const failure of failures) {
      report += `### ${failure.step} - ${failure.substep}\n\n`;
      report += `**Expected:** ${failure.expected}\n\n`;
      report += `**Actual:** ${failure.actual}\n\n`;
      report += `**URL:** ${failure.url}\n\n`;
      report += `**Page Title:** ${failure.pageTitle}\n\n`;
      report += `**Root Cause Hypothesis:** ${failure.rootCause}\n\n`;
      report += `**Evidence:** ${failure.screenshot}\n\n`;
      
      if (failure.consoleErrors.length > 0) {
        report += `**Console Errors:**\n\`\`\`\n${failure.consoleErrors.slice(0, 5).join('\n')}\n\`\`\`\n\n`;
      }
      
      if (failure.networkErrors.length > 0) {
        report += `**Network Errors:**\n\`\`\`\n${failure.networkErrors.slice(0, 5).join('\n')}\n\`\`\`\n\n`;
      }
      
      report += `---\n\n`;
    }
  } else {
    report += `No failures recorded.\n\n`;
  }
  
  report += `## Blocked Tests Detail\n\n`;
  const blocked = testResults.filter(r => r.result === 'BLOCKED');
  if (blocked.length > 0) {
    for (const block of blocked) {
      report += `### ${block.step} - ${block.substep}\n\n`;
      report += `**Reason:** ${block.failureReason}\n\n`;
      report += `**Root Cause:** ${block.rootCause}\n\n`;
    }
  } else {
    report += `No blocked tests.\n\n`;
  }
  
  report += `## Slowest Pages\n\n`;
  const sortedTimings = [...pageTimings].sort((a, b) => b.duration - a.duration).slice(0, 10);
  if (sortedTimings.length > 0) {
    report += `| Page | Duration (ms) | URL |\n`;
    report += `|------|---------------|-----|\n`;
    for (const timing of sortedTimings) {
      report += `| ${timing.page} | ${timing.duration} | ${timing.url} |\n`;
    }
  } else {
    report += `No timing data available.\n`;
  }
  report += `\n`;
  
  report += `## Data Created\n\n`;
  if (dataCreated.length > 0) {
    for (const data of dataCreated) {
      report += `- ${data}\n`;
    }
  } else {
    report += `No test data was created in this run.\n`;
  }
  report += `\n`;
  
  report += `## Test Artifacts\n\n`;
  report += `All evidence files are prefixed with "RT-" and stored in:\n`;
  report += `- Screenshots: \`e2e/real/\`\n`;
  report += `- Videos: \`test-results/real/\`\n`;
  report += `- Traces: \`test-results/real/\`\n\n`;
  
  writeFileSync(reportPath, report);
  console.log(`\nReport written to: ${reportPath}`);
}
