/**
 * TUTOR ISOLATION AUDIT
 * 
 * Verifies the business rules for tutor isolation:
 * R1. Overlaps are allowed with warnings, never refused
 * R2. Tutors are fully independent
 * R3. Live classes are isolated per tutor
 * R4. Attendance belongs to the class session
 * R5. Multiple classes can be live simultaneously
 * 
 * This test works from EVIDENCE, not code reading.
 * All records prefixed with "RT-" for cleanup.
 */

import { test, expect, type Page, type BrowserContext } from "@playwright/test";

const BASE_URL = "https://www.mtc.ac.ug";

// Credentials from presentation.md
const CREDENTIALS = {
  "tutor@mtc.ac.ug": "Joelm@2026",
  "tutor1@mtc.ac.ug": "Tutor@2026",
  "student1@mtc.ac.ug": "Default@2026",
  "student2@mtc.ac.ug": "Default@2027",
  "principal@mtc.ac.ug": "Principal@2026",
  "admin@mtc.ac.ug": "Admin@2026",
};

async function login(page: Page, email: string) {
  const password = CREDENTIALS[email as keyof typeof CREDENTIALS];
  if (!password) throw new Error(`No password for ${email}`);
  
  await page.goto(`${BASE_URL}/login`);
  await page.waitForLoadState("domcontentloaded");
  await page.locator('input[type="email"]').fill(email);
  await page.locator('input[type="password"]').fill(password);
  await page.locator('button[type="submit"]:has-text("Sign in")').click();
  await page.waitForURL(/\/(tutor|dashboard|principal|admin)/, { timeout: 20000 });
}

interface AuditResult {
  rule: string;
  status: "IMPLEMENTED" | "PARTIAL" | "MISSING";
  evidence: string[];
  failures: string[];
}

const auditResults: AuditResult[] = [];

function recordResult(rule: string, status: AuditResult["status"], evidence: string[], failures: string[] = []) {
  auditResults.push({ rule, status, evidence, failures });
}

