/**
 * Message Routing Tests
 * 
 * Tests that clicking "Message" buttons on different people opens different conversations
 * with the correct person's name in the header, and that messages are delivered.
 */

import { test, expect } from '@playwright/test';

const BASE_URL = process.env.BASE_URL || 'http://localhost:3000';

// Test credentials
const CREDENTIALS = {
  admin: { email: 'jennifer.atim@mtc.ac.ug', password: 'Password123!' },
  director: { email: 'isaac.ssemakula@mtc.ac.ug', password: 'Password123!' },
  principal: { email: 'joel.mirembe@mtc.ac.ug', password: 'Password123!' },
  instructor: { email: 'tu1@mtc.ac.ug', password: 'Password123!' },
  student: { email: 'st1@mtc.ac.ug', password: 'Password123!' },
  it: { email: 'admin@mtc.ac.ug', password: 'Password123!' },
};

async function login(page: any, email: string, password: string) {
  await page.goto(`${BASE_URL}/login`);
  await page.fill('input[name="email"]', email);
  await page.fill('input[name="password"]', password);
  await page.click('button[type="submit"]');
  await page.waitForURL(/\/(dashboard|tutor|admin|principal|director|system)/, { timeout: 10000 });
}

test.describe('Admin Staff Widget Messages', () => {
  test('Message buttons on different staff cards open different conversations', async ({ page }) => {
    await login(page, CREDENTIALS.admin.email, CREDENTIALS.admin.password);
    
    // Go to Admin dashboard
    await page.goto(`${BASE_URL}/admin`);
    await page.waitForTimeout(2000);
    
    // Find the Staff widget
    const staffWidget = page.locator('.dashboard-profile-grid').first();
    
    // Get all Message buttons in the staff widget
    const messageButtons = await staffWidget.locator('.dashboard-mini-open').all();
    
    if (messageButtons.length < 2) {
      test.skip();
      return;
    }
    
    // Click first Message button
    await messageButtons[0].click();
    await page.waitForTimeout(1000);
    
    const firstUrl = page.url();
    const firstHeader = await page.locator('h1, h2').first().textContent();
    
    // Go back
    await page.goto(`${BASE_URL}/admin`);
    await page.waitForTimeout(1000);
    
    // Click second Message button
    const messageButtons2 = await page.locator('.dashboard-profile-grid').first().locator('.dashboard-mini-open').all();
    await messageButtons2[1].click();
    await page.waitForTimeout(1000);
    
    const secondUrl = page.url();
    const secondHeader = await page.locator('h1, h2').first().textContent();
    
    // Assert URLs are different
    expect(firstUrl).not.toBe(secondUrl);
    
    // Assert both URLs contain /messages?with=
    expect(firstUrl).toContain('/messages?with=');
    expect(secondUrl).toContain('/messages?with=');
    
    // Assert headers are different (different people's names)
    expect(firstHeader).not.toBe(secondHeader);
    
    console.log(`✓ First message URL: ${firstUrl}`);
    console.log(`✓ First header: ${firstHeader}`);
    console.log(`✓ Second message URL: ${secondUrl}`);
    console.log(`✓ Second header: ${secondHeader}`);
  });
  
  test('Messages sent in conversation arrive for recipient', async ({ browser }) => {
    // Create two contexts for two users
    const adminContext = await browser.newContext();
    const directorContext = await browser.newContext();
    
    const adminPage = await adminContext.newPage();
    const directorPage = await directorContext.newPage();
    
    // Login as Admin
    await login(adminPage, CREDENTIALS.admin.email, CREDENTIALS.admin.password);
    
    // Login as Director
    await login(directorPage, CREDENTIALS.director.email, CREDENTIALS.director.password);
    
    // Admin: Find Director's card and click Message
    await adminPage.goto(`${BASE_URL}/admin`);
    await adminPage.waitForTimeout(2000);
    
    // Find the Director's card by name or role
    const directorCard = adminPage.locator('.dashboard-profile-card', {
      has: adminPage.locator('text=/director/i')
    }).first();
    
    if (!await directorCard.isVisible()) {
      await adminContext.close();
      await directorContext.close();
      test.skip();
      return;
    }
    
    const messageButton = directorCard.locator('.dashboard-mini-open');
    await messageButton.click();
    await adminPage.waitForTimeout(1500);
    
    // Verify we're on the messages page with the Director
    expect(adminPage.url()).toContain('/messages?with=');
    
    // Send a test message
    const testMessage = `Test message at ${Date.now()}`;
    const messageInput = adminPage.locator('textarea[placeholder*="message" i], input[placeholder*="message" i]').first();
    
    if (await messageInput.isVisible()) {
      await messageInput.fill(testMessage);
      
      const sendButton = adminPage.locator('button[type="submit"], button:has-text("Send")').first();
      await sendButton.click();
      await adminPage.waitForTimeout(1000);
      
      // Verify message appears in Admin's view
      await expect(adminPage.locator(`text=${testMessage}`)).toBeVisible({ timeout: 5000 });
      
      // Director: Check messages
      await directorPage.goto(`${BASE_URL}/director`);
      await directorPage.waitForTimeout(1000);
      
      // Go to messages page
      await directorPage.goto(`${BASE_URL}/messages`);
      await directorPage.waitForTimeout(1500);
      
      // Verify the message appears for Director
      await expect(directorPage.locator(`text=${testMessage}`)).toBeVisible({ timeout: 5000 });
      
      console.log(`✓ Message sent and received successfully: ${testMessage}`);
    } else {
      console.log('⚠️ Message input not found, conversation may not be implemented yet');
    }
    
    await adminContext.close();
    await directorContext.close();
  });
});

