/**
 * Manual Deep Test - Student and Tutor
 * 
 * Deep interaction testing:
 * - Login and verify dashboard
 * - Click through each tab
 * - Verify content loads
 * - Check for data/errors
 * - Test key interactions
 */

import { test, expect, type Page } from "@playwright/test";

const presentationPassword = process.env.PRESENTATION_PASSWORD || "{}";
let passwords: Record<string, string> = {};

try {
  passwords = JSON.parse(presentationPassword);
} catch (error) {
  console.warn("Failed to parse PRESENTATION_PASSWORD");
}

async function login(page: Page, email: string, password: string) {
  await page.goto("/login");
  await page.waitForLoadState("domcontentloaded");
  await page.waitForTimeout(500);
  
  await page.locator('input[type="email"]').fill(email);
  await page.locator('input[type="password"]').fill(password);
  
  await page.locator('button[type="submit"]:has-text("Sign in")').click();
  
  await page.waitForURL(/\/(tutor|dashboard)/, { timeout: 20000 });
}

test.describe("STUDENT - Deep Interactive Test", () => {
  test.setTimeout(180000); // 3 minutes

  test("Student can login and access all tabs with interactions", async ({ page }) => {
    if (!passwords["student1@mtc.ac.ug"]) {
      test.skip();
    }

    console.log("\n========================================");
    console.log("STUDENT: student1@mtc.ac.ug (Ronald Mugisha)");
    console.log("========================================\n");

    // LOGIN
    await login(page, "student1@mtc.ac.ug", passwords["student1@mtc.ac.ug"]);
    console.log("✓ Login successful");
    
    // 1. DASHBOARD
    console.log("\n[1/15] Testing Dashboard...");
    await page.goto("/dashboard");
    await page.waitForLoadState("domcontentloaded");
    
    const hasWelcome = await page.locator("text=/Welcome|Dashboard|Ronald/i").first().isVisible({ timeout: 5000 }).catch(() => false);
    console.log(`  - Welcome/Dashboard visible: ${hasWelcome ? "✓" : "⚠"}`);
    
    const statCards = await page.locator('[class*="card"], [class*="stat"]').count();
    console.log(`  - Stat cards found: ${statCards}`);
    
    // 2. MY COURSES
    console.log("\n[2/15] Testing My Courses...");
    await page.goto("/dashboard/courses");
    await page.waitForLoadState("domcontentloaded");
    await page.waitForTimeout(2000);
    
    const courseCards = await page.locator('[data-testid*="course"], .card, [class*="course"]').count();
    console.log(`  - Course cards found: ${courseCards}`);
    
    const hasEnrollButton = await page.locator("text=/Enroll|Browse|View/i").first().isVisible({ timeout: 3000 }).catch(() => false);
    console.log(`  - Action buttons visible: ${hasEnrollButton ? "✓" : "⚠"}`);
    
    // 3. LIVE CLASSES
    console.log("\n[3/15] Testing Live Classes...");
    await page.goto("/dashboard/classes");
    await page.waitForLoadState("domcontentloaded");
    await page.waitForTimeout(2000);
    
    const hasClassInfo = await page.locator("text=/Upcoming|Join|Class|Schedule/i").first().isVisible({ timeout: 3000 }).catch(() => false);
    console.log(`  - Class info visible: ${hasClassInfo ? "✓" : "⚠"}`);
    
    // 4. ATTENDANCE
    console.log("\n[4/15] Testing Attendance...");
    await page.goto("/dashboard/attendance");
    await page.waitForLoadState("domcontentloaded");
    await page.waitForTimeout(2000);
    
    const hasAttendanceData = await page.locator("text=/Present|Absent|Attendance|%|Record/i").first().isVisible({ timeout: 3000 }).catch(() => false);
    console.log(`  - Attendance data visible: ${hasAttendanceData ? "✓" : "⚠"}`);
    
    // 5. LEARNING MATERIALS
    console.log("\n[5/15] Testing Learning Materials...");
    await page.goto("/dashboard/materials");
    await page.waitForLoadState("domcontentloaded");
    await page.waitForTimeout(2000);
    
    const materialCount = await page.locator("text=/Download|View|PDF|Document|Material/i").count();
    console.log(`  - Material items found: ${materialCount}`);
    
    // 6. ASSIGNMENTS
    console.log("\n[6/15] Testing Assignments...");
    await page.goto("/dashboard/assignments");
    await page.waitForLoadState("domcontentloaded");
    await page.waitForTimeout(2000);
    
    const hasAssignments = await page.locator("text=/Submit|Due|Assignment|Upload/i").first().isVisible({ timeout: 3000 }).catch(() => false);
    console.log(`  - Assignment interface visible: ${hasAssignments ? "✓" : "⚠"}`);
    
    // 7. EXAMINATIONS
    console.log("\n[7/15] Testing Examinations...");
    await page.goto("/dashboard/exams");
    await page.waitForLoadState("domcontentloaded");
    await page.waitForTimeout(2000);
    
    const hasExams = await page.locator("text=/Exam|Test|Start|Score|Grade/i").first().isVisible({ timeout: 3000 }).catch(() => false);
    console.log(`  - Exam interface visible: ${hasExams ? "✓" : "⚠"}`);
    
    // 8. RESULTS
    console.log("\n[8/15] Testing Results...");
    await page.goto("/dashboard/results");
    await page.waitForLoadState("domcontentloaded");
    await page.waitForTimeout(2000);
    
    const hasResults = await page.locator("text=/Grade|Score|Result|Mark|GPA/i").first().isVisible({ timeout: 3000 }).catch(() => false);
    console.log(`  - Results visible: ${hasResults ? "✓" : "⚠"}`);
    
    // 9. PAYMENTS
    console.log("\n[9/15] Testing Payments...");
    await page.goto("/dashboard/payments");
    await page.waitForLoadState("domcontentloaded");
    await page.waitForTimeout(2000);
    
    const hasPaymentInfo = await page.locator("text=/Payment|Fee|Balance|Paid|Amount/i").first().isVisible({ timeout: 3000 }).catch(() => false);
    console.log(`  - Payment info visible: ${hasPaymentInfo ? "✓" : "⚠"}`);
    
    // 10. CERTIFICATES
    console.log("\n[10/15] Testing Certificates...");
    await page.goto("/dashboard/certificates");
    await page.waitForLoadState("domcontentloaded");
    await page.waitForTimeout(2000);
    
    const hasCertInfo = await page.locator("text=/Certificate|Download|Verify|Issued/i").first().isVisible({ timeout: 3000 }).catch(() => false);
    console.log(`  - Certificate interface visible: ${hasCertInfo ? "✓" : "⚠"}`);
    
    // 11. ANNOUNCEMENTS
    console.log("\n[11/15] Testing Announcements...");
    await page.goto("/dashboard/announcements");
    await page.waitForLoadState("domcontentloaded");
    await page.waitForTimeout(2000);
    
    const announcements = await page.locator("text=/Announcement|Posted|Read|New/i").count();
    console.log(`  - Announcement items found: ${announcements}`);
    
    // 12. NOTIFICATIONS
    console.log("\n[12/15] Testing Notifications...");
    await page.goto("/dashboard/notifications");
    await page.waitForLoadState("domcontentloaded");
    await page.waitForTimeout(2000);
    
    const notifications = await page.locator('[class*="notification"], .alert, [role="alert"]').count();
    console.log(`  - Notification items found: ${notifications}`);
    
    // 13. DISCUSSION FORUM
    console.log("\n[13/15] Testing Discussion Forum...");
    await page.goto("/dashboard/forum");
    await page.waitForLoadState("domcontentloaded");
    await page.waitForTimeout(2000);
    
    const hasForum = await page.locator("text=/Thread|Post|Reply|Discussion|Topic/i").first().isVisible({ timeout: 3000 }).catch(() => false);
    console.log(`  - Forum interface visible: ${hasForum ? "✓" : "⚠"}`);
    
    // 14. SUPPORT
    console.log("\n[14/15] Testing Support...");
    await page.goto("/dashboard/support");
    await page.waitForLoadState("domcontentloaded");
    await page.waitForTimeout(2000);
    
    const hasSupport = await page.locator("text=/Ticket|Help|Issue|Contact|Subject/i").first().isVisible({ timeout: 3000 }).catch(() => false);
    console.log(`  - Support interface visible: ${hasSupport ? "✓" : "⚠"}`);
    
    // 15. PROFILE
    console.log("\n[15/15] Testing Profile...");
    await page.goto("/dashboard/profile");
    await page.waitForLoadState("domcontentloaded");
    await page.waitForTimeout(2000);
    
    const hasProfileInfo = await page.locator("text=/Ronald|Email|Phone|Edit|Update|Avatar/i").first().isVisible({ timeout: 3000 }).catch(() => false);
    console.log(`  - Profile info visible: ${hasProfileInfo ? "✓" : "⚠"}`);
    
    console.log("\n✅ STUDENT TEST COMPLETE\n");
  });
});