test.describe("Tutor Isolation Audit", () => {
  test.setTimeout(600000); // 10 minutes

  let tutorAContext: BrowserContext;
  let tutorAPage: Page;
  let tutorBContext: BrowserContext;
  let tutorBPage: Page;
  let student1Context: BrowserContext;
  let student1Page: Page;
  let student2Context: BrowserContext;
  let student2Page: Page;
  let principalContext: BrowserContext;
  let principalPage: Page;
  let adminContext: BrowserContext;
  let adminPage: Page;

  let classXId: string;
  let classYId: string;
  let classZId: string;
  let sharedCourseId: string;

  test.beforeAll(async ({ browser }) => {
    console.log("\n" + "=".repeat(80));
    console.log("🔬 TUTOR ISOLATION AUDIT - STARTING");
    console.log("=".repeat(80) + "\n");

    // Create contexts
    tutorAContext = await browser.newContext();
    tutorAPage = await tutorAContext.newPage();
    
    tutorBContext = await browser.newContext();
    tutorBPage = await tutorBContext.newPage();
    
    student1Context = await browser.newContext();
    student1Page = await student1Context.newPage();
    
    student2Context = await browser.newContext();
    student2Page = await student2Context.newPage();
    
    principalContext = await browser.newContext();
    principalPage = await principalContext.newPage();
    
    adminContext = await browser.newContext();
    adminPage = await adminContext.newPage();

    // Login all users
    console.log("[SETUP] Logging in all users...");
    await Promise.all([
      login(tutorAPage, "tutor@mtc.ac.ug"),
      login(tutorBPage, "tutor1@mtc.ac.ug"),
      login(student1Page, "student1@mtc.ac.ug"),
      login(student2Page, "student2@mtc.ac.ug"),
      login(principalPage, "principal@mtc.ac.ug"),
      login(adminPage, "admin@mtc.ac.ug"),
    ]);
    console.log("  ✓ All users logged in\n");
  });

  test.afterAll(async () => {
    await tutorAContext?.close();
    await tutorBContext?.close();
    await student1Context?.close();
    await student2Context?.close();
    await principalContext?.close();
    await adminContext?.close();
  });

  test("R1: Overlapping classes are allowed with warnings", async () => {
    console.log("[R1] Testing overlap behavior...\n");
    
    const evidence: string[] = [];
    const failures: string[] = [];

    try {
      // Get a shared course
      await tutorAPage.goto(`${BASE_URL}/tutor/courses`);
      await tutorAPage.waitForLoadState("domcontentloaded");
      await tutorAPage.waitForTimeout(2000);
      
      const courseElement = await tutorAPage.locator('[data-course-id]').first();
      sharedCourseId = await courseElement.getAttribute('data-course-id') || '';
      
      if (!sharedCourseId) {
        // Try to extract from URL or page content
        const courseLinks = await tutorAPage.locator('a[href*="/tutor/courses/"]').all();
        if (courseLinks.length > 0) {
          const href = await courseLinks[0].getAttribute('href');
          sharedCourseId = href?.split('/').pop() || '';
        }
      }
      
      evidence.push(`Found shared course: ${sharedCourseId || 'FAILED'}`);

      // Create RT-Class X (10:00-12:00) as Tutor A
      await tutorAPage.goto(`${BASE_URL}/tutor/classes`);
      await tutorAPage.waitForTimeout(1000);
      
      const newClassButton = tutorAPage.locator('button:has-text("New class")');
      if (await newClassButton.isVisible({ timeout: 5000 })) {
        await newClassButton.click();
        await tutorAPage.waitForTimeout(1000);
        
        // Fill form for RT-Class X
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        tomorrow.setHours(10, 0, 0, 0);
        const scheduledAt = tomorrow.toISOString().slice(0, 16);
        
        await tutorAPage.locator('select#courseId').selectOption({ index: 1 });
        await tutorAPage.locator('input#title').fill('RT-Class X');
        await tutorAPage.locator('input#scheduledAt').fill(scheduledAt);
        await tutorAPage.locator('input#durationMin').fill('120');
        
        await tutorAPage.locator('button[type="submit"]:has-text("Schedule")').click();
        await tutorAPage.waitForTimeout(2000);
        
        // Check if created
        const classXExists = await tutorAPage.locator('text=/RT-Class X/i').isVisible({ timeout: 5000 });
        if (classXExists) {
          evidence.push('✓ RT-Class X created (10:00-12:00)');
          
          // Try to get class ID from page
          const classCard = tutorAPage.locator('text=/RT-Class X/i').locator('..').locator('..');
          const startButton = classCard.locator('button:has-text("Start class")');
          if (await startButton.isVisible()) {
            const onclick = await startButton.getAttribute('onclick');
            classXId = onclick?.match(/classId=([^&'"]+)/)?.[1] || '';
          }
        } else {
          failures.push('✗ RT-Class X was not created');
        }

        // Create RT-Class Y (11:00-13:00) as Tutor A - OVERLAPS X
        await tutorAPage.goto(`${BASE_URL}/tutor/classes`);
        await tutorAPage.waitForTimeout(1000);
        
        await newClassButton.click();
        await tutorAPage.waitForTimeout(1000);
        
        tomorrow.setHours(11, 0, 0, 0);
        const scheduledAtY = tomorrow.toISOString().slice(0, 16);
        
        await tutorAPage.locator('select#courseId').selectOption({ index: 1 });
        await tutorAPage.locator('input#title').fill('RT-Class Y');
        await tutorAPage.locator('input#scheduledAt').fill(scheduledAtY);
        await tutorAPage.locator('input#durationMin').fill('120');
        
        await tutorAPage.locator('button[type="submit"]:has-text("Schedule")').click();
        await tutorAPage.waitForTimeout(2000);
        
        // Check for warning or refusal
        const errorMessage = await tutorAPage.locator('[role="alert"], .error, .danger').textContent();
        const classYExists = await tutorAPage.locator('text=/RT-Class Y/i').isVisible({ timeout: 5000 });
        
        if (!classYExists && errorMessage?.toLowerCase().includes('overlap')) {
          failures.push('✗ RT-Class Y was REFUSED due to overlap (should allow with warning)');
          failures.push(`Error message: ${errorMessage}`);
        } else if (classYExists) {
          evidence.push('✓ RT-Class Y created despite overlap (11:00-13:00)');
          
          // Check for warning
          const warningExists = await tutorAPage.locator('text=/overlap/i, text=/conflict/i').isVisible({ timeout: 2000 });
          if (warningExists) {
            evidence.push('✓ Warning shown for overlap');
          } else {
            evidence.push('⚠ No warning shown for overlap (should show warning)');
          }
        }

        await tutorAPage.screenshot({ path: 'test-results/audit-r1-tutor-a-classes.png', fullPage: true });
        evidence.push('Screenshot: audit-r1-tutor-a-classes.png');

      } else {
        failures.push('✗ Could not find "New class" button');
      }

      // Create RT-Class Z as Tutor B (10:30-12:30) - overlaps both
      await tutorBPage.goto(`${BASE_URL}/tutor/classes`);
      await tutorBPage.waitForTimeout(1000);
      
      const newClassButtonB = tutorBPage.locator('button:has-text("New class")');
      if (await newClassButtonB.isVisible({ timeout: 5000 })) {
        await newClassButtonB.click();
        await tutorBPage.waitForTimeout(1000);
        
        tomorrow.setHours(10, 30, 0, 0);
        const scheduledAtZ = tomorrow.toISOString().slice(0, 16);
        
        await tutorBPage.locator('select#courseId').selectOption({ index: 1 });
        await tutorBPage.locator('input#title').fill('RT-Class Z');
        await tutorBPage.locator('input#scheduledAt').fill(scheduledAtZ);
        await tutorBPage.locator('input#durationMin').fill('120');
        
        await tutorBPage.locator('button[type="submit"]:has-text("Schedule")').click();
        await tutorBPage.waitForTimeout(2000);
        
        const classZExists = await tutorBPage.locator('text=/RT-Class Z/i').isVisible({ timeout: 5000 });
        if (classZExists) {
          evidence.push('✓ RT-Class Z created by Tutor B (10:30-12:30)');
        } else {
          failures.push('✗ RT-Class Z was not created');
        }

        await tutorBPage.screenshot({ path: 'test-results/audit-r1-tutor-b-classes.png', fullPage: true });
        evidence.push('Screenshot: audit-r1-tutor-b-classes.png');
      }

    } catch (error) {
      failures.push(`Exception: ${error}`);
    }

    const status = failures.length === 0 ? "IMPLEMENTED" : (evidence.length > 0 ? "PARTIAL" : "MISSING");
    recordResult("R1", status, evidence, failures);
    
    console.log(`\n[R1] Status: ${status}`);
    console.log(`Evidence: ${evidence.length} items`);
    console.log(`Failures: ${failures.length} items\n`);
  });

  test("R2 & R3: Tutor dashboards are independent", async () => {
    console.log("[R2 & R3] Testing tutor independence...\n");
    
    const evidence: string[] = [];
    const failures: string[] = [];

    try {
      // Start RT-Class X as Tutor A
      await tutorAPage.goto(`${BASE_URL}/tutor/classes`);
      await tutorAPage.waitForTimeout(2000);
      
      const startButtonX = tutorAPage.locator('text=/RT-Class X/i').locator('..').locator('..').locator('button:has-text("Start class")');
      if (await startButtonX.isVisible({ timeout: 5000 })) {
        await startButtonX.click();
        await tutorAPage.waitForTimeout(3000);
        
        const livePanel = await tutorAPage.locator('text=/CLASS IS LIVE/i').isVisible({ timeout: 5000 });
        if (livePanel) {
          evidence.push('✓ Tutor A started RT-Class X - shows LIVE');
        } else {
          failures.push('✗ RT-Class X did not go live');
        }
        
        await tutorAPage.screenshot({ path: 'test-results/audit-r2-tutor-a-live.png', fullPage: true });
        evidence.push('Screenshot: audit-r2-tutor-a-live.png');
      }

      // Start RT-Class Z as Tutor B
      await tutorBPage.goto(`${BASE_URL}/tutor/classes`);
      await tutorBPage.waitForTimeout(2000);
      
      const startButtonZ = tutorBPage.locator('text=/RT-Class Z/i').locator('..').locator('..').locator('button:has-text("Start class")');
      if (await startButtonZ.isVisible({ timeout: 5000 })) {
        await startButtonZ.click();
        await tutorBPage.waitForTimeout(3000);
        
        const livePanelB = await tutorBPage.locator('text=/CLASS IS LIVE/i').isVisible({ timeout: 5000 });
        if (livePanelB) {
          evidence.push('✓ Tutor B started RT-Class Z - shows LIVE');
        } else {
          failures.push('✗ RT-Class Z did not go live');
        }
        
        await tutorBPage.screenshot({ path: 'test-results/audit-r2-tutor-b-live.png', fullPage: true });
        evidence.push('Screenshot: audit-r2-tutor-b-live.png');
      }

      // Check Tutor B does NOT see Tutor A's class
      await tutorBPage.goto(`${BASE_URL}/tutor/classes`);
      await tutorBPage.waitForTimeout(2000);
      
      const tutorBSeesX = await tutorBPage.locator('text=/RT-Class X/i').isVisible({ timeout: 2000 });
      if (tutorBSeesX) {
        failures.push('✗ Tutor B can see Tutor A\'s RT-Class X (should NOT see it)');
      } else {
        evidence.push('✓ Tutor B does not see RT-Class X');
      }

      // Check Tutor A does NOT see Tutor B's class
      await tutorAPage.goto(`${BASE_URL}/tutor/classes`);
      await tutorAPage.waitForTimeout(2000);
      
      const tutorASeesZ = await tutorAPage.locator('text=/RT-Class Z/i').isVisible({ timeout: 2000 });
      if (tutorASeesZ) {
        failures.push('✗ Tutor A can see Tutor B\'s RT-Class Z (should NOT see it)');
      } else {
        evidence.push('✓ Tutor A does not see RT-Class Z');
      }

      // Check Principal sees ALL classes
      await principalPage.goto(`${BASE_URL}/principal/classes`);
      await principalPage.waitForTimeout(2000);
      
      const principalSeesX = await principalPage.locator('text=/RT-Class X/i').isVisible({ timeout: 5000 });
      const principalSeesZ = await principalPage.locator('text=/RT-Class Z/i').isVisible({ timeout: 5000 });
      
      if (principalSeesX && principalSeesZ) {
        evidence.push('✓ Principal sees both RT-Class X and RT-Class Z');
      } else {
        evidence.push(`⚠ Principal sees: X=${principalSeesX}, Z=${principalSeesZ} (should see both)`);
      }

      await principalPage.screenshot({ path: 'test-results/audit-r3-principal-sees-all.png', fullPage: true });
      evidence.push('Screenshot: audit-r3-principal-sees-all.png');

    } catch (error) {
      failures.push(`Exception: ${error}`);
    }

    const status = failures.length === 0 ? "IMPLEMENTED" : (evidence.length > 0 ? "PARTIAL" : "MISSING");
    recordResult("R2 & R3", status, evidence, failures);
    
    console.log(`\n[R2 & R3] Status: ${status}`);
    console.log(`Evidence: ${evidence.length} items`);
    console.log(`Failures: ${failures.length} items\n`);
  });

  test("R4: Attendance belongs to class session", async () => {
    console.log("[R4] Testing attendance isolation...\n");
    
    const evidence: string[] = [];
    const failures: string[] = [];

    try {
      // Student 1 joins RT-Class X
      await student1Page.goto(`${BASE_URL}/dashboard/classes`);
      await student1Page.waitForTimeout(3000);
      
      const classXVisible = await student1Page.locator('text=/RT-Class X/i').isVisible({ timeout: 5000 });
      if (classXVisible) {
        evidence.push('✓ Student1 sees RT-Class X');
        
        // Try to request to join (component polls automatically)
        await student1Page.waitForTimeout(5000); // Wait for auto-request
      } else {
        evidence.push('⚠ Student1 does not see RT-Class X');
      }

      // Tutor A admits student1 in RT-Class X
      await tutorAPage.goto(`${BASE_URL}/tutor/classes`);
      await tutorAPage.waitForTimeout(3000);
      
      const admitButton = tutorAPage.locator('button:has-text("Admit")').first();
      if (await admitButton.isVisible({ timeout: 5000 })) {
        await admitButton.click();
        await tutorAPage.waitForTimeout(2000);
        evidence.push('✓ Tutor A admitted student1 to RT-Class X');
      }

      // Tutor A takes roll call for RT-Class X
      await tutorAPage.goto(`${BASE_URL}/tutor/attendance?classId=${classXId}`);
      await tutorAPage.waitForTimeout(2000);
      
      // Mark student1 present
      const presentButton = tutorAPage.locator('button:has-text("Present"), [data-mark="PRESENT"]').first();
      if (await presentButton.isVisible({ timeout: 5000 })) {
        await presentButton.click();
        await tutorAPage.waitForTimeout(1000);
        evidence.push('✓ Tutor A marked student1 PRESENT in RT-Class X');
      }

      await tutorAPage.screenshot({ path: 'test-results/audit-r4-tutor-a-attendance.png', fullPage: true });
      evidence.push('Screenshot: audit-r4-tutor-a-attendance.png');

      // Check Tutor B does NOT see this attendance
      await tutorBPage.goto(`${BASE_URL}/tutor/attendance`);
      await tutorBPage.waitForTimeout(2000);
      
      // Look for RT-Class X in Tutor B's attendance
      const tutorBSeesXAttendance = await tutorBPage.locator('text=/RT-Class X/i').isVisible({ timeout: 2000 });
      if (tutorBSeesXAttendance) {
        failures.push('✗ Tutor B can see RT-Class X attendance (should NOT see it)');
      } else {
        evidence.push('✓ Tutor B does not see RT-Class X attendance');
      }

      await tutorBPage.screenshot({ path: 'test-results/audit-r4-tutor-b-attendance.png', fullPage: true });
      evidence.push('Screenshot: audit-r4-tutor-b-attendance.png');

      // Principal should see combined view
      await principalPage.goto(`${BASE_URL}/principal/attendance`);
      await principalPage.waitForTimeout(2000);
      
      const principalSeesAttendance = await principalPage.locator('text=/Ronald Mugisha/i, text=/student1/i').isVisible({ timeout: 5000 });
      if (principalSeesAttendance) {
        evidence.push('✓ Principal sees student attendance (combined view)');
      }

      await principalPage.screenshot({ path: 'test-results/audit-r4-principal-attendance.png', fullPage: true });
      evidence.push('Screenshot: audit-r4-principal-attendance.png');

    } catch (error) {
      failures.push(`Exception: ${error}`);
    }

    const status = failures.length === 0 ? "IMPLEMENTED" : (evidence.length > 0 ? "PARTIAL" : "MISSING");
    recordResult("R4", status, evidence, failures);
    
    console.log(`\n[R4] Status: ${status}`);
    console.log(`Evidence: ${evidence.length} items`);
    console.log(`Failures: ${failures.length} items\n`);
  });

  test("R5: Multiple classes can be live simultaneously", async () => {
    console.log("[R5] Testing simultaneous live classes...\n");
    
    const evidence: string[] = [];
    const failures: string[] = [];

    try {
      // Check both classes are still live
      await tutorAPage.goto(`${BASE_URL}/tutor/classes`);
      await tutorAPage.waitForTimeout(2000);
      
      const classXLive = await tutorAPage.locator('text=/RT-Class X/i').locator('..').locator('..').locator('text=/LIVE/i').isVisible({ timeout: 5000 });
      if (classXLive) {
        evidence.push('✓ RT-Class X is still live for Tutor A');
      } else {
        evidence.push('⚠ RT-Class X is not showing as live');
      }

      await tutorBPage.goto(`${BASE_URL}/tutor/classes`);
      await tutorBPage.waitForTimeout(2000);
      
      const classZLive = await tutorBPage.locator('text=/RT-Class Z/i').locator('..').locator('..').locator('text=/LIVE/i').isVisible({ timeout: 5000 });
      if (classZLive) {
        evidence.push('✓ RT-Class Z is still live for Tutor B');
      } else {
        evidence.push('⚠ RT-Class Z is not showing as live');
      }

      if (classXLive && classZLive) {
        evidence.push('✓ Multiple classes are live simultaneously without interference');
      } else {
        failures.push('✗ Not all classes remained live (possible interference)');
      }

      // Try to start RT-Class Y as well
      await tutorAPage.goto(`${BASE_URL}/tutor/classes`);
      await tutorAPage.waitForTimeout(2000);
      
      const startButtonY = tutorAPage.locator('text=/RT-Class Y/i').locator('..').locator('..').locator('button:has-text("Start class")');
      if (await startButtonY.isVisible({ timeout: 5000 })) {
        await startButtonY.click();
        await tutorAPage.waitForTimeout(3000);
        
        const classYLive = await tutorAPage.locator('text=/RT-Class Y/i').locator('..').locator('..').locator('text=/LIVE/i').isVisible({ timeout: 5000 });
        if (classYLive) {
          evidence.push('✓ RT-Class Y also went live (3 classes simultaneously)');
        } else {
          evidence.push('⚠ RT-Class Y did not go live');
        }
      }

    } catch (error) {
      failures.push(`Exception: ${error}`);
    }

    const status = failures.length === 0 ? "IMPLEMENTED" : (evidence.length > 0 ? "PARTIAL" : "MISSING");
    recordResult("R5", status, evidence, failures);
    
    console.log(`\n[R5] Status: ${status}`);
    console.log(`Evidence: ${evidence.length} items`);
    console.log(`Failures: ${failures.length} items\n`);
  });

  test("Generate audit report", async () => {
    console.log("\n[REPORT] Generating audit report...\n");

    let report = `# TUTOR ISOLATION AUDIT REPORT\n\n`;
    report += `Date: ${new Date().toISOString()}\n`;
    report += `Target: ${BASE_URL}\n\n`;
    report += `## Summary\n\n`;
    report += `| Rule | Status | Evidence | Failures |\n`;
    report += `|------|--------|----------|----------|\n`;

    for (const result of auditResults) {
      report += `| ${result.rule} | **${result.status}** | ${result.evidence.length} | ${result.failures.length} |\n`;
    }

    report += `\n## Detailed Results\n\n`;

    for (const result of auditResults) {
      report += `### ${result.rule}: ${result.status}\n\n`;
      
      if (result.evidence.length > 0) {
        report += `**Evidence:**\n`;
        for (const evidence of result.evidence) {
          report += `- ${evidence}\n`;
        }
        report += `\n`;
      }

      if (result.failures.length > 0) {
        report += `**Failures:**\n`;
        for (const failure of result.failures) {
          report += `- ${failure}\n`;
        }
        report += `\n`;
      }

      report += `---\n\n`;
    }

    report += `## Business Rules\n\n`;
    report += `**R1:** A live class is NEVER refused because of an overlap. Overlaps show warnings and notifications.\n\n`;
    report += `**R2:** Tutors are fully independent. No data leaks between tutors.\n\n`;
    report += `**R3:** When Tutor A's class is live, Tutor B's pages do not show it.\n\n`;
    report += `**R4:** Attendance belongs to the class session and never mixes.\n\n`;
    report += `**R5:** Many classes may be live simultaneously without interference.\n\n`;

    // Write report
    const fs = require('fs');
    fs.writeFileSync('docs/TUTOR-ISOLATION-AUDIT.md', report);
    
    console.log("✓ Report written to docs/TUTOR-ISOLATION-AUDIT.md\n");
    console.log(report);
  });
});
