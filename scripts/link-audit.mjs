#!/usr/bin/env node
/**
 * Link Audit Script
 * 
 * For each role, this script:
 * 1. Logs in as that role
 * 2. Clicks every sidebar item, tab, widget header icon, widget row, card button, and notification
 * 3. Records: label, destination URL, and page title
 * 4. Flags mismatches:
 *    - Label contains "Message", "View", or "Open" but URL is a generic list
 *    - Same URL is used by different rows
 *    - Page is another role's portal
 *    - 404 or wrong subject
 * 
 * Usage: node scripts/link-audit.mjs
 */

import { test, chromium } from '@playwright/test';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { writeFileSync, existsSync, readFileSync } from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const BASE_URL = process.env.BASE_URL || 'http://localhost:3000';

// Role configurations
const ROLES = [
  { name: 'STUDENT', email: 'st1@mtc.ac.ug', password: 'Password123!', portal: '/dashboard' },
  { name: 'INSTRUCTOR', email: 'tu1@mtc.ac.ug', password: 'Password123!', portal: '/tutor' },
  { name: 'ADMIN', email: 'jennifer.atim@mtc.ac.ug', password: 'Password123!', portal: '/admin' },
  { name: 'PRINCIPAL', email: 'joel.mirembe@mtc.ac.ug', password: 'Password123!', portal: '/principal' },
  { name: 'DIRECTOR', email: 'isaac.ssemakula@mtc.ac.ug', password: 'Password123!', portal: '/director' },
  { name: 'SYSTEM_IT', email: 'admin@mtc.ac.ug', password: 'Password123!', portal: '/system' },
];

const results = {
  timestamp: new Date().toISOString(),
  roles: {},
};

/**
 * Check if a link is a mismatch based on our rules
 */
function isMismatch(label, url, pageTitle, role) {
  const issues = [];
  
  // Rule 1: "Message" button should go to conversation, not list
  if (label.toLowerCase().includes('message') && !url.includes('/messages?with=')) {
    issues.push(`"Message" button goes to ${url} instead of specific conversation`);
  }
  
  // Rule 2: "View" or "Open" should not go to list pages
  if ((label.toLowerCase().includes('view') || label.toLowerCase().includes('open')) && 
      (url.endsWith('/students') || url.endsWith('/tutors') || url.endsWith('/classes') || 
       url.endsWith('/courses') || url.endsWith('/admissions') || url.endsWith('/staff'))) {
    issues.push(`"${label}" goes to list page ${url} instead of detail page`);
  }
  
  // Rule 3: 404 pages
  if (pageTitle.toLowerCase().includes('not found') || pageTitle.includes('404')) {
    issues.push(`Link leads to 404 page`);
  }
  
  // Rule 4: Wrong portal (e.g., Admin button going to Student portal)
  const portalPrefixes = ['/dashboard', '/tutor', '/admin', '/principal', '/director', '/system'];
  const rolePortal = ROLES.find(r => r.name === role)?.portal;
  const otherPortals = portalPrefixes.filter(p => p !== rolePortal);
  
  if (otherPortals.some(prefix => url.startsWith(prefix) && !url.includes('/messages'))) {
    issues.push(`Link from ${role} portal goes to different portal: ${url}`);
  }
  
  // Rule 5: Generic list URLs used for specific subjects
  if (url.match(/\/(students|tutors|classes|courses|staff)$/) && 
      (label.match(/^[A-Z][a-z]+ [A-Z][a-z]+/) || label.match(/view|open|details/i))) {
    issues.push(`Specific subject "${label}" links to generic list ${url}`);
  }
  
  return issues;
}

/**
 * Login as a specific role
 */
async function login(page, email, password) {
  await page.goto(`${BASE_URL}/login`);
  await page.fill('input[name="email"]', email);
  await page.fill('input[name="password"]', password);
  await page.click('button[type="submit"]');
  await page.waitForURL(/\/(dashboard|tutor|admin|principal|director|system)/, { timeout: 10000 });
}

/**
 * Audit all links for a specific role
 */
