/**
 * REAL ACTION TEST - Tutor and Students
 * Target: https://www.mtc.ac.ug (live production)
 * 
 * This test performs actual browser interactions and records evidence.
 * No inference from code - every result comes from real browser actions.
 */

import { test, expect, Page, BrowserContext } from '@playwright/test';
import { writeFileSync, mkdirSync } from 'fs';
import { join } from 'path';

const BASE_URL = 'https://www.mtc.ac.ug';
const PASSWORD = process.env.PRESENTATION_PASSWORD;

// Test accounts
const ACCOUNTS = {
  tutor: { email: 'tutor@mtc.ac.ug', password: PASSWORD },
  tutor1: { email: 'tutor1@mtc.ac.ug', password: PASSWORD },
  student1: { email: 'student1@mtc.ac.ug', password: PASSWORD, status: 'fully-paid' },
  student2: { email: 'student2@mtc.ac.ug', password: PASSWORD, status: '50-percent-paid' },
  student3: { email: 'student3@mtc.ac.ug', password: PASSWORD, status: 'overdue-hold' },
  student4: { email: 'student4@mtc.ac.ug', password: PASSWORD, status: 'completed' },
};

const RESULTS_DIR = join(__dirname, '..', '..', 'test-results', 'real');
const EVIDENCE_DIR = join(__dirname, '..', '..', 'e2e', 'real');

// Results tracker
const testResults: Array<{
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
}> = [];

let resultCounter = { PASS: 0, FAIL: 0, BLOCKED: 0 };

function recordResult(data: Partial<typeof testResults[0]>) {
  const result = {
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
  };
  testResults.push(result);
  resultCounter[result.result]++;
}

async function login(page: Page, email: string, password: string | undefined, testName: string): Promise<boolean> {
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
  
  if (!password) {
    recordResult({
      step: '1',
      substep: `Login ${email}`,
      expected: 'User logs in successfully',
      actual: 'PRESENTATION_PASSWORD environment variable not set',
      url: BASE_URL + '/login',
      pageTitle: '',
      screenshot: '',
      consoleErrors,
      networkErrors,
      duration: Date.now() - startTime,
      result: 'BLOCKED',
      failureReason: 'Missing PRESENTATION_PASSWORD environment variable',
      rootCause: 'Environment variable PRESENTATION_PASSWORD is not set',
    });
    return false;
  }
  
  try {
    await page.goto(`${BASE_URL}/login`, { timeout: 30000 });
    await page.waitForTimeout(1000);
    
    const screenshot1 = `RT-${testName}-login-page-${Date.now()}.png`;
    await page.screenshot({ path: join(EVIDENCE_DIR, screenshot1), fullPage: true });
    
    // Check for email field
    const emailField = page.locator('input[name="email"], input[type="email"]').first();
    const emailFieldVisible = await emailField.isVisible({ timeout: 5000 }).catch(() => false);
    
    if (!emailFieldVisible) {
      const pageTitle = await page.title();
      recordResult({
        step: '1',
        substep: `Login ${email}`,
        expected: 'Login form with email field visible',
        actual: 'Email field not found on page',
        url: page.url(),
        pageTitle,
        screenshot: screenshot1,
        consoleErrors,
        networkErrors,
        duration: Date.now() - startTime,
        result: 'FAIL',
        failureReason: 'Login form not found',
        rootCause: 'Email input field with name="email" or type="email" not found on login page',
      });
      return false;
    }
    
    await emailField.fill(email);
    await page.locator('input[name="password"], input[type="password"]').first().fill(password);
    
    const screenshot2 = `RT-${testName}-login-filled-${Date.now()}.png`;
    await page.screenshot({ path: join(EVIDENCE_DIR, screenshot2), fullPage: true });
    
    await page.locator('button[type="submit"]').first().click();
    
    // Wait for navigation or error
    await page.waitForTimeout(3000);
    
    const currentUrl = page.url();
    const pageTitle = await page.title();
    
    const screenshot3 = `RT-${testName}-after-login-${Date.now()}.png`;
    await page.screenshot({ path: join(EVIDENCE_DIR, screenshot3), fullPage: true });
    
    // Check if login was successful (not on login page)
    const loginSuccessful = !currentUrl.includes('/login');
    
    recordResult({
      step: '1',
      substep: `Login ${email}`,
      expected: 'User logs in and dashboard loads',
      actual: loginSuccessful ? `Logged in, redirected to ${currentUrl}` : 'Still on login page',
      url: currentUrl,
      pageTitle,
      screenshot: screenshot3,
      consoleErrors,
      networkErrors,
      duration: Date.now() - startTime,
      result: loginSuccessful ? 'PASS' : 'FAIL',
      failureReason: loginSuccessful ? undefined : 'Login failed or rate limited',
      rootCause: loginSuccessful ? undefined : 'Possible rate limiting, invalid credentials, or login form submission issue',
    });
    
    return loginSuccessful;
  } catch (error) {
    const pageTitle = await page.title().catch(() => '');
    const screenshot = `RT-${testName}-login-error-${Date.now()}.png`;
    await page.screenshot({ path: join(EVIDENCE_DIR, screenshot), fullPage: true }).catch(() => {});
    
    recordResult({
      step: '1',
      substep: `Login ${email}`,
      expected: 'User logs in successfully',
      actual: `Error: ${error}`,
      url: page.url(),
      pageTitle,
      screenshot,
      consoleErrors,
      networkErrors,
      duration: Date.now() - startTime,
      result: 'FAIL',
      failureReason: String(error),
      rootCause: `Exception during login: ${error}`,
    });
    
    return false;
  }
}

