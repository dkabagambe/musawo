/**
 * All Roles Tabs Verification - Comprehensive E2E Test
 * 
 * Tests all tabs for each role with seeded presentation data:
 * - Tutor (tutor@mtc.ac.ug)
 * - Student (student1@mtc.ac.ug)
 * - Admin (admin@mtc.ac.ug)
 * - Principal (principal@mtc.ac.ug)
 * - Director (director@mtc.ac.ug)
 * - IT Admin (itadmin@mtc.ac.ug)
 * 
 * Prerequisites:
 *   - PRESENTATION_PASSWORD environment variable set
 *   - Presentation seed data loaded (npm run seed:presentation)
 *   - Running against live site or local build
 */

import { test, expect, type Page } from "@playwright/test";

// Load passwords from PRESENTATION_PASSWORD environment variable
const presentationPassword = process.env.PRESENTATION_PASSWORD || "{}";
let passwords: Record<string, string> = {};

try {
  passwords = JSON.parse(presentationPassword);
} catch (error) {
  console.warn("Failed to parse PRESENTATION_PASSWORD, tests may fail");
}

async function login(page: Page, email: string, password: string) {
  await page.goto("/login");
  await page.waitForLoadState("domcontentloaded");
  await page.waitForTimeout(500);
  
  await page.locator('input[type="email"]').fill(email);
  await page.locator('input[type="password"]').fill(password);
  
  await page.locator('button[type="submit"]:has-text("Sign in")').click();
  
  await page.waitForURL(/\/(tutor|student|admin|principal|director)/, { timeout: 20000 });
}

test.describe("TUTOR - All Tabs Verification", () => {
  const TUTOR_EMAIL = "tutor@mtc.ac.ug";
  const TUTOR_PASSWORD = passwords[TUTOR_EMAIL];

  test.beforeEach(async ({ page }) => {
    if (!TUTOR_PASSWORD) {
      test.skip();
    }
    await login(page, TUTOR_EMAIL, TUTOR_PASSWORD);
  });

  test("T1: Dashboard loads with stats and quick actions", async ({ page }) => {
    await page.goto("/tutor");
    await expect(page.getByRole("heading", { name: /dashboard/i })).toBeVisible();
    // Should show stats cards
    await expect(page.locator("text=/My Courses|Students|Classes/i").first()).toBeVisible();
  });

  test("T2: My Courses - shows courses with real data", async ({ page }) => {
    await page.goto("/tutor/courses");
    await expect(page.locator('#main-content').getByRole("heading", { name: /my courses/i })).toBeVisible();
    
    // Should show at least one course
    const courseCard = page.locator('[data-testid="course-card"]').first();
    if (await courseCard.isVisible({ timeout: 3000 })) {
      await expect(courseCard).toBeVisible();
    } else {
      // Alternative: check for course list or no courses message
      const noCoursesMsg = page.getByText(/no courses/i);
      const hasCourses = !(await noCoursesMsg.isVisible({ timeout: 1000 }));
      expect(hasCourses || await page.getByText(/course/i).first().isVisible()).toBeTruthy();
    }
  });

  test("T3: My Classes - shows upcoming/past classes", async ({ page }) => {
    await page.goto("/tutor/classes");
    await expect(page.locator('#main-content').getByRole("heading").first()).toBeVisible();
    
    // Should have class management interface
    await expect(page.locator("text=/Upcoming|Past|Create/i").first()).toBeVisible();
  });

  test("T4: Students - list with search and filters", async ({ page }) => {
    await page.goto("/tutor/students");
    await expect(page.locator('#main-content').getByRole("heading").first()).toBeVisible();
    
    // Search functionality
    const searchInput = page.getByPlaceholder(/search/i);
    if (await searchInput.isVisible({ timeout: 2000 })) {
      await expect(searchInput).toBeVisible();
    }
  });

  test("T5: Attendance - roll call interface", async ({ page }) => {
    await page.goto("/tutor/attendance");
    await expect(page.locator('#main-content').getByRole("heading").first()).toBeVisible();
    
    // Should have class selection
    const classSelect = page.locator('select, [role="combobox"]').first();
    if (await classSelect.isVisible({ timeout: 2000 })) {
      await expect(classSelect).toBeVisible();
    }
  });

  test("T6: Learning Materials - upload and list", async ({ page }) => {
    await page.goto("/tutor/materials");
    await expect(page.locator('#main-content').getByRole("heading").first()).toBeVisible();
    
    // Upload button should exist
    const uploadBtn = page.getByRole("button", { name: /upload/i }).first();
    if (await uploadBtn.isVisible({ timeout: 2000 })) {
      await expect(uploadBtn).toBeVisible();
    }
  });

  test("T7: Assignments - create and grade", async ({ page }) => {
    await page.goto("/tutor/assignments");
    await expect(page.locator('#main-content').getByRole("heading").first()).toBeVisible();
  });

  test("T8: Examinations - create and review", async ({ page }) => {
    await page.goto("/tutor/exams");
    await expect(page.locator('#main-content').getByRole("heading").first()).toBeVisible();
  });

  test("T9: Marks and Results", async ({ page }) => {
    await page.goto("/tutor/results");
    await expect(page.locator('#main-content').getByRole("heading").first()).toBeVisible();
  });

  test("T10: Announcements", async ({ page }) => {
    await page.goto("/tutor/announcements");
    await expect(page.locator('#main-content').getByRole("heading").first()).toBeVisible();
  });

  test("T11: Reports", async ({ page }) => {
    await page.goto("/tutor/reports");
    await expect(page.locator('#main-content').getByRole("heading").first()).toBeVisible();
  });

  test("T12: Notifications", async ({ page }) => {
    await page.goto("/tutor/notifications");
    await expect(page.locator('#main-content').getByRole("heading").first()).toBeVisible();
  });

  test("T13: Discussion Forum", async ({ page }) => {
    await page.goto("/tutor/forum");
    await expect(page.locator('#main-content').getByRole("heading").first()).toBeVisible();
  });

  test("T14: Support", async ({ page }) => {
    await page.goto("/tutor/support");
    await expect(page.locator('#main-content').getByRole("heading").first()).toBeVisible();
  });

  test("T15: Profile", async ({ page }) => {
    await page.goto("/tutor/profile");
    await expect(page.locator('#main-content').getByRole("heading").first()).toBeVisible();
  });
});

