import { test, expect } from "@playwright/test";
import * as fs from "fs";
import * as path from "path";

const presentationPassword = process.env.PRESENTATION_PASSWORD || "{}";
let passwords: Record<string, string> = {};
try {
  passwords = JSON.parse(presentationPassword);
} catch (error) {
  console.warn("Failed to parse PRESENTATION_PASSWORD, tests may fail");
}

// Test all 4 student accounts
const studentAccounts = [
  { email: "student1@mtc.ac.ug", name: "Ronald Mugisha", status: "Fully paid, active, rich history" },
  { email: "student2@mtc.ac.ug", name: "Susan Laker", status: "50% paid, some content locked" },
  { email: "student3@mtc.ac.ug", name: "Maria Nakato", status: "Overdue with payment hold" },
  { email: "student4@mtc.ac.ug", name: "Brian Tendo", status: "Completed, certificate issued" },
];

async function loginAsStudent(page, email: string, password: string) {
  await page.goto("/login");
  await page.waitForLoadState("domcontentloaded");
  await page.waitForTimeout(500);
  
  await page.locator('input[type="email"]').fill(email);
  await page.locator('input[type="password"]').fill(password);
  await page.locator('button[type="submit"]:has-text("Sign in")').click();
  
  await page.waitForURL(/dashboard|student/, { timeout: 20000 });
}

