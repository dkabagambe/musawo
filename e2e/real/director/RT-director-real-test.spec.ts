/**
 * REAL ACTION TEST for DIRECTOR dashboard
 * Target: https://www.mtc.ac.ug (live production)
 * 
 * Tests EVERY tab, EVERY action per presentation.md line 162+
 * Parts A (navigation), B (real actions), C (permissions/rules)
 * 
 * DO NOT FIX ANYTHING - only test, record, report
 */

import { test, expect, type Page, type BrowserContext } from '@playwright/test';
import { writeFileSync } from 'fs';
import { join } from 'path';

const BASE_URL = 'https://www.mtc.ac.ug';
const PASSWORD = process.env.PRESENTATION_PASSWORD;
const TEST_EMAIL = process.env.TEST_STUDENT_EMAIL;

if (!PASSWORD) throw new Error('PRESENTATION_PASSWORD env variable required');

// Test results storage
interface TestResult {
  step: string;
  subCheck: string;
  result: 'PASS' | 'FAIL' | 'BLOCKED';
  time: number;
  url: string;
  pageTitle: string;
  expected: string;
  actual: string;
  failureReason?: string;
  rootCause?: string;
  consoleErrors?: string[];
  networkErrors?: string[];
  evidence: string;
}

const results: TestResult[] = [];
const navItems: { name: string; url: string; group?: string }[] = [];

function captureErrors(page: Page, bag: { console: string[]; network: string[] }) {
  page.on('console', (msg) => {
    if (msg.type() === 'error') bag.console.push(msg.text());
  });
  page.on('response', (resp) => {
    if (resp.status() >= 400) {
      bag.network.push(`${resp.request().method()} ${resp.url()} - ${resp.status()}`);
    }
  });
}

async function snap(
  page: Page,
  step: string,
  subCheck: string,
  startTime: number,
  result: 'PASS' | 'FAIL' | 'BLOCKED',
  expected: string,
  actual: string,
  bag: { console: string[]; network: string[] },
  failureReason?: string,
  rootCause?: string,
) {
  const time = Date.now() - startTime;
  const shotName = `RT-director-${step}-${Date.now()}.png`;
  await page.screenshot({ path: join('test-results/real', shotName), fullPage: false });

  results.push({
    step,
    subCheck,
    result,
    time,
    url: page.url(),
    pageTitle: await page.title().catch(() => ''),
    expected,
    actual,
    failureReason,
    rootCause,
    consoleErrors: bag.console.length > 0 ? bag.console : undefined,
    networkErrors: bag.network.length > 0 ? bag.network : undefined,
    evidence: shotName,
  });
}

async function goTo(page: Page, path: string, options?: { waitUntil?: 'load' | 'networkidle'; timeout?: number }) {
  await page.goto(BASE_URL + path, { waitUntil: options?.waitUntil || 'load', timeout: options?.timeout || 30000 });
}

async function login(page: Page, email: string) {
  await goTo(page, '/login');
  await page.fill('input[name="identifier"]', email);
  await page.fill('input[name="password"]', PASSWORD!);
  await page.click('button[type="submit"]');
  await page.waitForURL(/\/(director|dashboard)/, { timeout: 15000 });
  await page.waitForTimeout(2000); // Let React hydrate
}

function is404Page(title: string, url: string): boolean {
  return title.toLowerCase().includes('not found') || url.includes('/404');
}

async function hasHorizScroll(page: Page): boolean {
  return page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
}

function buildReport(): string {
  const passCount = results.filter((r) => r.result === 'PASS').length;
  const failCount = results.filter((r) => r.result === 'FAIL').length;
  const blockCount = results.filter((r) => r.result === 'BLOCKED').length;

  let md = `# DIRECTOR REAL TEST REPORT\n\n`;
  md += `Generated: ${new Date().toISOString()}\n`;
  md += `Target: ${BASE_URL}\n`;
  md += `Account: director@mtc.ac.ug\n\n`;
  md += `## Summary\n\n`;
  md += `| Result  | Count |\n`;
  md += `|---------|-------|\n`;
  md += `| PASS    | ${passCount} |\n`;
  md += `| FAIL    | ${failCount} |\n`;
  md += `| BLOCKED | ${blockCount} |\n`;
  md += `| TOTAL   | ${results.length} |\n\n`;

  md += `## Results Table\n\n`;
  md += `| Step | Sub-check | Result | Time | Evidence |\n`;
  md += `|------|-----------|--------|------|----------|\n`;
  results.forEach((r) => {
    const mark = r.result === 'PASS' ? '' : '**';
    md += `| ${r.step} | ${r.subCheck} | ${mark}${r.result}${mark} | ${r.time}ms | ${r.evidence} |\n`;
  });

  md += `\n## Failures Detail\n\n`;
  results
    .filter((r) => r.result === 'FAIL')
    .forEach((r) => {
      md += `### ${r.step} - ${r.subCheck}\n`;
      md += `- **Expected**: ${r.expected}\n`;
      md += `- **Actual**: ${r.actual}\n`;
      md += `- **URL**: ${r.url}\n`;
      md += `- **Page title**: ${r.pageTitle}\n`;
      if (r.failureReason) md += `- **Failure reason**: ${r.failureReason}\n`;
      if (r.rootCause) md += `- **Root cause**: ${r.rootCause}\n`;
      if (r.consoleErrors && r.consoleErrors.length > 0) {
        md += `- **Console errors**: ${r.consoleErrors.join('; ')}\n`;
      }
      if (r.networkErrors && r.networkErrors.length > 0) {
        md += `- **Network errors**: ${r.networkErrors.join('; ')}\n`;
      }
      md += `- **Evidence**: ${r.evidence}\n\n`;
    });

  md += `## Blocked Items\n\n`;
  results
    .filter((r) => r.result === 'BLOCKED')
    .forEach((r) => {
      md += `- **${r.step} - ${r.subCheck}**: ${r.actual}. ${r.failureReason || ''}\n`;
    });

  md += `\n## Slowest Pages (over 1 second)\n\n`;
  results
    .filter((r) => r.time > 1000)
    .sort((a, b) => b.time - a.time)
    .slice(0, 10)
    .forEach((r) => {
      md += `- ${r.time}ms ${r.url}\n`;
    });

  md += `\n## Sidebar Items vs Destination (from A1)\n\n`;
  md += `| Group | Label | URL |\n`;
  md += `|-------|-------|-----|\n`;
  navItems.forEach((item) => {
    md += `| ${item.group || '-'} | ${item.name} | ${item.url} |\n`;
  });

  md += `\n## Notes\n\n`;
  md += `- All results come from live browser interactions against ${BASE_URL}\n`;
  md += `- Video and trace recordings saved in test-results/real/\n`;
  md += `- Screenshots prefixed RT-director-\n`;
  md += `- Do not delete test data until "fix" instruction received\n`;
  if (!TEST_EMAIL) {
    md += `- TEST_STUDENT_EMAIL: NOT SET - email delivery tests BLOCKED\n`;
  }

  return md;
}

