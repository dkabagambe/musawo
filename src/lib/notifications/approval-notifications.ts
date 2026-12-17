/**
 * Approval notification wiring
 * Creates and resolves notifications for approval lifecycle events
 */

import { db } from "@/lib/db";
import { getApprovableTypes, TYPE_LABELS } from "@/lib/data/approvals";
import type { ApprovalRequestType, UserRole } from "@prisma/client";

/**
 * Determine which roles can approve a given approval type
 */
function getEligibleApproverRoles(type: ApprovalRequestType): UserRole[] {
  const roleMap: Partial<Record<ApprovalRequestType, UserRole[]>> = {
    // Director approves these
    ACADEMIC_PROGRAMME_CHANGE: ["DIRECTOR"],
    COURSE_CHANGE: ["DIRECTOR"],
    RESULTS_PUBLICATION: ["DIRECTOR"],
    CERTIFICATE_ISSUANCE: ["DIRECTOR"],
    PAYMENT_PROOF: ["DIRECTOR"],
    EQUIPMENT_REQUEST: ["DIRECTOR"],
    ROLE_ASSIGNMENT: ["DIRECTOR"],
    FEE_CHANGE: ["DIRECTOR"],
    WAIVER: ["DIRECTOR"],
    REFUND: ["DIRECTOR"],

    // Principal approves these
    INSTITUTION_ANNOUNCEMENT: ["PRINCIPAL"],
    STAFF_ACCOUNT_CREATE: ["PRINCIPAL"],
    STAFF_ACCOUNT_SUSPEND: ["PRINCIPAL"],
    STAFF_ACCOUNT_ROLE_CHANGE: ["PRINCIPAL"],
    MARKS_CHANGE: ["PRINCIPAL"],
    ADMISSION: ["PRINCIPAL"],
    
    // IT Admin approves these
    STORAGE_CLEARING: ["IT_ADMIN"],
    BULK_EXPORT: ["IT_ADMIN"],
  };

  return roleMap[type] ?? [];
}

/**
 * Create notifications for all eligible approvers when an approval is submitted
 */
export async function createApprovalNotifications(
  approvalId: string,
  type: ApprovalRequestType,
  initiatorId: string,
  roleBasedHref?: (role: UserRole) => string
) {
  const eligibleRoles = getEligibleApproverRoles(type);
  if (eligibleRoles.length === 0) {
    console.warn(`No eligible approver roles for approval type: ${type}`);
    return;
  }

  // Find all active users with these roles
  const approvers = await db.user.findMany({
    where: {
      role: { in: eligibleRoles },
      status: "ACTIVE",
    },
    select: { id: true, role: true },
  });

  if (approvers.length === 0) {
    console.warn(`No active approvers found for roles: ${eligibleRoles.join(", ")}`);
    return;
  }

  // Get approval details for the notification body
  const approval = await db.approvalRequest.findUnique({
    where: { id: approvalId },
    select: {
      reason: true,
      amount: true,
      initiator: { select: { name: true, role: true } },
    },
  });

  if (!approval) {
    console.error(`Approval not found: ${approvalId}`);
    return;
  }

  const typeLabel = TYPE_LABELS[type] ?? type.replace(/_/g, " ");
  const initiatorName = approval.initiator?.name ?? "Unknown";
  
  let body = `${initiatorName} has submitted a ${typeLabel} request`;
  if (approval.amount) {
    body += ` for UGX ${approval.amount.toLocaleString()}`;
  }
  body += ". Click to review and decide.";

  // Create one notification per approver
  const notifications = approvers.map((approver) => {
    // Generate role-specific href if provided, otherwise use generic
    const href = roleBasedHref
      ? roleBasedHref(approver.role)
      : `/${approver.role.toLowerCase()}/approvals/${approvalId}`;

    return {
      userId: approver.id,
      type: "APPROVAL_REQUEST_SUBMITTED",
      channel: "IN_APP" as const,
      subject: `${typeLabel} requires your approval`,
      body,
      entityType: "APPROVAL_REQUEST",
      entityId: approvalId,
      href,
      status: "UNREAD" as const,
    };
  });

  await db.notification.createMany({
    data: notifications,
  });

  console.log(
    `Created ${notifications.length} notifications for approval ${approvalId} (${type})`
  );
}

/**
 * Resolve all notifications for an approval when it's decided
 */
export async function resolveApprovalNotifications(
  approvalId: string,
  decision: "APPROVED" | "REJECTED",
  decidedByUserId: string
) {
  // Update all notifications for this approval to RESOLVED
  const result = await db.notification.updateMany({
    where: {
      entityType: "APPROVAL_REQUEST",
      entityId: approvalId,
      status: { in: ["UNREAD", "READ"] },
    },
    data: {
      status: "RESOLVED",
      resolvedAt: new Date(),
    },
  });

  console.log(
    `Resolved ${result.count} notifications for approval ${approvalId} (${decision})`
  );

  // Create notification for the requester about the outcome
  const approval = await db.approvalRequest.findUnique({
    where: { id: approvalId },
    select: {
      type: true,
      initiatorId: true,
      decidedBy: { select: { name: true, professionalTitle: true } },
    },
  });

  if (!approval) return;

  const deciderName = approval.decidedBy
    ? `${approval.decidedBy.professionalTitle ? approval.decidedBy.professionalTitle + " " : ""}${approval.decidedBy.name}`
    : "Unknown";

  const typeLabel = TYPE_LABELS[approval.type] ?? approval.type.replace(/_/g, " ");

  // Create clear, distinct messages for approved vs rejected
  const isApproved = decision === "APPROVED";
  const subject = isApproved
    ? `✓ ${typeLabel} request APPROVED`
    : `✗ ${typeLabel} request REJECTED`;
  
  const body = isApproved
    ? `${deciderName} has APPROVED your request. The changes have been applied.`
    : `${deciderName} has REJECTED your request. See decision notes for details.`;

  await db.notification.create({
    data: {
      userId: approval.initiatorId,
      type: `APPROVAL_REQUEST_${decision}`,
      channel: "IN_APP",
      subject,
      body,
      entityType: "APPROVAL_REQUEST",
      entityId: approvalId,
      href: `/approvals/${approvalId}`, // Generic, they can view from any role
      status: "UNREAD",
    },
  });
}

/**
 * Backfill: Create missing notifications for existing pending approvals
 */
export async function backfillApprovalNotifications() {
  // Find all pending approvals
  const pendingApprovals = await db.approvalRequest.findMany({
    where: {
      status: { in: ["SUBMITTED", "IN_REVIEW"] },
    },
    select: {
      id: true,
      type: true,
      initiatorId: true,
    },
  });

  console.log(`Found ${pendingApprovals.length} pending approvals for backfill`);

  let created = 0;
  let skipped = 0;

  for (const approval of pendingApprovals) {
    // Check if notifications already exist
    const existing = await db.notification.findFirst({
      where: {
        entityType: "APPROVAL_REQUEST",
        entityId: approval.id,
      },
    });

    if (existing) {
      skipped++;
      continue;
    }

    // Create notifications
    await createApprovalNotifications(
      approval.id,
      approval.type,
      approval.initiatorId
    );
    created++;
  }

  console.log(`Backfill complete: ${created} created, ${skipped} skipped (already had notifications)`);
  
  return { created, skipped, total: pendingApprovals.length };
}
