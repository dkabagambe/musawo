import { test, expect } from "@playwright/test";
import * as fs from "fs";
import * as path from "path";

// Load passwords from passwords.json
const presentationPassword = process.env.PRESENTATION_PASSWORD || "{}";
let passwords: Record<string, string> = {};

try {
  passwords = JSON.parse(presentationPassword);
} catch (error) {
  console.warn("Failed to parse PRESENTATION_PASSWORD, tests may fail");
}

const accounts = [
  { email: "director@mtc.ac.ug", name: "Director", password: passwords["director@mtc.ac.ug"], role: "director" },
  { email: "principal@mtc.ac.ug", name: "Principal", password: passwords["principal@mtc.ac.ug"], role: "principal" },
  { email: "admin@mtc.ac.ug", name: "Admin", password: passwords["admin@mtc.ac.ug"], role: "admin" },
  { email: "itadmin@mtc.ac.ug", name: "IT Admin", password: passwords["itadmin@mtc.ac.ug"], role: "admin" },
  { email: "tutor@mtc.ac.ug", name: "Tutor", password: passwords["tutor@mtc.ac.ug"], role: "tutor" },
  { email: "tutor1@mtc.ac.ug", name: "Tutor2", password: passwords["tutor1@mtc.ac.ug"], role: "tutor" },
  { email: "student1@mtc.ac.ug", name: "Student1", password: passwords["student1@mtc.ac.ug"], role: "student" },
  { email: "student2@mtc.ac.ug", name: "Student2", password: passwords["student2@mtc.ac.ug"], role: "student" },
  { email: "student3@mtc.ac.ug", name: "Student3", password: passwords["student3@mtc.ac.ug"], role: "student" },
  { email: "student4@mtc.ac.ug", name: "Student4", password: passwords["student4@mtc.ac.ug"], role: "student" },
];

async function loginWithPassword(page, email: string, password: string) {
  await page.goto("/login");
  await page.waitForLoadState("networkidle");
  
  // Enter credentials
  await page.fill('input[type="email"]', email);
  await page.fill('input[type="password"]', password);
  
  // Submit
  await page.click('button[type="submit"]');
  
  // Wait for redirect to dashboard
  await page.waitForURL(/\/(director|principal|admin|tutor|student)/, { timeout: 20000 });
}

