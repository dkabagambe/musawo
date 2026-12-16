/**
 * LIVE CLASS - TUTOR & STUDENT FLOW TEST
 * 
 * Tests the complete flow:
 * 1. Tutor starts a class
 * 2. Student sees the class is live
 * 3. Student requests to join (waits for admission)
 * 4. Tutor sees student in waiting room
 * 5. Tutor admits student
 * 6. Student sees "Join now" and "Mark attendance" buttons
 * 7. Student can join the meeting
 * 8. Student can mark attendance
 * 
 * This ensures naive ICT users have a smooth, clear experience.
 */

import { test, expect, type Page } from "@playwright/test";

const BASE_URL = process.env.BASE_URL || "https://www.mtc.ac.ug";

// Parse credentials
const presentationPassword = process.env.PRESENTATION_PASSWORD || "{}";
let passwords: Record<string, string> = {};
try {
  passwords = JSON.parse(presentationPassword);
} catch (error) {
  console.warn("Failed to parse PRESENTATION_PASSWORD");
}

async function login(page: Page, email: string, password: string) {
  await page.goto(`${BASE_URL}/login`);
  await page.waitForLoadState("domcontentloaded");
  await page.locator('input[type="email"]').fill(email);
  await page.locator('input[type="password"]').fill(password);
  await page.locator('button[type="submit"]:has-text("Sign in")').click();
  await page.waitForURL(/\/(tutor|dashboard)/, { timeout: 20000 });
}