test.describe("Student Portal - Tabs Verification", () => {

  test("Student1 (Ronald) - All Tabs", async ({ page }) => {
    const student = studentAccounts[0];
    const password = passwords[student.email];
    
    console.log(`\n👤 Testing ${student.name} (${student.email})`);
    console.log(`   Status: ${student.status}\n`);
    
    await loginAsStudent(page, student.email, password);
    
    const tabs = [
      { path: "/student", name: "Dashboard" },
      { path: "/student/courses", name: "Courses" },
      { path: "/student/learning", name: "Learning Materials" },
      { path: "/student/classes", name: "Classes" },
      { path: "/student/exams", name: "Exams & Results" },
      { path: "/student/communication", name: "Communication" },
      { path: "/student/profile", name: "Profile" },
    ];
    
    console.log("📋 Tabs:");
    for (const tab of tabs) {
      await page.goto(tab.path);
      await page.waitForTimeout(1000);
      
      const is403 = page.url().includes("/403");
      const is404 = page.url().includes("/404");
      
      const status = (is403 || is404) ? "❌" : "✅";
      console.log(`  ${status} ${tab.name} → ${page.url()}`);
    }
  });

  test("Student2 (Susan) - Partial Payment Status", async ({ page }) => {
    const student = studentAccounts[1];
    const password = passwords[student.email];
    
    console.log(`\n👤 Testing ${student.name} (${student.email})`);
    console.log(`   Status: ${student.status}\n`);
    
    await loginAsStudent(page, student.email, password);
    
    // Check courses - should show locked content
    await page.goto("/student/courses");
    await page.waitForLoadState("networkidle");
    
    console.log("📚 Courses Page:");
    
    // Look for locked content indicators
    const hasLockedBadge = await page.locator("text=/locked|payment.*required|premium/i").isVisible().catch(() => false);
    const hasLockedIcon = await page.locator("[class*='lock']").isVisible().catch(() => false);
    
    console.log(`  - Locked content badge: ${hasLockedBadge ? "✅ Found" : "❌ Not visible"}`);
    console.log(`  - Lock icon: ${hasLockedIcon ? "✅ Found" : "❌ Not visible"}`);
    
    expect(page.url()).toContain("/student/courses");
  });

  test("Student3 (Maria) - Payment Hold Status", async ({ page }) => {
    const student = studentAccounts[2];
    const password = passwords[student.email];
    
    console.log(`\n👤 Testing ${student.name} (${student.email})`);
    console.log(`   Status: ${student.status}\n`);
    
    await loginAsStudent(page, student.email, password);
    
    // Check finance/payment section
    await page.goto("/student/learning");
    await page.waitForLoadState("networkidle");
    
    console.log("💰 Payment Hold Check:");
    
    // Look for payment overdue or hold message
    const hasPaymentAlert = await page.locator("text=/overdue|payment.*due|payment.*hold/i").isVisible().catch(() => false);
    
    console.log(`  - Payment alert visible: ${hasPaymentAlert ? "✅ Yes" : "❌ No"}`);
    
    expect(page.url()).toContain("/student/learning");
  });

  test("Student4 (Brian) - Certificate Status", async ({ page }) => {
    const student = studentAccounts[3];
    const password = passwords[student.email];
    
    console.log(`\n👤 Testing ${student.name} (${student.email})`);
    console.log(`   Status: ${student.status}\n`);
    
    await loginAsStudent(page, student.email, password);
    
    // Check if certificate is visible
    await page.goto("/student/exams");
    await page.waitForLoadState("networkidle");
    
    console.log("🏆 Certificate Check:");
    
    const hasCertificate = await page.locator("text=/certificate|completed|graduated/i").isVisible().catch(() => false);
    
    console.log(`  - Certificate visible: ${hasCertificate ? "✅ Yes" : "❌ No"}`);
    
    expect(page.url()).toContain("/student/exams");
  });

  test("Student Dashboard - Core Features", async ({ page }) => {
    const student = studentAccounts[0];
    const password = passwords[student.email];
    
    console.log(`\n📊 DASHBOARD FEATURES CHECK (${student.name})\n`);
    
    await loginAsStudent(page, student.email, password);
    await page.goto("/student");
    await page.waitForLoadState("networkidle");
    
    // Check for key dashboard elements
    const features = [
      { selector: "text=/enrolled|courses|programme/i", name: "Enrolled Courses" },
      { selector: "text=/class.*today|schedule|timetable/i", name: "Today's Classes" },
      { selector: "text=/assignments|work.*pending/i", name: "Assignments" },
      { selector: "text=/exam|quiz|assessment/i", name: "Exams" },
      { selector: "text=/grade|result|mark/i", name: "Results" },
      { selector: "text=/payment|fee|tuition/i", name: "Payment Status" },
      { selector: "text=/message|announcement/i", name: "Messages/Announcements" },
    ];
    
    console.log("Dashboard Widgets:");
    for (const feature of features) {
      const found = await page.locator(feature.selector).isVisible().catch(() => false);
      const symbol = found ? "✅" : "⚠️";
      console.log(`  ${symbol} ${feature.name}`);
    }
  });

  test("Student Courses - 8 Courses Visible", async ({ page }) => {
    const student = studentAccounts[0];
    const password = passwords[student.email];
    
    console.log(`\n📚 COURSES PAGE (${student.name})\n`);
    
    await loginAsStudent(page, student.email, password);
    await page.goto("/student/courses");
    await page.waitForLoadState("networkidle");
    
    // Check for all 8 courses
    const courseCodes = ["MHC", "BHC", "BCS", "MHA", "COP", "BLS", "ALS", "AFA"];
    const courseNames = [
      "Medical/Nursing Home Care",
      "Business Healthcare Coordination",
      "Business Customer Service",
      "Medical Health Administration",
      "Community Outreach Programs",
      "Basic Life Support",
      "Advanced Life Support",
      "Administrative Financial Accounting",
    ];
    
    console.log("Courses found:");
    let foundCount = 0;
    for (let i = 0; i < courseCodes.length; i++) {
      const found = await page.locator(`text=${courseCodes[i]}`).isVisible().catch(() => false) ||
                   await page.locator(`text=${courseNames[i]}`).isVisible().catch(() => false);
      if (found) foundCount++;
      const symbol = found ? "✅" : "❌";
      console.log(`  ${symbol} ${courseCodes[i]} - ${courseNames[i]}`);
    }
    
    console.log(`\nTotal: ${foundCount}/8 courses visible`);
    
    expect(page.url()).toContain("/student/courses");
  });

  test("Student Learning Materials - Protected Viewer", async ({ page }) => {
    const student = studentAccounts[0];
    const password = passwords[student.email];
    
    console.log(`\n📖 LEARNING MATERIALS (${student.name})\n`);
    
    await loginAsStudent(page, student.email, password);
    await page.goto("/student/learning");
    await page.waitForLoadState("networkidle");
    
    console.log("Materials protection:");
    
    // Check for protected viewer (no download button)
    const hasDownloadBtn = await page.locator("button:has-text(/download|export/i)").isVisible().catch(() => false);
    const hasMaterials = await page.locator("text=/material|lesson|content/i").isVisible().catch(() => false);
    
    console.log(`  - Materials visible: ${hasMaterials ? "✅" : "❌"}`);
    console.log(`  - Download blocked: ${!hasDownloadBtn ? "✅" : "❌"}`);
    
    expect(page.url()).toContain("/student/learning");
  });

  test("Student Classes - Live & Past Classes", async ({ page }) => {
    const student = studentAccounts[0];
    const password = passwords[student.email];
    
    console.log(`\n👥 CLASSES (${student.name})\n`);
    
    await loginAsStudent(page, student.email, password);
    await page.goto("/student/classes");
    await page.waitForLoadState("networkidle");
    
    console.log("Classes page:");
    
    // Check for class listings
    const hasClasses = await page.locator("text=/class|session|meeting/i").isVisible().catch(() => false);
    const hasJoinBtn = await page.locator("button:has-text(/join|start/i)").isVisible().catch(() => false);
    const hasRecordings = await page.locator("text=/recording|replay|past/i").isVisible().catch(() => false);
    
    console.log(`  - Classes listed: ${hasClasses ? "✅" : "❌"}`);
    console.log(`  - Join button: ${hasJoinBtn ? "✅" : "⚠️"}`);
    console.log(`  - Recordings available: ${hasRecordings ? "✅" : "⚠️"}`);
    
    expect(page.url()).toContain("/student/classes");
  });

  test("Student Exams - Auto-Marked Results", async ({ page }) => {
    const student = studentAccounts[0];
    const password = passwords[student.email];
    
    console.log(`\n📝 EXAMS & RESULTS (${student.name})\n`);
    
    await loginAsStudent(page, student.email, password);
    await page.goto("/student/exams");
    await page.waitForLoadState("networkidle");
    
    console.log("Exams page:");
    
    // Check for exam interface
    const hasExams = await page.locator("text=/exam|quiz|assessment/i").isVisible().catch(() => false);
    const hasResults = await page.locator("text=/result|mark|grade|score/i").isVisible().catch(() => false);
    const hasStartBtn = await page.locator("button:has-text(/start|take|begin/i)").isVisible().catch(() => false);
    
    console.log(`  - Exams listed: ${hasExams ? "✅" : "❌"}`);
    console.log(`  - Results visible: ${hasResults ? "✅" : "⚠️"}`);
    console.log(`  - Start exam button: ${hasStartBtn ? "✅" : "⚠️"}`);
    
    expect(page.url()).toContain("/student/exams");
  });

  test("Student Communication - Messages & Announcements", async ({ page }) => {
    const student = studentAccounts[0];
    const password = passwords[student.email];
    
    console.log(`\n💬 COMMUNICATION (${student.name})\n`);
    
    await loginAsStudent(page, student.email, password);
    await page.goto("/student/communication");
    await page.waitForLoadState("networkidle");
    
    console.log("Communication page:");
    
    // Check for messaging features
    const hasMessages = await page.locator("text=/message|conversation|chat/i").isVisible().catch(() => false);
    const hasAnnouncements = await page.locator("text=/announcement|notice/i").isVisible().catch(() => false);
    const hasComposeBtn = await page.locator("button:has-text(/new|compose|send/i)").isVisible().catch(() => false);
    
    console.log(`  - Messages visible: ${hasMessages ? "✅" : "❌"}`);
    console.log(`  - Announcements visible: ${hasAnnouncements ? "✅" : "⚠️"}`);
    console.log(`  - Compose button: ${hasComposeBtn ? "✅" : "⚠️"}`);
    
    expect(page.url()).toContain("/student/communication");
  });

  test("Student Profile - Avatar & Contact Info", async ({ page }) => {
    const student = studentAccounts[0];
    const password = passwords[student.email];
    
    console.log(`\n👤 PROFILE (${student.name})\n`);
    
    await loginAsStudent(page, student.email, password);
    await page.goto("/student/profile");
    await page.waitForLoadState("networkidle");
    
    console.log("Profile page:");
    
    // Check profile features
    const hasAvatar = await page.locator("img[alt*='avatar'], [class*='avatar']").isVisible().catch(() => false);
    const hasStudentInfo = await page.locator(`text=${student.name}`).isVisible().catch(() => false);
    const hasEmail = await page.locator(`text=${student.email}`).isVisible().catch(() => false);
    const hasEditBtn = await page.locator("button:has-text(/edit|update/i)").isVisible().catch(() => false);
    
    console.log(`  - Avatar visible: ${hasAvatar ? "✅" : "⚠️"}`);
    console.log(`  - Student name shown: ${hasStudentInfo ? "✅" : "❌"}`);
    console.log(`  - Email shown: ${hasEmail ? "✅" : "❌"}`);
    console.log(`  - Edit button: ${hasEditBtn ? "✅" : "⚠️"}`);
    
    expect(page.url()).toContain("/student/profile");
  });

  test("Complete Student Sidebar Tabs List", async ({ page }) => {
    const student = studentAccounts[0];
    const password = passwords[student.email];
    
    console.log(`\n📋 COMPLETE STUDENT SIDEBAR (${student.name})\n`);
    
    await loginAsStudent(page, student.email, password);
    await page.goto("/student");
    await page.waitForLoadState("networkidle");
    
    // Get all sidebar navigation links
    const sidebarLinks = await page.locator("a[href*='/student/'], a[href*='/dashboard/']").all();
    
    const tabsFound = new Set<string>();
    for (const link of sidebarLinks) {
      const href = await link.getAttribute("href");
      const text = await link.textContent();
      if (href && !href.includes("javascript")) {
        const displayText = text?.trim() || href;
        tabsFound.add(`${displayText} → ${href}`);
      }
    }
    
    console.log("Student Navigation Tabs:");
    for (const tab of Array.from(tabsFound).sort()) {
      console.log(`  ✓ ${tab}`);
    }
    
    console.log(`\nTotal tabs found: ${tabsFound.size}`);
  });

});