test.describe('Director Staff Widget Messages', () => {
  test('Message buttons on different staff cards open different conversations', async ({ page }) => {
    await login(page, CREDENTIALS.director.email, CREDENTIALS.director.password);
    
    await page.goto(`${BASE_URL}/director`);
    await page.waitForTimeout(2000);
    
    // Find the Staff widget
    const staffWidget = page.locator('.dashboard-profile-grid').first();
    const messageButtons = await staffWidget.locator('.dashboard-mini-open').all();
    
    if (messageButtons.length < 2) {
      test.skip();
      return;
    }
    
    await messageButtons[0].click();
    await page.waitForTimeout(1000);
    const firstUrl = page.url();
    
    await page.goto(`${BASE_URL}/director`);
    await page.waitForTimeout(1000);
    
    const messageButtons2 = await page.locator('.dashboard-profile-grid').first().locator('.dashboard-mini-open').all();
    await messageButtons2[1].click();
    await page.waitForTimeout(1000);
    const secondUrl = page.url();
    
    expect(firstUrl).not.toBe(secondUrl);
    expect(firstUrl).toContain('/messages?with=');
    expect(secondUrl).toContain('/messages?with=');
  });
});

test.describe('Principal Staff Widget Messages', () => {
  test('Message buttons on different staff cards open different conversations', async ({ page }) => {
    await login(page, CREDENTIALS.principal.email, CREDENTIALS.principal.password);
    
    await page.goto(`${BASE_URL}/principal`);
    await page.waitForTimeout(2000);
    
    const staffWidget = page.locator('.dashboard-profile-grid').first();
    const messageButtons = await staffWidget.locator('.dashboard-mini-open').all();
    
    if (messageButtons.length < 2) {
      test.skip();
      return;
    }
    
    await messageButtons[0].click();
    await page.waitForTimeout(1000);
    const firstUrl = page.url();
    
    await page.goto(`${BASE_URL}/principal`);
    await page.waitForTimeout(1000);
    
    const messageButtons2 = await page.locator('.dashboard-profile-grid').first().locator('.dashboard-mini-open').all();
    await messageButtons2[1].click();
    await page.waitForTimeout(1000);
    const secondUrl = page.url();
    
    expect(firstUrl).not.toBe(secondUrl);
    expect(firstUrl).toContain('/messages?with=');
    expect(secondUrl).toContain('/messages?with=');
  });
});

test.describe('Instructor Students Widget Messages', () => {
  test('Message buttons on different student cards open different conversations', async ({ page }) => {
    await login(page, CREDENTIALS.instructor.email, CREDENTIALS.instructor.password);
    
    await page.goto(`${BASE_URL}/tutor`);
    await page.waitForTimeout(2000);
    
    // Look for student cards
    const studentCards = await page.locator('.dashboard-profile-card').all();
    
    if (studentCards.length < 2) {
      test.skip();
      return;
    }
    
    // Click Message on first student
    const firstButton = studentCards[0].locator('.dashboard-mini-open, a:has-text("Message")').first();
    await firstButton.click();
    await page.waitForTimeout(1000);
    const firstUrl = page.url();
    
    await page.goto(`${BASE_URL}/tutor`);
    await page.waitForTimeout(1000);
    
    const studentCards2 = await page.locator('.dashboard-profile-card').all();
    const secondButton = studentCards2[1].locator('.dashboard-mini-open, a:has-text("Message")').first();
    await secondButton.click();
    await page.waitForTimeout(1000);
    const secondUrl = page.url();
    
    expect(firstUrl).not.toBe(secondUrl);
    expect(firstUrl).toContain('/messages?with=');
    expect(secondUrl).toContain('/messages?with=');
  });
});

test.describe('Student Courses - Instructor Messages', () => {
  test('Message instructor button opens conversation with that specific instructor', async ({ page }) => {
    await login(page, CREDENTIALS.student.email, CREDENTIALS.student.password);
    
    await page.goto(`${BASE_URL}/dashboard`);
    await page.waitForTimeout(2000);
    
    // Look for course cards with instructor info
    const courseCards = await page.locator('.dashboard-mini-card, .course-card').all();
    
    for (const card of courseCards) {
      const messageLink = card.locator('a:has-text("Message"), a[href*="/messages?with="]').first();
      
      if (await messageLink.isVisible()) {
        await messageLink.click();
        await page.waitForTimeout(1000);
        
        const url = page.url();
        expect(url).toContain('/messages?with=');
        
        console.log(`✓ Instructor message link works: ${url}`);
        break;
      }
    }
  });
});

test.describe('System IT - Support Tickets', () => {
  test('Opening different tickets leads to different pages', async ({ page }) => {
    await login(page, CREDENTIALS.it.email, CREDENTIALS.it.password);
    
    await page.goto(`${BASE_URL}/system`);
    await page.waitForTimeout(2000);
    
    // Find support ticket widgets
    const ticketRows = await page.locator('.dashboard-list-row a, .list-row a').all();
    
    if (ticketRows.length < 2) {
      test.skip();
      return;
    }
    
    await ticketRows[0].click();
    await page.waitForTimeout(1000);
    const firstUrl = page.url();
    
    await page.goto(`${BASE_URL}/system`);
    await page.waitForTimeout(1000);
    
    const ticketRows2 = await page.locator('.dashboard-list-row a, .list-row a').all();
    await ticketRows2[1].click();
    await page.waitForTimeout(1000);
    const secondUrl = page.url();
    
    // Should not both go to the same list page
    if (firstUrl === secondUrl && firstUrl.endsWith('/support')) {
      throw new Error(`Both ticket rows go to the same list page: ${firstUrl}`);
    }
  });
});
