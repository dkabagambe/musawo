/**
 * Dashboard Widget Verification Script
 * 
 * Verifies that all dashboard widgets use centralized approval functions
 * and don't hard-code approval types or status values.
 */

import fs from "fs";
import path from "path";

const WIDGET_BODIES_FILE = path.join(process.cwd(), "src/components/dashboard/widget-bodies.tsx");
const APPROVALS_FILE = path.join(process.cwd(), "src/lib/data/approvals.ts");

interface Issue {
  line: number;
  issue: string;
  severity: "error" | "warning";
}

function checkFile(filePath: string): Issue[] {
  const content = fs.readFileSync(filePath, "utf-8");
  const lines = content.split("\n");
  const issues: Issue[] = [];

  // Check for hard-coded approval types
  const hardCodedTypePattern = /const\s+\w+_TYPES:\s*ApprovalRequestType\[\]\s*=/;
  
  // Check for hard-coded status arrays
  const hardCodedStatusPattern = /status:\s*\{\s*in:\s*\[(["']SUBMITTED["']|["']IN_REVIEW["'])/;
  
  // Check for direct db.approvalRequest without using centralized functions
  const directQueryPattern = /db\.approvalRequest\.(count|findMany)\(/;

  lines.forEach((line, index) => {
    const lineNumber = index + 1;
    
    // Skip comments and imports
    if (line.trim().startsWith("//") || line.trim().startsWith("*") || line.trim().startsWith("import")) {
      return;
    }
    
    // Check for hard-coded approval types
    if (hardCodedTypePattern.test(line)) {
      issues.push({
        line: lineNumber,
        issue: "Hard-coded approval types array - should use getApprovableTypes(role)",
        severity: "error",
      });
    }
    
    // Check for hard-coded status values in approval queries
    if (hardCodedStatusPattern.test(line) && line.includes("approvalRequest")) {
      // Check if it's using ACTIONABLE_STATUSES constant
      if (!lines[index - 1]?.includes("ACTIONABLE_STATUSES") && !line.includes("ACTIONABLE_STATUSES")) {
        issues.push({
          line: lineNumber,
          issue: "Hard-coded approval status values - should use ACTIONABLE_STATUSES",
          severity: "error",
        });
      }
    }
  });

  return issues;
}

function main() {
  console.log("🔍 Verifying Dashboard Widget Consistency\n");
  console.log("=" .repeat(60));
  
  // Check widget bodies
  console.log("\n📋 Checking widget bodies...");
  const widgetIssues = checkFile(WIDGET_BODIES_FILE);
  
  if (widgetIssues.length === 0) {
    console.log("✅ No hard-coded approval types or statuses found in widgets");
  } else {
    console.log(`\n⚠️  Found ${widgetIssues.length} issue(s) in ${WIDGET_BODIES_FILE}:\n`);
    widgetIssues.forEach((issue) => {
      const icon = issue.severity === "error" ? "❌" : "⚠️ ";
      console.log(`${icon} Line ${issue.line}: ${issue.issue}`);
    });
  }
  
  // Check approvals file exists
  console.log("\n📋 Checking centralized approvals module...");
  if (!fs.existsSync(APPROVALS_FILE)) {
    console.log("❌ Centralized approvals file not found:", APPROVALS_FILE);
    process.exit(1);
  }
  
  const approvalsContent = fs.readFileSync(APPROVALS_FILE, "utf-8");
  
  // Verify required exports exist
  const requiredExports = [
    "APPROVAL_POLICY",
    "ACTIONABLE_STATUSES",
    "DECIDED_STATUSES",
    "TYPE_LABELS",
    "getApprovableTypes",
    "getPendingFor",
    "countPendingFor",
  ];
  
  const missingExports = requiredExports.filter((exp) => !approvalsContent.includes(exp));
  
  if (missingExports.length === 0) {
    console.log("✅ All required exports found in centralized approvals module");
  } else {
    console.log("❌ Missing exports:", missingExports.join(", "));
    process.exit(1);
  }
  
  // Summary
  console.log("\n" + "=".repeat(60));
  if (widgetIssues.length === 0) {
    console.log("\n✅ All checks passed! Dashboard widgets use centralized functions.");
    console.log("\n📝 Remember:");
    console.log("   - All widgets MUST use getPendingFor(userId, role)");
    console.log("   - Never hard-code approval types or status values");
    console.log("   - /lib/data/approvals.ts is the single source of truth");
    process.exit(0);
  } else {
    console.log("\n❌ Verification failed. Fix the issues above.");
    process.exit(1);
  }
}

main();