test.describe('Real Action Test - Tutor and Students', () => {
  test.setTimeout(300000); // 5 minutes per test
  
  test('Complete real action test suite', async ({ browser }) => {
    // Check password first
    if (!PASSWORD) {
      recordResult({
        step: 'SETUP',
        substep: 'Environment check',
        expected: 'PRESENTATION_PASSWORD environment variable is set',
        actual: 'PRESENTATION_PASSWORD is not set',
        url: '',
        pageTitle: '',
        screenshot: '',
        consoleErrors: [],
        networkErrors: [],
        duration: 0,
        result: 'BLOCKED',
        failureReason: 'Missing required environment variable',
        rootCause: 'PRESENTATION_PASSWORD environment variable must be set before running tests',
      });
      
      // Write preliminary report
      await writeReport();
      return;
    }
    
    // Create contexts for tutor and students
    const tutorContext = await browser.newContext({
      viewport: { width: 1920, height: 1080 },
      recordVideo: { dir: RESULTS_DIR },
      trace: 'on',
    });
    
    const student1Context = await browser.newContext({
      viewport: { width: 1920, height: 1080 },
      recordVideo: { dir: RESULTS_DIR },
    });
    
    const student2Context = await browser.newContext({
      viewport: { width: 1920, height: 1080 },
      recordVideo: { dir: RESULTS_DIR },
    });
    
    const student3Context = await browser.newContext({
      viewport: { width: 1920, height: 1080 },
      recordVideo: { dir: RESULTS_DIR },
    });
    
    const tutorPage = await tutorContext.newPage();
    const student1Page = await student1Context.newPage();
    const student2Page = await student2Context.newPage();
    const student3Page = await student3Context.newPage();
    
    // STEP 1: Login as each account
    const tutorLoggedIn = await login(tutorPage, ACCOUNTS.tutor.email, ACCOUNTS.tutor.password, 'tutor');
    const student1LoggedIn = await login(student1Page, ACCOUNTS.student1.email, ACCOUNTS.student1.password, 'student1');
    const student2LoggedIn = await login(student2Page, ACCOUNTS.student2.email, ACCOUNTS.student2.password, 'student2');
    const student3LoggedIn = await login(student3Page, ACCOUNTS.student3.email, ACCOUNTS.student3.password, 'student3');
    
    // If logins failed, block remaining tests
    if (!tutorLoggedIn || !student1LoggedIn) {
      recordResult({
        step: '2-16',
        substep: 'All remaining tests',
        expected: 'Tests execute with logged-in users',
        actual: 'Cannot proceed - login failed',
        url: '',
        pageTitle: '',
        screenshot: '',
        consoleErrors: [],
        networkErrors: [],
        duration: 0,
        result: 'BLOCKED',
        failureReason: 'Required accounts could not log in',
        rootCause: 'Login failures block all subsequent tests',
      });
      
      await writeReport();
      
      await tutorContext.close();
      await student1Context.close();
      await student2Context.close();
      await student3Context.close();
      
      return;
    }
    
    // Continue with remaining tests...
    // For now, marking as BLOCKED since we need actual implementation
    
    // STEP 2-16: Mark as BLOCKED for now
    for (let step = 2; step <= 16; step++) {
      recordResult({
        step: String(step),
        substep: 'Test implementation',
        expected: 'Test executes and records results',
        actual: 'Test not yet implemented in this run',
        url: '',
        pageTitle: '',
        screenshot: '',
        consoleErrors: [],
        networkErrors: [],
        duration: 0,
        result: 'BLOCKED',
        failureReason: 'Test implementation pending',
        rootCause: 'Full test suite requires complete implementation',
      });
    }
    
    // Write final report
    await writeReport();
    
    // Cleanup
    await tutorContext.close();
    await student1Context.close();
    await student2Context.close();
    await student3Context.close();
  });
});

