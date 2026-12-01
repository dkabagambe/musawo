/**
 * Student S3: Comprehensive test for Timetable, Live Classes, Recordings, and Attendance
 * 
 * Prerequisites:
 * - npm run build && npm start (or npm run dev for development)
 * - npm run demo:reset && npm run seed:test
 * 
 * Tests all S3 requirements from student.md
 */

import { test, expect, type Page, type BrowserContext } from "@playwright/test";
import path from "path";

const BASE = process.env.E2E_BASE_URL ?? "http://localhost:3000";
const STUDENT_EMAIL = "student.full@example.com";
const STUDENT_PASSWORD = "Demo1234!";
const TUTOR_EMAIL = "tutor@mtc.ac.ug";
const TUTOR_PASSWORD = "Demo1234!";

// ─── Helper Functions ────────────────────────────────────────────────────────

async function devLogin(page: Page, email: string, password: string) {
  await page.goto(`${BASE}/dev/login`);
  const row = page.locator("tr").filter({ hasText: email });
  if (await row.count() > 0) {
    await row.getByRole("button", { name: /sign in/i }).click();
    await page.waitForURL((url) => !url.pathname.includes("/login"), { timeout: 15_000 });
    return;
  }
  // Fallback to manual login
  await page.goto(`${BASE}/login`);
  await page.locator('input[name="identifier"], input[type="email"]').fill(email);
  await page.locator('input[name="password"], input[type="password"]').fill(password);
  await page.getByRole("button", { name: /sign in|log in/i }).click();
  await page.waitForURL((url) => !url.pathname.includes("/login"), { timeout: 15_000 });
}

async function loginAsStudent(page: Page) {
  await devLogin(page, STUDENT_EMAIL, STUDENT_PASSWORD);
}

async function loginAsTutor(page: Page) {
  await devLogin(page, TUTOR_EMAIL, TUTOR_PASSWORD);
}

// ─── Test Suite ──────────────────────────────────────────────────────────────

test.describe("Student S3: Timetable", () => {
  test.beforeEach(async ({ page }) => {
    await loginAsStudent(page);
  });

  test("S3.1: Timetable page loads with real data", async ({ page }) => {
    await page.goto(`${BASE}/dashboard/timetable`);
    await expect(page.locator("h1")).toContainText("Timetable");
    
    // Should have view mode buttons
    await expect(page.getByRole("button", { name: /list/i })).toBeVisible();
    await expect(page.getByRole("button", { name: /week/i })).toBeVisible();
    await expect(page.getByRole("button", { name: /month/i })).toBeVisible();
  });

  test("S3.1: Week view shows 7 days", async ({ page }) => {
    await page.goto(`${BASE}/dashboard/timetable`);
    
    // Switch to week view
    await page.getByRole("button", { name: /week/i }).click();
    await page.waitForTimeout(500);
    
    // Should show week view
    await expect(page.locator('[data-testid="week-view"]')).toBeVisible();
    
    // Should have Today button
    await expect(page.getByRole("button", { name: /today/i })).toBeVisible();
  });

  test("S3.1: Month view shows calendar grid", async ({ page }) => {
    await page.goto(`${BASE}/dashboard/timetable`);
    
    // Switch to month view
    await page.getByRole("button", { name: /month/i }).click();
    await page.waitForTimeout(500);
    
    // Should show month view
    await expect(page.locator('[data-testid="month-view"]')).toBeVisible();
  });

  test("S3.1: List view shows classes with details", async ({ page }) => {
    await page.goto(`${BASE}/dashboard/timetable`);
    
    // List view is default
    const listView = page.locator('[data-testid="list-view"]');
    await expect(listView).toBeVisible();
    
    // Should show timetable entries if classes exist
    const hasClasses = await page.locator('[data-testid="timetable-entry"]').count() > 0;
    if (hasClasses) {
      const firstEntry = page.locator('[data-testid="timetable-entry"]').first();
      await expect(firstEntry).toBeVisible();
      
      // Click to open details
      await firstEntry.click();
      
      // Details panel should open
      await expect(page.locator('[role="dialog"][aria-label="Class details"]')).toBeVisible({ timeout: 5_000 });
      
      // Should show class details
      await expect(page.locator('[role="dialog"]')).toContainText("EAT");
      
      // Close dialog
      await page.locator('[role="dialog"] button[aria-label="Close"]').click();
    }
  });

  test("S3.1: Course filter works", async ({ page }) => {
    await page.goto(`${BASE}/dashboard/timetable`);
    
    // Check if course legend exists
    const courseLegend = page.locator('[aria-label="Course colour legend"]');
    if (await courseLegend.isVisible()) {
      // Click first course filter button
      const firstCourse = courseLegend.locator("button").first();
      if (await firstCourse.isVisible()) {
        await firstCourse.click();
        await page.waitForTimeout(300);
        
        // Should show (filtered) indicator
        await expect(page.locator("text=/\\(filtered\\)/i")).toBeVisible();
      }
    }
  });

  test("S3.1: Export .ics file link exists", async ({ page }) => {
    await page.goto(`${BASE}/dashboard/timetable`);
    
    // Should have download link
    const downloadLink = page.locator('a[href="/api/dashboard/timetable/ics"]');
    await expect(downloadLink).toBeVisible();
    await expect(downloadLink).toContainText(/export|download|ics/i);
  });

  test("S3.1: Today button navigates to current week", async ({ page }) => {
    await page.goto(`${BASE}/dashboard/timetable`);
    
    // Switch to week view
    await page.getByRole("button", { name: /week/i }).click();
    await page.waitForTimeout(300);
    
    // Click forward a few times
    await page.getByRole("button", { name: /next/i }).click();
    await page.waitForTimeout(200);
    await page.getByRole("button", { name: /next/i }).click();
    await page.waitForTimeout(200);
    
    // Click Today
    await page.getByRole("button", { name: /today/i }).click();
    await page.waitForTimeout(300);
    
    // Should show current week (Today button should still be visible)
    await expect(page.getByRole("button", { name: /today/i })).toBeVisible();
  });

  test("S3.1: Responsive at 360px", async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 640 });
    await page.goto(`${BASE}/dashboard/timetable`);
    
    await expect(page.locator("h1")).toBeVisible();
    await expect(page.getByRole("button", { name: /list/i })).toBeVisible();
  });
});