async function auditRole(browser, role) {
  const context = await browser.newContext();
  const page = await context.newPage();
  
  console.log(`\n🔍 Auditing ${role.name}...`);
  
  const links = [];
  const urlCounts = new Map(); // Track duplicate URLs
  
  try {
    await login(page, role.email, role.password);
    await page.waitForTimeout(2000); // Let dashboard load
    
    // 1. Audit sidebar links
    console.log(`  → Checking sidebar links...`);
    const sidebarLinks = await page.locator('nav a, aside a').all();
    for (const link of sidebarLinks) {
      try {
        const label = await link.textContent();
        const href = await link.getAttribute('href');
        if (!href || href === '#' || !label?.trim()) continue;
        
        const fullUrl = href.startsWith('/') ? href : new URL(href, BASE_URL).pathname;
        urlCounts.set(fullUrl, (urlCounts.get(fullUrl) || 0) + 1);
        
        await link.click();
        await page.waitForTimeout(1000);
        const pageTitle = await page.title();
        const currentUrl = new URL(page.url()).pathname;
        
        const issues = isMismatch(label.trim(), currentUrl, pageTitle, role.name);
        
        links.push({
          type: 'sidebar',
          label: label.trim(),
          expectedUrl: fullUrl,
          actualUrl: currentUrl,
          pageTitle,
          issues,
        });
        
        // Go back to dashboard
        await page.goto(`${BASE_URL}${role.portal}`);
        await page.waitForTimeout(500);
      } catch (err) {
        console.error(`    ⚠️  Error checking sidebar link: ${err.message}`);
      }
    }
    
    // 2. Audit dashboard tabs
    console.log(`  → Checking dashboard tabs...`);
    const tabs = await page.locator('[role="tab"], .dashboard-tab, button[data-tab]').all();
    for (const tab of tabs) {
      try {
        const label = await tab.textContent();
        if (!label?.trim()) continue;
        
        await tab.click();
        await page.waitForTimeout(1000);
        const currentUrl = new URL(page.url()).pathname;
        const pageTitle = await page.title();
        
        links.push({
          type: 'tab',
          label: label.trim(),
          actualUrl: currentUrl,
          pageTitle,
          issues: [],
        });
      } catch (err) {
        console.error(`    ⚠️  Error checking tab: ${err.message}`);
      }
    }
    
    // 3. Audit widget header "View all" / icons
    console.log(`  → Checking widget headers...`);
    const widgetHeaders = await page.locator('.dashboard-view-more, .widget-header a').all();
    for (const header of widgetHeaders) {
      try {
        const label = await header.textContent();
        const href = await header.getAttribute('href');
        if (!href || href === '#') continue;
        
        const fullUrl = href.startsWith('/') ? href : new URL(href, BASE_URL).pathname;
        urlCounts.set(fullUrl, (urlCounts.get(fullUrl) || 0) + 1);
        
        await header.click();
        await page.waitForTimeout(1000);
        const pageTitle = await page.title();
        const currentUrl = new URL(page.url()).pathname;
        
        const issues = isMismatch(label?.trim() || 'View all', currentUrl, pageTitle, role.name);
        
        links.push({
          type: 'widget-header',
          label: label?.trim() || 'View all',
          expectedUrl: fullUrl,
          actualUrl: currentUrl,
          pageTitle,
          issues,
        });
        
        await page.goto(`${BASE_URL}${role.portal}`);
        await page.waitForTimeout(500);
      } catch (err) {
        console.error(`    ⚠️  Error checking widget header: ${err.message}`);
      }
    }
    
    // 4. Audit widget rows
    console.log(`  → Checking widget rows...`);
    const widgetRows = await page.locator('.dashboard-list-row a, .list-row a').all();
    for (let i = 0; i < Math.min(widgetRows.length, 20); i++) {
      try {
        // Re-fetch the element to avoid stale references
        const row = page.locator('.dashboard-list-row a, .list-row a').nth(i);
        const label = await row.textContent();
        const href = await row.getAttribute('href');
        if (!href || href === '#') continue;
        
        const fullUrl = href.startsWith('/') ? href : new URL(href, BASE_URL).pathname;
        urlCounts.set(fullUrl, (urlCounts.get(fullUrl) || 0) + 1);
        
        await row.click();
        await page.waitForTimeout(1000);
        const pageTitle = await page.title();
        const currentUrl = new URL(page.url()).pathname;
        
        const issues = isMismatch(label?.trim() || 'Row', currentUrl, pageTitle, role.name);
        
        links.push({
          type: 'widget-row',
          label: label?.trim() || 'Row',
          expectedUrl: fullUrl,
          actualUrl: currentUrl,
          pageTitle,
          issues,
        });
        
        await page.goto(`${BASE_URL}${role.portal}`);
        await page.waitForTimeout(500);
      } catch (err) {
        console.error(`    ⚠️  Error checking widget row: ${err.message}`);
      }
    }
    
    // 5. Audit card buttons (Message, View, etc.)
    console.log(`  → Checking card buttons...`);
    const cardButtons = await page.locator('.dashboard-mini-open, .dashboard-profile-card a[href*="message"]').all();
    for (const button of cardButtons) {
      try {
        const label = await button.textContent();
        const href = await button.getAttribute('href');
        if (!href || href === '#') continue;
        
        const fullUrl = href.startsWith('/') ? href : new URL(href, BASE_URL).pathname;
        urlCounts.set(fullUrl, (urlCounts.get(fullUrl) || 0) + 1);
        
        await button.click();
        await page.waitForTimeout(1000);
        const pageTitle = await page.title();
        const currentUrl = new URL(page.url()).pathname + page.url().search;
        
        const issues = isMismatch(label?.trim() || 'Button', currentUrl, pageTitle, role.name);
        
        links.push({
          type: 'card-button',
          label: label?.trim() || 'Button',
          expectedUrl: fullUrl,
          actualUrl: currentUrl,
          pageTitle,
          issues,
        });
        
        await page.goto(`${BASE_URL}${role.portal}`);
        await page.waitForTimeout(500);
      } catch (err) {
        console.error(`    ⚠️  Error checking card button: ${err.message}`);
      }
    }
    
    // Check for duplicate URLs
    for (const [url, count] of urlCounts.entries()) {
      if (count > 1 && !url.includes('/messages?with=')) {
        // Find all links with this URL
        const duplicates = links.filter(l => l.expectedUrl === url || l.actualUrl === url);
        duplicates.forEach(link => {
          if (!link.issues) link.issues = [];
          link.issues.push(`URL ${url} is used ${count} times (should be unique per subject)`);
        });
      }
    }
    
  } catch (err) {
    console.error(`  ❌ Error auditing ${role.name}: ${err.message}`);
  } finally {
    await context.close();
  }
  
  const issueCount = links.filter(l => l.issues && l.issues.length > 0).length;
  console.log(`  ✅ Audited ${links.length} links, found ${issueCount} issues`);
  
  return links;
}