test.describe("Production Login & Tab Tests - All Accounts", () => {

  test("Director - Login and test all tabs", async ({ page }) => {
    const account = accounts.find(a => a.role === "director");
    
    await loginWithPassword(page, account.email, account.password);
    expect(page.url()).toContain("/director");
    
    // Dashboard
    await page.goto("/director");
    await page.waitForLoadState("networkidle");
    expect(page.url()).toContain("/director");
    console.log("✓ Director Dashboard");
    
    // Approvals
    await page.goto("/director/approvals");
    await page.waitForLoadState("networkidle");
    expect(page.url()).toContain("/approvals");
    console.log("✓ Director Approvals");
    
    // Reports
    await page.goto("/director/reports");
    await page.waitForLoadState("networkidle");
    expect(page.url()).toContain("/reports");
    console.log("✓ Director Reports");
    
    // Profile
    await page.goto("/director/profile");
    await page.waitForLoadState("networkidle");
    expect(page.url()).toContain("/profile");
    console.log("✓ Director Profile");
  });

  test("Principal - Login and test all tabs", async ({ page }) => {
    const account = accounts.find(a => a.role === "principal");
    
    await loginWithPassword(page, account.email, account.password);
    expect(page.url()).toContain("/principal");
    
    // Dashboard
    await page.goto("/principal");
    await page.waitForLoadState("networkidle");
    expect(page.url()).toContain("/principal");
    console.log("✓ Principal Dashboard");
    
    // Students
    await page.goto("/principal/students");
    await page.waitForLoadState("networkidle");
    expect(page.url()).toContain("/students");
    console.log("✓ Principal Students");
    
    // Courses
    await page.goto("/principal/courses");
    await page.waitForLoadState("networkidle");
    expect(page.url()).toContain("/courses");
    console.log("✓ Principal Courses");
    
    // Finance
    await page.goto("/principal/finance");
    await page.waitForLoadState("networkidle");
    expect(page.url()).toContain("/finance");
    console.log("✓ Principal Finance");
    
    // Approvals
    await page.goto("/principal/approvals");
    await page.waitForLoadState("networkidle");
    expect(page.url()).toContain("/approvals");
    console.log("✓ Principal Approvals");
    
    // Reports
    await page.goto("/principal/reports");
    await page.waitForLoadState("networkidle");
    expect(page.url()).toContain("/reports");
    console.log("✓ Principal Reports");
    
    // Profile
    await page.goto("/principal/profile");
    await page.waitForLoadState("networkidle");
    expect(page.url()).toContain("/profile");
    console.log("✓ Principal Profile");
  });

  test("Admin - Login and test all tabs", async ({ page }) => {
    const account = accounts.find(a => a.email === "admin@mtc.ac.ug");
    
    await loginWithPassword(page, account.email, account.password);
    expect(page.url()).toContain("/admin");
    
    // Dashboard
    await page.goto("/admin");
    await page.waitForLoadState("networkidle");
    expect(page.url()).toContain("/admin");
    console.log("✓ Admin Dashboard");
    
    // Students
    await page.goto("/admin/students");
    await page.waitForLoadState("networkidle");
    expect(page.url()).toContain("/students");
    console.log("✓ Admin Students");
    
    // Admissions
    await page.goto("/admin/admissions");
    await page.waitForLoadState("networkidle");
    expect(page.url()).toContain("/admissions");
    console.log("✓ Admin Admissions");
    
    // Courses
    await page.goto("/admin/courses");
    await page.waitForLoadState("networkidle");
    expect(page.url()).toContain("/courses");
    console.log("✓ Admin Courses");
    
    // Finance
    await page.goto("/admin/finance");
    await page.waitForLoadState("networkidle");
    expect(page.url()).toContain("/finance");
    console.log("✓ Admin Finance");
    
    // Communication
    await page.goto("/admin/communication");
    await page.waitForLoadState("networkidle");
    expect(page.url()).toContain("/communication");
    console.log("✓ Admin Communication");
    
    // Profile
    await page.goto("/admin/profile");
    await page.waitForLoadState("networkidle");
    expect(page.url()).toContain("/profile");
    console.log("✓ Admin Profile");
  });

  test("IT Admin - Login and test all tabs", async ({ page }) => {
    const account = accounts.find(a => a.email === "itadmin@mtc.ac.ug");
    
    await loginWithPassword(page, account.email, account.password);
    expect(page.url()).toContain("/admin");
    
    // Dashboard
    await page.goto("/admin");
    await page.waitForLoadState("networkidle");
    expect(page.url()).toContain("/admin");
    console.log("✓ IT Admin Dashboard");
    
    // Profile
    await page.goto("/admin/profile");
    await page.waitForLoadState("networkidle");
    expect(page.url()).toContain("/profile");
    console.log("✓ IT Admin Profile");
  });

  test("Tutor - Login and test all tabs", async ({ page }) => {
    const account = accounts.find(a => a.email === "tutor@mtc.ac.ug");
    
    await loginWithPassword(page, account.email, account.password);
    expect(page.url()).toContain("/tutor");
    
    // Dashboard
    await page.goto("/tutor");
    await page.waitForLoadState("networkidle");
    expect(page.url()).toContain("/tutor");
    console.log("✓ Tutor Dashboard");
    
    // Courses
    await page.goto("/tutor/courses");
    await page.waitForLoadState("networkidle");
    expect(page.url()).toContain("/courses");
    console.log("✓ Tutor Courses");
    
    // Classes
    await page.goto("/tutor/classes");
    await page.waitForLoadState("networkidle");
    expect(page.url()).toContain("/classes");
    console.log("✓ Tutor Classes");
    
    // Communication
    await page.goto("/tutor/communication");
    await page.waitForLoadState("networkidle");
    expect(page.url()).toContain("/communication");
    console.log("✓ Tutor Communication");
    
    // Profile
    await page.goto("/tutor/profile");
    await page.waitForLoadState("networkidle");
    expect(page.url()).toContain("/profile");
    console.log("✓ Tutor Profile");
  });

  test("Tutor2 - Login and verify access", async ({ page }) => {
    const account = accounts.find(a => a.email === "tutor1@mtc.ac.ug");
    
    await loginWithPassword(page, account.email, account.password);
    expect(page.url()).toContain("/tutor");
    console.log("✓ Tutor2 Login successful");
  });

  test("Student1 - Login and test all tabs", async ({ page }) => {
    const account = accounts.find(a => a.email === "student1@mtc.ac.ug");
    
    await loginWithPassword(page, account.email, account.password);
    expect(page.url()).toContain("/student");
    
    // Dashboard
    await page.goto("/student");
    await page.waitForLoadState("networkidle");
    expect(page.url()).toContain("/student");
    console.log("✓ Student1 Dashboard");
    
    // Courses
    await page.goto("/student/courses");
    await page.waitForLoadState("networkidle");
    expect(page.url()).toContain("/courses");
    console.log("✓ Student1 Courses");
    
    // Classes
    await page.goto("/student/classes");
    await page.waitForLoadState("networkidle");
    expect(page.url()).toContain("/classes");
    console.log("✓ Student1 Classes");
    
    // Learning
    await page.goto("/student/learning");
    await page.waitForLoadState("networkidle");
    expect(page.url()).toContain("/learning");
    console.log("✓ Student1 Learning");
    
    // Exams & Results
    await page.goto("/student/exams");
    await page.waitForLoadState("networkidle");
    expect(page.url()).toContain("/exams");
    console.log("✓ Student1 Exams");
    
    // Communication
    await page.goto("/student/communication");
    await page.waitForLoadState("networkidle");
    expect(page.url()).toContain("/communication");
    console.log("✓ Student1 Communication");
    
    // Profile
    await page.goto("/student/profile");
    await page.waitForLoadState("networkidle");
    expect(page.url()).toContain("/profile");
    console.log("✓ Student1 Profile");
  });

  test("Student2 - Login and verify access", async ({ page }) => {
    const account = accounts.find(a => a.email === "student2@mtc.ac.ug");
    
    await loginWithPassword(page, account.email, account.password);
    expect(page.url()).toContain("/student");
    console.log("✓ Student2 Login successful");
  });

  test("Student3 - Login and verify access", async ({ page }) => {
    const account = accounts.find(a => a.email === "student3@mtc.ac.ug");
    
    await loginWithPassword(page, account.email, account.password);
    expect(page.url()).toContain("/student");
    console.log("✓ Student3 Login successful");
  });

  test("Student4 - Login and verify access", async ({ page }) => {
    const account = accounts.find(a => a.email === "student4@mtc.ac.ug");
    
    await loginWithPassword(page, account.email, account.password);
    expect(page.url()).toContain("/student");
    console.log("✓ Student4 Login successful");
  });

});
