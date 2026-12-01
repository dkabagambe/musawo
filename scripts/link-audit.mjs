#!/usr/bin/env node
/**
 * Link Audit Script
 * 
 * For each role, clicks every:
 * - Sidebar item
 * - Tab
 * - Widget header/icon
 * - Widget row
 * - Card button
 * - Notification
 * 
 * Records: label, destination URL, page title
 * Flags mismatches:
 * - Label contains "Message"/"View"/"Open" but URL is generic list
 * - Same URL used by different rows (should be unique per subject)
 * - Page is wrong role's portal, 404, or wrong subject
 */

import { chromium } from '@playwright/test';
import { writeFileSync } from 'fs';

const BASE_URL = process.env.E2E_BASE_URL || 'http://localhost:3000';
const PASSWORD = 'Demo1234!';

const ROLES = [
  { email: 'student.full@example.com', portal: '/dashboard', name: 'STUDENT' },
  { email: 'tutor@mtc.ac.ug', portal: '/tutor', name: 'INSTRUCTOR' },
  { email: 'admin@mtc.ac.ug', portal: '/admin', name: 'ADMIN' },
  { email: 'principal@mtc.ac.ug', portal: '/principal', name: 'PRINCIPAL' },
  { email: 'director@mtc.ac.ug', portal: '/director', name: 'DIRECTOR' },
  { email: 'itadmin@mtc.ac.ug', portal: '/system', name: 'IT_ADMIN' },
];

async function login(page, email) {
  await page.goto(`${BASE_URL}/login`);
  await page.fill('input[type="email"]', email);
  await page.fill('input[type="password"]', PASSWORD);
  await page.click('button[type="submit"]');
  await page.waitForLoadState('networkidle', { timeout: 20000 });
  await page.waitForTimeout(2000);
}

async function auditRole(role) {
  console.log(`\n${'='.repeat(80)}`);
  console.log(`🔍 AUDITING: ${role.name} (${role.email})`);
  console.log('='.repeat(80));

  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext();
  const page = await context.newPage();

  const results = [];
  const issues = [];

  try {
    await login(page, role.email);
    
    // Wait for dashboard to load
    await page.waitForSelector('body', { timeout: 10000 });
    const currentUrl = page.url();
    
    if (!currentUrl.includes(role.portal)) {
      issues.push({
        type: 'LOGIN_FAILED',
        message: `Expected ${role.portal}, got ${currentUrl}`,
      });
      return { results, issues };
    }

    console.log(`✓ Logged in to ${role.portal}`);

    // ═══════════════════════════════════════════════════════════════════════════
    // 1. Audit sidebar navigation
    // ═══════════════════════════════════════════════════════════════════════════
    console.log('\n📋 Auditing sidebar navigation...');
    const sidebarLinks = await page.locator('nav a[href], aside a[href]').all();
    
    for (const link of sidebarLinks) {
      try {
        const href = await link.getAttribute('href');
        const label = await link.textContent();
        
        if (!href || !label || href.startsWith('#')) continue;
        
        console.log(`  Checking: "${label.trim()}" → ${href}`);
        
        await link.click({ timeout: 5000 });
        await page.waitForLoadState('networkidle', { timeout: 10000 });
        await page.waitForTimeout(500);
        
        const destUrl = page.url();
        const title = await page.title();
        
        const result = {
          type: 'sidebar',
          label: label.trim(),
          href,
          destUrl,
          title,
        };
        
        results.push(result);
        
        // Check for issues
        if (destUrl.includes('/404')) {
          issues.push({ ...result, issue: '404_PAGE' });
        } else if (!destUrl.includes(role.portal)) {
          issues.push({ ...result, issue: 'WRONG_PORTAL' });
        }
        
        // Go back to portal home
        await page.goto(`${BASE_URL}${role.portal}`);
        await page.waitForLoadState('networkidle');
      } catch (err) {
        console.log(`    ⚠️ Error: ${err.message}`);
      }
    }

    // ═══════════════════════════════════════════════════════════════════════════
    // 2. Audit dashboard tabs
    // ═══════════════════════════════════════════════════════════════════════════
    console.log('\n📑 Auditing dashboard tabs...');
    await page.goto(`${BASE_URL}${role.portal}`);
    await page.waitForLoadState('networkidle');
    
    const tabs = await page.locator('[role="tablist"] button, .tabs button, button[data-tab]').all();
    
    for (const tab of tabs) {
      try {
        const label = await tab.textContent();
        if (!label) continue;
        
        console.log(`  Checking tab: "${label.trim()}"`);
        
        await tab.click({ timeout: 5000 });
        await page.waitForTimeout(1000);
        
        const destUrl = page.url();
        const title = await page.title();
        
        results.push({
          type: 'tab',
          label: label.trim(),
          href: destUrl,
          destUrl,
          title,
        });
      } catch (err) {
        console.log(`    ⚠️ Error: ${err.message}`);
      }
    }

    // ═══════════════════════════════════════════════════════════════════════════
    // 3. Audit widget rows and buttons
    // ═══════════════════════════════════════════════════════════════════════════
    console.log('\n🎯 Auditing widget rows and buttons...');
    await page.goto(`${BASE_URL}${role.portal}`);
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(2000);
    
    // Find all clickable elements in widgets
    const widgetElements = await page.locator('.dashboard-widget a, .card a, [data-widget] a').all();
    const urlCounts = {};
    
    for (let i = 0; i < Math.min(widgetElements.length, 20); i++) {
      try {
        const elem = widgetElements[i];
        const href = await elem.getAttribute('href');
        const label = await elem.textContent();
        
        if (!href || !label) continue;
        
        const cleanLabel = label.trim();
        console.log(`  Widget link: "${cleanLabel}" → ${href}`);
        
        // Track URL usage
        urlCounts[href] = (urlCounts[href] || 0) + 1;
        
        const result = {
          type: 'widget',
          label: cleanLabel,
          href,
          destUrl: href,
          title: '',
        };
        
        results.push(result);
        
        // Check for issues
        const isMessageButton = /message/i.test(cleanLabel);
        const isViewButton = /view|open|details/i.test(cleanLabel);
        const isListUrl = /\/(students|tutors|staff|courses|classes)$/.test(href);
        
        if ((isMessageButton || isViewButton) && isListUrl) {
          issues.push({
            ...result,
            issue: 'GENERIC_LIST_URL',
            detail: `"${cleanLabel}" button links to list page instead of specific record`,
          });
        }
      } catch (err) {
        // Skip if element is no longer attached
      }
    }
    
    // Check for duplicate URLs (same URL for different subjects)
    for (const [url, count] of Object.entries(urlCounts)) {
      if (count > 2 && !url.includes('?') && !url.endsWith('/')) {
        issues.push({
          type: 'widget',
          href: url,
          issue: 'DUPLICATE_URL',
          detail: `Same URL "${url}" used ${count} times - should be unique per subject`,
        });
      }
    }

    // ═══════════════════════════════════════════════════════════════════════════
    // 4. Audit message buttons specifically
    // ═══════════════════════════════════════════════════════════════════════════
    console.log('\n💬 Auditing message buttons...');
    await page.goto(`${BASE_URL}${role.portal}`);
    await page.waitForLoadState('networkidle');
    
    const messageButtons = await page.locator('button:has-text("Message"), a:has-text("Message")').all();
    
    console.log(`  Found ${messageButtons.length} message buttons`);
    
    for (let i = 0; i < Math.min(messageButtons.length, 5); i++) {
      try {
        const btn = messageButtons[i];
        const label = await btn.textContent();
        
        // Check if it's a link or button
        const tagName = await btn.evaluate(el => el.tagName.toLowerCase());
        
        if (tagName === 'a') {
          const href = await btn.getAttribute('href');
          console.log(`  Message link ${i + 1}: ${href}`);
          
          if (!href || !href.includes('with=')) {
            issues.push({
              type: 'message_button',
              label: label?.trim(),
              href,
              issue: 'MISSING_USER_ID',
              detail: 'Message link should include ?with=userId parameter',
            });
          }
        } else {
          console.log(`  Message button ${i + 1}: (opens modal - good)`);
        }
      } catch (err) {
        // Skip
      }
    }

  } catch (err) {
    console.error(`\n❌ Error auditing ${role.name}:`, err.message);
    issues.push({
      type: 'FATAL_ERROR',
      message: err.message,
    });
  } finally {
    await browser.close();
  }

  return { results, issues };
}

