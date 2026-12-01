import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './e2e/real',
  testMatch: 'RT-production-test.spec.ts',
  fullyParallel: false,
  forbidOnly: false,
  retries: 0,
  workers: 1,
  reporter: [
    ['list'],
    ['json', { outputFile: 'test-results/real-results.json' }]
  ],
  use: {
    baseURL: 'https://mtc.ac.ug',
    trace: 'on',
    video: 'on',
    screenshot: 'on',
    headless: false,
  },
  outputDir: 'test-results/real-artifacts',
  timeout: 120000,
  expect: {
    timeout: 15000
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
});
