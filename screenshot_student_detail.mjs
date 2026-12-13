import { chromium } from 'playwright';

(async () => {
  const browser = await chromium.launch();
  const context = await browser.newContext();
  const page = await context.newPage();
  
  console.log('Navigating to login page...');
  await page.goto('http://localhost:3000/login', { waitUntil: 'networkidle' });
  await page.waitForTimeout(2000);
  
  console.log('Logging in as admin...');
  await page.fill('input[type="email"]', 'admin@mtc.ac.ug');
  await page.fill('input[type="password"]', 'Admin@2026');
  
  await Promise.all([
    page.waitForNavigation({ timeout: 10000 }),
    page.click('button[type="submit"]:has-text("Sign in")')
  ]);
  
  console.log('Current URL after login:', page.url());
  await page.waitForTimeout(3000);
  
  console.log('Navigating to students page...');
  await page.goto('http://localhost:3000/admin/students', { 
    waitUntil: 'networkidle',
    timeout: 30000 
  });
  
  await page.waitForTimeout(2000);
  await page.screenshot({ 
    path: 'admin_students_list.png',
    fullPage: true
  });
  console.log('✓ Students list screenshot saved');
  
  // Click on first student
  console.log('Clicking on first student...');
  await page.click('a:has-text("View")');
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(2000);
  
  console.log('Current URL:', page.url());
  await page.screenshot({ 
    path: 'admin_student_detail.png',
    fullPage: true
  });
  console.log('✓ Student detail screenshot saved');
  
  await browser.close();
  console.log('\n✅ Screenshots captured!');
})();
