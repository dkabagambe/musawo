/**
 * SINGLE SOURCE OF TRUTH FOR APPROVAL DATA
 * 
 * All widgets, pages, badges, and notifications MUST use these functions.
 * No component may build its own approval query or hard-code status values.
 */

import { db } from "@/lib/db";
import type { ApprovalRequestType, ApprovalRequestStatus, UserRole } from "@prisma/client";

/**
 * Approval policy: which types each role can decide
 * Based on the institutional approval matrix
 */
const APPROVAL_POLICY: Record<UserRole, ApprovalRequestType[]> = {
  DIRECTOR: [
    "ACADEMIC_PROGRAMME_CHANGE",
    "COURSE_CHANGE",
    "RESULTS_PUBLICATION",
    "CERTIFICATE_ISSUANCE",
    "PAYMENT_PROOF",
    "EQUIPMENT_REQUEST",
    "ROLE_ASSIGNMENT",
    "FEE_CHANGE",
    "WAIVER",
    "REFUND",
    // Additional types that currently reach Director (to be reviewed)
    "STAFF_ACCOUNT_ROLE_CHANGE",
    "INSTITUTION_ANNOUNCEMENT",
  ],
  PRINCIPAL: [
    "INSTITUTION_ANNOUNCEMENT", // Principal approves institution-wide announcements
    "COURSE_ANNOUNCEMENT",
    "STAFF_ACCOUNT_CREATE",
    "STAFF_ACCOUNT_SUSPEND",
    "MARKS_CHANGE",
    "ADMISSION",
    "STORAGE_CLEARING",
    "BULK_EXPORT",
  ],
  ADMIN: [
    // Admin prepares, doesn't decide
  ],
  TUTOR: [],
  STUDENT: [],
  IT_ADMIN: [
    "STORAGE_CLEARING",
    "BULK_EXPORT",
  ],
};

/**
 * Human-readable labels for approval types
 */
export const TYPE_LABELS: Record<ApprovalRequestType, string> = {
  ACADEMIC_PROGRAMME_CHANGE: "Programme change",
  COURSE_CHANGE:             "Course change",
  RESULTS_PUBLICATION:       "Results publication",
  CERTIFICATE_ISSUANCE:      "Certificate issuance",
  PAYMENT_PROOF:             "Payment proof",
  EQUIPMENT_REQUEST:         "Equipment request",
  ROLE_ASSIGNMENT:           "Role assignment",
  FEE_CHANGE:                "Fee change",
  WAIVER:                    "Fee waiver",
  REFUND:                    "Refund",
  ADMISSION:                 "Admission",
  MARKS_CHANGE:              "Marks change",
  STORAGE_CLEARING:          "Storage clearing",
  STAFF_ACCOUNT_CREATE:      "Staff account creation",
  STAFF_ACCOUNT_SUSPEND:     "Account suspension",
  STAFF_ACCOUNT_ROLE_CHANGE: "Instructor update",
  BULK_EXPORT:               "Bulk export",
  INSTITUTION_ANNOUNCEMENT:  "Institution announcement",
  COURSE_ANNOUNCEMENT:       "Course announcement",
};

/**
 * Status values that mean "this approval is pending and needs a decision"
 */
export const ACTIONABLE_STATUSES: ApprovalRequestStatus[] = ["SUBMITTED", "IN_REVIEW"];

/**
 * Status values that mean "this approval has been decided"
 */
export const DECIDED_STATUSES: ApprovalRequestStatus[] = ["APPROVED", "REJECTED", "APPLIED"];

/**
 * Get approval types that the given role can decide
 */
export function getApprovableTypes(role: UserRole): ApprovalRequestType[] {
  return APPROVAL_POLICY[role] ?? [];
}

/**
 * Check if a user role can decide a specific approval type
 */
export function canApprove(role: UserRole, type: ApprovalRequestType): boolean {
  return APPROVAL_POLICY[role]?.includes(type) ?? false;
}

/**
 * Get pending approvals for a user (by role)
 * This is THE definition of "pending for me"
 */
export async function getPendingFor(userId: string, role: UserRole) {
  const types = getApprovableTypes(role);
  if (types.length === 0) return [];

  return db.approvalRequest.findMany({
    where: {
      type: { in: types },
      status: { in: ACTIONABLE_STATUSES },
    },
    orderBy: { createdAt: "asc" }, // oldest first = most urgent
    include: {
      initiator: { select: { id: true, name: true, role: true } },
      reviewer:  { select: { id: true, name: true, role: true } },
      decidedBy: { select: { id: true, name: true, role: true } },
      student:   { select: { id: true, name: true, studentNumber: true } },
      course:    { select: { id: true, title: true } },
    },
  });
}

/**
 * Count pending approvals for a user
 */
export async function countPendingFor(userId: string, role: UserRole): Promise<number> {
  const types = getApprovableTypes(role);
  if (types.length === 0) return 0;

  return db.approvalRequest.count({
    where: {
      type: { in: types },
      status: { in: ACTIONABLE_STATUSES },
    },
  });
}