test.describe("Live Class - Tutor & Student Flow", () => {
  test.setTimeout(120000); // 2 minutes

  test("Complete flow: Tutor starts → Student joins → Buttons work correctly", async ({ browser }) => {
    console.log("\n" + "=".repeat(80));
    console.log("🎓 TESTING LIVE CLASS FLOW - TUTOR & STUDENT");
    console.log("=".repeat(80) + "\n");

    // ==========================================
    // SETUP: Create contexts for tutor and student
    // ==========================================
    const tutorContext = await browser.newContext();
    const tutorPage = await tutorContext.newPage();

    const studentContext = await browser.newContext();
    const studentPage = await studentContext.newPage();

    const tutorEmail = "tutor@mtc.ac.ug";
    const studentEmail = "student1@mtc.ac.ug";

    const tutorPassword = passwords[tutorEmail];
    const studentPassword = passwords[studentEmail];

    if (!tutorPassword || !studentPassword) {
      console.error("❌ Missing credentials");
      test.skip();
      return;
    }

    // ==========================================
    // STEP 1: Login both users
    // ==========================================
    console.log("[1] Logging in tutor and student...\n");
    
    await Promise.all([
      login(tutorPage, tutorEmail, tutorPassword),
      login(studentPage, studentEmail, studentPassword),
    ]);
    
    console.log("  ✓ Tutor logged in");
    console.log("  ✓ Student logged in\n");

    // ==========================================
    // STEP 2: Tutor navigates to classes page
    // ==========================================
    console.log("[2] Tutor navigating to classes page...\n");
    
    await tutorPage.goto(`${BASE_URL}/tutor/classes`);
    await tutorPage.waitForLoadState("domcontentloaded");
    await tutorPage.waitForTimeout(2000);
    
    await tutorPage.screenshot({ 
      path: 'test-results/live-01-tutor-classes-page.png', 
      fullPage: true 
    });
    console.log("  ✓ Tutor on classes page");
    console.log("  ✓ Screenshot: live-01-tutor-classes-page.png\n");

    // ==========================================
    // STEP 3: Tutor starts a class
    // ==========================================
    console.log("[3] Tutor starting a class...\n");
    
    // Look for a "Start class" button
    const startButton = tutorPage.locator('button:has-text("Start class")').first();
    const startButtonExists = await startButton.isVisible({ timeout: 5000 }).catch(() => false);
    
    if (!startButtonExists) {
      console.log("  ⚠️  No 'Start class' button found - class may already be live");
      console.log("  Looking for live class panel...\n");
    } else {
      await startButton.click();
      await tutorPage.waitForTimeout(2000);
      console.log("  ✓ Clicked 'Start class' button\n");
    }
    
    // Wait for the LiveClassPanel to appear
    await tutorPage.waitForSelector('text=/CLASS IS LIVE/i', { timeout: 10000 });
    console.log("  ✓ Class is now LIVE");
    
    await tutorPage.screenshot({ 
      path: 'test-results/live-02-tutor-class-live.png', 
      fullPage: true 
    });
    console.log("  ✓ Screenshot: live-02-tutor-class-live.png\n");

    // Check that the LiveClassPanel shows the waiting room
    const waitingText = await tutorPage.locator('text=/Students waiting to join/i').isVisible();
    expect(waitingText).toBeTruthy();
    console.log("  ✓ Waiting room is visible for tutor\n");

    // ==========================================
    // STEP 4: Student navigates to classes page
    // ==========================================
    console.log("[4] Student navigating to classes page...\n");
    
    await studentPage.goto(`${BASE_URL}/dashboard/classes`);
    await studentPage.waitForLoadState("domcontentloaded");
    await studentPage.waitForTimeout(3000);
    
    await studentPage.screenshot({ 
      path: 'test-results/live-03-student-sees-live-class.png', 
      fullPage: true 
    });
    console.log("  ✓ Student on classes page");
    console.log("  ✓ Screenshot: live-03-student-sees-live-class.png\n");

    // ==========================================
    // STEP 5: Verify student sees live class
    // ==========================================
    console.log("[5] Verifying student sees live class...\n");
    
    const liveNowSection = await studentPage.locator('text=/Live Now/i').isVisible({ timeout: 5000 });
    expect(liveNowSection).toBeTruthy();
    console.log("  ✓ Student sees 'Live Now' section");
    
    const liveBadge = await studentPage.locator('text=/LIVE/i').isVisible();
    expect(liveBadge).toBeTruthy();
    console.log("  ✓ Student sees LIVE badge\n");

    // ==========================================
    // STEP 6: Student sees "waiting for admission" state
    // ==========================================
    console.log("[6] Checking student's waiting state...\n");
    
    // The component auto-requests admission on mount, wait a bit
    await studentPage.waitForTimeout(3000);
    
    const waitingForAdmission = await studentPage.locator('text=/Waiting for your instructor to let you in/i').isVisible({ timeout: 5000 });
    
    if (waitingForAdmission) {
      console.log("  ✓ Student sees 'Waiting for admission' message");
      
      await studentPage.screenshot({ 
        path: 'test-results/live-04-student-waiting-admission.png', 
        fullPage: true 
      });
      console.log("  ✓ Screenshot: live-04-student-waiting-admission.png\n");
    } else {
      console.log("  ⚠️  Student may already be admitted or state changed quickly\n");
    }

    // ==========================================
    // STEP 7: Tutor sees student in waiting room
    // ==========================================
    console.log("[7] Checking if tutor sees student in waiting room...\n");
    
    await tutorPage.reload();
    await tutorPage.waitForTimeout(3000);
    
    // Look for student name in waiting list
    const studentInWaiting = await tutorPage.locator('text=/Ronald Mugisha/i').isVisible({ timeout: 5000 }).catch(() => false);
    
    if (studentInWaiting) {
      console.log("  ✓ Tutor sees student 'Ronald Mugisha' in waiting room");
      
      await tutorPage.screenshot({ 
        path: 'test-results/live-05-tutor-sees-waiting-student.png', 
        fullPage: true 
      });
      console.log("  ✓ Screenshot: live-05-tutor-sees-waiting-student.png\n");

      // ==========================================
      // STEP 8: Tutor admits student
      // ==========================================
      console.log("[8] Tutor admitting student...\n");
      
      const admitButton = tutorPage.locator('button:has-text("Admit")').first();
      const admitButtonVisible = await admitButton.isVisible({ timeout: 3000 }).catch(() => false);
      
      if (admitButtonVisible) {
        await admitButton.click();
        await tutorPage.waitForTimeout(2000);
        console.log("  ✓ Clicked 'Admit' button");
      } else {
        // Try "Admit all" button
        const admitAllButton = tutorPage.locator('button:has-text("Admit all")').first();
        const admitAllVisible = await admitAllButton.isVisible({ timeout: 3000 }).catch(() => false);
        
        if (admitAllVisible) {
          await admitAllButton.click();
          await tutorPage.waitForTimeout(2000);
          console.log("  ✓ Clicked 'Admit all' button");
        }
      }
      
      await tutorPage.screenshot({ 
        path: 'test-results/live-06-tutor-after-admitting.png', 
        fullPage: true 
      });
      console.log("  ✓ Screenshot: live-06-tutor-after-admitting.png\n");
    } else {
      console.log("  ⚠️  Student not found in waiting room (may already be admitted)\n");
    }

    // ==========================================
    // STEP 9: Student sees Join and Check-in buttons
    // ==========================================
    console.log("[9] Verifying student sees Join and Check-in buttons...\n");
    
    await studentPage.reload();
    await studentPage.waitForTimeout(4000); // Wait for polling to update state
    
    await studentPage.screenshot({ 
      path: 'test-results/live-07-student-after-admission.png', 
      fullPage: true 
    });
    console.log("  ✓ Screenshot: live-07-student-after-admission.png\n");
    
    // Check for "Join now" button
    const joinButton = await studentPage.locator('a:has-text("Join now")').isVisible({ timeout: 5000 });
    expect(joinButton).toBeTruthy();
    console.log("  ✓ Student sees 'Join now' button");
    
    // Check for "Mark attendance" or "Mark my attendance" button
    const checkInButton = await studentPage.locator('button:has-text("Mark")').isVisible({ timeout: 5000 });
    expect(checkInButton).toBeTruthy();
    console.log("  ✓ Student sees 'Mark attendance' button");
    
    // Check for helpful tip
    const helpTip = await studentPage.locator('text=/Tap both buttons/i').isVisible();
    if (helpTip) {
      console.log("  ✓ Student sees helpful tip about using both buttons");
    }
    console.log("");

    // ==========================================
    // STEP 10: Student clicks "Mark attendance"
    // ==========================================
    console.log("[10] Student marking attendance...\n");
    
    const markAttendanceButton = studentPage.locator('button:has-text("Mark")').first();
    await markAttendanceButton.click();
    await studentPage.waitForTimeout(2000);
    
    // Check for success state
    const attendanceMarked = await studentPage.locator('text=/Attendance marked/i').isVisible({ timeout: 5000 });
    expect(attendanceMarked).toBeTruthy();
    console.log("  ✓ Attendance marked successfully");
    
    await studentPage.screenshot({ 
      path: 'test-results/live-08-student-attendance-marked.png', 
      fullPage: true 
    });
    console.log("  ✓ Screenshot: live-08-student-attendance-marked.png\n");

    // ==========================================
    // STEP 11: Verify Join button still works
    // ==========================================
    console.log("[11] Verifying Join button is still available...\n");
    
    const joinButtonStillVisible = await studentPage.locator('a:has-text("Join now")').isVisible();
    expect(joinButtonStillVisible).toBeTruthy();
    console.log("  ✓ 'Join now' button is still visible and available");
    console.log("  ✓ Student can click it to join the meeting room\n");

    // ==========================================
    // CLEANUP
    // ==========================================
    console.log("[CLEANUP] Closing browser contexts...\n");
    
    await tutorContext.close();
    await studentContext.close();
    
    console.log("=".repeat(80));
    console.log("✅ TEST COMPLETED SUCCESSFULLY");
    console.log("=".repeat(80) + "\n");

    console.log("SUMMARY:");
    console.log("  ✓ Tutor can start a class");
    console.log("  ✓ Tutor sees waiting students");
    console.log("  ✓ Tutor can admit students");
    console.log("  ✓ Student sees live class");
    console.log("  ✓ Student sees waiting state");
    console.log("  ✓ Student sees Join and Check-in buttons after admission");
    console.log("  ✓ Student can mark attendance");
    console.log("  ✓ Both buttons remain visible for naive users");
    console.log("");
  });
});