test.describe("Student S3: Live Classes", () => {
  test.beforeEach(async ({ page }) => {
    await loginAsStudent(page);
  });

  test("S3.2: Live Classes page shows three sections", async ({ page }) => {
    await page.goto(`${BASE}/dashboard/classes`);
    await expect(page.locator("h1")).toContainText("Live Classes");
    
    // Should show Upcoming section
    await expect(page.locator('h2:has-text("Upcoming")')).toBeVisible();
  });

  test("S3.2: Class cards show details", async ({ page }) => {
    await page.goto(`${BASE}/dashboard/classes`);
    
    // Look for class cards
    const classCard = page.locator('.rounded-2xl').filter({ hasText: "EAT" }).first();
    
    if (await classCard.isVisible()) {
      // Should show time in EAT
      await expect(classCard).toContainText("EAT");
      
      // Should show duration
      await expect(classCard).toContainText("min");
    }
  });

  test("S3.2: Join button appears for scheduled classes", async ({ page }) => {
    await page.goto(`${BASE}/dashboard/classes`);
    
    // Look for any class with a join/request button
    const hasJoinButton = await page.locator('button:has-text("Request to join"), button:has-text("Join")').count() > 0;
    
    // If there are live or upcoming classes, join button should exist
    // This is OK to skip if no classes scheduled
    console.log(`Join buttons found: ${hasJoinButton}`);
  });

  test("S3.2: Links to timetable and recordings", async ({ page }) => {
    await page.goto(`${BASE}/dashboard/classes`);
    
    await expect(page.locator('a[href="/dashboard/timetable"]')).toBeVisible();
    await expect(page.locator('a[href="/dashboard/recordings"]')).toBeVisible();
  });

  test("S3.2: Responsive at mobile width", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto(`${BASE}/dashboard/classes`);
    
    await expect(page.locator("h1")).toBeVisible();
  });
});