/**
 * Get recent decisions made by this user (or relevant to their role)
 * @param days How many days back to look (default: 7)
 */
export async function getRecentDecisions(userId: string, role: UserRole, days: number = 7) {
  const types = getApprovableTypes(role);
  if (types.length === 0) return [];

  const since = new Date();
  since.setDate(since.getDate() - days);

  return db.approvalRequest.findMany({
    where: {
      type: { in: types },
      status: { in: DECIDED_STATUSES },
      decidedAt: { gte: since },
    },
    orderBy: { decidedAt: "desc" },
    take: 10,
    include: {
      initiator: { select: { id: true, name: true, role: true } },
      decidedBy: { select: { id: true, name: true, role: true } },
      student:   { select: { id: true, name: true, studentNumber: true } },
      course:    { select: { id: true, title: true } },
    },
  });
}

/**
 * Get a single approval by ID with full details
 */
export async function getApprovalById(id: string) {
  return db.approvalRequest.findUnique({
    where: { id },
    include: {
      initiator:  { select: { id: true, name: true, email: true, role: true } },
      reviewer:   { select: { id: true, name: true, email: true, role: true } },
      decidedBy:  { select: { id: true, name: true, email: true, role: true } },
      student:    { select: { id: true, name: true, studentNumber: true, email: true } },
      course:     { select: { id: true, title: true, code: true } },
      programme:  { select: { id: true, name: true } },
    },
  });
}

/**
 * Calculate age in days for sorting and urgency display
 */
export function ageDays(date: Date): number {
  return Math.floor((Date.now() - date.getTime()) / 86_400_000);
}

/**
 * Human-readable age label
 */
export function ageLabel(days: number): string {
  if (days === 0) return "today";
  if (days === 1) return "1 day ago";
  return `${days} days ago`;
}

/**
 * CSS class for age urgency
 */
export function ageClass(days: number): string {
  if (days >= 7)  return "text-red-600 dark:text-red-400 font-semibold";
  if (days >= 3)  return "text-amber-600 dark:text-amber-400 font-medium";
  return "text-gray-500 dark:text-gray-400";
}

/**
 * Format changes object for display
 * Converts raw field names to readable labels with before/after
 */
export function formatChanges(changes: Record<string, unknown> | null): Array<{
  field: string;
  before: string;
  after: string;
}> {
  if (!changes || typeof changes !== "object") return [];
  
  const FIELD_LABELS: Record<string, string> = {
    dateOfBirth: "Date of Birth",
    name: "Name",
    email: "Email",
    phone: "Phone",
    role: "Role",
    courseAssignments: "Course Assignments",
    departmentId: "Department",
    title: "Title",
    description: "Description",
    duration: "Duration",
    status: "Status",
  };

  return Object.entries(changes).map(([key, value]) => {
    const fieldLabel = FIELD_LABELS[key] ?? key.replace(/([A-Z])/g, " $1").trim();
    
    // Handle before/after structure
    if (value && typeof value === "object" && "before" in value && "after" in value) {
      return {
        field: fieldLabel,
        before: formatValue(value.before),
        after: formatValue(value.after),
      };
    }
    
    // Simple value change
    return {
      field: fieldLabel,
      before: "—",
      after: formatValue(value),
    };
  });
}

function formatValue(value: unknown): string {
  if (value === null || value === undefined) return "—";
  if (typeof value === "string") return value;
  if (typeof value === "number") return value.toString();
  if (typeof value === "boolean") return value ? "Yes" : "No";
  if (Array.isArray(value)) return value.join(", ");
  if (typeof value === "object") return JSON.stringify(value, null, 2);
  return String(value);
}

/**
 * Build a descriptive title for an approval
 * Format: "Type: Requester requests Subject [Amount] (Age)"
 */
export function buildApprovalTitle(approval: {
  type: ApprovalRequestType;
  initiator: { name: string | null; role: UserRole } | null;
  student?: { name: string | null } | null;
  course?: { title: string | null } | null;
  programme?: { name: string | null } | null;
  amount?: number | null;
  reason?: string | null;
  createdAt: Date;
}): string {
  const typeName = TYPE_LABELS[approval.type] ?? approval.type;
  const requester = approval.initiator?.name ?? "Unknown";
  const age = ageLabel(ageDays(approval.createdAt));
  
  let subject = "";
  if (approval.student?.name) subject = approval.student.name;
  else if (approval.course?.title) subject = approval.course.title;
  else if (approval.programme?.name) subject = approval.programme.name;
  else if (approval.reason) subject = approval.reason.slice(0, 50);
  
  let result = `${typeName}: ${requester}`;
  if (subject) result += ` → ${subject}`;
  if (approval.amount) result += ` (UGX ${approval.amount.toLocaleString()})`;
  result += ` (${age})`;
  
  return result;
}