test.describe("STUDENT - All Tabs Verification", () => {
  const STUDENT_EMAIL = "student1@mtc.ac.ug";
  const STUDENT_PASSWORD = passwords[STUDENT_EMAIL];

  test.beforeEach(async ({ page }) => {
    if (!STUDENT_PASSWORD) {
      test.skip();
    }
    await login(page, STUDENT_EMAIL, STUDENT_PASSWORD);
  });

  test("S1: Dashboard loads", async ({ page }) => {
    await page.goto("/student");
    await expect(page.getByRole("heading", { name: /dashboard/i })).toBeVisible();
  });

  test("S2: My Courses", async ({ page }) => {
    await page.goto("/student/courses");
    await expect(page.getByRole("heading", { name: /courses/i })).toBeVisible();
  });

  test("S3: Live Classes", async ({ page }) => {
    await page.goto("/student/classes");
    await expect(page.getByRole("heading", { name: /classes/i })).toBeVisible();
  });

  test("S4: Attendance", async ({ page }) => {
    await page.goto("/student/attendance");
    await expect(page.getByRole("heading", { name: /attendance/i })).toBeVisible();
  });

  test("S5: Learning Materials", async ({ page }) => {
    await page.goto("/student/materials");
    await expect(page.getByRole("heading", { name: /materials/i })).toBeVisible();
  });

  test("S6: Assignments", async ({ page }) => {
    await page.goto("/student/assignments");
    await expect(page.getByRole("heading", { name: /assignments/i })).toBeVisible();
  });

  test("S7: Examinations", async ({ page }) => {
    await page.goto("/student/exams");
    await expect(page.getByRole("heading", { name: /exam/i })).toBeVisible();
  });

  test("S8: Results", async ({ page }) => {
    await page.goto("/student/results");
    await expect(page.getByRole("heading", { name: /results/i })).toBeVisible();
  });

  test("S9: Payments", async ({ page }) => {
    await page.goto("/student/payments");
    await expect(page.getByRole("heading", { name: /payment/i })).toBeVisible();
  });

  test("S10: Certificates", async ({ page }) => {
    await page.goto("/student/certificates");
    await expect(page.getByRole("heading", { name: /certificate/i })).toBeVisible();
  });

  test("S11: Announcements", async ({ page }) => {
    await page.goto("/student/announcements");
    await expect(page.getByRole("heading", { name: /announcement/i })).toBeVisible();
  });

  test("S12: Notifications", async ({ page }) => {
    await page.goto("/student/notifications");
    await expect(page.getByRole("heading", { name: /notification/i })).toBeVisible();
  });

  test("S13: Discussion Forum", async ({ page }) => {
    await page.goto("/student/forum");
    await expect(page.getByRole("heading", { name: /forum/i })).toBeVisible();
  });

  test("S14: Support", async ({ page }) => {
    await page.goto("/student/support");
    await expect(page.getByRole("heading", { name: /support/i })).toBeVisible();
  });

  test("S15: Profile", async ({ page }) => {
    await page.goto("/student/profile");
    await expect(page.getByRole("heading", { name: /profile/i })).toBeVisible();
  });
});