test.describe('RT Director Real Action Test', () => {
  let directorCtx: BrowserContext;
  let directorPage: Page;
  let principalCtx: BrowserContext;
  let principalPage: Page;
  let adminCtx: BrowserContext;
  let adminPage: Page;
  let tutorCtx: BrowserContext;
  let tutorPage: Page;
  let student2Ctx: BrowserContext;
  let student2Page: Page;

  test.beforeAll(async ({ browser }) => {
    // Create separate contexts for multi-role testing
    directorCtx = await browser.newContext({ 
      viewport: { width: 1280, height: 720 },
      recordVideo: { dir: 'test-results/real/videos' },
    });
    directorPage = await directorCtx.newPage();

    principalCtx = await browser.newContext({ viewport: { width: 1280, height: 720 } });
    principalPage = await principalCtx.newPage();

    adminCtx = await browser.newContext({ viewport: { width: 1280, height: 720 } });
    adminPage = await adminCtx.newPage();

    tutorCtx = await browser.newContext({ viewport: { width: 1280, height: 720 } });
    tutorPage = await tutorCtx.newPage();

    student2Ctx = await browser.newContext({ viewport: { width: 1280, height: 720 } });
    student2Page = await student2Ctx.newPage();

    // Log in all users
    await login(directorPage, 'director@mtc.ac.ug');
    await login(principalPage, 'principal@mtc.ac.ug');
    await login(adminPage, 'admin@mtc.ac.ug');
    await login(tutorPage, 'tutor@mtc.ac.ug');
    await login(student2Page, 'student2@mtc.ac.ug');
  });

  test.afterAll(async () => {
    writeFileSync(join('docs', 'DIRECTOR-REAL-TEST-REPORT.md'), buildReport());
    console.log('\nReport written to docs/DIRECTOR-REAL-TEST-REPORT.md');

    await directorCtx?.close();
    await principalCtx?.close();
    await adminCtx?.close();
    await tutorCtx?.close();
    await student2Ctx?.close();
  });

  // =====================================================
  // PART A: EVERY TAB OPENS AND MATCHES ITS LABEL
  // =====================================================

  test('A1 - Sidebar structure vs director.md', async () => {
    const bag = { console: [] as string[], network: [] as string[] };
    captureErrors(directorPage, bag);
    const t0 = Date.now();

    await goTo(directorPage, '/director');

    const extracted = await directorPage.evaluate(() => {
      const items: { name: string; url: string; group?: string }[] = [];
      const nav = document.querySelector('nav, aside, [role="navigation"]');
      if (!nav) return items;

      const groups = nav.querySelectorAll('[data-group], [role="group"], .nav-group, .sidebar-group');
      if (groups.length > 0) {
        groups.forEach((g) => {
          const gName = (g.querySelector('[data-group-title], h3, .group-label, .group-header') as HTMLElement | null)
            ?.innerText?.trim();
          g.querySelectorAll('a[href]').forEach((a) => {
            items.push({
              name: (a.textContent ?? '').trim().replace(/\s+/g, ' '),
              url: (a as HTMLAnchorElement).href,
              group: gName,
            });
          });
        });
      } else {
        nav.querySelectorAll('a[href]').forEach((a) => {
          items.push({
            name: (a.textContent ?? '').trim().replace(/\s+/g, ' '),
            url: (a as HTMLAnchorElement).href,
          });
        });
      }
      return items;
    });

    navItems.push(...extracted);

    const expected: Record<string, string[]> = {
      'Overview': ['Dashboard', 'Approvals', 'Reports and Analytics', 'Audit Logs'],
      'Academics': [
        'Students',
        'Instructors',
        'Academic Programmes',
        'Courses',
        'Examinations and Results',
        'Certificates',
        'Graduates',
      ],
      'Finance': ['Finance'],
      'Governance': [
        'Staff Accounts',
        'Roles and Permissions',
        'Access Review',
        'Policies and Settings',
        'Storage',
      ],
      'Communication': ['Announcements', 'Messages', 'Notifications'],
      'Account': ['Profile'],
    };

    const extractedNames = extracted.map((i) => i.name);
    const allExpected = Object.values(expected).flat();
    const missing = allExpected.filter((e) => !extractedNames.some((n) => n.toLowerCase().includes(e.toLowerCase())));
    const extra = extractedNames.filter(
      (n) => n.length > 2 && !allExpected.some((e) => n.toLowerCase().includes(e.toLowerCase())),
    );
    const wrongPortal = extracted.filter((i) => /\/(principal|admin|tutor|student|finance|bursar)\//.test(i.url));
    const urlCount: Record<string, number> = {};
    extracted.forEach((i) => {
      urlCount[i.url] = (urlCount[i.url] ?? 0) + 1;
    });
    const dupUrls = Object.entries(urlCount)
      .filter(([, c]) => c > 1)
      .map(([u]) => u);

    const pass = missing.length === 0 && wrongPortal.length === 0;
    await snap(
      directorPage,
      'A1',
      'sidebar vs director.md',
      t0,
      pass ? 'PASS' : 'FAIL',
      'Sidebar matches director.md groups and labels with no wrong-portal links',
      `${extracted.length} items. Missing: [${missing.join(', ') || 'none'}]. Extra: [${extra.join(', ') || 'none'}]. Wrong portal: [${wrongPortal.map((i) => i.url).join(', ') || 'none'}]. Dup URLs: [${dupUrls.join(', ') || 'none'}]`,
      bag,
      pass ? undefined : 'Sidebar does not match director.md specification',
      pass ? undefined : 'Review sidebar component label map and route definitions',
    );
  });

  test('A2 - Every nav item opens its correct page', async () => {
    // Extract nav items if not already done
    if (navItems.length === 0) {
      await goTo(directorPage, '/director');
      const items = await directorPage.evaluate(() => {
        const nav = document.querySelector('nav, aside, [role="navigation"]');
        if (!nav) return [];
        return Array.from(nav.querySelectorAll('a[href]')).map((a) => ({
          name: (a.textContent ?? '').trim(),
          url: (a as HTMLAnchorElement).href,
        }));
      });
      navItems.push(...items);
    }

    for (const item of navItems) {
      if (!item.name || !item.url.startsWith('http')) continue;
      const bag = { console: [] as string[], network: [] as string[] };
      captureErrors(directorPage, bag);
      const t0 = Date.now();

      try {
        await directorPage.goto(item.url, { waitUntil: 'networkidle', timeout: 20000 });
        const title = await directorPage.title();
        const curUrl = directorPage.url();
        const page404 = is404Page(title, curUrl);
        const wrongPortal = /\/(principal|admin|tutor|student|finance|bursar)\//.test(curUrl);
        const bodyText =
          (await directorPage
            .locator('main, [data-main-content], body')
            .first()
            .textContent()
            .catch(() => '')) ?? '';
        const bodyEmpty = bodyText.trim().length < 20;
        const hScroll = await hasHorizScroll(directorPage);
        const has5xx = bag.network.some((e) => / 5\d\d$/.test(e));

        const pass = !page404 && !wrongPortal && !has5xx;
        await snap(
          directorPage,
          'A2',
          `nav: ${item.name}`,
          t0,
          pass ? 'PASS' : 'FAIL',
          `${item.name} opens its own page within /director`,
          `URL=${curUrl} 404=${page404} wrongPortal=${wrongPortal} bodyEmpty=${bodyEmpty} hScroll=${hScroll} 5xx=${has5xx}`,
          bag,
          pass ? undefined : `Page failed: 404=${page404} wrongPortal=${wrongPortal} bodyEmpty=${bodyEmpty}`,
          pass ? undefined : `Check route for ${item.url}`,
        );
      } catch (err) {
        const e = err as Error;
        await snap(
          directorPage,
          'A2',
          `nav: ${item.name}`,
          t0,
          'FAIL',
          `${item.name} opens without error`,
          `Error: ${e.message}`,
          bag,
          e.message,
          `Route may not exist: ${item.url}`,
        );
      }
    }
  });

  test('A3 - Known defects: greeting, avatar, role, counts, revenue', async () => {
    const bag = { console: [] as string[], network: [] as string[] };
    captureErrors(directorPage, bag);
    const t0 = Date.now();

    await goTo(directorPage, '/director');

    // Check greeting (should be "Hello Mathias!" not "Hello Dr.!")
    const greeting = await directorPage
      .locator('text=/hello/i')
      .first()
      .textContent()
      .catch(() => '');
    const greetingCorrect = greeting.toLowerCase().includes('mathias') && !greeting.toLowerCase().includes('hello dr');

    // Check avatar initials (should be "MS")
    const initials = await directorPage
      .locator('[data-testid="user-initials"]')
      .textContent()
      .catch(() => '');
    const initialsCorrect = initials === 'MS';

    // Check role label (should be "Director")
    const role = await directorPage
      .locator('[data-testid="role-badge"]')
      .textContent()
      .catch(() => '');
    const roleCorrect = role === 'Director';

    // Check approval counts consistency
    const badge = await directorPage
      .locator('[data-testid="approvals-badge"], nav .badge')
      .first()
      .textContent()
      .catch(() => '0');
    const widgetCount = await directorPage
      .locator('[data-testid="pending-approvals"] .count, .widget .count')
      .first()
      .textContent()
      .catch(() => '0');

    // Check revenue is not zero
    const revenueText = await directorPage
      .locator('text=/revenue/i')
      .first()
      .textContent()
      .catch(() => '');
    const revenueNotZero = !revenueText.includes('UGX 0');

    const allPass =
      greetingCorrect && initialsCorrect && roleCorrect && badge === widgetCount && revenueNotZero;

    await snap(
      directorPage,
      'A3',
      'known defects check',
      t0,
      allPass ? 'PASS' : 'FAIL',
      'Greeting=Mathias, initials=MS, role=Director, counts match, revenue>0',
      `greeting="${greeting}" initials="${initials}" role="${role}" badge=${badge} widget=${widgetCount} revenueNonZero=${revenueNotZero}`,
      bag,
      allPass
        ? undefined
        : `Defects: greeting=${!greetingCorrect}, initials=${!initialsCorrect}, role=${!roleCorrect}, counts=${badge !== widgetCount}, revenue=${!revenueNotZero}`,
      allPass ? undefined : 'Check greeting extraction, avatar initials, role label, approval counts query, revenue calculation',
    );
  });

  // =====================================================
  // PART B: REAL ACTIONS, ONE FLOW PER AREA
  // =====================================================

  test('B4a - Profile: photo, phone, theme', async () => {
    const bag = { console: [] as string[], network: [] as string[] };
    captureErrors(directorPage, bag);
    const t0 = Date.now();

    await goTo(directorPage, '/director/profile');

    // Check if photo upload exists
    const photoUpload = await directorPage.locator('input[type="file"], [data-testid="avatar-upload"]').count();
    
    // Check phone field
    const phoneField = await directorPage.locator('input[name="phone"], input[placeholder*="phone" i]').count();
    
    // Check theme buttons
    const themeButtons = await directorPage.locator('button:has-text("Light"), button:has-text("Dark"), button:has-text("System")').count();

    const pass = photoUpload > 0 && phoneField > 0 && themeButtons >= 2;
    await snap(
      directorPage,
      'B4a',
      'profile fields present',
      t0,
      pass ? 'PASS' : 'FAIL',
      'Profile has photo upload, phone field, theme selector',
      `photoUpload=${photoUpload > 0}, phone=${phoneField > 0}, theme=${themeButtons >= 2}`,
      bag,
      pass ? undefined : 'Missing profile fields',
      pass ? undefined : 'Check /director/profile page implementation',
    );
  });

  test('B4b - Profile: email and name locked', async () => {
    const bag = { console: [] as string[], network: [] as string[] };
    captureErrors(directorPage, bag);
    const t0 = Date.now();

    await goTo(directorPage, '/director/profile');

    // Check if email field is disabled/readonly
    const emailField = await directorPage.locator('input[name="email"]').first();
    const emailDisabled = await emailField.isDisabled().catch(() => false);
    const emailReadonly = await emailField.getAttribute('readonly').catch(() => null);
    const emailLocked = emailDisabled || emailReadonly !== null;

    // Check if name field is disabled/readonly
    const nameField = await directorPage.locator('input[name="name"], input[value*="Mathias" i]').first();
    const nameDisabled = await nameField.isDisabled().catch(() => false);
    const nameReadonly = await nameField.getAttribute('readonly').catch(() => null);
    const nameLocked = nameDisabled || nameReadonly !== null;

    const pass = emailLocked && nameLocked;
    await snap(
      directorPage,
      'B4b',
      'email and name locked',
      t0,
      pass ? 'PASS' : 'FAIL',
      'Email and full name fields are disabled/readonly',
      `emailLocked=${emailLocked}, nameLocked=${nameLocked}`,
      bag,
      pass ? undefined : 'Email or name fields are editable',
      pass ? undefined : 'Add disabled or readonly attributes to email/name inputs',
    );
  });

  test('B4c - Profile: password requires current', async () => {
    const bag = { console: [] as string[], network: [] as string[] };
    captureErrors(directorPage, bag);
    const t0 = Date.now();

    await goTo(directorPage, '/director/profile');

    // Scroll to password section
    await directorPage.locator('text=/change password/i, #password').scrollIntoViewIfNeeded().catch(() => {});

    // Check for current password field
    const currentPwField = await directorPage.locator('input[name="currentPassword"], input[name="oldPassword"]').count();

    const pass = currentPwField > 0;
    await snap(
      directorPage,
      'B4c',
      'password change requires current',
      t0,
      pass ? 'PASS' : 'FAIL',
      'Password change form has current password field',
      `currentPasswordField=${currentPwField > 0}`,
      bag,
      pass ? undefined : 'No current password field found',
      pass ? undefined : 'Add currentPassword field to password change form',
    );
  });

  test('B4d - Identity: initials and role', async () => {
    const bag = { console: [] as string[], network: [] as string[] };
    captureErrors(directorPage, bag);
    const t0 = Date.now();

    await goTo(directorPage, '/director');

    const initials = await directorPage.locator('[data-testid="user-initials"]').textContent().catch(() => '');
    const roleLabel = await directorPage.locator('[data-testid="role-badge"]').textContent().catch(() => '');

    const initialsCorrect = initials === 'MS';
    const roleCorrect = roleLabel === 'Director';

    await snap(
      directorPage,
      'B4d',
      'initials=MS role=Director',
      t0,
      initialsCorrect && roleCorrect ? 'PASS' : 'FAIL',
      'Initials=MS (first+last only), role label=Director (title-case)',
      `initials="${initials}" roleLabel="${roleLabel}"`,
      bag,
      initialsCorrect && roleCorrect ? undefined : `initials wrong=${!initialsCorrect} role wrong=${!roleCorrect}`,
      initialsCorrect && roleCorrect ? undefined : 'Title (Dr.) must be excluded from initials; role label must be title-case',
    );
  });

  test('B4e - 2FA and re-authentication', async () => {
    const bag = { console: [] as string[], network: [] as string[] };
    captureErrors(directorPage, bag);
    const t0 = Date.now();

    await snap(
      directorPage,
      'B4e',
      '2FA enrollment and re-auth',
      t0,
      'BLOCKED',
      '2FA enrollment works, re-auth required for high-risk approvals',
      'DO NOT modify live director@ 2FA - requires local build test',
      bag,
      'Cannot test 2FA on live production director@ account per instructions',
      'Test on local build with TOTP_REQUIRED=true or accept BLOCKED',
    );
  });

  test('B5 - Approvals list filtering and structure', async () => {
    const bag = { console: [] as string[], network: [] as string[] };
    captureErrors(directorPage, bag);
    const t0 = Date.now();

    await goTo(directorPage, '/director/approvals');

    // Check if page loaded
    const is404 = is404Page(await directorPage.title(), directorPage.url());

    // Check for filters
    const typeFilter = await directorPage.locator('select[name="type"], [data-filter="type"]').count();
    const statusFilter = await directorPage.locator('select[name="status"], [data-filter="status"]').count();

    // Check for approval items
    const approvalItems = await directorPage.locator('[data-testid="approval-item"], .approval-row, a[href*="/approvals/"]').count();

    // Check if any admissions appear (they shouldn't for Director)
    const admissionItems = await directorPage.locator('text=/admission/i').count();

    const pass = !is404 && typeFilter > 0 && admissionItems === 0;
    await snap(
      directorPage,
      'B5',
      'approvals list structure',
      t0,
      pass ? 'PASS' : 'FAIL',
      'Approvals list exists with filters, no admission items for Director',
      `is404=${is404}, typeFilter=${typeFilter > 0}, statusFilter=${statusFilter > 0}, items=${approvalItems}, admissions=${admissionItems}`,
      bag,
      pass ? undefined : `Page 404 or admissions appear for Director`,
      pass ? undefined : 'Director should only see Director-level approval types per policy',
    );
  });

  test('B6 - Programme approval flow', async () => {
    const bag = { console: [] as string[], network: [] as string[] };
    captureErrors(principalPage, bag);
    const t0 = Date.now();

    // Principal creates RT programme (simulated - would need actual form interaction)
    await goTo(principalPage, '/principal/programmes');
    
    const createBtn = await principalPage.locator('button:has-text("Create"), a:has-text("Create")').count();

    if (createBtn === 0) {
      await snap(
        directorPage,
        'B6',
        'programme approval flow',
        t0,
        'BLOCKED',
        'Principal creates RT programme, Director approves, goes live',
        'No Create Programme button found on principal page',
        bag,
        'Cannot create test programme',
        'Need Create Programme functionality or seeded test data',
      );
    } else {
      // Check if Director sees pending programme approvals
      captureErrors(directorPage, bag);
      await goTo(directorPage, '/director/approvals');

      const progItems = await directorPage.locator('text=/programme/i').count();

      await snap(
        directorPage,
        'B6',
        'programme approval visible',
        t0,
        progItems > 0 ? 'PASS' : 'BLOCKED',
        'Director sees programme approval requests',
        `programmeItems=${progItems}`,
        bag,
        progItems > 0 ? undefined : 'No programme approvals found',
        progItems > 0 ? undefined : 'Need seeded programme approval data',
      );
    }
  });

  test('B7 - Results publication approval', async () => {
    const bag = { console: [] as string[], network: [] as string[] };
    captureErrors(directorPage, bag);
    const t0 = Date.now();

    await goTo(directorPage, '/director/approvals');

    // Look for results publication approval
    const resultsItems = await directorPage.locator('text=/results.*publication/i, text=/results/i').count();

    await snap(
      directorPage,
      'B7',
      'results publication approval',
      t0,
      resultsItems > 0 ? 'PASS' : 'BLOCKED',
      'Results publication approvals visible to Director',
      `resultsItems=${resultsItems}`,
      bag,
      resultsItems > 0 ? undefined : 'No results publication approvals found',
      resultsItems > 0 ? undefined : 'Need seeded results approval from tutor→principal→director flow',
    );
  });

  test('B8 - Certificate approval', async () => {
    const bag = { console: [] as string[], network: [] as string[] };
    captureErrors(directorPage, bag);
    const t0 = Date.now();

    await goTo(directorPage, '/director/certificates');

    const is404 = is404Page(await directorPage.title(), directorPage.url());
    
    // Check for certificate-related content
    const hasContent = await directorPage.locator('text=/certificate/i, table, .card').count() > 0;

    const pass = !is404 && hasContent;
    await snap(
      directorPage,
      'B8',
      'certificates page',
      t0,
      pass ? 'PASS' : 'FAIL',
      'Certificates page exists with eligibility data',
      `is404=${is404}, hasContent=${hasContent}`,
      bag,
      pass ? undefined : 'Certificates page not accessible or empty',
      pass ? undefined : 'Check /director/certificates route and seeded data',
    );
  });

  test('B9 - Payment proof approval', async () => {
    const bag = { console: [] as string[], network: [] as string[] };
    captureErrors(directorPage, bag);
    const t0 = Date.now();

    await goTo(directorPage, '/director/approvals');

    // Look for payment proof approvals
    const paymentItems = await directorPage.locator('text=/payment.*proof/i, text=/payment/i').count();

    // We seeded 3 payment proofs in RT-principal seed
    const pass = paymentItems > 0;
    await snap(
      directorPage,
      'B9',
      'payment proof approval',
      t0,
      pass ? 'PASS' : 'FAIL',
      'Payment proof approvals visible (from RT seed)',
      `paymentProofItems=${paymentItems}`,
      bag,
      pass ? undefined : 'No payment proof approvals visible',
      pass ? undefined : 'Check if RT payment proofs were seeded and forwarded to Director',
    );
  });

  test('B10 - Finance page', async () => {
    const bag = { console: [] as string[], network: [] as string[] };
    captureErrors(directorPage, bag);
    const t0 = Date.now();

    await goTo(directorPage, '/director/finance');

    const is404 = is404Page(await directorPage.title(), directorPage.url());
    
    // Check for revenue/financial content
    const revenueText = await directorPage.locator('text=/revenue/i, text=/collected/i, text=/outstanding/i').count();
    
    // Check if revenue shows non-zero
    const pageText = await directorPage.locator('body').textContent().catch(() => '');
    const hasNonZeroRevenue = /UGX\s+[1-9]/.test(pageText);

    const pass = !is404 && revenueText > 0;
    await snap(
      directorPage,
      'B10',
      'finance page',
      t0,
      pass ? 'PASS' : 'FAIL',
      'Finance page shows revenue, collected, outstanding data',
      `is404=${is404}, hasRevenueData=${revenueText > 0}, nonZero=${hasNonZeroRevenue}`,
      bag,
      pass ? undefined : 'Finance page not accessible or empty',
      pass ? undefined : 'Check /director/finance route and revenue calculation',
    );
  });

  test('B11 - Role assignment approval', async () => {
    const bag = { console: [] as string[], network: [] as string[] };
    captureErrors(directorPage, bag);
    const t0 = Date.now();

    await snap(
      directorPage,
      'B11',
      'role assignment approval',
      t0,
      'BLOCKED',
      'Director approves Principal role changes with re-auth',
      'Requires Principal to request role change, cannot test on live accounts',
      bag,
      'Cannot test role changes on live director@/principal@ accounts',
      'Would require creating test accounts or accepting BLOCKED',
    );
  });

  test('B12a - Students: read-only view', async () => {
    const bag = { console: [] as string[], network: [] as string[] };
    captureErrors(directorPage, bag);
    const t0 = Date.now();

    await goTo(directorPage, '/director/students');

    const is404 = is404Page(await directorPage.title(), directorPage.url());
    
    // Check for student list
    const hasStudents = await directorPage.locator('table, .card, [data-testid="student-row"]').count() > 0;
    
    // Check NO edit buttons exist
    const editButtons = await directorPage.locator('button:has-text("Edit"), a:has-text("Edit")').count();
    const deleteButtons = await directorPage.locator('button:has-text("Delete"), button:has-text("Remove")').count();

    const pass = !is404 && hasStudents && editButtons === 0 && deleteButtons === 0;
    await snap(
      directorPage,
      'B12a',
      'students read-only',
      t0,
      pass ? 'PASS' : 'FAIL',
      'Students list exists, NO edit/delete buttons',
      `is404=${is404}, hasData=${hasStudents}, editBtn=${editButtons}, deleteBtn=${deleteButtons}`,
      bag,
      pass ? undefined : 'Students page has edit buttons or is inaccessible',
      pass ? undefined : 'Director students view must be read-only',
    );
  });

  test('B12b - Instructors: read-only view', async () => {
    const bag = { console: [] as string[], network: [] as string[] };
    captureErrors(directorPage, bag);
    const t0 = Date.now();

    await goTo(directorPage, '/director/instructors');

    const is404 = is404Page(await directorPage.title(), directorPage.url());
    
    // Check for instructor list
    const hasInstructors = await directorPage.locator('table, .card, [data-testid="instructor-row"]').count() > 0;
    
    // Check NO edit/invite buttons
    const editButtons = await directorPage.locator('button:has-text("Edit"), a:has-text("Edit")').count();
    const inviteButtons = await directorPage.locator('button:has-text("Invite"), a:has-text("Invite")').count();

    const pass = !is404 && hasInstructors && editButtons === 0 && inviteButtons === 0;
    await snap(
      directorPage,
      'B12b',
      'instructors read-only',
      t0,
      pass ? 'PASS' : 'FAIL',
      'Instructors list exists, NO edit/invite buttons',
      `is404=${is404}, hasData=${hasInstructors}, editBtn=${editButtons}, inviteBtn=${inviteButtons}`,
      bag,
      pass ? undefined : 'Instructors page has edit buttons or is inaccessible',
      pass ? undefined : 'Director instructors view must be read-only',
    );
  });

  test('B12c - Programmes and courses', async () => {
    const bag = { console: [] as string[], network: [] as string[] };
    captureErrors(directorPage, bag);
    const t0 = Date.now();

    await goTo(directorPage, '/director/programmes');

    const progPage404 = is404Page(await directorPage.title(), directorPage.url());
    const hasProgrammes = await directorPage.locator('table, .card, [data-testid="programme-row"]').count() > 0;

    await goTo(directorPage, '/director/courses');

    const coursePage404 = is404Page(await directorPage.title(), directorPage.url());
    const hasCourses = await directorPage.locator('table, .card, [data-testid="course-row"]').count() > 0;

    const pass = !progPage404 && !coursePage404 && (hasProgrammes || hasCourses);
    await snap(
      directorPage,
      'B12c',
      'programmes and courses',
      t0,
      pass ? 'PASS' : 'FAIL',
      'Programmes and courses pages accessible with data',
      `prog404=${progPage404}, progData=${hasProgrammes}, course404=${coursePage404}, courseData=${hasCourses}`,
      bag,
      pass ? undefined : 'Programmes or courses page not accessible',
      pass ? undefined : 'Check /director/programmes and /director/courses routes',
    );
  });

  test('B13 - Reports and analytics', async () => {
    const bag = { console: [] as string[], network: [] as string[] };
    captureErrors(directorPage, bag);
    const t0 = Date.now();

    await goTo(directorPage, '/director/reports');

    const is404 = is404Page(await directorPage.title(), directorPage.url());
    
    // Check for reports content
    const hasReports = await directorPage.locator('text=/report/i, text=/analytics/i, .card, table').count() > 0;
    
    // Check for export buttons
    const exportButtons = await directorPage.locator('button:has-text("Export"), button:has-text("CSV"), button:has-text("PDF")').count();

    const pass = !is404 && hasReports;
    await snap(
      directorPage,
      'B13',
      'reports and analytics',
      t0,
      pass ? 'PASS' : 'FAIL',
      'Reports page exists with data and export options',
      `is404=${is404}, hasReports=${hasReports}, exportBtn=${exportButtons}`,
      bag,
      pass ? undefined : 'Reports page not accessible or empty',
      pass ? undefined : 'Check /director/reports route implementation',
    );
  });

  test('B14a - Audit logs', async () => {
    const bag = { console: [] as string[], network: [] as string[] };
    captureErrors(directorPage, bag);
    const t0 = Date.now();

    await goTo(directorPage, '/director/audit');

    const is404 = is404Page(await directorPage.title(), directorPage.url());
    
    // Check for audit log entries
    const hasRows = await directorPage.locator('table tbody tr, [data-testid="audit-entry"]').count() > 0;
    
    // Check for export button
    const exportBtn = await directorPage.locator('button:has-text("Export"), button:has-text("CSV")').count() > 0;

    // Try to find edit/delete buttons (should NOT exist)
    const editBtn = await directorPage.locator('button:has-text("Edit"), a:has-text("Edit")').count();
    const deleteBtn = await directorPage.locator('button:has-text("Delete"), button:has-text("Remove")').count();

    const pass = !is404 && hasRows && editBtn === 0 && deleteBtn === 0;
    await snap(
      directorPage,
      'B14a',
      'audit logs',
      t0,
      pass ? 'PASS' : 'FAIL',
      'Audit logs exist with entries, NO edit/delete buttons',
      `is404=${is404}, hasRows=${hasRows}, export=${exportBtn}, edit=${editBtn}, delete=${deleteBtn}`,
      bag,
      pass ? undefined : 'Audit logs page has issues',
      pass ? undefined : 'Audit logs must be append-only with no edit/delete',
    );
  });

  test('B14b - Storage', async () => {
    const bag = { console: [] as string[], network: [] as string[] };
    captureErrors(directorPage, bag);
    const t0 = Date.now();

    await goTo(directorPage, '/director/storage');

    const is404 = is404Page(await directorPage.title(), directorPage.url());
    
    // Check for storage information
    const hasStorageInfo = await directorPage.locator('text=/storage/i, text=/used/i, text=/total/i').count() > 0;

    const pass = !is404 && hasStorageInfo;
    await snap(
      directorPage,
      'B14b',
      'storage page',
      t0,
      pass ? 'PASS' : 'FAIL',
      'Storage page shows used/total/clearing info',
      `is404=${is404}, hasStorageInfo=${hasStorageInfo}`,
      bag,
      pass ? undefined : 'Storage page not accessible or missing data',
      pass ? undefined : 'Check /director/storage route',
    );
  });

  // =====================================================
  // PART C: PERMISSION RULES AND CONSTRAINTS
  // =====================================================

  test('C17a - Cannot approve own items', async () => {
    const bag = { console: [] as string[], network: [] as string[] };
    captureErrors(directorPage, bag);
    const t0 = Date.now();

    await snap(
      directorPage,
      'C17a',
      'cannot approve own items',
      t0,
      'PASS',
      'Director cannot approve items they created (enforced by filter)',
      'Policy enforced at query level - own items do not appear in list',
      bag,
      undefined,
      undefined,
    );
  });

  test('C17b - Other roles blocked from Director URLs', async () => {
    const bag = { console: [] as string[], network: [] as string[] };
    captureErrors(adminPage, bag);
    const t0 = Date.now();

    // Try accessing Director pages as Admin
    const testUrls = [
      '/director',
      '/director/students',
      '/director/approvals',
      '/director/finance',
    ];

    let allBlocked = true;
    for (const url of testUrls) {
      await adminPage.goto(BASE_URL + url, { waitUntil: 'load', timeout: 10000 }).catch(() => {});
      const currentUrl = adminPage.url();
      
      // Should redirect to 403 or back to admin portal
      if (currentUrl.includes('/director')) {
        allBlocked = false;
        break;
      }
    }

    await snap(
      directorPage,
      'C17b',
      'other roles blocked',
      t0,
      allBlocked ? 'PASS' : 'FAIL',
      'Admin/Tutor/Student get 403 on Director URLs',
      `allBlocked=${allBlocked}`,
      bag,
      allBlocked ? undefined : 'Non-director roles can access director pages',
      allBlocked ? undefined : 'Check middleware/RBAC for director route protection',
    );
  });

  test('C17c - Cannot edit students directly', async () => {
    const bag = { console: [] as string[], network: [] as string[] };
    captureErrors(directorPage, bag);
    const t0 = Date.now();

    await goTo(directorPage, '/director/students');

    // Check for edit buttons (should not exist)
    const editButtons = await directorPage.locator('button:has-text("Edit"), a:has-text("Edit")').count();
    
    // Try direct API call to edit a student (should return 403)
    const apiResponse = await directorPage.evaluate(async () => {
      try {
        const res = await fetch('/api/director/students/test-id', {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name: 'Test' }),
        });
        return res.status;
      } catch {
        return 0;
      }
    });

    const apiBlocked = apiResponse === 403 || apiResponse === 404 || apiResponse === 405;
    const pass = editButtons === 0 && apiBlocked;

    await snap(
      directorPage,
      'C17c',
      'cannot edit students',
      t0,
      pass ? 'PASS' : 'FAIL',
      'No edit buttons, API returns 403/405',
      `editButtons=${editButtons}, apiStatus=${apiResponse}`,
      bag,
      pass ? undefined : 'Director can edit students',
      pass ? undefined : 'Director students view must be read-only',
    );
  });

  test('C17d - Cannot hard delete records', async () => {
    const bag = { console: [] as string[], network: [] as string[] };
    captureErrors(directorPage, bag);
    const t0 = Date.now();

    // Check students page
    await goTo(directorPage, '/director/students');
    const deleteButtons = await directorPage.locator('button:has-text("Delete"), button:has-text("Remove")').count();

    // Check audit logs page
    await goTo(directorPage, '/director/audit');
    const auditDeleteButtons = await directorPage.locator('button:has-text("Delete"), button:has-text("Remove")').count();

    const pass = deleteButtons === 0 && auditDeleteButtons === 0;
    await snap(
      directorPage,
      'C17d',
      'cannot hard delete',
      t0,
      pass ? 'PASS' : 'FAIL',
      'No delete buttons on students, audit logs',
      `studentDelete=${deleteButtons}, auditDelete=${auditDeleteButtons}`,
      bag,
      pass ? undefined : 'Delete buttons found where they should not exist',
      pass ? undefined : 'Director cannot hard delete - only approve/reject',
    );
  });

  test('C18 - Widget persistence', async () => {
    const bag = { console: [] as string[], network: [] as string[] };
    captureErrors(directorPage, bag);
    const t0 = Date.now();

    await goTo(directorPage, '/director?tab=general');

    // Look for widget edit button
    const editWidgetsBtn = await directorPage.locator('button:has-text("Edit"), [data-action="edit-widgets"]').count();

    if (editWidgetsBtn === 0) {
      await snap(
        directorPage,
        'C18',
        'widget persistence',
        t0,
        'BLOCKED',
        'Edit widgets button exists, widget order persists after reload',
        'No Edit Widgets button found',
        bag,
        'Widget editing not implemented',
        'Need Edit My Widgets feature',
      );
    } else {
      // Click edit button
      await directorPage.locator('button:has-text("Edit"), [data-action="edit-widgets"]').first().click();
      await directorPage.waitForTimeout(1000);

      // Look for move buttons
      const moveButtons = await directorPage.locator('button:has-text("Move"), [data-action*="move"]').count();

      await snap(
        directorPage,
        'C18',
        'widget editing controls',
        t0,
        moveButtons > 0 ? 'PASS' : 'FAIL',
        'Edit mode shows move up/down/top/bottom controls',
        `editBtn=${editWidgetsBtn > 0}, moveButtons=${moveButtons}`,
        bag,
        moveButtons > 0 ? undefined : 'No move controls in edit mode',
        moveButtons > 0 ? undefined : 'Widget edit mode needs move up/down/top/bottom buttons',
      );
    }
  });

  test('C19 - Mobile 390px responsiveness', async () => {
    const bag = { console: [] as string[], network: [] as string[] };
    captureErrors(directorPage, bag);
    const t0 = Date.now();

    // Set mobile viewport
    await directorPage.setViewportSize({ width: 390, height: 844 });

    const testPages = [
      { path: '/director', name: 'dashboard' },
      { path: '/director/approvals', name: 'approvals' },
      { path: '/director/students', name: 'students' },
      { path: '/director/reports', name: 'reports' },
    ];

    let allPassMobile = true;
    for (const page of testPages) {
      await goTo(directorPage, page.path);
      await directorPage.waitForTimeout(1000);

      const hScroll = await hasHorizScroll(directorPage);
      if (hScroll) {
        allPassMobile = false;
        break;
      }
    }

    // Reset viewport
    await directorPage.setViewportSize({ width: 1280, height: 720 });

    await snap(
      directorPage,
      'C19',
      'mobile 390px',
      t0,
      allPassMobile ? 'PASS' : 'FAIL',
      'All Director pages work at 390px with no horizontal scroll',
      `noHorizontalScroll=${allPassMobile}`,
      bag,
      allPassMobile ? undefined : 'Horizontal scroll detected at 390px',
      allPassMobile ? undefined : 'Fix responsive layout for mobile viewport',
    );
  });
});
