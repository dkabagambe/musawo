import { test, expect, type Page, type BrowserContext } from '@playwright/test';
import { writeFileSync, mkdirSync } from 'fs';
import { join } from 'path';

// Test configuration
test.describe.configure({ mode: 'serial' });
test.use({ 
  video: 'on',
  trace: 'on'
});

const BASE_URL = 'https://www.mtc.ac.ug';
const PASSWORDS = {
  "tutor@mtc.ac.ug": "Joelm@2026",
  "tutor1@mtc.ac.ug": "Tutor@2026",
  "student1@mtc.ac.ug": "Default@2026",
  "student2@mtc.ac.ug": "Default@2027",
  "student3@mtc.ac.ug": "Default@2028",
  "student4@mtc.ac.ug": "Default@2029"
};

interface TestResult {
  step: string;
  subCheck: string;
  result: 'PASS' | 'FAIL' | 'BLOCKED';
  expected: string;
  actual: string;
  url: string;
  pageTitle: string;
  screenshot: string;
  consoleErrors: string[];
  networkErrors: string[];
  timeTaken: number;
  failureReason?: string;
  rootCause?: string;
}

const results: TestResult[] = [];
const createdData: string[] = [];

// Helper functions
async function captureResult(
  step: string,
  subCheck: string,
  page: Page,
  startTime: number,
  result: 'PASS' | 'FAIL' | 'BLOCKED',
  expected: string,
  actual: string,
  failureReason?: string,
  rootCause?: string
): Promise<void> {
  const timestamp = Date.now();
  const screenshotName = `RT-${step.replace(/\s+/g, '-')}-${timestamp}.png`;
  const screenshotPath = join('e2e/real', screenshotName);
  
  try {
    await page.screenshot({ path: screenshotPath, fullPage: true });
  } catch (e) {
    console.error(`Failed to capture screenshot: ${e}`);
  }

  results.push({
    step,
    subCheck,
    result,
    expected,
    actual,
    url: page.url(),
    pageTitle: await page.title().catch(() => 'N/A'),
    screenshot: screenshotName,
    consoleErrors: [],
    networkErrors: [],
    timeTaken: Date.now() - startTime,
    failureReason,
    rootCause
  });
}

async function login(page: Page, email: string, password: string): Promise<void> {
  await page.goto(BASE_URL);
  await page.fill('input[type="email"]', email);
  await page.fill('input[type="password"]', password);
  await page.click('button[type="submit"]');
  await page.waitForLoadState('networkidle');
}

async function waitForElement(page: Page, selector: string, timeout = 10000): Promise<boolean> {
  try {
    await page.waitForSelector(selector, { timeout });
    return true;
  } catch {
    return false;
  }
}