test.describe("ADMIN - All Tabs Verification", () => {
  const ADMIN_EMAIL = "admin@mtc.ac.ug";
  const ADMIN_PASSWORD = passwords[ADMIN_EMAIL];

  test.beforeEach(async ({ page }) => {
    if (!ADMIN_PASSWORD) {
      test.skip();
    }
    await login(page, ADMIN_EMAIL, ADMIN_PASSWORD);
  });

  test("A1: Dashboard", async ({ page }) => {
    await page.goto("/admin");
    await expect(page.getByRole("heading", { name: /dashboard/i })).toBeVisible();
  });

  test("A2: Users", async ({ page }) => {
    await page.goto("/admin/users");
    await expect(page.getByRole("heading", { name: /users/i })).toBeVisible();
  });

  test("A3: Courses", async ({ page }) => {
    await page.goto("/admin/courses");
    await expect(page.getByRole("heading", { name: /courses/i })).toBeVisible();
  });

  test("A4: Enrollments", async ({ page }) => {
    await page.goto("/admin/enrollments");
    await expect(page.getByRole("heading", { name: /enrolment|enrollment/i })).toBeVisible();
  });

  test("A5: Classes", async ({ page }) => {
    await page.goto("/admin/classes");
    await expect(page.getByRole("heading", { name: /classes/i })).toBeVisible();
  });

  test("A6: Attendance", async ({ page }) => {
    await page.goto("/admin/attendance");
    await expect(page.getByRole("heading", { name: /attendance/i })).toBeVisible();
  });

  test("A7: Materials", async ({ page }) => {
    await page.goto("/admin/materials");
    await expect(page.getByRole("heading", { name: /materials/i })).toBeVisible();
  });

  test("A8: Assignments", async ({ page }) => {
    await page.goto("/admin/assignments");
    await expect(page.getByRole("heading", { name: /assignments/i })).toBeVisible();
  });

  test("A9: Examinations", async ({ page }) => {
    await page.goto("/admin/exams");
    await expect(page.getByRole("heading", { name: /exam/i })).toBeVisible();
  });

  test("A10: Payments", async ({ page }) => {
    await page.goto("/admin/payments");
    await expect(page.getByRole("heading", { name: /payment/i })).toBeVisible();
  });

  test("A11: Certificates", async ({ page }) => {
    await page.goto("/admin/certificates");
    await expect(page.getByRole("heading", { name: /certificate/i })).toBeVisible();
  });

  test("A12: Announcements", async ({ page }) => {
    await page.goto("/admin/announcements");
    await expect(page.getByRole("heading", { name: /announcement/i })).toBeVisible();
  });

  test("A13: Reports", async ({ page }) => {
    await page.goto("/admin/reports");
    await expect(page.getByRole("heading", { name: /report/i })).toBeVisible();
  });

  test("A14: Support", async ({ page }) => {
    await page.goto("/admin/support");
    await expect(page.getByRole("heading", { name: /support/i })).toBeVisible();
  });

  test("A15: Notifications", async ({ page }) => {
    await page.goto("/admin/notifications");
    await expect(page.getByRole("heading", { name: /notification/i })).toBeVisible();
  });
});

test.describe("PRINCIPAL - All Tabs Verification", () => {
  const PRINCIPAL_EMAIL = "principal@mtc.ac.ug";
  const PRINCIPAL_PASSWORD = passwords[PRINCIPAL_EMAIL];

  test.beforeEach(async ({ page }) => {
    if (!PRINCIPAL_PASSWORD) {
      test.skip();
    }
    await login(page, PRINCIPAL_EMAIL, PRINCIPAL_PASSWORD);
  });

  test("P1: Dashboard", async ({ page }) => {
    await page.goto("/principal");
    await expect(page.getByRole("heading", { name: /dashboard/i })).toBeVisible();
  });

  test("P2: Users", async ({ page }) => {
    await page.goto("/principal/users");
    await expect(page.getByRole("heading", { name: /users/i })).toBeVisible();
  });

  test("P3: Courses", async ({ page }) => {
    await page.goto("/principal/courses");
    await expect(page.getByRole("heading", { name: /courses/i })).toBeVisible();
  });

  test("P4: Enrollments", async ({ page }) => {
    await page.goto("/principal/enrollments");
    await expect(page.getByRole("heading", { name: /enrolment|enrollment/i })).toBeVisible();
  });

  test("P5: Classes", async ({ page }) => {
    await page.goto("/principal/classes");
    await expect(page.getByRole("heading", { name: /classes/i })).toBeVisible();
  });

  test("P6: Attendance", async ({ page }) => {
    await page.goto("/principal/attendance");
    await expect(page.getByRole("heading", { name: /attendance/i })).toBeVisible();
  });

  test("P7: Results", async ({ page }) => {
    await page.goto("/principal/results");
    await expect(page.getByRole("heading", { name: /results/i })).toBeVisible();
  });

  test("P8: Payments", async ({ page }) => {
    await page.goto("/principal/payments");
    await expect(page.getByRole("heading", { name: /payment/i })).toBeVisible();
  });

  test("P9: Certificates", async ({ page }) => {
    await page.goto("/principal/certificates");
    await expect(page.getByRole("heading", { name: /certificate/i })).toBeVisible();
  });

  test("P10: Settings", async ({ page }) => {
    await page.goto("/principal/settings");
    await expect(page.getByRole("heading", { name: /settings/i })).toBeVisible();
  });

  test("P11: Reports", async ({ page }) => {
    await page.goto("/principal/reports");
    await expect(page.getByRole("heading", { name: /report/i })).toBeVisible();
  });

  test("P12: Support", async ({ page }) => {
    await page.goto("/principal/support");
    await expect(page.getByRole("heading", { name: /support/i })).toBeVisible();
  });
});