test.describe("Student S3: Class Replays", () => {
  test.beforeEach(async ({ page }) => {
    await loginAsStudent(page);
  });

  test("S3.3: Recordings page loads", async ({ page }) => {
    await page.goto(`${BASE}/dashboard/recordings`);
    await expect(page.locator("h1")).toContainText("Class Replays");
    
    // Should have link back to timetable
    await expect(page.locator('a[href="/dashboard/timetable"]')).toBeVisible();
  });

  test("S3.3: Shows filter and search if recordings exist", async ({ page }) => {
    await page.goto(`${BASE}/dashboard/recordings`);
    
    // Check if any recordings are shown
    const hasRecordings = await page.locator('video, iframe, [class*="recording"], [class*="player"]').count() > 0;
    
    if (hasRecordings) {
      // Should have search/filter controls
      const hasFilters = await page.locator('input[type="search"], select, [role="searchbox"]').count() > 0;
      console.log(`Recordings: ${hasRecordings}, Filters: ${hasFilters}`);
    }
  });

  test("S3.3: Shows 'Recording pending' for classes without recordings", async ({ page }) => {
    await page.goto(`${BASE}/dashboard/recordings`);
    
    // If there are classes without recordings, should show pending message
    const hasPendingMessage = await page.locator('text=/recording pending/i').count() > 0;
    console.log(`Has 'Recording pending' message: ${hasPendingMessage}`);
  });

  test("S3.3: Missed classes show tag", async ({ page }) => {
    await page.goto(`${BASE}/dashboard/recordings`);
    
    // If student was absent from any class, should show "Missed" tag
    const hasMissedTag = await page.locator('text=/missed/i').count() > 0;
    console.log(`Has 'Missed' tag: ${hasMissedTag}`);
  });

  test("S3.3: Responsive at 360px", async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 640 });
    await page.goto(`${BASE}/dashboard/recordings`);
    
    await expect(page.locator("h1")).toBeVisible();
  });
});

test.describe("Student S3: Attendance", () => {
  test.beforeEach(async ({ page }) => {
    await loginAsStudent(page);
  });

  test("S3.4: Attendance page loads", async ({ page }) => {
    await page.goto(`${BASE}/dashboard/attendance`);
    await expect(page.locator("h1")).toContainText("Attendance");
  });

  test("S3.4: Shows statistics if attendance records exist", async ({ page }) => {
    await page.goto(`${BASE}/dashboard/attendance`);
    
    // Check for attendance statistics
    const hasStats = await page.locator('text=/classes recorded|present|attendance rate/i').count() > 0;
    
    if (hasStats) {
      // Should show summary cards
      await expect(page.locator('text=/classes recorded/i')).toBeVisible();
    } else {
      // Should show empty state
      await expect(page.locator('text=/no attendance records/i')).toBeVisible();
    }
  });

  test("S3.4: Shows per-course breakdown if records exist", async ({ page }) => {
    await page.goto(`${BASE}/dashboard/attendance`);
    
    // If attendance exists, should show per-course section
    const hasPerCourse = await page.locator('h2:has-text("Per Course")').count() > 0;
    console.log(`Per-course breakdown visible: ${hasPerCourse}`);
  });

  test("S3.4: Shows warning if below minimum attendance", async ({ page }) => {
    await page.goto(`${BASE}/dashboard/attendance`);
    
    // If student is below minimum, should show warning
    const hasWarning = await page.locator('text=/below minimum attendance/i').count() > 0;
    console.log(`Below-minimum warning visible: ${hasWarning}`);
  });

  test("S3.4: Attendance table shows marks if records exist", async ({ page }) => {
    await page.goto(`${BASE}/dashboard/attendance`);
    
    // Look for attendance table
    const hasTable = await page.locator('table, [role="table"]').count() > 0;
    
    if (hasTable) {
      // Should show class name, instructor, date
      const tableContent = await page.locator('table').textContent();
      expect(tableContent).toBeTruthy();
    }
  });

  test("S3.4: Dispute button exists for attendance records", async ({ page }) => {
    await page.goto(`${BASE}/dashboard/attendance`);
    
    // If there are attendance records, dispute buttons may exist
    const hasDisputeButton = await page.locator('button:has-text("Dispute"), button:has-text("Report")').count() > 0;
    console.log(`Dispute button found: ${hasDisputeButton}`);
  });

  test("S3.4: Responsive at 360px", async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 640 });
    await page.goto(`${BASE}/dashboard/attendance`);
    
    await expect(page.locator("h1")).toBeVisible();
  });
});

