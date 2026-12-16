import { chromium } from '@playwright/test';

async function screenshotTutorTimetable() {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    viewport: { width: 1920, height: 1080 }
  });
  const page = await context.newPage();

  try {
    // Navigate to login
    await page.goto('https://www.mtc.ac.ug/auth/signin');
    await page.waitForLoadState('networkidle');

    // Login as tutor (you'll need to provide real credentials)
    console.log('⚠️  Please provide tutor login credentials');
    console.log('Using placeholder - update if needed');
    await page.locator('input[type="email"]').fill('tutor@example.com');
    await page.locator('input[type="password"]').fill('password');
    await page.locator('button[type="submit"]:has-text("Sign in")').click();
    
    // Wait for navigation to tutor dashboard
    await page.waitForURL(/\/tutor/, { timeout: 30000 });
    await page.waitForLoadState('networkidle');

    // Navigate to timetable page
    await page.goto('https://www.mtc.ac.ug/tutor/timetable');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(2000); // Wait for any animations

    // Take screenshot
    await page.screenshot({ 
      path: 'tutor-timetable-BEFORE.png',
      fullPage: true 
    });

    console.log('✅ Screenshot saved: tutor-timetable-BEFORE.png');
  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await browser.close();
  }
}

screenshotTutorTimetable();