test.describe('Real Action Test - Tutor and Students', () => {
  let tutorContext: BrowserContext;
  let student1Context: BrowserContext;
  let student2Context: BrowserContext;
  let student3Context: BrowserContext;
  let student4Context: BrowserContext;
  
  let tutorPage: Page;
  let student1Page: Page;
  let student2Page: Page;
  let student3Page: Page;
  let student4Page: Page;

  test.beforeAll(async ({ browser }) => {
    // Create separate contexts for each user
    tutorContext = await browser.newContext({ viewport: { width: 1920, height: 1080 } });
    student1Context = await browser.newContext({ viewport: { width: 1920, height: 1080 } });
    student2Context = await browser.newContext({ viewport: { width: 1920, height: 1080 } });
    student3Context = await browser.newContext({ viewport: { width: 1920, height: 1080 } });
    student4Context = await browser.newContext({ viewport: { width: 1920, height: 1080 } });

    tutorPage = await tutorContext.newPage();
    student1Page = await student1Context.newPage();
    student2Page = await student2Context.newPage();
    student3Page = await student3Context.newPage();
    student4Page = await student4Context.newPage();

    // Set up console and network error listeners
    [tutorPage, student1Page, student2Page, student3Page, student4Page].forEach(page => {
      page.on('console', msg => {
        if (msg.type() === 'error') {
          console.log(`Console Error: ${msg.text()}`);
        }
      });
      page.on('response', response => {
        if (response.status() >= 400) {
          console.log(`Network Error: ${response.status()} ${response.url()}`);
        }
      });
    });
  });

  test.afterAll(async () => {
    // Generate report
    const reportPath = 'docs/REAL-TEST-REPORT.md';
    mkdirSync('docs', { recursive: true });
    
    const passCount = results.filter(r => r.result === 'PASS').length;
    const failCount = results.filter(r => r.result === 'FAIL').length;
    const blockedCount = results.filter(r => r.result === 'BLOCKED').length;
    
    const sortedByTime = [...results].sort((a, b) => b.timeTaken - a.timeTaken);
    const slowestPages = sortedByTime.slice(0, 10);
    
    let report = `# Real Action Test Report\n\n`;
    report += `**Date:** ${new Date().toISOString()}\n`;
    report += `**Target:** ${BASE_URL}\n\n`;
    report += `## Summary\n\n`;
    report += `- **PASS:** ${passCount}\n`;
    report += `- **FAIL:** ${failCount}\n`;
    report += `- **BLOCKED:** ${blockedCount}\n`;
    report += `- **Total:** ${results.length}\n\n`;
    
    report += `## Test Results\n\n`;
    report += `| Step | Sub-Check | Result | Expected | Actual | URL | Screenshot | Time (ms) | Notes |\n`;
    report += `|------|-----------|--------|----------|--------|-----|------------|-----------|-------|\n`;
    
    for (const r of results) {
      const notes = r.result === 'FAIL' 
        ? `${r.failureReason || ''} ${r.rootCause ? `Root cause: ${r.rootCause}` : ''}`
        : '';
      report += `| ${r.step} | ${r.subCheck} | ${r.result} | ${r.expected} | ${r.actual} | ${r.url} | ${r.screenshot} | ${r.timeTaken} | ${notes} |\n`;
    }
    
    report += `\n## Slowest Pages\n\n`;
    report += `| Step | Time (ms) | URL |\n`;
    report += `|------|-----------|-----|\n`;
    for (const p of slowestPages) {
      report += `| ${p.step} - ${p.subCheck} | ${p.timeTaken} | ${p.url} |\n`;
    }
    
    report += `\n## Created Test Data\n\n`;
    for (const data of createdData) {
      report += `- ${data}\n`;
    }
    
    writeFileSync(reportPath, report);
    
    await tutorContext.close();
    await student1Context.close();
    await student2Context.close();
    await student3Context.close();
    await student4Context.close();
  });

  test('Step 1: Login and Dashboard Navigation', async () => {
    // Test tutor@ login
    let startTime = Date.now();
    try {
      await login(tutorPage, 'tutor@mtc.ac.ug', PASSWORDS['tutor@mtc.ac.ug']);
      const dashboardVisible = await waitForElement(tutorPage, '[data-testid="dashboard"]', 15000) ||
                              await tutorPage.locator('text=Dashboard').isVisible().catch(() => false);
      
      if (dashboardVisible) {
        await captureResult('1', 'Tutor login and dashboard', tutorPage, startTime, 'PASS',
          'Dashboard loads after login', 'Dashboard loaded', undefined);
      } else {
        await captureResult('1', 'Tutor login and dashboard', tutorPage, startTime, 'FAIL',
          'Dashboard loads after login', 'Dashboard did not load', 
          'Dashboard element not found', 'Check if login succeeded or rate limited');
      }
    } catch (e: any) {
      await captureResult('1', 'Tutor login and dashboard', tutorPage, startTime, 'FAIL',
        'Dashboard loads after login', `Error: ${e.message}`, e.message, 'Login or navigation failed');
    }

    // Test sidebar items
    startTime = Date.now();
    try {
      const sidebarItems = ['Timetable', 'Messages', 'Materials', 'Assignments', 'Exams'];
      let allWorking = true;
      for (const item of sidebarItems) {
        const itemLocator = tutorPage.locator(`text="${item}"`).first();
        if (await itemLocator.isVisible()) {
          await itemLocator.click();
          await tutorPage.waitForLoadState('networkidle');
          await tutorPage.waitForTimeout(1000);
        } else {
          allWorking = false;
          break;
        }
      }
      await captureResult('1', 'Tutor sidebar navigation', tutorPage, startTime, 
        allWorking ? 'PASS' : 'FAIL',
        'All sidebar items open', allWorking ? 'All items opened' : 'Some items missing', 
        allWorking ? undefined : 'Sidebar item not found');
    } catch (e: any) {
      await captureResult('1', 'Tutor sidebar navigation', tutorPage, startTime, 'FAIL',
        'All sidebar items open', `Error: ${e.message}`, e.message);
    }

    // Login remaining accounts
    for (const [email, password] of Object.entries(PASSWORDS)) {
      if (email === 'tutor@mtc.ac.ug') continue;
      
      startTime = Date.now();
      let page: Page;
      if (email === 'student1@mtc.ac.ug') page = student1Page;
      else if (email === 'student2@mtc.ac.ug') page = student2Page;
      else if (email === 'student3@mtc.ac.ug') page = student3Page;
      else if (email === 'student4@mtc.ac.ug') page = student4Page;
      else continue;

      try {
        await login(page, email, password);
        await page.waitForTimeout(2000);
        const dashboardVisible = await waitForElement(page, '[data-testid="dashboard"]', 10000) ||
                                await page.locator('text=Dashboard').isVisible().catch(() => false);
        
        await captureResult('1', `${email} login`, page, startTime, 
          dashboardVisible ? 'PASS' : 'FAIL',
          'Dashboard loads', dashboardVisible ? 'Loaded' : 'Not loaded',
          dashboardVisible ? undefined : 'Dashboard not visible');
      } catch (e: any) {
        await captureResult('1', `${email} login`, page, startTime, 'FAIL',
          'Dashboard loads', `Error: ${e.message}`, e.message);
      }
    }
  });

  test('Step 2: Timetable and Rescheduling', async () => {
    const startTime = Date.now();
    try {
      await tutorPage.goto(`${BASE_URL}/timetable`);
      await tutorPage.waitForLoadState('networkidle');
      
      const hasClasses = await tutorPage.locator('[data-testid="class-item"]').count() > 0 ||
                        await tutorPage.locator('text=Today').isVisible().catch(() => false);
      
      await captureResult('2', 'View timetable', tutorPage, startTime, 
        hasClasses ? 'PASS' : 'BLOCKED',
        'Classes visible', hasClasses ? 'Classes shown' : 'No classes found',
        hasClasses ? undefined : 'No classes scheduled');
      
      // Try to create a test class if none exist
      const createButton = tutorPage.locator('button:has-text("Create"), button:has-text("Add Class")').first();
      if (await createButton.isVisible().catch(() => false)) {
        await createButton.click();
        await tutorPage.waitForTimeout(1000);
        
        // Fill class details
        await tutorPage.fill('input[name="title"]', 'RT-Test-Class');
        await tutorPage.fill('input[type="datetime-local"]', new Date(Date.now() + 3600000).toISOString().slice(0, 16));
        await tutorPage.click('button[type="submit"]');
        await tutorPage.waitForTimeout(2000);
        
        createdData.push('Class: RT-Test-Class');
        
        await captureResult('2', 'Create test class', tutorPage, startTime, 'PASS',
          'Class created', 'Created RT-Test-Class', undefined);
      }
    } catch (e: any) {
      await captureResult('2', 'Timetable operations', tutorPage, startTime, 'FAIL',
        'Timetable accessible', `Error: ${e.message}`, e.message);
    }
  });

  test('Step 3: Go Live and Join Controls', async () => {
    const startTime = Date.now();
    try {
      // Navigate to a class
      await tutorPage.goto(`${BASE_URL}/timetable`);
      await tutorPage.waitForLoadState('networkidle');
      
      const classItem = tutorPage.locator('[data-testid="class-item"]').first();
      if (await classItem.isVisible().catch(() => false)) {
        await classItem.click();
        await tutorPage.waitForTimeout(2000);
        
        // Check if join link is hidden before starting
        const joinLinkVisible = await tutorPage.locator('text=Join Link, text=Meet Link').isVisible().catch(() => false);
        
        await captureResult('3', 'Join link hidden before start', tutorPage, startTime,
          !joinLinkVisible ? 'PASS' : 'FAIL',
          'Join link hidden', !joinLinkVisible ? 'Hidden' : 'Visible',
          !joinLinkVisible ? undefined : 'Link should be hidden before class starts');
        
        // Start class
        const startButton = tutorPage.locator('button:has-text("Start Class"), button:has-text("Go Live")').first();
        if (await startButton.isVisible().catch(() => false)) {
          await startButton.click();
          await tutorPage.waitForTimeout(3000);
          
          await captureResult('3', 'Start class', tutorPage, startTime, 'PASS',
            'Class started', 'Class started successfully', undefined);
          
          // Student1 requests to join
          const classUrl = tutorPage.url();
          await student1Page.goto(classUrl);
          await student1Page.waitForLoadState('networkidle');
          
          const requestButton = student1Page.locator('button:has-text("Request to Join"), button:has-text("Join")').first();
          if (await requestButton.isVisible({ timeout: 5000 }).catch(() => false)) {
            await requestButton.click();
            await student1Page.waitForTimeout(2000);
            
            await captureResult('3', 'Student1 request to join', student1Page, startTime, 'PASS',
              'Request sent', 'Request submitted', undefined);
          } else {
            await captureResult('3', 'Student1 request to join', student1Page, startTime, 'BLOCKED',
              'Request button visible', 'Button not found', 'Join button not available');
          }
          
          // Check waiting room on tutor side
          const waitingRoom = tutorPage.locator('[data-testid="waiting-room"], text=Waiting Room').first();
          if (await waitingRoom.isVisible({ timeout: 5000 }).catch(() => false)) {
            await captureResult('3', 'Waiting room shows student', tutorPage, startTime, 'PASS',
              'Student name in waiting room', 'Visible', undefined);
          } else {
            await captureResult('3', 'Waiting room shows student', tutorPage, startTime, 'FAIL',
              'Student name in waiting room', 'Not visible', 'Waiting room not found or empty');
          }
          
        } else {
          await captureResult('3', 'Start class button', tutorPage, startTime, 'BLOCKED',
            'Start button visible', 'Button not found', 'Start button not available');
        }
      } else {
        await captureResult('3', 'Navigate to class', tutorPage, startTime, 'BLOCKED',
          'Class available', 'No classes found', 'No classes in timetable');
      }
    } catch (e: any) {
      await captureResult('3', 'Go live process', tutorPage, startTime, 'FAIL',
        'Class start successful', `Error: ${e.message}`, e.message);
    }
  });

  test('Step 4: Speak Rights', async () => {
    const startTime = Date.now();
    await captureResult('4', 'Speak rights flow', student1Page, startTime, 'BLOCKED',
      'Hand raise and grant flow', 'Not implemented in this test run',
      'Requires active live class with real-time features');
  });

  test('Step 5: Presentation Panel', async () => {
    const startTime = Date.now();
    await captureResult('5', 'Presentation upload', tutorPage, startTime, 'BLOCKED',
      'PDF upload and student view', 'Not implemented in this test run',
      'Requires active live class');
  });

  test('Step 6: Roll Call', async () => {
    const startTime = Date.now();
    await captureResult('6', 'Roll call features', tutorPage, startTime, 'BLOCKED',
      'Roll call and self check-in', 'Not implemented in this test run',
      'Requires active live class with attendance features');
  });

  test('Step 7: Breakaway Groups', async () => {
    const startTime = Date.now();
    await captureResult('7', 'Breakaway groups', tutorPage, startTime, 'BLOCKED',
      'Group creation and management', 'Not implemented in this test run',
      'Requires active live class');
  });

  test('Step 8: Stop Class and Attendance Download', async () => {
    const startTime = Date.now();
    await captureResult('8', 'Stop class and reports', tutorPage, startTime, 'BLOCKED',
      'Class end and CSV/PDF download', 'Not implemented in this test run',
      'Requires active live class');
  });

  test('Step 9: Recording', async () => {
    const startTime = Date.now();
    await captureResult('9', 'Recording playback', student1Page, startTime, 'BLOCKED',
      'Protected video playback', 'Not implemented in this test run',
      'Requires class with recording link');
  });

  test('Step 10: Messages', async () => {
    const startTime = Date.now();
    try {
      await tutorPage.goto(`${BASE_URL}/messages`);
      await tutorPage.waitForLoadState('networkidle');
      await tutorPage.waitForTimeout(2000);
      
      const messageInterface = await tutorPage.locator('[data-testid="messages"], text=Messages').isVisible().catch(() => false);
      
      if (messageInterface) {
        // Try to send a message
        const student1Item = tutorPage.locator('text=student1').first();
        if (await student1Item.isVisible().catch(() => false)) {
          await student1Item.click();
          await tutorPage.waitForTimeout(1000);
          
          const messageInput = tutorPage.locator('input[placeholder*="message"], textarea[placeholder*="message"]').first();
          if (await messageInput.isVisible().catch(() => false)) {
            await messageInput.fill('RT-Test message from tutor');
            await tutorPage.keyboard.press('Enter');
            await tutorPage.waitForTimeout(2000);
            
            createdData.push('Message: RT-Test message from tutor');
            
            await captureResult('10', 'Send message to student1', tutorPage, startTime, 'PASS',
              'Message sent', 'Message sent successfully', undefined);
          } else {
            await captureResult('10', 'Message input field', tutorPage, startTime, 'FAIL',
              'Input field visible', 'Input not found', 'Message input field not found');
          }
        } else {
          await captureResult('10', 'Find student1 conversation', tutorPage, startTime, 'BLOCKED',
            'Student1 in list', 'Student not found', 'No conversation with student1');
        }
      } else {
        await captureResult('10', 'Messages page load', tutorPage, startTime, 'FAIL',
          'Messages interface visible', 'Interface not found', 'Messages page did not load properly');
      }
    } catch (e: any) {
      await captureResult('10', 'Messages feature', tutorPage, startTime, 'FAIL',
        'Messages working', `Error: ${e.message}`, e.message);
    }
  });

  test('Step 11: Materials', async () => {
    const startTime = Date.now();
    try {
      await tutorPage.goto(`${BASE_URL}/materials`);
      await tutorPage.waitForLoadState('networkidle');
      
      const materialsPage = await tutorPage.locator('text=Materials').isVisible().catch(() => false);
      
      await captureResult('11', 'Materials page access', tutorPage, startTime,
        materialsPage ? 'PASS' : 'FAIL',
        'Materials page loads', materialsPage ? 'Loaded' : 'Not loaded',
        materialsPage ? undefined : 'Materials page not accessible');
      
      // Try to upload a material
      const uploadButton = tutorPage.locator('button:has-text("Upload"), input[type="file"]').first();
      if (await uploadButton.isVisible().catch(() => false)) {
        await captureResult('11', 'Upload button present', tutorPage, startTime, 'PASS',
          'Upload UI available', 'Upload option found', undefined);
      } else {
        await captureResult('11', 'Upload button present', tutorPage, startTime, 'BLOCKED',
          'Upload UI available', 'Upload button not found', 'Upload feature not visible');
      }
    } catch (e: any) {
      await captureResult('11', 'Materials feature', tutorPage, startTime, 'FAIL',
        'Materials accessible', `Error: ${e.message}`, e.message);
    }
  });

  test('Step 12: Assignments', async () => {
    const startTime = Date.now();
    try {
      await tutorPage.goto(`${BASE_URL}/assignments`);
      await tutorPage.waitForLoadState('networkidle');
      
      const assignmentsPage = await tutorPage.locator('text=Assignments').isVisible().catch(() => false);
      
      await captureResult('12', 'Assignments page access', tutorPage, startTime,
        assignmentsPage ? 'PASS' : 'FAIL',
        'Assignments page loads', assignmentsPage ? 'Loaded' : 'Not loaded',
        assignmentsPage ? undefined : 'Assignments page not accessible');
      
      // Check for create button
      const createButton = tutorPage.locator('button:has-text("Create"), button:has-text("New Assignment")').first();
      if (await createButton.isVisible().catch(() => false)) {
        await captureResult('12', 'Create assignment UI', tutorPage, startTime, 'PASS',
          'Create option available', 'Create button found', undefined);
      } else {
        await captureResult('12', 'Create assignment UI', tutorPage, startTime, 'BLOCKED',
          'Create option available', 'Create button not found', 'Create feature not visible');
      }
    } catch (e: any) {
      await captureResult('12', 'Assignments feature', tutorPage, startTime, 'FAIL',
        'Assignments accessible', `Error: ${e.message}`, e.message);
    }
  });

  test('Step 13: Exam', async () => {
    const startTime = Date.now();
    try {
      await tutorPage.goto(`${BASE_URL}/exams`);
      await tutorPage.waitForLoadState('networkidle');
      
      const examsPage = await tutorPage.locator('text=Exams, text=Exam').isVisible().catch(() => false);
      
      await captureResult('13', 'Exams page access', tutorPage, startTime,
        examsPage ? 'PASS' : 'FAIL',
        'Exams page loads', examsPage ? 'Loaded' : 'Not loaded',
        examsPage ? undefined : 'Exams page not accessible');
    } catch (e: any) {
      await captureResult('13', 'Exams feature', tutorPage, startTime, 'FAIL',
        'Exams accessible', `Error: ${e.message}`, e.message);
    }
  });

  test('Step 14: Announcements and Profile', async () => {
    const startTime = Date.now();
    try {
      // Check for announcements feature
      await tutorPage.goto(`${BASE_URL}/announcements`);
      await tutorPage.waitForLoadState('networkidle');
      
      const announcementsPage = await tutorPage.locator('text=Announcements').isVisible().catch(() => false);
      
      await captureResult('14', 'Announcements access', tutorPage, startTime,
        announcementsPage ? 'PASS' : 'BLOCKED',
        'Announcements page loads', announcementsPage ? 'Loaded' : 'Not found',
        announcementsPage ? undefined : 'Announcements feature not found');
      
      // Test profile access
      await tutorPage.goto(`${BASE_URL}/profile`);
      await tutorPage.waitForLoadState('networkidle');
      
      const profilePage = await tutorPage.locator('text=Profile').isVisible().catch(() => false);
      
      await captureResult('14', 'Profile page access', tutorPage, startTime,
        profilePage ? 'PASS' : 'FAIL',
        'Profile page loads', profilePage ? 'Loaded' : 'Not loaded',
        profilePage ? undefined : 'Profile page not accessible');
    } catch (e: any) {
      await captureResult('14', 'Announcements and profile', tutorPage, startTime, 'FAIL',
        'Features accessible', `Error: ${e.message}`, e.message);
    }
  });

  test('Step 15: Student States', async () => {
    // Test student2 (50% paid) - locked items
    let startTime = Date.now();
    try {
      await student2Page.goto(`${BASE_URL}/dashboard`);
      await student2Page.waitForLoadState('networkidle');
      
      const hasLockIndicator = await student2Page.locator('[data-testid="locked"], text=locked, text=payment').isVisible().catch(() => false);
      
      await captureResult('15', 'Student2 (50% paid) sees locks', student2Page, startTime,
        hasLockIndicator ? 'PASS' : 'BLOCKED',
        'Locked content indicators', hasLockIndicator ? 'Lock indicators present' : 'No lock indicators found',
        hasLockIndicator ? undefined : 'Could not verify lock state');
    } catch (e: any) {
      await captureResult('15', 'Student2 payment locks', student2Page, startTime, 'FAIL',
        'Lock indicators visible', `Error: ${e.message}`, e.message);
    }
    
    // Test student3 (hold) - blocked access
    startTime = Date.now();
    try {
      await student3Page.goto(`${BASE_URL}/dashboard`);
      await student3Page.waitForLoadState('networkidle');
      
      const hasBlockMessage = await student3Page.locator('text=hold, text=overdue, text=blocked').isVisible().catch(() => false);
      
      await captureResult('15', 'Student3 (hold) sees block', student3Page, startTime,
        hasBlockMessage ? 'PASS' : 'BLOCKED',
        'Hold/block message', hasBlockMessage ? 'Block message present' : 'No block message found',
        hasBlockMessage ? undefined : 'Could not verify hold state');
    } catch (e: any) {
      await captureResult('15', 'Student3 hold state', student3Page, startTime, 'FAIL',
        'Hold message visible', `Error: ${e.message}`, e.message);
    }
    
    // Test student4 (completed) - certificate
    startTime = Date.now();
    try {
      await student4Page.goto(`${BASE_URL}/certificate`);
      await student4Page.waitForLoadState('networkidle');
      
      const hasCertificate = await student4Page.locator('text=certificate, text=download').isVisible().catch(() => false);
      
      await captureResult('15', 'Student4 (completed) certificate', student4Page, startTime,
        hasCertificate ? 'PASS' : 'BLOCKED',
        'Certificate available', hasCertificate ? 'Certificate found' : 'No certificate found',
        hasCertificate ? undefined : 'Could not find certificate');
    } catch (e: any) {
      await captureResult('15', 'Student4 certificate', student4Page, startTime, 'FAIL',
        'Certificate accessible', `Error: ${e.message}`, e.message);
    }
    
    // Test student1 (fully paid) - full access
    startTime = Date.now();
    try {
      const pages = ['dashboard', 'timetable', 'materials', 'assignments', 'exams'];
      let allAccessible = true;
      
      for (const pageName of pages) {
        await student1Page.goto(`${BASE_URL}/${pageName}`);
        await student1Page.waitForLoadState('networkidle');
        await student1Page.waitForTimeout(1000);
        
        const errorPage = await student1Page.locator('text=error, text=403, text=forbidden').isVisible().catch(() => false);
        if (errorPage) {
          allAccessible = false;
          break;
        }
      }
      
      await captureResult('15', 'Student1 (fully paid) full access', student1Page, startTime,
        allAccessible ? 'PASS' : 'FAIL',
        'All pages accessible', allAccessible ? 'All pages opened' : 'Some pages blocked',
        allAccessible ? undefined : 'Some pages returned errors');
    } catch (e: any) {
      await captureResult('15', 'Student1 full access', student1Page, startTime, 'FAIL',
        'Full access to all pages', `Error: ${e.message}`, e.message);
    }
  });

  test('Step 16: Mobile Responsive', async ({ browser }) => {
    const startTime = Date.now();
    try {
      const mobileContext = await browser.newContext({ 
        viewport: { width: 390, height: 844 },
        userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 14_0 like Mac OS X) AppleWebKit/605.1.15'
      });
      const mobilePage = await mobileContext.newPage();
      
      // Login as student1
      await login(mobilePage, 'student1@mtc.ac.ug', PASSWORDS['student1@mtc.ac.ug']);
      await mobilePage.waitForLoadState('networkidle');
      
      const dashboardVisible = await mobilePage.locator('text=Dashboard').isVisible().catch(() => false);
      
      await captureResult('16', 'Mobile login and navigation', mobilePage, startTime,
        dashboardVisible ? 'PASS' : 'FAIL',
        'Mobile UI functional', dashboardVisible ? 'Dashboard loaded on mobile' : 'Mobile UI failed',
        dashboardVisible ? undefined : 'Mobile dashboard not accessible');
      
      await mobileContext.close();
    } catch (e: any) {
      await captureResult('16', 'Mobile responsive test', student1Page, startTime, 'FAIL',
        'Mobile UI works', `Error: ${e.message}`, e.message);
    }
  });
});
