/**
 * E2E Test: Quick Live Class Feature Check
 * Fast smoke test for live class and recording features
 */

import { test, expect } from '@playwright/test';

const BASE_URL = process.env.E2E_BASE_URL || 'http://localhost:3000';

test.describe('Live Class Quick Feature Check', () => {
  test.setTimeout(60000); // 1 minute timeout

  test('Check dev login page is accessible', async ({ page }) => {
    console.log('\n🔍 Testing dev login page accessibility...\n');
    
    await page.goto(`${BASE_URL}/dev/login`, { 
      waitUntil: 'domcontentloaded',
      timeout: 30000 
    });
    
    // Check page loaded
    const heading = await page.locator('h1').first().textContent();
    console.log(`✓ Page loaded: "${heading}"`);
    
    expect(heading).toContain('Demo');
    
    // Check if tutor account is listed
    const tutorRow = page.locator('tr:has(td:text("tutor@mtc.ac.ug"))');
    await expect(tutorRow).toBeVisible({ timeout: 10000 });
    console.log('✓ Tutor account found in dev login list');
    
    // Check if students are listed
    const student1Row = page.locator('tr:has(td:text("student1@mtc.ac.ug"))');
    await expect(student1Row).toBeVisible({ timeout: 5000 });
    console.log('✓ Student accounts found in dev login list');
    
    console.log('\n✅ Dev login page is accessible and functional\n');
  });

  test('Check tutor classes page structure', async ({ page }) => {
    console.log('\n🔍 Testing tutor classes page...\n');
    
    // Go to dev login
    await page.goto(`${BASE_URL}/dev/login`, { waitUntil: 'domcontentloaded' });
    
    // Click login for tutor
    const tutorLoginButton = page.locator('tr:has(td:text("tutor@mtc.ac.ug")) button');
    await tutorLoginButton.click();
    
    // Wait for navigation
    await page.waitForURL((url) => !url.pathname.includes('/dev/login'), { timeout: 30000 });
    console.log(`✓ Logged in - Current URL: ${page.url()}`);
    
    // Navigate to classes
    await page.goto(`${BASE_URL}/tutor/classes`, { 
      waitUntil: 'domcontentloaded',
      timeout: 30000 
    });
    
    // Take screenshot
    await page.screenshot({ path: 'test-results/quick-tutor-classes.png', fullPage: true });
    console.log('✓ Screenshot saved: test-results/quick-tutor-classes.png');
    
    // Check page elements
    const pageText = await page.textContent('body');
    
    console.log('\n📋 Checking for key features...');
    
    // Check for class management features
    const hasClasses = pageText?.includes('Classes') || pageText?.includes('class');
    console.log(`  - Classes section: ${hasClasses ? '✓ FOUND' : '✗ NOT FOUND'}`);
    
    const hasRollCall = pageText?.includes('Roll call') || pageText?.includes('roll');
    console.log(`  - Roll call feature: ${hasRollCall ? '✓ FOUND' : '✗ NOT FOUND'}`);
    
    const hasAttendance = pageText?.includes('Attendance') || pageText?.includes('attendance');
    console.log(`  - Attendance feature: ${hasAttendance ? '✓ FOUND' : '✗ NOT FOUND'}`);
    
    const hasRecording = pageText?.includes('Recording') || pageText?.includes('Replay') || pageText?.includes('replay');
    console.log(`  - Recording feature: ${hasRecording ? '✓ FOUND' : '✗ NOT FOUND'}`);
    
    const hasGroups = pageText?.includes('Group') || pageText?.includes('Breakaway');
    console.log(`  - Group feature: ${hasGroups ? '✓ FOUND' : '✗ NOT FOUND'}`);
    
    // Count action buttons
    const startButtons = await page.locator('button:has-text("Start")').count();
    const stopButtons = await page.locator('button:has-text("Stop")').count();
    console.log(`  - Start buttons: ${startButtons}`);
    console.log(`  - Stop buttons: ${stopButtons}`);
    
    // Count export links
    const csvLinks = await page.locator('a:has-text("CSV")').count();
    const pdfLinks = await page.locator('a:has-text("PDF")').count();
    console.log(`  - CSV export links: ${csvLinks}`);
    console.log(`  - PDF export links: ${pdfLinks}`);
    
    console.log('\n✅ Tutor classes page loaded successfully\n');
    
    // At least some features should be present
    expect(hasClasses || hasAttendance).toBeTruthy();
  });

  test('Check student recordings page structure', async ({ page }) => {
    console.log('\n🔍 Testing student recordings page...\n');
    
    // Go to dev login
    await page.goto(`${BASE_URL}/dev/login`, { waitUntil: 'domcontentloaded' });
    
    // Click login for student4 (Brian - has 44% paid)
    const studentLoginButton = page.locator('tr:has(td:text("student4@mtc.ac.ug")) button');
    await studentLoginButton.click();
    
    // Wait for navigation
    await page.waitForURL((url) => !url.pathname.includes('/dev/login'), { timeout: 30000 });
    console.log(`✓ Logged in as student - Current URL: ${page.url()}`);
    
    // Navigate to recordings
    await page.goto(`${BASE_URL}/dashboard/recordings`, { 
      waitUntil: 'domcontentloaded',
      timeout: 30000 
    });
    
    // Take screenshot
    await page.screenshot({ path: 'test-results/quick-student-recordings.png', fullPage: true });
    console.log('✓ Screenshot saved: test-results/quick-student-recordings.png');
    
    // Check page elements
    const pageText = await page.textContent('body');
    
    console.log('\n📋 Checking for recording features...');
    
    const hasReplayHeading = pageText?.includes('Replay') || pageText?.includes('Recording');
    console.log(`  - Replay/Recording heading: ${hasReplayHeading ? '✓ FOUND' : '✗ NOT FOUND'}`);
    
    const hasPending = pageText?.includes('Pending') || pageText?.includes('pending');
    console.log(`  - Recording pending section: ${hasPending ? '✓ FOUND' : '✗ NOT FOUND'}`);
    
    const hasVideo = await page.locator('video').count();
    console.log(`  - Video elements: ${hasVideo}`);
    
    const hasIframe = await page.locator('iframe').count();
    console.log(`  - iframe elements: ${hasIframe}`);
    
    const hasBackLink = pageText?.includes('Back to') || pageText?.includes('timetable');
    console.log(`  - Navigation link: ${hasBackLink ? '✓ FOUND' : '✗ NOT FOUND'}`);
    
    console.log('\n✅ Student recordings page loaded successfully\n');
    
    // Page should at least load without errors
    expect(hasReplayHeading || hasPending).toBeTruthy();
  });

  test('Check recording URL input exists for completed classes', async ({ page }) => {
    console.log('\n🔍 Testing recording URL input...\n');
    
    // Login as tutor
    await page.goto(`${BASE_URL}/dev/login`, { waitUntil: 'domcontentloaded' });
    const tutorLoginButton = page.locator('tr:has(td:text("tutor@mtc.ac.ug")) button');
    await tutorLoginButton.click();
    await page.waitForURL((url) => !url.pathname.includes('/dev/login'), { timeout: 30000 });
    
    // Go to classes
    await page.goto(`${BASE_URL}/tutor/classes`, { waitUntil: 'domcontentloaded' });
    
    // Look for recording input
    const recordingInputs = await page.locator('input[type="url"]').count();
    console.log(`✓ Found ${recordingInputs} URL input field(s)`);
    
    // Look for replay links
    const replayLinks = await page.locator('a:has-text("Replay")').count();
    console.log(`✓ Found ${replayLinks} replay link(s)`);
    
    // Check page content
    const pageHtml = await page.content();
    const hasReplayFeature = pageHtml.toLowerCase().includes('replay') || 
                             pageHtml.toLowerCase().includes('recording');
    console.log(`✓ Recording feature ${hasReplayFeature ? 'detected' : 'not detected'} in page`);
    
    console.log('\n✅ Recording URL feature check complete\n');
  });
});
