/**
 * Email System Verification Script
 * 
 * Verifies that the email system is properly configured and functional
 * Run with: npx tsx verify-email-system.ts
 */

import { db } from "@/lib/db";

// ANSI colors for terminal output
const colors = {
  reset: "\x1b[0m",
  green: "\x1b[32m",
  red: "\x1b[31m",
  yellow: "\x1b[33m",
  blue: "\x1b[34m",
  cyan: "\x1b[36m",
};

function log(emoji: string, message: string, color = colors.reset) {
  console.log(`${color}${emoji} ${message}${colors.reset}`);
}

async function verifyEmailSystem() {
  console.log("\n" + "=".repeat(60));
  log("📧", "Email System Verification for Student Account Creation", colors.cyan);
  console.log("=".repeat(60) + "\n");

  let allChecks = true;

  // 1. Environment Variables
  log("🔍", "Checking Environment Variables...", colors.blue);
  
  const resendKey = process.env.RESEND_API_KEY;
  if (resendKey && resendKey !== "DEMO_KEY" && !resendKey.startsWith("DEMO_")) {
    log("✅", `RESEND_API_KEY: Configured (${resendKey.substring(0, 10)}...)`, colors.green);
  } else {
    log("⚠️ ", "RESEND_API_KEY: Not configured or demo mode", colors.yellow);
  }

  const emailFrom = process.env.EMAIL_FROM;
  if (emailFrom && emailFrom.includes("@")) {
    log("✅", `EMAIL_FROM: ${emailFrom}`, colors.green);
  } else {
    log("❌", "EMAIL_FROM: Not configured", colors.red);
    allChecks = false;
  }

  const siteUrl = process.env.NEXTAUTH_URL;
  if (siteUrl && siteUrl.match(/^https?:\/\//)) {
    log("✅", `NEXTAUTH_URL: ${siteUrl}`, colors.green);
  } else {
    log("❌", "NEXTAUTH_URL: Not configured", colors.red);
    allChecks = false;
  }

  const appEnv = process.env.APP_ENV || "development";
  log("ℹ️ ", `APP_ENV: ${appEnv}`, colors.cyan);

  console.log("");

  // 2. Database Schema
  log("🔍", "Checking Database Schema...", colors.blue);

  try {
    const inviteCount = await db.staffInvite.count();
    log("✅", `StaffInvite table accessible (${inviteCount} records)`, colors.green);
  } catch (err) {
    log("❌", "StaffInvite table error: " + (err instanceof Error ? err.message : String(err)), colors.red);
    allChecks = false;
  }

  try {
    const pendingStudents = await db.user.count({
      where: { status: "PENDING_ACCEPTANCE", role: "STUDENT" },
    });
    log("✅", `User table accessible (${pendingStudents} pending students)`, colors.green);
  } catch (err) {
    log("❌", "User table error: " + (err instanceof Error ? err.message : String(err)), colors.red);
    allChecks = false;
  }

  try {
    const failedEmailCount = await db.failedEmail.count();
    log("✅", `FailedEmail table accessible (${failedEmailCount} failed emails)`, colors.green);
    
    if (failedEmailCount > 0) {
      log("⚠️ ", `Found ${failedEmailCount} failed emails - may need retry`, colors.yellow);
    }
  } catch (err) {
    log("❌", "FailedEmail table error: " + (err instanceof Error ? err.message : String(err)), colors.red);
    allChecks = false;
  }

  console.log("");

  // 3. Data Check
  log("🔍", "Checking Recent Activity...", colors.blue);

  try {
    const recentApplications = await db.application.count({
      where: {
        createdAt: {
          gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // Last 7 days
        },
      },
    });
    log("ℹ️ ", `Applications in last 7 days: ${recentApplications}`, colors.cyan);

    const recentStudents = await db.user.count({
      where: {
        role: "STUDENT",
        createdAt: {
          gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
        },
      },
    });
    log("ℹ️ ", `Students created in last 7 days: ${recentStudents}`, colors.cyan);

    const recentInvites = await db.staffInvite.count({
      where: {
        role: "STUDENT",
        createdAt: {
          gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
        },
      },
    });
    log("ℹ️ ", `Invites sent in last 7 days: ${recentInvites}`, colors.cyan);

    const acceptedInvites = await db.staffInvite.count({
      where: {
        role: "STUDENT",
        acceptedAt: { not: null },
        createdAt: {
          gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
        },
      },
    });
    log("ℹ️ ", `Invites accepted in last 7 days: ${acceptedInvites}`, colors.cyan);

    const expiredInvites = await db.staffInvite.count({
      where: {
        role: "STUDENT",
        acceptedAt: null,
        expiresAt: { lt: new Date() },
      },
    });
    if (expiredInvites > 0) {
      log("⚠️ ", `Expired unaccepted invites: ${expiredInvites}`, colors.yellow);
    }
  } catch (err) {
    log("❌", "Data check error: " + (err instanceof Error ? err.message : String(err)), colors.red);
  }

  console.log("");

  // 4. Code Path Verification
  log("🔍", "Verifying Code Paths...", colors.blue);

  const fs = require("fs");
  const path = require("path");

  // Check if email sending code exists
  const emailFilePath = path.join(process.cwd(), "src/lib/email/index.ts");
  if (fs.existsSync(emailFilePath)) {
    const emailContent = fs.readFileSync(emailFilePath, "utf-8");
    
    if (emailContent.includes('"student-invite"')) {
      log("✅", "Email template 'student-invite' found in src/lib/email/index.ts", colors.green);
    } else {
      log("❌", "Email template 'student-invite' NOT found", colors.red);
      allChecks = false;
    }

    if (emailContent.includes("sendEmail")) {
      log("✅", "sendEmail function defined", colors.green);
    } else {
      log("❌", "sendEmail function NOT found", colors.red);
      allChecks = false;
    }
  } else {
    log("❌", "Email file not found at src/lib/email/index.ts", colors.red);
    allChecks = false;
  }

  // Check API routes
  const createFromAppPath = path.join(
    process.cwd(),
    "src/app/api/admin/accounts/create-from-application/route.ts"
  );
  if (fs.existsSync(createFromAppPath)) {
    const content = fs.readFileSync(createFromAppPath, "utf-8");
    if (content.includes("sendEmail") && content.includes("student-invite")) {
      log("✅", "Create-from-application API sends email", colors.green);
    } else {
      log("❌", "Create-from-application API does NOT send email", colors.red);
      allChecks = false;
    }
  }

  const studentsApiPath = path.join(process.cwd(), "src/app/api/admin/students/route.ts");
  if (fs.existsSync(studentsApiPath)) {
    const content = fs.readFileSync(studentsApiPath, "utf-8");
    if (content.includes("sendEmail") && content.includes("student-invite")) {
      log("✅", "Students API sends email", colors.green);
    } else {
      log("❌", "Students API does NOT send email", colors.red);
      allChecks = false;
    }
  }

  console.log("");

  // 5. Summary
  console.log("=".repeat(60));
  if (allChecks) {
    log("✅", "ALL CHECKS PASSED - Email system is configured correctly!", colors.green);
  } else {
    log("⚠️ ", "Some checks failed - review the issues above", colors.yellow);
  }
  console.log("=".repeat(60));

  console.log("\n" + colors.cyan + "📋 How the System Works:" + colors.reset);
  console.log("1. Admin creates student from application or manually");
  console.log("2. System generates unique registration number (e.g., NUR-001-2026)");
  console.log("3. System creates secure activation token (valid 7 days)");
  console.log("4. Email sent to student with activation link");
  console.log("5. Student clicks link, sets password, and activates account");
  console.log("6. Student can now log in and access their dashboard");

  console.log("\n" + colors.cyan + "📧 Email Template Variables:" + colors.reset);
  console.log("- {{name}} - Student's full name");
  console.log("- {{studentNumber}} - Generated registration number");
  console.log("- {{courseName}} - Course title");
  console.log("- {{inviteUrl}} - Activation link");

  console.log("\n" + colors.cyan + "🔗 Activation Link Format:" + colors.reset);
  console.log(`${siteUrl}/invite/[64-character-hex-token]`);

  console.log("\n" + colors.cyan + "🧪 Manual Testing:" + colors.reset);
  console.log("1. Start dev server: npm run dev");
  console.log("2. Login as admin: admin@mtc.ac.ug");
  console.log("3. Go to: /admin/accounts or /admin/admissions");
  console.log("4. Create student from an application");
  console.log("5. Check email at: /dev/mail (dev mode)");
  console.log("6. Click activation link to test student flow");

  if (appEnv === "development" || appEnv === "staging") {
    console.log("\n" + colors.yellow + "⚠️  Demo Mode Active:" + colors.reset);
    console.log("Emails are logged to console and viewable at /dev/mail");
    console.log("Real emails are NOT sent unless APP_ENV=production");
  }

  console.log("\n");

  await db.$disconnect();
}

// Run verification
verifyEmailSystem()
  .then(() => {
    process.exit(0);
  })
  .catch((err) => {
    console.error(colors.red + "❌ Verification failed:" + colors.reset, err);
    process.exit(1);
  });