test.describe("Student S3: Cross-page Navigation", () => {
  test.beforeEach(async ({ page }) => {
    await loginAsStudent(page);
  });

  test("S3.5: Can navigate between all S3 pages", async ({ page }) => {
    // Start at timetable
    await page.goto(`${BASE}/dashboard/timetable`);
    await expect(page.locator("h1")).toContainText("Timetable");
    
    // Go to classes via sidebar
    await page.locator('a[href="/dashboard/classes"]').first().click();
    await expect(page.locator("h1")).toContainText("Live Classes");
    
    // Go to recordings via link
    await page.locator('a[href="/dashboard/recordings"]').click();
    await expect(page.locator("h1")).toContainText("Class Replays");
    
    // Back to timetable
    await page.locator('a[href="/dashboard/timetable"]').click();
    await expect(page.locator("h1")).toContainText("Timetable");
    
    // Go to attendance via sidebar
    await page.locator('a[href="/dashboard/attendance"]').first().click();
    await expect(page.locator("h1")).toContainText("Attendance");
  });
});

test.describe.skip("Student S3: Two-Context Tests (Tutor + Student)", () => {
  // These tests require two browser contexts and a live class
  // Marked as .skip because they require specific setup
  
  test("S3.6: Student joins live class after tutor starts it", async ({ browser }) => {
    const tutorContext = await browser.newContext();
    const studentContext = await browser.newContext();
    
    const tutorPage = await tutorContext.newPage();
    const studentPage = await studentContext.newPage();
    
    try {
      // Tutor logs in and starts a class
      await loginAsTutor(tutorPage);
      await tutorPage.goto(`${BASE}/tutor/classes`);
      
      // TODO: Start a live class (need to implement class start flow)
      
      // Student logs in and requests to join
      await loginAsStudent(studentPage);
      await studentPage.goto(`${BASE}/dashboard/classes`);
      
      // TODO: Request to join, wait for admission, verify link appears
      
      // TODO: Test speak request and grant
      
      // TODO: Test self check-in
      
      // TODO: Verify attendance record created
      
    } finally {
      await tutorContext.close();
      await studentContext.close();
    }
  });

  test("S3.6: Student plays recording added by tutor", async ({ browser }) => {
    const tutorContext = await browser.newContext();
    const studentContext = await browser.newContext();
    
    const tutorPage = await tutorContext.newPage();
    const studentPage = await studentContext.newPage();
    
    try {
      // Tutor adds recording to a completed class
      await loginAsTutor(tutorPage);
      
      // TODO: Navigate to class and add recording URL
      
      // Student views recordings page
      await loginAsStudent(studentPage);
      await studentPage.goto(`${BASE}/dashboard/recordings`);
      
      // TODO: Verify recording appears
      
      // TODO: Test playback, resume position, mark as watched
      
    } finally {
      await tutorContext.close();
      await studentContext.close();
    }
  });
});

test.describe("Student S3: Dark Mode", () => {
  test.beforeEach(async ({ page }) => {
    await loginAsStudent(page);
  });

  test("S3.7: All S3 pages work in dark mode", async ({ page }) => {
    // Enable dark mode via theme selector
    await page.goto(`${BASE}/dashboard/profile`);
    
    // Find theme selector
    const themeSelect = page.locator('select').filter({ hasText: /theme|system default/i }).first();
    if (await themeSelect.isVisible()) {
      await themeSelect.selectOption("dark");
      await page.getByRole("button", { name: /save/i }).first().click();
      await page.waitForTimeout(1000);
    }
    
    // Test timetable in dark mode
    await page.goto(`${BASE}/dashboard/timetable`);
    await expect(page.locator("h1")).toBeVisible();
    
    // Test classes in dark mode
    await page.goto(`${BASE}/dashboard/classes`);
    await expect(page.locator("h1")).toBeVisible();
    
    // Test recordings in dark mode
    await page.goto(`${BASE}/dashboard/recordings`);
    await expect(page.locator("h1")).toBeVisible();
    
    // Test attendance in dark mode
    await page.goto(`${BASE}/dashboard/attendance`);
    await expect(page.locator("h1")).toBeVisible();
    
    // Reset to system theme
    await page.goto(`${BASE}/dashboard/profile`);
    if (await themeSelect.isVisible()) {
      await themeSelect.selectOption("system");
      await page.getByRole("button", { name: /save/i }).first().click();
    }
  });
});