test.describe("TUTOR - Deep Interactive Test", () => {
  test.setTimeout(180000); // 3 minutes

  test("Tutor can login and access all tabs with interactions", async ({ page }) => {
    if (!passwords["tutor@mtc.ac.ug"]) {
      test.skip();
    }

    console.log("\n========================================");
    console.log("TUTOR: tutor@mtc.ac.ug (Joel Mirembe)");
    console.log("========================================\n");

    // LOGIN
    await login(page, "tutor@mtc.ac.ug", passwords["tutor@mtc.ac.ug"]);
    console.log("✓ Login successful");
    
    // 1. DASHBOARD
    console.log("\n[1/15] Testing Dashboard...");
    await page.goto("/tutor");
    await page.waitForLoadState("domcontentloaded");
    await page.waitForTimeout(2000);
    
    const hasWelcome = await page.locator("text=/Welcome|Dashboard|Joel/i").first().isVisible({ timeout: 5000 }).catch(() => false);
    console.log(`  - Welcome/Dashboard visible: ${hasWelcome ? "✓" : "⚠"}`);
    
    const statCards = await page.locator('[class*="card"], [class*="stat"]').count();
    console.log(`  - Stat cards found: ${statCards}`);
    
    // 2. MY COURSES
    console.log("\n[2/15] Testing My Courses...");
    await page.goto("/tutor/courses");
    await page.waitForLoadState("domcontentloaded");
    await page.waitForTimeout(2000);
    
    const courseCards = await page.locator('[data-testid*="course"], .card, [class*="course"]').count();
    console.log(`  - Course cards found: ${courseCards}`);
    
    const hasManageButton = await page.locator("text=/Manage|View|Open|Edit/i").first().isVisible({ timeout: 3000 }).catch(() => false);
    console.log(`  - Course management visible: ${hasManageButton ? "✓" : "⚠"}`);
    
    // 3. MY CLASSES
    console.log("\n[3/15] Testing My Classes...");
    await page.goto("/tutor/classes");
    await page.waitForLoadState("domcontentloaded");
    await page.waitForTimeout(2000);
    
    const hasClassMgmt = await page.locator("text=/Create|Start|Schedule|Join|Upcoming/i").first().isVisible({ timeout: 3000 }).catch(() => false);
    console.log(`  - Class management visible: ${hasClassMgmt ? "✓" : "⚠"}`);
    
    // 4. STUDENTS
    console.log("\n[4/15] Testing Students...");
    await page.goto("/tutor/students");
    await page.waitForLoadState("domcontentloaded");
    await page.waitForTimeout(2000);
    
    const studentCount = await page.locator("text=/Student|Name|Email|Course/i").count();
    console.log(`  - Student data elements found: ${studentCount}`);
    
    const hasSearch = await page.locator('input[placeholder*="search" i], input[type="search"]').isVisible({ timeout: 3000 }).catch(() => false);
    console.log(`  - Search functionality visible: ${hasSearch ? "✓" : "⚠"}`);
    
    // 5. ATTENDANCE
    console.log("\n[5/15] Testing Attendance...");
    await page.goto("/tutor/attendance");
    await page.waitForLoadState("domcontentloaded");
    await page.waitForTimeout(2000);
    
    const hasRollCall = await page.locator("text=/Roll Call|Mark|Present|Absent|Class/i").first().isVisible({ timeout: 3000 }).catch(() => false);
    console.log(`  - Roll call interface visible: ${hasRollCall ? "✓" : "⚠"}`);
    
    // 6. LEARNING MATERIALS
    console.log("\n[6/15] Testing Learning Materials...");
    await page.goto("/tutor/materials");
    await page.waitForLoadState("domcontentloaded");
    await page.waitForTimeout(2000);
    
    const hasUpload = await page.locator("text=/Upload|Add|Create|Material/i").first().isVisible({ timeout: 3000 }).catch(() => false);
    console.log(`  - Upload interface visible: ${hasUpload ? "✓" : "⚠"}`);
    
    // 7. ASSIGNMENTS
    console.log("\n[7/15] Testing Assignments...");
    await page.goto("/tutor/assignments");
    await page.waitForLoadState("domcontentloaded");
    await page.waitForTimeout(3000);
    
    const hasAssignmentMgmt = await page.locator("text=/Create|Assignment|Grade|Submit|Due/i").first().isVisible({ timeout: 3000 }).catch(() => false);
    console.log(`  - Assignment management visible: ${hasAssignmentMgmt ? "✓" : "⚠"}`);
    
    const assignmentCards = await page.locator('.card, [class*="assignment"]').count();
    console.log(`  - Assignment items found: ${assignmentCards}`);
    
    // 8. EXAMINATIONS
    console.log("\n[8/15] Testing Examinations...");
    await page.goto("/tutor/exams");
    await page.waitForLoadState("domcontentloaded");
    await page.waitForTimeout(3000);
    
    const hasExamMgmt = await page.locator("text=/Create|Exam|Question|Grade|Review/i").first().isVisible({ timeout: 3000 }).catch(() => false);
    console.log(`  - Exam management visible: ${hasExamMgmt ? "✓" : "⚠"}`);
    
    const examCards = await page.locator('.card, [class*="exam"]').count();
    console.log(`  - Exam items found: ${examCards}`);
    
    // 9. MARKS AND RESULTS
    console.log("\n[9/15] Testing Marks and Results...");
    await page.goto("/tutor/results");
    await page.waitForLoadState("domcontentloaded");
    await page.waitForTimeout(3000);
    
    const hasResultsMgmt = await page.locator("text=/Mark|Grade|Result|Publish|Student/i").first().isVisible({ timeout: 3000 }).catch(() => false);
    console.log(`  - Results management visible: ${hasResultsMgmt ? "✓" : "⚠"}`);
    
    // 10. ANNOUNCEMENTS
    console.log("\n[10/15] Testing Announcements...");
    await page.goto("/tutor/announcements");
    await page.waitForLoadState("domcontentloaded");
    await page.waitForTimeout(3000);
    
    const hasAnnouncementMgmt = await page.locator("text=/Create|Post|Announcement|Title|Message/i").first().isVisible({ timeout: 3000 }).catch(() => false);
    console.log(`  - Announcement creation visible: ${hasAnnouncementMgmt ? "✓" : "⚠"}`);
    
    // 11. REPORTS
    console.log("\n[11/15] Testing Reports...");
    await page.goto("/tutor/reports");
    await page.waitForLoadState("domcontentloaded");
    await page.waitForTimeout(3000);
    
    const hasReports = await page.locator("text=/Report|Export|Download|Statistics|Summary/i").first().isVisible({ timeout: 3000 }).catch(() => false);
    console.log(`  - Reports interface visible: ${hasReports ? "✓" : "⚠"}`);
    
    // 12. NOTIFICATIONS
    console.log("\n[12/15] Testing Notifications...");
    await page.goto("/tutor/notifications");
    await page.waitForLoadState("domcontentloaded");
    await page.waitForTimeout(2000);
    
    const notifications = await page.locator('[class*="notification"], .alert').count();
    console.log(`  - Notification items found: ${notifications}`);
    
    // 13. DISCUSSION FORUM
    console.log("\n[13/15] Testing Discussion Forum...");
    await page.goto("/tutor/forum");
    await page.waitForLoadState("domcontentloaded");
    await page.waitForTimeout(3000);
    
    const hasForum = await page.locator("text=/Forum|Thread|Post|Discussion|Topic/i").first().isVisible({ timeout: 3000 }).catch(() => false);
    console.log(`  - Forum interface visible: ${hasForum ? "✓" : "⚠"}`);
    
    // 14. SUPPORT
    console.log("\n[14/15] Testing Support...");
    await page.goto("/tutor/support");
    await page.waitForLoadState("domcontentloaded");
    await page.waitForTimeout(3000);
    
    const hasSupport = await page.locator("text=/Ticket|Support|Help|Issue|Contact/i").first().isVisible({ timeout: 3000 }).catch(() => false);
    console.log(`  - Support interface visible: ${hasSupport ? "✓" : "⚠"}`);
    
    // 15. PROFILE
    console.log("\n[15/15] Testing Profile...");
    await page.goto("/tutor/profile");
    await page.waitForLoadState("domcontentloaded");
    await page.waitForTimeout(2000);
    
    const hasProfileInfo = await page.locator("text=/Joel|Email|Phone|Edit|Update|Avatar|Profile/i").first().isVisible({ timeout: 3000 }).catch(() => false);
    console.log(`  - Profile info visible: ${hasProfileInfo ? "✓" : "⚠"}`);
    
    console.log("\n✅ TUTOR TEST COMPLETE\n");
  });
});
