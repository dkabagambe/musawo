/**
 * Concurrent Load Test - Multiple Users Simultaneously
 * 
 * Simulates 50+ concurrent users logging in and performing actions
 * Tests system behavior under realistic production load
 * 
 * Run with:
 *   PRESENTATION_PASSWORD='...' npx playwright test e2e/concurrent-load-test.spec.ts --workers=10
 */

import { test, expect, type Page } from "@playwright/test";

// Load passwords from environment
const presentationPassword = process.env.PRESENTATION_PASSWORD || "{}";
let passwords: Record<string, string> = {};

try {
  passwords = JSON.parse(presentationPassword);
} catch (error) {
  console.warn("Failed to parse PRESENTATION_PASSWORD");
}

// All test accounts
const ACCOUNTS = [
  { email: "director@mtc.ac.ug", password: passwords["director@mtc.ac.ug"] || "Director@2026", role: "Director", dashboard: "/director" },
  { email: "principal@mtc.ac.ug", password: passwords["principal@mtc.ac.ug"] || "Principal@2026", role: "Principal", dashboard: "/principal" },
  { email: "admin@mtc.ac.ug", password: passwords["admin@mtc.ac.ug"] || "Admin@2026", role: "Admin", dashboard: "/admin" },
  { email: "itadmin@mtc.ac.ug", password: passwords["itadmin@mtc.ac.ug"] || "Makeit@2026", role: "IT Admin", dashboard: "/system" },
  { email: "tutor@mtc.ac.ug", password: passwords["tutor@mtc.ac.ug"] || "Joelm@2026", role: "Tutor", dashboard: "/tutor" },
  { email: "tutor1@mtc.ac.ug", password: passwords["tutor1@mtc.ac.ug"] || "Tutor@2026", role: "Tutor1", dashboard: "/tutor" },
  { email: "student1@mtc.ac.ug", password: passwords["student1@mtc.ac.ug"] || "Default@2026", role: "Student1", dashboard: "/dashboard" },
  { email: "student2@mtc.ac.ug", password: passwords["student2@mtc.ac.ug"] || "Default@2027", role: "Student2", dashboard: "/dashboard" },
  { email: "student3@mtc.ac.ug", password: passwords["student3@mtc.ac.ug"] || "Default@2028", role: "Student3", dashboard: "/dashboard" },
  { email: "student4@mtc.ac.ug", password: passwords["student4@mtc.ac.ug"] || "Default@2029", role: "Student4", dashboard: "/dashboard" },
];

interface TestMetrics {
  email: string;
  role: string;
  loginTime: number;
  dashboardLoadTime: number;
  pageNavigationTime: number;
  totalTime: number;
  success: boolean;
  error?: string;
}

async function login(page: Page, email: string, password: string) {
  const startTime = Date.now();
  
  await page.goto("/login");
  await page.waitForLoadState("domcontentloaded");
  
  const emailInput = page.locator('input[type="email"]');
  await emailInput.fill(email);
  
  const passwordInput = page.locator('input[type="password"]');
  await passwordInput.fill(password);
  
  const submitButton = page.locator('button[type="submit"]').first();
  await submitButton.click();
  
  // Wait for redirect
  await page.waitForURL(/\/(dashboard|tutor|admin|principal|director|system)/, { timeout: 20000 });
  
  const loginTime = Date.now() - startTime;
  return loginTime;
}