/**
 * Main execution
 */
async function main() {
  console.log('🚀 Starting Link Audit...\n');
  console.log(`Base URL: ${BASE_URL}\n`);
  
  const browser = await chromium.launch({ headless: true });
  
  for (const role of ROLES) {
    const links = await auditRole(browser, role);
    results.roles[role.name] = {
      email: role.email,
      portal: role.portal,
      links,
      summary: {
        total: links.length,
        withIssues: links.filter(l => l.issues && l.issues.length > 0).length,
        byType: {
          sidebar: links.filter(l => l.type === 'sidebar').length,
          tab: links.filter(l => l.type === 'tab').length,
          widgetHeader: links.filter(l => l.type === 'widget-header').length,
          widgetRow: links.filter(l => l.type === 'widget-row').length,
          cardButton: links.filter(l => l.type === 'card-button').length,
        },
      },
    };
  }
  
  await browser.close();
  
  // Write results
  const outputPath = join(__dirname, '..', 'link-audit-results.json');
  writeFileSync(outputPath, JSON.stringify(results, null, 2));
  console.log(`\n✅ Audit complete! Results saved to: ${outputPath}`);
  
  // Print summary
  console.log('\n📊 SUMMARY BY ROLE:\n');
  for (const [roleName, roleData] of Object.entries(results.roles)) {
    console.log(`${roleName}:`);
    console.log(`  Total links checked: ${roleData.summary.total}`);
    console.log(`  Links with issues: ${roleData.summary.withIssues}`);
    console.log(`  Breakdown:`);
    console.log(`    Sidebar: ${roleData.summary.byType.sidebar}`);
    console.log(`    Tabs: ${roleData.summary.byType.tab}`);
    console.log(`    Widget headers: ${roleData.summary.byType.widgetHeader}`);
    console.log(`    Widget rows: ${roleData.summary.byType.widgetRow}`);
    console.log(`    Card buttons: ${roleData.summary.byType.cardButton}`);
    console.log('');
  }
  
  // Print issues
  console.log('\n🚨 ISSUES FOUND:\n');
  let totalIssues = 0;
  for (const [roleName, roleData] of Object.entries(results.roles)) {
    const linksWithIssues = roleData.links.filter(l => l.issues && l.issues.length > 0);
    if (linksWithIssues.length > 0) {
      console.log(`${roleName}:`);
      for (const link of linksWithIssues.slice(0, 5)) { // Show first 5
        console.log(`  ❌ ${link.type}: "${link.label}"`);
        console.log(`     URL: ${link.actualUrl}`);
        link.issues.forEach(issue => console.log(`     - ${issue}`));
        totalIssues++;
      }
      if (linksWithIssues.length > 5) {
        console.log(`  ... and ${linksWithIssues.length - 5} more issues`);
        totalIssues += linksWithIssues.length - 5;
      }
      console.log('');
    }
  }
  
  console.log(`\n🔢 Total issues across all roles: ${totalIssues}\n`);
}

main().catch(console.error);
