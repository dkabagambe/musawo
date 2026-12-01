import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./e2e/real/principal",
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: 0,
  workers: 1,
  reporter: [["list"], ["html", { outputFolder: "playwright-report/real-principal", open: "never" }]],
  timeout: 300000,            // 5 min per test
  globalTimeout: 7200000,     // 2 hrs for whole suite
  outputDir: "test-results/real",
  use: {
    baseURL: "https://www.mtc.ac.ug",
    trace: "on",
    video: "on",
    screenshot: "on",
    actionTimeout: 30000,
    navigationTimeout: 60000,
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
  ],
});
