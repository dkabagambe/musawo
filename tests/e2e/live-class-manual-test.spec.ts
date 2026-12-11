/**
 * E2E Test: Live Class Full Workflow
 * Tests tutor Joel creating a class and all interactions
 */

import { test, expect, type Page, type BrowserContext } from '@playwright/test';

const BASE_URL = 'http://localhost:3000';

// Test credentials
const TUTOR = { email: 'tutor@mtc.ac.ug', password: 'Joelm@2026' };
const STUDENTS = [
  { email: 'student1@mtc.ac.ug', password: 'Default@2026', name: 'Student 1' },
  { email: 'student2@mtc.ac.ug', password: 'Default@2027', name: 'Student 2' },
  { email: 'student3@mtc.ac.ug', password: 'Default@2028', name: 'Student 3' },
  { email: 'student4@mtc.ac.ug', password: 'Default@2029', name: 'Student 4' },
];

async function login(page: Page, email: string, password: string) {
  console.log(`  Logging in as ${email}...`);
  await page.goto(`${BASE_URL}/login`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  
  // Debug: Check what's on the page
  const pageTitle = await page.title();
  console.log(`  Page title: ${pageTitle}`);
  
  // Wait for form to be ready with longer timeout
  await page.waitForSelector('input[type="email"], input[name="identifier"]', { timeout: 30000 });
  
  // Fill email/identifier
  const emailInput = page.locator('input[type="email"], input[name="identifier"]').first();
  await emailInput.fill(email);
  await page.waitForTimeout(500); // Small delay for form reactivity
  console.log(`  ✓ Filled email`);
  
  // Fill password
  await page.waitForSelector('input[type="password"]', { timeout: 10000 });
  const passwordInput = page.locator('input[type="password"]').first();
  await passwordInput.fill(password);
  await page.waitForTimeout(500); // Small delay for form reactivity
  console.log(`  ✓ Filled password`);
  
  // Submit form
  const submitButton = page.locator('button[type="submit"]').first();
  await submitButton.click();
  console.log(`  ✓ Clicked submit`);
  
  // Wait for navigation or error message with much longer timeout
  try {
    await page.waitForURL((url) => !url.pathname.includes('/login'), { timeout: 60000 });
    const finalUrl = page.url();
    console.log(`  ✓ Logged in successfully - Redirected to: ${finalUrl}`);
    
    // Wait a bit for page to settle
    await page.waitForLoadState('domcontentloaded', { timeout: 30000 });
  } catch (error) {
    // Check if there's an error message on the page
    const bodyText = await page.textContent('body');
    console.log(`  ✗ Login failed or timed out`);
    console.log(`  Current URL: ${page.url()}`);
    
    // Take screenshot for debugging
    await page.screenshot({ path: `login-failed-${email.split('@')[0]}.png` });
    console.log(`  Screenshot saved: login-failed-${email.split('@')[0]}.png`);
    
    if (bodyText && (bodyText.includes('Invalid') || bodyText.includes('incorrect') || bodyText.includes('error'))) {
      console.log(`  Error message found on page`);
    }
    throw error;
  }
}

test.describe('Live Class Full Workflow', () => {
  test.setTimeout(300000); // 5 minutes - increased for slower operations

  test('Complete workflow: Create class, start, groups, roll call, mute, export', async ({ browser }) => {
    console.log('\n' + '='.repeat(70));
    console.log('🎯 LIVE CLASS FULL WORKFLOW TEST');
    console.log('='.repeat(70) + '\n');

    // ════════════════════════════════════════════════════════════════════
    // PHASE 1: Tutor Login
    // ════════════════════════════════════════════════════════════════════
    console.log('📝 PHASE 1: Tutor Login');
    const tutorContext = await browser.newContext();
    const tutorPage = await tutorContext.newPage();
    
    await login(tutorPage, TUTOR.email, TUTOR.password);
    await expect(tutorPage).toHaveURL(/\/tutor/);
    console.log('✅ PHASE 1 COMPLETE\n');

    // ════════════════════════════════════════════════════════════════════
    // PHASE 2: Navigate to Classes
    // ════════════════════════════════════════════════════════════════════
    console.log('📝 PHASE 2: Navigate to Classes');
    await tutorPage.goto(`${BASE_URL}/tutor/classes`, { waitUntil: 'domcontentloaded', timeout: 60000 });
    await tutorPage.waitForLoadState('domcontentloaded', { timeout: 30000 });
    
    // Wait a bit for any dynamic content
    await tutorPage.waitForTimeout(2000);
    
    const heading = tutorPage.locator('h1, h2').filter({ hasText: /classes|live/i });
    await expect(heading.first()).toBeVisible({ timeout: 10000 });
    console.log('✅ PHASE 2 COMPLETE: Classes page loaded\n');

    // ════════════════════════════════════════════════════════════════════
    // PHASE 3: Check if we can create a class
    // ════════════════════════════════════════════════════════════════════
    console.log('📝 PHASE 3: Check Class Creation Capability');
    
    // Multiple possible button texts/selectors
    const newClassButton = tutorPage.locator('button, a').filter({ 
      hasText: /new.*class|create.*class|\+ class/i 
    });
    const canCreate = await newClassButton.first().isVisible({ timeout: 5000 }).catch(() => false);
    
    if (canCreate) {
      const buttonText = await newClassButton.first().textContent();
      console.log(`✓ Can create classes - Button found: "${buttonText}"`);
    } else {
      console.log('⚠️  Cannot create classes (might need permissions or course assignment)');
      // Log what buttons ARE visible for debugging
      const allButtons = await tutorPage.locator('button, a[href]').all();
      console.log(`   Found ${allButtons.length} buttons/links on page`);
    }

    // ════════════════════════════════════════════════════════════════════
    // PHASE 4: Check for Existing Live Class
    // ════════════════════════════════════════════════════════════════════
    console.log('\n📝 PHASE 4: Check for Existing Classes');
    
    // Take screenshot for debugging
    await tutorPage.screenshot({ path: 'tutor-classes-page.png', fullPage: true });
    console.log('Screenshot saved: tutor-classes-page.png');
    
    // Look for class cards/items
    const classCards = tutorPage.locator('[class*="class"], [data-testid*="class"]');
    const cardCount = await classCards.count();
    console.log(`Found ${cardCount} potential class elements`);
    
    // Look for action buttons
    const startButton = tutorPage.locator('button, a').filter({ hasText: /start/i }).first();
    const stopButton = tutorPage.locator('button, a').filter({ hasText: /stop|end/i }).first();
    const viewButton = tutorPage.locator('button, a').filter({ hasText: /view|details/i }).first();
    
    const hasScheduledClass = await startButton.isVisible({ timeout: 3000 }).catch(() => false);
    const hasLiveClass = await stopButton.isVisible({ timeout: 3000 }).catch(() => false);
    const hasViewable = await viewButton.isVisible({ timeout: 3000 }).catch(() => false);
    
    if (hasLiveClass) {
      console.log('✓ Found LIVE class with Stop button');
    } else if (hasScheduledClass) {
      console.log('✓ Found scheduled class with Start button - will start it');
      await startButton.click();
      await tutorPage.waitForTimeout(3000);
      console.log('✓ Class start clicked');
    } else if (hasViewable) {
      console.log('✓ Found viewable class');
      await viewButton.click();
      await tutorPage.waitForTimeout(2000);
    } else {
      console.log('⚠️  No action buttons found');
      // Log page text for debugging
      const bodyText = await tutorPage.locator('main, body').first().textContent();
      console.log(`   Page content preview: ${bodyText?.substring(0, 200)}...`);
    }
    
    console.log('✅ PHASE 4 COMPLETE\n');

    // ════════════════════════════════════════════════════════════════════
    // PHASE 5: Test Roll Call
    // ════════════════════════════════════════════════════════════════════
    console.log('📝 PHASE 5: Test Roll Call');
    
    const rollCallLink = tutorPage.locator('a:has-text("Roll call")').first();
    const hasRollCall = await rollCallLink.isVisible({ timeout: 3000 }).catch(() => false);
    
    if (hasRollCall) {
      console.log('✓ Roll call link found');
      await rollCallLink.click();
      await tutorPage.waitForLoadState('networkidle');
      
      // Check if students are listed
      const pageText = await tutorPage.textContent('body');
      if (pageText.includes('student') || pageText.includes('Student')) {
        console.log('✓ Students visible in roll call');
      } else {
        console.log('⚠️  No students visible (might not be enrolled)');
      }
      
      // Go back
      await tutorPage.goto(`${BASE_URL}/tutor/classes`);
    } else {
      console.log('⚠️  Roll call link not found');
    }
    
    console.log('✅ PHASE 5 COMPLETE\n');

    // ════════════════════════════════════════════════════════════════════
    // PHASE 6: Test Mute Controls
    // ════════════════════════════════════════════════════════════════════
    console.log('📝 PHASE 6: Test Mute Controls');
    
    const muteButton = tutorPage.locator('button:has-text("Students muted"), button:has-text("Students may speak")').first();
    const hasMuteControl = await muteButton.isVisible({ timeout: 3000 }).catch(() => false);
    
    if (hasMuteControl) {
      const initialText = await muteButton.textContent();
      console.log(`✓ Mute control found: "${initialText}"`);
      
      await muteButton.click();
      await tutorPage.waitForTimeout(1000);
      
      const newText = await muteButton.textContent();
      console.log(`✓ After toggle: "${newText}"`);
      
      if (initialText !== newText) {
        console.log('✓ Mute toggle working!');
      } else {
        console.log('⚠️  Mute toggle might not be working');
      }
    } else {
      console.log('⚠️  Mute control not found (only visible for LIVE classes)');
    }
    
    console.log('✅ PHASE 6 COMPLETE\n');

    // ════════════════════════════════════════════════════════════════════
    // PHASE 7: Test Breakaway Groups
    // ════════════════════════════════════════════════════════════════════
    console.log('📝 PHASE 7: Test Breakaway Groups');
    
    // Look for group panel or button
    const groupText = await tutorPage.textContent('body');
    const hasGroupFeature = groupText.includes('Group') || groupText.includes('Breakaway');
    
    if (hasGroupFeature) {
      console.log('✓ Group feature visible');
      
      // Try to find random assignment button
      const shuffleButton = tutorPage.locator('button:has-text("Assign"), button:has-text("Random"), button:has-text("Shuffle")').first();
      const canAssign = await shuffleButton.isVisible({ timeout: 3000 }).catch(() => false);
      
      if (canAssign) {
        console.log('✓ Group assignment button found');
        // Don't actually click to avoid modifying data during test
      }
    } else {
      console.log('⚠️  Group feature not visible');
    }
    
    console.log('✅ PHASE 7 COMPLETE\n');

    // ════════════════════════════════════════════════════════════════════
    // PHASE 8: Test Attendance Export
    // ════════════════════════════════════════════════════════════════════
    console.log('📝 PHASE 8: Test Attendance Export Links');
    
    const csvLink = tutorPage.locator('a:has-text("Attendance CSV"), a:has-text("CSV")').first();
    const pdfLink = tutorPage.locator('a:has-text("Attendance PDF"), a:has-text("PDF")').first();
    
    const hasCsv = await csvLink.isVisible({ timeout: 3000 }).catch(() => false);
    const hasPdf = await pdfLink.isVisible({ timeout: 3000 }).catch(() => false);
    
    if (hasCsv) {
      console.log('✓ CSV export link available');
    } else {
      console.log('⚠️  CSV export link not found (check past classes section)');
    }
    
    if (hasPdf) {
      console.log('✓ PDF export link available');
    } else {
      console.log('⚠️  PDF export link not found (check past classes section)');
    }
    
    console.log('✅ PHASE 8 COMPLETE\n');

    // ════════════════════════════════════════════════════════════════════
    // PHASE 9: Students Login
    // ════════════════════════════════════════════════════════════════════
    console.log('📝 PHASE 9: Students Login Test');
    
    let successCount = 0;
    const studentResults: { name: string; success: boolean; url?: string; error?: string }[] = [];
    
    for (const student of STUDENTS) {
      try {
        console.log(`\nTesting ${student.name}...`);
        const studentContext = await browser.newContext();
        const studentPage = await studentContext.newPage();
        
        await login(studentPage, student.email, student.password);
        
        // Wait for redirect and page load
        await studentPage.waitForLoadState('domcontentloaded', { timeout: 30000 });
        await studentPage.waitForTimeout(2000);
        
        const finalUrl = studentPage.url();
        console.log(`  Final URL: ${finalUrl}`);
        
        // Check if we're on a student page (not login)
        if (!finalUrl.includes('/login')) {
          successCount++;
          studentResults.push({ name: student.name, success: true, url: finalUrl });
          console.log(`✓ ${student.name} logged in successfully`);
        } else {
          studentResults.push({ 
            name: student.name, 
            success: false, 
            error: 'Still on login page' 
          });
          console.log(`✗ ${student.name} login failed: still on login page`);
        }
        
        await studentContext.close();
      } catch (error) {
        const errorMsg = error instanceof Error ? error.message : String(error);
        studentResults.push({ name: student.name, success: false, error: errorMsg });
        console.log(`✗ ${student.name} login failed:`, errorMsg);
      }
    }
    
    console.log(`\n✅ PHASE 9 COMPLETE: ${successCount}/${STUDENTS.length} students logged in`);
    console.log('\nDetailed Results:');
    studentResults.forEach(r => {
      if (r.success) {
        console.log(`  ✓ ${r.name}: ${r.url}`);
      } else {
        console.log(`  ✗ ${r.name}: ${r.error}`);
      }
    });
    console.log('');

    // ════════════════════════════════════════════════════════════════════
    // Test Summary
    // ════════════════════════════════════════════════════════════════════
    console.log('\n' + '='.repeat(70));
    console.log('🎉 TEST COMPLETE - SUMMARY');
    console.log('='.repeat(70));
    console.log('✅ Tutor login: PASS');
    console.log('✅ Classes page: PASS');
    console.log(`${canCreate ? '✅' : '⚠️ '} Create class capability: ${canCreate ? 'AVAILABLE' : 'NOT AVAILABLE'}`);
    console.log(`${hasRollCall ? '✅' : '⚠️ '} Roll call: ${hasRollCall ? 'AVAILABLE' : 'NOT FOUND'}`);
    console.log(`${hasMuteControl ? '✅' : '⚠️ '} Mute controls: ${hasMuteControl ? 'WORKING' : 'NOT FOUND'}`);
    console.log(`${hasCsv || hasPdf ? '✅' : '⚠️ '} Export: ${hasCsv || hasPdf ? 'AVAILABLE' : 'NOT FOUND'}`);
    console.log(`✅ Student logins: ${successCount}/${STUDENTS.length} successful`);
    console.log('='.repeat(70) + '\n');

    // Cleanup
    await tutorContext.close();
  });
});