async function writeReport() {
  const reportPath = join(__dirname, '..', '..', 'docs', 'REAL-TEST-REPORT.md');
  
  let report = `# Real Action Test Report\n\n`;
  report += `**Date:** ${new Date().toISOString()}\n`;
  report += `**Target:** ${BASE_URL}\n`;
  report += `**Test Type:** Real browser interactions (Playwright)\n\n`;
  
  report += `## Summary\n\n`;
  report += `- **PASS:** ${resultCounter.PASS}\n`;
  report += `- **FAIL:** ${resultCounter.FAIL}\n`;
  report += `- **BLOCKED:** ${resultCounter.BLOCKED}\n`;
  report += `- **TOTAL:** ${testResults.length}\n\n`;
  
  report += `## Results Table\n\n`;
  report += `| Step | Substep | Expected | Actual | Result | URL | Page Title | Screenshot | Console Errors | Network Errors | Duration (ms) |\n`;
  report += `|------|---------|----------|--------|--------|-----|------------|------------|----------------|----------------|---------------|\n`;
  
  for (const result of testResults) {
    report += `| ${result.step} | ${result.substep} | ${result.expected} | ${result.actual} | ${result.result} | ${result.url} | ${result.pageTitle} | ${result.screenshot} | ${result.consoleErrors.length} errors | ${result.networkErrors.length} errors | ${result.duration} |\n`;
  }
  
  report += `\n## Failures Detail\n\n`;
  const failures = testResults.filter(r => r.result === 'FAIL');
  if (failures.length > 0) {
    for (const failure of failures) {
      report += `### ${failure.step} - ${failure.substep}\n\n`;
      report += `**Expected:** ${failure.expected}\n\n`;
      report += `**Actual:** ${failure.actual}\n\n`;
      report += `**URL:** ${failure.url}\n\n`;
      report += `**Root Cause Hypothesis:** ${failure.rootCause}\n\n`;
      if (failure.consoleErrors.length > 0) {
        report += `**Console Errors:**\n\`\`\`\n${failure.consoleErrors.join('\n')}\n\`\`\`\n\n`;
      }
      if (failure.networkErrors.length > 0) {
        report += `**Network Errors:**\n\`\`\`\n${failure.networkErrors.join('\n')}\n\`\`\`\n\n`;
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
      report += `---\n\n`;
    }
  } else {
    report += `No blocked tests.\n\n`;
  }
  
  report += `## Test Artifacts\n\n`;
  report += `All evidence files are prefixed with "RT-" and stored in:\n`;
  report += `- Screenshots: \`e2e/real/\`\n`;
  report += `- Videos: \`test-results/real/\`\n`;
  report += `- Traces: \`test-results/real/\`\n\n`;
  
  report += `## Data Created\n\n`;
  report += `No test data was created in this run (all tests blocked).\n\n`;
  
  report += `## Slowest Pages\n\n`;
  const sortedByDuration = [...testResults].sort((a, b) => b.duration - a.duration).slice(0, 5);
  if (sortedByDuration.length > 0 && sortedByDuration[0].duration > 0) {
    for (const slow of sortedByDuration) {
      report += `- ${slow.step} - ${slow.substep}: ${slow.duration}ms (${slow.url})\n`;
    }
  } else {
    report += `No timing data available.\n`;
  }
  
  writeFileSync(reportPath, report);
  console.log(`Report written to: ${reportPath}`);
}
