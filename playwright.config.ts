import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: 1,
  reporter: "list",
  use: {
    baseURL: process.env.E2E_BASE_URL ?? "http://localhost:3000",
    trace: "on-first-retry",
    screenshot: "only-on-failure",
    ignoreHTTPSErrors: true,
    bypassCSP: false,
    launchOptions: {
      args: [
        "--disable-extensions",
        "--disable-plugins",
        "--disable-web-security",
      ],
    },
  },
  projects: [
    {
      name: "chromium",
      use: {
        ...devices["Desktop Chrome"],
        permissions: [],
      },
    },
  ],
  // Do NOT start the dev server automatically — run `npm run dev` separately.
  // webServer: { command: "npm run dev", url: "http://localhost:3000", reuseExistingServer: true },
});
