/**
 * Sequential Load Test for MTC System  
 * Tests users one at a time to establish baseline performance
 */

import { chromium, type Browser, type Page } from '@playwright/test';

const BASE_URL = 'http://localhost:3000';

interface User {
  email: string;
  password: string;
  role: string;
  pages: Array<{ path: string; name: string }>;
}

const USERS: Record<string, User> = {
  director: {
    email: 'director@mtc.ac.ug',
    password: 'Director@2026',
    role: 'DIRECTOR',
    pages: [
      { path: '/director', name: 'Dashboard' },
      { path: '/director/students', name: 'Students' },
    ],
  },
  admin: {
    email: 'admin@mtc.ac.ug',
    password: 'Admin@2026',
    role: 'ADMIN',
    pages: [
      { path: '/admin', name: 'Dashboard' },
      { path: '/admin/students', name: 'Students' },
    ],
  },
  tutor: {
    email: 'tutor@mtc.ac.ug',
    password: 'Joelm@2026',
    role: 'TUTOR',
    pages: [
      { path: '/tutor', name: 'Dashboard' },
      { path: '/tutor/students', name: 'Students' },
    ],
  },
  student1: {
    email: 'student1@mtc.ac.ug',
    password: 'Default@2026',
    role: 'STUDENT',
    pages: [
      { path: '/dashboard', name: 'Dashboard' },
      { path: '/dashboard/profile', name: 'Profile' },
    ],
  },
};

// Colors for console output
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m',
};

function log(color: string, label: string, message: string) {
  console.log(`${color}${colors.bright}[${label}]${colors.reset} ${message}`);
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function login(page: Page, email: string, password: string): Promise<void> {
  log(colors.cyan, 'LOGIN', `Navigating to ${BASE_URL}/login`);
  await page.goto(`${BASE_URL}/login`, { waitUntil: 'networkidle', timeout: 60000 });
  
  log(colors.cyan, 'LOGIN', 'Filling email/password...');
  await page.fill('input[name="identifier"]', email);
  await page.fill('input[name="password"]', password);
  
  log(colors.cyan, 'LOGIN', 'Clicking submit...');
  await page.click('button[type="submit"]');
  
  // Wait for navigation after login
  log(colors.cyan, 'LOGIN', 'Waiting for redirect...');
  await page.waitForURL((url) => !url.pathname.includes('/login'), { timeout: 30000 });
}

async function simulateUser(
  browser: Browser,
  userKey: string,
  userData: User
): Promise<{ success: boolean; duration: number; user: string; pagesVisited: number; error?: string }> {
  const startTime = Date.now();
  let pagesVisited = 0;
  
  const context = await browser.newContext();
  const page = await context.newPage();
  
  try {
    log(colors.cyan, userKey.toUpperCase(), `Logging in as ${userData.email}...`);
    
    await login(page, userData.email, userData.password);
    log(colors.green, userKey.toUpperCase(), '✓ Login successful');
    
    await sleep(500);
    
    // Visit all role-specific pages
    for (const pageInfo of userData.pages) {
      try {
        log(colors.cyan, userKey.toUpperCase(), `Visiting ${pageInfo.path}...`);
        const response = await page.goto(`${BASE_URL}${pageInfo.path}`, {
          waitUntil: 'networkidle',
          timeout: 30000,
        });
        
        if (response && response.status() >= 200 && response.status() < 400) {
          log(colors.green, userKey.toUpperCase(), `✓ ${pageInfo.name}: ${response.status()}`);
          pagesVisited++;
        } else {
          log(colors.red, userKey.toUpperCase(), `✗ ${pageInfo.name}: ${response?.status() || 'timeout'}`);
        }
        
        await sleep(1000);
      } catch (error) {
        log(colors.red, userKey.toUpperCase(), `✗ ${pageInfo.name}: ${(error as Error).message}`);
      }
    }
    
    const duration = Date.now() - startTime;
    
    if (pagesVisited === userData.pages.length) {
      log(colors.green, userKey.toUpperCase(), `✅ Completed all actions (${pagesVisited}/${userData.pages.length} pages) in ${duration}ms`);
      return { success: true, duration, user: userKey, pagesVisited };
    } else {
      log(colors.yellow, userKey.toUpperCase(), `⚠️  Partial success (${pagesVisited}/${userData.pages.length} pages) in ${duration}ms`);
      return { success: false, duration, user: userKey, pagesVisited };
    }
  } catch (error) {
    const duration = Date.now() - startTime;
    const errorMessage = (error as Error).message;
    log(colors.red, userKey.toUpperCase(), `❌ Failed: ${errorMessage}`);
    return { success: false, duration, user: userKey, pagesVisited, error: errorMessage };
  } finally {
    await context.close();
  }
}

async function runLoadTest() {
  console.log('\n' + '='.repeat(80));
  console.log(colors.bright + colors.cyan + 'MTC SYSTEM SEQUENTIAL TEST' + colors.reset);
  console.log('='.repeat(80) + '\n');
  
  console.log(`Testing ${Object.keys(USERS).length} users sequentially...`);
  console.log(`Server: ${BASE_URL}\n`);
  
  const startTime = Date.now();
  
  // Launch browser
  const browser = await chromium.launch({ headless: false }); // visible for debugging
  
  const results = [];
  
  try {
    // Run users sequentially
    for (const [key, userData] of Object.entries(USERS)) {
      const result = await simulateUser(browser, key, userData);
      results.push(result);
      await sleep(2000); // pause between users
    }
    
    const totalDuration = Date.now() - startTime;
    
    // Print summary
    console.log('\n' + '='.repeat(80));
    console.log(colors.bright + colors.cyan + 'TEST RESULTS' + colors.reset);
    console.log('='.repeat(80) + '\n');
    
    const successful = results.filter((r) => r.success);
    const failed = results.filter((r) => !r.success);
    
    console.log(`${colors.green}✅ Successful: ${successful.length}/${results.length}${colors.reset}`);
    console.log(`${colors.red}❌ Failed/Partial: ${failed.length}/${results.length}${colors.reset}`);
    console.log(`${colors.yellow}⏱️  Total Duration: ${totalDuration}ms${colors.reset}`);
    console.log(
      `${colors.yellow}⏱️  Average User Duration: ${Math.round(
        results.reduce((sum, r) => sum + r.duration, 0) / results.length
      )}ms${colors.reset}`
    );
    
    console.log(`\n${colors.cyan}Individual Results:${colors.reset}`);
    results.forEach((r) => {
      const userData = USERS[r.user];
      const pagesTotal = userData.pages.length;
      const statusIcon = r.pagesVisited === pagesTotal ? '✅' : '⚠️';
      console.log(`  ${statusIcon} ${r.user.toUpperCase()}: ${r.pagesVisited}/${pagesTotal} pages in ${r.duration}ms`);
    });
    
    if (failed.length > 0) {
      console.log(`\n${colors.red}Failed/Partial Users:${colors.reset}`);
      failed.forEach((r) => {
        console.log(`  - ${r.user}: ${r.error || 'Some pages failed'}`);
      });
    }
    
    console.log('\n' + '='.repeat(80) + '\n');
  } finally {
    await browser.close();
  }
}

// Run the test
runLoadTest().catch((error) => {
  console.error(`${colors.red}Fatal error: ${error.message}${colors.reset}`);
  process.exit(1);
});