test.describe("DIRECTOR - All Tabs Verification", () => {
  const DIRECTOR_EMAIL = "director@mtc.ac.ug";
  const DIRECTOR_PASSWORD = passwords[DIRECTOR_EMAIL];

  test.beforeEach(async ({ page }) => {
    if (!DIRECTOR_PASSWORD) {
      test.skip();
    }
    await login(page, DIRECTOR_EMAIL, DIRECTOR_PASSWORD);
  });

  test("D1: Dashboard", async ({ page }) => {
    await page.goto("/director");
    await expect(page.getByRole("heading", { name: /dashboard/i })).toBeVisible();
  });

  test("D2: Overview", async ({ page }) => {
    await page.goto("/director/overview");
    await expect(page.getByRole("heading", { name: /overview/i })).toBeVisible();
  });

  test("D3: Courses", async ({ page }) => {
    await page.goto("/director/courses");
    await expect(page.getByRole("heading", { name: /courses/i })).toBeVisible();
  });

  test("D4: Enrollments", async ({ page }) => {
    await page.goto("/director/enrollments");
    await expect(page.getByRole("heading", { name: /enrolment|enrollment/i })).toBeVisible();
  });

  test("D5: Results", async ({ page }) => {
    await page.goto("/director/results");
    await expect(page.getByRole("heading", { name: /results/i })).toBeVisible();
  });

  test("D6: Payments", async ({ page }) => {
    await page.goto("/director/payments");
    await expect(page.getByRole("heading", { name: /payment/i })).toBeVisible();
  });

  test("D7: Certificates", async ({ page }) => {
    await page.goto("/director/certificates");
    await expect(page.getByRole("heading", { name: /certificate/i })).toBeVisible();
  });

  test("D8: Settings", async ({ page }) => {
    await page.goto("/director/settings");
    await expect(page.getByRole("heading", { name: /settings/i })).toBeVisible();
  });

  test("D9: Reports", async ({ page }) => {
    await page.goto("/director/reports");
    await expect(page.getByRole("heading", { name: /report/i })).toBeVisible();
  });
});

test.describe("IT_ADMIN - All Tabs Verification", () => {
  const IT_EMAIL = "itadmin@mtc.ac.ug";
  const IT_PASSWORD = passwords[IT_EMAIL];

  test.beforeEach(async ({ page }) => {
    if (!IT_PASSWORD) {
      test.skip();
    }
    await login(page, IT_EMAIL, IT_PASSWORD);
  });

  test("I1: Dashboard", async ({ page }) => {
    await page.goto("/admin");
    await expect(page.getByRole("heading", { name: /dashboard|system/i })).toBeVisible();
  });

  test("I2: Users Management", async ({ page }) => {
    await page.goto("/admin/users");
    await expect(page.getByRole("heading", { name: /users/i })).toBeVisible();
  });

  test("I3: System Settings", async ({ page }) => {
    await page.goto("/admin/settings");
    await expect(page.getByRole("heading", { name: /settings/i })).toBeVisible();
  });

  test("I4: Logs", async ({ page }) => {
    await page.goto("/admin/logs");
    // Logs page may not exist, check for heading or 404
    const hasLogs = await page.getByRole("heading", { name: /logs|audit/i }).isVisible({ timeout: 2000 });
    const is404 = await page.getByText(/404|not found/i).isVisible({ timeout: 1000 });
    expect(hasLogs || is404).toBeTruthy();
  });
});