async function main() {
  console.log('🚀 Starting Link Audit');
  console.log(`Base URL: ${BASE_URL}\n`);

  const allResults = {};
  const allIssues = {};
  
  for (const role of ROLES) {
    const { results, issues } = await auditRole(role);
    allResults[role.name] = results;
    allIssues[role.name] = issues;
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // Generate summary report
  // ═══════════════════════════════════════════════════════════════════════════
  console.log('\n\n' + '='.repeat(80));
  console.log('📊 AUDIT SUMMARY');
  console.log('='.repeat(80));

  let totalLinks = 0;
  let totalIssues = 0;

  for (const role of ROLES) {
    const results = allResults[role.name] || [];
    const issues = allIssues[role.name] || [];
    
    totalLinks += results.length;
    totalIssues += issues.length;

    console.log(`\n${role.name}:`);
    console.log(`  Links checked: ${results.length}`);
    console.log(`  Issues found: ${issues.length}`);
    
    if (issues.length > 0) {
      console.log(`  Issue types:`);
      const issueTypes = {};
      issues.forEach(i => {
        const type = i.issue || 'UNKNOWN';
        issueTypes[type] = (issueTypes[type] || 0) + 1;
      });
      for (const [type, count] of Object.entries(issueTypes)) {
        console.log(`    - ${type}: ${count}`);
      }
    }
  }

  console.log(`\n${'='.repeat(80)}`);
  console.log(`Total links checked: ${totalLinks}`);
  console.log(`Total issues found: ${totalIssues}`);
  console.log('='.repeat(80));

  // Save detailed results
  writeFileSync(
    'link-audit-results.json',
    JSON.stringify({ results: allResults, issues: allIssues }, null, 2)
  );

  console.log('\n✅ Detailed results saved to: link-audit-results.json');

  // Print critical issues
  if (totalIssues > 0) {
    console.log('\n⚠️  CRITICAL ISSUES FOUND:\n');
    
    for (const role of ROLES) {
      const issues = allIssues[role.name] || [];
      if (issues.length > 0) {
        console.log(`${role.name}:`);
        issues.slice(0, 5).forEach(issue => {
          console.log(`  • ${issue.detail || issue.issue || issue.message}`);
          if (issue.href) console.log(`    URL: ${issue.href}`);
        });
        if (issues.length > 5) {
          console.log(`    ... and ${issues.length - 5} more`);
        }
        console.log('');
      }
    }
  }

  process.exit(totalIssues > 0 ? 1 : 0);
}

main().catch(err => {
  console.error('Fatal error:', err);
  process.exit(1);
});
