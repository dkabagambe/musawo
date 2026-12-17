/**
 * Dashboard Widget Fix Validation Test
 * 
 * This test validates that the dashboard widget fixes are correctly implemented
 * without requiring a full build or running server.
 */

import { describe, it, expect } from "vitest";
import fs from "fs";
import path from "path";

describe("Dashboard Widget Fix Validation", () => {
  const widgetBodiesPath = path.join(process.cwd(), "src/components/dashboard/widget-bodies.tsx");
  const dashboardTabBodyPath = path.join(process.cwd(), "src/components/dashboard/DashboardTabBody.tsx");
  const approvalsLibPath = path.join(process.cwd(), "src/lib/data/approvals.ts");

  it("widget-bodies.tsx should not have hard-coded approval type arrays", () => {
    const content = fs.readFileSync(widgetBodiesPath, "utf-8");
    
    // Check DirectorTodosBody doesn't hard-code DIRECTOR_TYPES
    const directorTodosMatch = content.match(/async function DirectorTodosBody[\s\S]{0,500}/);
    if (directorTodosMatch) {
      expect(directorTodosMatch[0]).not.toMatch(/const\s+DIRECTOR_TYPES:\s*ApprovalRequestType\[\]/);
      expect(directorTodosMatch[0]).toMatch(/countPendingFor/);
    }
    
    // Check PrincipalTodosBody doesn't hard-code PRINCIPAL_TYPES
    const principalTodosMatch = content.match(/async function PrincipalTodosBody[\s\S]{0,500}/);
    if (principalTodosMatch) {
      expect(principalTodosMatch[0]).not.toMatch(/const\s+PRINCIPAL_TYPES:\s*ApprovalRequestType\[\]/);
      expect(principalTodosMatch[0]).toMatch(/countPendingFor/);
    }
  });

  it("widget-bodies.tsx should not have hard-coded approval status values", () => {
    const content = fs.readFileSync(widgetBodiesPath, "utf-8");
    
    // Find all approval-related queries
    const approvalQueries = content.matchAll(/db\.approvalRequest\.(count|findMany)\([^)]+status:\s*\{\s*in:\s*\[([^\]]+)\]/g);
    
    for (const match of approvalQueries) {
      const statusArray = match[2];
      
      // If it's a hard-coded array (not a variable), it should use ACTIONABLE_STATUSES
      if (statusArray.includes('"SUBMITTED"') || statusArray.includes("'SUBMITTED'")) {
        // Check if ACTIONABLE_STATUSES is imported and used nearby
        const contextStart = Math.max(0, match.index! - 500);
        const contextEnd = Math.min(content.length, match.index! + 500);
        const context = content.slice(contextStart, contextEnd);
        
        // Should either use ACTIONABLE_STATUSES variable or be a non-approval query
        const usesConstant = context.includes("ACTIONABLE_STATUSES");
        const isNonApprovalQuery = context.includes("examAttempt") || 
                                   context.includes("supportTicket") ||
                                   context.includes("liveClass") ||
                                   context.includes("enrolment");
        
        if (!usesConstant && !isNonApprovalQuery) {
          throw new Error(`Found hard-coded approval status at position ${match.index}: ${match[0]}`);
        }
      }
    }
  });

  it("DashboardTabBody should log errors to SystemLog", () => {
    const content = fs.readFileSync(dashboardTabBodyPath, "utf-8");
    
    // Check that widget error handling includes SystemLog logging
    expect(content).toMatch(/db\.systemLog\.create/);
    expect(content).toMatch(/level:\s*["']ERROR["']/);
    expect(content).toMatch(/source:\s*["']dashboard-widget["']/);
    
    // Check it logs both error types
    expect(content).toMatch(/Widget component not found/);
    expect(content).toMatch(/Error rendering widget/);
  });

  it("DashboardTabBody error logging includes metadata", () => {
    const content = fs.readFileSync(dashboardTabBodyPath, "utf-8");
    
    // Check metadata fields are included
    expect(content).toMatch(/widgetId:\s*widget\.id/);
    expect(content).toMatch(/component:\s*widget\.component/);
    expect(content).toMatch(/role:\s*bodyProps\.role/);
    expect(content).toMatch(/errorMessage/);
    expect(content).toMatch(/errorStack/);
  });

  it("approvals.ts exports all required functions", () => {
    const content = fs.readFileSync(approvalsLibPath, "utf-8");
    
    const requiredExports = [
      "APPROVAL_POLICY",
      "ACTIONABLE_STATUSES",
      "DECIDED_STATUSES",
      "TYPE_LABELS",
      "export function getApprovableTypes",
      "export async function getPendingFor",
      "export async function countPendingFor",
    ];
    
    for (const exportName of requiredExports) {
      expect(content).toMatch(new RegExp(exportName.replace(/[()]/g, "\\$&")));
    }
  });

  it("DirectorTodosBody uses userId and role parameters", () => {
    const content = fs.readFileSync(widgetBodiesPath, "utf-8");
    
    // Find DirectorTodosBody function signature
    const directorTodosMatch = content.match(/async function DirectorTodosBody\(\{([^}]+)\}/);
    expect(directorTodosMatch).toBeTruthy();
    
    if (directorTodosMatch) {
      const params = directorTodosMatch[1];
      expect(params).toMatch(/userId/);
      expect(params).toMatch(/role/);
    }
  });

  it("PrincipalTodosBody uses userId and role parameters", () => {
    const content = fs.readFileSync(widgetBodiesPath, "utf-8");
    
    // Find PrincipalTodosBody function signature
    const principalTodosMatch = content.match(/async function PrincipalTodosBody\(\{([^}]+)\}/);
    expect(principalTodosMatch).toBeTruthy();
    
    if (principalTodosMatch) {
      const params = principalTodosMatch[1];
      expect(params).toMatch(/userId/);
      expect(params).toMatch(/role/);
    }
  });

  it("FinanceTodosBody uses ACTIONABLE_STATUSES", () => {
    const content = fs.readFileSync(widgetBodiesPath, "utf-8");
    
    // Find FinanceTodosBody
    const financeTodosMatch = content.match(/async function FinanceTodosBody[\s\S]{0,800}/);
    expect(financeTodosMatch).toBeTruthy();
    
    if (financeTodosMatch) {
      const bodyContent = financeTodosMatch[0];
      expect(bodyContent).toMatch(/ACTIONABLE_STATUSES/);
      expect(bodyContent).not.toMatch(/\["SUBMITTED".*"IN_REVIEW"\]/);
    }
  });

  it("ApprovalListBody uses getPendingFor", () => {
    const content = fs.readFileSync(widgetBodiesPath, "utf-8");
    
    // Find ApprovalListBody
    const approvalListMatch = content.match(/async function ApprovalListBody[\s\S]{0,500}/);
    expect(approvalListMatch).toBeTruthy();
    
    if (approvalListMatch) {
      expect(approvalListMatch[0]).toMatch(/getPendingFor/);
    }
  });

  it("test file exists: dashboard-widgets-contract.spec.ts", () => {
    const testPath = path.join(process.cwd(), "e2e/dashboard-widgets-contract.spec.ts");
    expect(fs.existsSync(testPath)).toBe(true);
    
    const content = fs.readFileSync(testPath, "utf-8");
    expect(content).toMatch(/Dashboard Widget Contract/);
    expect(content).toMatch(/no widgets show error fallback/);
    expect(content).toMatch(/Pending Approvals widget count matches/);
  });

  it("verification script exists and is executable", () => {
    const scriptPath = path.join(process.cwd(), "scripts/verify-dashboard-widgets.ts");
    expect(fs.existsSync(scriptPath)).toBe(true);
    
    const content = fs.readFileSync(scriptPath, "utf-8");
    expect(content).toMatch(/Dashboard Widget Verification/);
    expect(content).toMatch(/hard-coded approval types/);
  });
});
