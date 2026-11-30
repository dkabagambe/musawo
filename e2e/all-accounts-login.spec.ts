import { test, expect } from "@playwright/test";
import * as fs from "fs";
import * as path from "path";

// Load passwords from PRESENTATION_PASSWORD environment variable
const presentationPassword = process.env.PRESENTATION_PASSWORD || "{}";
let passwords: Record<string, string> = {};

try {
  passwords = JSON.parse(presentationPassword);
} catch (error) {
  console.warn("Failed to parse PRESENTATION_PASSWORD, tests may fail");
}

const accounts = [
  { email: "director@mtc.ac.ug", name: "Dr. Mathias Senyondo", password: passwords["director@mtc.ac.ug"], expectedRole: /director/ },
  { email: "principal@mtc.ac.ug", name: "Nankya Shanita", password: passwords["principal@mtc.ac.ug"], expectedRole: /principal/ },
  { email: "admin@mtc.ac.ug", name: "Rahiima Nakiyimba", password: passwords["admin@mtc.ac.ug"], expectedRole: /admin/ },
  { email: "itadmin@mtc.ac.ug", name: "Daniel Kabagambe", password: passwords["itadmin@mtc.ac.ug"], expectedRole: /system|admin/ },
  { email: "tutor@mtc.ac.ug", name: "Joel Mirembe", password: passwords["tutor@mtc.ac.ug"], expectedRole: /tutor/ },
  { email: "tutor1@mtc.ac.ug", name: "Jennifer Atim", password: passwords["tutor1@mtc.ac.ug"], expectedRole: /tutor/ },
  { email: "student1@mtc.ac.ug", name: "Ronald Mugisha", password: passwords["student1@mtc.ac.ug"], expectedRole: /student|dashboard/ },
  { email: "student2@mtc.ac.ug", name: "Susan Laker", password: passwords["student2@mtc.ac.ug"], expectedRole: /student|dashboard/ },
  { email: "student3@mtc.ac.ug", name: "Maria Nakato", password: passwords["student3@mtc.ac.ug"], expectedRole: /student|dashboard/ },
  { email: "student4@mtc.ac.ug", name: "Brian Tendo", password: passwords["student4@mtc.ac.ug"], expectedRole: /student|dashboard/ },
];

async function loginAndVerify(page, email: string, password: string, expectedRoleRegex, name: string) {
  await page.goto("/login");
  await page.waitForLoadState("domcontentloaded");
  await page.waitForTimeout(500);
  
  // Fill credentials
  await page.locator('input[type="email"]').fill(email);
  await page.locator('input[type="password"]').fill(password);
  
  // Submit
  await page.locator('button[type="submit"]:has-text("Sign in")').click();
  
  // Wait for redirect to any dashboard/portal
  await page.waitForURL(expectedRoleRegex, { timeout: 20000 });
  
  expect(page.url()).toMatch(expectedRoleRegex);
  
  return true;
}

test.describe("Production - All 10 Accounts Login Test", () => {
  
  for (const account of accounts) {
    test(`Login: ${account.name} (${account.email})`, async ({ page }) => {
      const success = await loginAndVerify(page, account.email, account.password, account.expectedRole, account.name);
      expect(success).toBe(true);
      console.log(`✓ ${account.email} - Successfully logged in and reached ${page.url()}`);
    });
  }

});
