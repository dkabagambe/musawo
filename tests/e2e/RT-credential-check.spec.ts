/**
 * RT-credential-check.spec.ts
 * Quick live-site login test for all 10 accounts.
 * Authorized by site owner. Prefixed RT- for easy cleanup.
 */
import { test, expect } from '@playwright/test';

const BASE = 'https://www.mtc.ac.ug';

const accounts = [
  { email: 'director@mtc.ac.ug',   password: 'Director@2026',  role: 'director'   },
  { email: 'principal@mtc.ac.ug',  password: 'Principal@2026', role: 'principal'  },
  { email: 'admin@mtc.ac.ug',      password: 'Admin@2026',     role: 'admin'      },
  { email: 'itadmin@mtc.ac.ug',    password: 'Makeit@2026',    role: 'itadmin'    },
  { email: 'tutor@mtc.ac.ug',      password: 'Joelm@2026',     role: 'tutor'      },
  { email: 'tutor1@mtc.ac.ug',     password: 'Tutor@2026',     role: 'tutor'      },
  { email: 'student1@mtc.ac.ug',   password: 'Default@2026',   role: 'student'    },
  { email: 'student2@mtc.ac.ug',   password: 'Default@2027',   role: 'student'    },
  { email: 'student3@mtc.ac.ug',   password: 'Default@2028',   role: 'student'    },
  { email: 'student4@mtc.ac.ug',   password: 'Default@2029',   role: 'student'    },
];

for (const acc of accounts) {
  test(`RT-login: ${acc.email}`, async ({ page }) => {
    // Go to login page
    await page.goto(`${BASE}/login`, { waitUntil: 'domcontentloaded', timeout: 30000 });

    // Fill credentials
    await page.fill('input[type="email"], input[name="email"]', acc.email);
    await page.fill('input[type="password"], input[name="password"]', acc.password);

    // Screenshot before submit
    await page.screenshot({ path: `test-results/real/RT-before-${acc.email.split('@')[0]}.png` });

    // Submit
    await Promise.all([
      page.waitForNavigation({ waitUntil: 'domcontentloaded', timeout: 30000 }),
      page.click('button[type="submit"]'),
    ]);

    const url   = page.url();
    const title = await page.title();

    // Screenshot after submit
    await page.screenshot({ path: `test-results/real/RT-after-${acc.email.split('@')[0]}.png` });

    // Collect any console errors
    const errors: string[] = [];
    page.on('console', msg => { if (msg.type() === 'error') errors.push(msg.text()); });

    console.log(`[${acc.email}] url=${url} title="${title}"`);

    // Should NOT still be on /login (meaning login failed)
    expect.soft(url, `${acc.email} — still on login page`).not.toContain('/login');
    // Should have landed on the right portal
    expect.soft(url, `${acc.email} — wrong portal`).toContain(`/${acc.role}`);
  });
}
