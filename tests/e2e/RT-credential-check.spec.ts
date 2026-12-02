/**
 * RT-credential-check.spec.ts
 * Quick live-site login test for all 10 accounts.
 * Authorized by site owner. Prefixed RT- for easy cleanup.
 */
import { test, expect } from '@playwright/test';

const BASE = 'https://www.mtc.ac.ug';

const accounts = [
  { email: 'director@mtc.ac.ug',   password: 'Director@2026',  portal: '/director'   },
  { email: 'principal@mtc.ac.ug',  password: 'Principal@2026', portal: '/principal'  },
  { email: 'admin@mtc.ac.ug',      password: 'Admin@2026',     portal: '/admin'      },
  { email: 'itadmin@mtc.ac.ug',    password: 'Makeit@2026',    portal: '/system'     },
  { email: 'tutor@mtc.ac.ug',      password: 'Joelm@2026',     portal: '/tutor'      },
  { email: 'tutor1@mtc.ac.ug',     password: 'Tutor@2026',     portal: '/tutor'      },
  { email: 'student1@mtc.ac.ug',   password: 'Default@2026',   portal: '/dashboard'  },
  { email: 'student2@mtc.ac.ug',   password: 'Default@2027',   portal: '/dashboard'  },
  { email: 'student3@mtc.ac.ug',   password: 'Default@2028',   portal: '/dashboard'  },
  { email: 'student4@mtc.ac.ug',   password: 'Default@2029',   portal: '/dashboard'  },
];

for (const acc of accounts) {
  test(`RT-login: ${acc.email}`, async ({ page }) => {
    await page.goto(`${BASE}/login`, { waitUntil: 'domcontentloaded', timeout: 30000 });

    // Wait for form to hydrate
    await page.waitForSelector('input[type="email"], input[name="email"]', { timeout: 20000 });

    await page.fill('input[type="email"], input[name="email"]', acc.email);
    await page.fill('input[type="password"], input[name="password"]', acc.password);

    await page.screenshot({ path: `test-results/real/RT-before-${acc.email.split('@')[0]}.png` });

    await Promise.all([
      page.waitForNavigation({ waitUntil: 'domcontentloaded', timeout: 30000 }),
      page.click('button[type="submit"]'),
    ]);

    const url   = page.url();
    const title = await page.title();

    await page.screenshot({ path: `test-results/real/RT-after-${acc.email.split('@')[0]}.png` });

    console.log(`[${acc.email}] url=${url} title="${title}"`);

    expect.soft(url, `${acc.email} — still on login page`).not.toContain('/login');
    expect.soft(url, `${acc.email} — wrong portal`).toContain(acc.portal);
  });
}