async function performActions(page: Page, role: string, dashboard: string): Promise<number> {
  const startTime = Date.now();
  
  // Navigate to dashboard
  await page.goto(dashboard);
  await page.waitForLoadState("domcontentloaded");
  await page.waitForTimeout(1000);
  
  const dashboardLoadTime = Date.now() - startTime;
  
  // Perform role-specific actions
  const actionStart = Date.now();
  
  if (role.includes("Student")) {
    // Student actions
    await page.goto("/dashboard/courses");
    await page.waitForLoadState("domcontentloaded");
    await page.waitForTimeout(500);
    
    await page.goto("/dashboard/enrolled");
    await page.waitForLoadState("domcontentloaded");
    await page.waitForTimeout(500);
    
    await page.goto("/dashboard/fees");
    await page.waitForLoadState("domcontentloaded");
    await page.waitForTimeout(500);
    
  } else if (role.includes("Tutor")) {
    // Tutor actions
    await page.goto("/tutor/courses");
    await page.waitForLoadState("domcontentloaded");
    await page.waitForTimeout(500);
    
    await page.goto("/tutor/students");
    await page.waitForLoadState("domcontentloaded");
    await page.waitForTimeout(500);
    
    await page.goto("/tutor/classes");
    await page.waitForLoadState("domcontentloaded");
    await page.waitForTimeout(500);
    
  } else if (role === "Admin") {
    // Admin actions
    await page.goto("/admin/students");
    await page.waitForLoadState("domcontentloaded");
    await page.waitForTimeout(500);
    
    await page.goto("/admin/courses");
    await page.waitForLoadState("domcontentloaded");
    await page.waitForTimeout(500);
    
  } else if (role === "Principal") {
    // Principal actions
    await page.goto("/principal/dashboard");
    await page.waitForLoadState("domcontentloaded");
    await page.waitForTimeout(500);
    
    await page.goto("/principal/students");
    await page.waitForLoadState("domcontentloaded");
    await page.waitForTimeout(500);
    
  } else if (role === "Director") {
    // Director actions
    await page.goto("/director/dashboard");
    await page.waitForLoadState("domcontentloaded");
    await page.waitForTimeout(500);
    
    await page.goto("/director/approvals");
    await page.waitForLoadState("domcontentloaded");
    await page.waitForTimeout(500);
  }
  
  const navigationTime = Date.now() - actionStart;
  
  return dashboardLoadTime + navigationTime;
}

// Create multiple test instances for concurrent execution
test.describe("Concurrent Load Test - 10 Users Simultaneously", () => {
  
  for (const account of ACCOUNTS) {
    test(`${account.role} (${account.email}) - Login and perform actions`, async ({ page }) => {
      const metrics: TestMetrics = {
        email: account.email,
        role: account.role,
        loginTime: 0,
        dashboardLoadTime: 0,
        pageNavigationTime: 0,
        totalTime: 0,
        success: false,
      };
      
      const totalStart = Date.now();
      
      try {
        // Login
        const loginTime = await login(page, account.email, account.password);
        metrics.loginTime = loginTime;
        
        console.log(`✅ ${account.role} logged in (${loginTime}ms)`);
        
        // Perform actions
        const actionTime = await performActions(page, account.role, account.dashboard);
        metrics.pageNavigationTime = actionTime;
        
        metrics.totalTime = Date.now() - totalStart;
        metrics.success = true;
        
        console.log(`✅ ${account.role} completed all actions (${metrics.totalTime}ms total)`);
        console.log(`   - Login: ${metrics.loginTime}ms`);
        console.log(`   - Navigation: ${metrics.pageNavigationTime}ms`);
        
        // Verify we're still logged in
        await page.goto(account.dashboard);
        await expect(page).toHaveURL(new RegExp(account.dashboard));
        
      } catch (error: any) {
        metrics.success = false;
        metrics.error = error.message;
        metrics.totalTime = Date.now() - totalStart;
        
        console.error(`❌ ${account.role} failed: ${error.message}`);
        throw error;
      }
    });
  }
});

// Stress test - Run each user multiple times
test.describe("Stress Test - Multiple Sessions Per User", () => {
  
  const ITERATIONS = 3;
  
  for (const account of ACCOUNTS) {
    for (let i = 1; i <= ITERATIONS; i++) {
      test(`${account.role} - Session ${i}/${ITERATIONS}`, async ({ page }) => {
        const startTime = Date.now();
        
        try {
          await login(page, account.email, account.password);
          await page.goto(account.dashboard);
          await page.waitForLoadState("domcontentloaded");
          
          const duration = Date.now() - startTime;
          console.log(`✅ ${account.role} session ${i} completed (${duration}ms)`);
          
          await expect(page).toHaveURL(new RegExp(account.dashboard));
          
        } catch (error: any) {
          console.error(`❌ ${account.role} session ${i} failed: ${error.message}`);
          throw error;
        }
      });
    }
  }
});

// Peak load simulation - 50+ concurrent operations
test.describe("Peak Load Test - 50 Concurrent Users", () => {
  
  test("50 users login and navigate simultaneously", async ({ browser }) => {
    console.log("\n🔥 Starting peak load test - 50 concurrent users...\n");
    
    const startTime = Date.now();
    const promises: Promise<any>[] = [];
    const results: TestMetrics[] = [];
    
    // Create 50 concurrent sessions (5x each account)
    for (let multiplier = 0; multiplier < 5; multiplier++) {
      for (const account of ACCOUNTS) {
        const promise = (async () => {
          const context = await browser.newContext();
          const page = await context.newPage();
          
          const metrics: TestMetrics = {
            email: `${account.email}-${multiplier}`,
            role: `${account.role}-${multiplier}`,
            loginTime: 0,
            dashboardLoadTime: 0,
            pageNavigationTime: 0,
            totalTime: 0,
            success: false,
          };
          
          const userStart = Date.now();
          
          try {
            // Login
            const loginStart = Date.now();
            await login(page, account.email, account.password);
            metrics.loginTime = Date.now() - loginStart;
            
            // Load dashboard
            const dashStart = Date.now();
            await page.goto(account.dashboard);
            await page.waitForLoadState("domcontentloaded");
            metrics.dashboardLoadTime = Date.now() - dashStart;
            
            // Navigate to one additional page
            const navStart = Date.now();
            if (account.role.includes("Student")) {
              await page.goto("/dashboard/courses");
              await page.waitForLoadState("domcontentloaded");
            } else if (account.role.includes("Tutor")) {
              await page.goto("/tutor/students");
              await page.waitForLoadState("domcontentloaded");
            }
            metrics.pageNavigationTime = Date.now() - navStart;
            
            metrics.totalTime = Date.now() - userStart;
            metrics.success = true;
            
            console.log(`✅ ${metrics.role} completed (${metrics.totalTime}ms)`);
            
          } catch (error: any) {
            metrics.success = false;
            metrics.error = error.message;
            metrics.totalTime = Date.now() - userStart;
            console.error(`❌ ${metrics.role} failed: ${error.message}`);
          } finally {
            await context.close();
          }
          
          results.push(metrics);
        })();
        
        promises.push(promise);
      }
    }
    
    // Wait for all concurrent operations to complete
    await Promise.all(promises);
    
    const totalDuration = Date.now() - startTime;
    
    // Calculate statistics
    const successful = results.filter(r => r.success).length;
    const failed = results.filter(r => !r.success).length;
    const avgLoginTime = results.reduce((sum, r) => sum + r.loginTime, 0) / results.length;
    const avgDashboardTime = results.reduce((sum, r) => sum + r.dashboardLoadTime, 0) / results.length;
    const avgTotalTime = results.reduce((sum, r) => sum + r.totalTime, 0) / results.length;
    const maxTotalTime = Math.max(...results.map(r => r.totalTime));
    const minTotalTime = Math.min(...results.map(r => r.totalTime));
    
    console.log("\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    console.log("📊 Peak Load Test Results");
    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    console.log(`Total Users:          ${results.length}`);
    console.log(`Successful:           ${successful} (${Math.round(successful/results.length*100)}%)`);
    console.log(`Failed:               ${failed}`);
    console.log(`Total Duration:       ${totalDuration}ms (${(totalDuration/1000).toFixed(1)}s)`);
    console.log(`\nAverage Timings:`);
    console.log(`  Login:              ${Math.round(avgLoginTime)}ms`);
    console.log(`  Dashboard Load:     ${Math.round(avgDashboardTime)}ms`);
    console.log(`  Total Per User:     ${Math.round(avgTotalTime)}ms`);
    console.log(`\nMin/Max:`);
    console.log(`  Fastest User:       ${minTotalTime}ms`);
    console.log(`  Slowest User:       ${maxTotalTime}ms`);
    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n");
    
    // Test should pass if at least 90% succeeded
    const successRate = successful / results.length;
    expect(successRate).toBeGreaterThanOrEqual(0.9);
  });
});
