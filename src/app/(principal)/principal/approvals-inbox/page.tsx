import { auth } from "@/lib/auth/server";
import { can } from "@/lib/rbac";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import Link from "next/link";
import PageHeader from "@/components/ui/PageHeader";
import Breadcrumb from "@/components/ui/Breadcrumb";
import InboxFilters from "./InboxFilters";
import {
  getApprovableTypes,
  countPendingFor,
  TYPE_LABELS,
  ACTIONABLE_STATUSES,
  ageDays,
  ageLabel,
  ageClass,
} from "@/lib/data/approvals";

export const metadata = { title: "Approvals Inbox - Principal" };

import type { ApprovalRequestStatus } from "@prisma/client";
export const dynamic = "force-dynamic";

const STATUS_BADGE: Record<string, string> = {
  SUBMITTED:  "badge-warning",
  IN_REVIEW:  "badge-info",
  APPROVED:   "badge-success",
  APPLIED:    "badge-success",
  REJECTED:   "badge-danger",
  EXPIRED:    "badge-danger",
  DRAFT:      "badge-info",
};

const STATUS_LABEL: Record<string, string> = {
  SUBMITTED:  "Awaiting review",
  IN_REVIEW:  "In review",
  APPROVED:   "Approved",
  APPLIED:    "Applied",
  REJECTED:   "Rejected",
  EXPIRED:    "Expired",
  DRAFT:      "Draft",
};

interface Props {
  searchParams: { type?: string; status?: string; age?: string };
}

export default async function ApprovalsInboxPage({ searchParams }: Props) {
  const session = await auth();
  if (!session?.user || !can(session.user.role, "content.approve")) redirect("/login");

  const PRINCIPAL_TYPES = getApprovableTypes(session.user.role);
  
  const typeFilter = searchParams.type && PRINCIPAL_TYPES.includes(searchParams.type as any)
    ? searchParams.type as any
    : undefined;

  const statusTab = searchParams.status ?? "PENDING";
  
  const statusFilter =
    statusTab === "ALL"     ? undefined :
    statusTab === "PENDING" ? { status: { in: ACTIONABLE_STATUSES } } :
    { status: statusTab as ApprovalRequestStatus };

  const ageFilter = searchParams.age
    ? { createdAt: { lte: new Date(Date.now() - parseInt(searchParams.age) * 86_400_000) } }
    : undefined;

  const requests = await db.approvalRequest.findMany({
    where: {
      type: typeFilter ? typeFilter : { in: PRINCIPAL_TYPES },
      ...statusFilter,
      ...ageFilter,
    },
    // Pending: oldest first (most urgent at top). Others: newest first.
    orderBy: { createdAt: statusTab === "PENDING" ? "asc" : "desc" },
    take: 100,
    include: {
      initiator: { select: { name: true, role: true } },
      decidedBy: { select: { name: true } },
    },
  });

  const pendingCount = await countPendingFor(session.user.id, session.user.role);

  const TABS = [
    { label: `Pending (${pendingCount})`, value: "PENDING" },
    { label: "Approved",                  value: "APPROVED" },
    { label: "Rejected",                  value: "REJECTED" },
    { label: "All",                       value: "ALL" },
  ];

  const TYPE_FILTERS = [
    { label: "All types", value: "" },
    ...PRINCIPAL_TYPES.map((t) => ({ label: TYPE_LABELS[t] ?? t, value: t })),
  ];

  const AGE_FILTERS = [
    { label: "Any age", value: "" },
    { label: "3+ days", value: "3" },
    { label: "7+ days", value: "7" },
    { label: "14+ days", value: "14" },
  ];

  return (
    <div className="max-w-[1200px] mx-auto px-8 py-6">
      <Breadcrumb
        items={[
          { label: "Approvals", href: "/principal" },
          { label: "Inbox" },
        ]}
        className="mb-4"
      />

      <PageHeader
        title="Approvals Inbox"
        subtitle="Requests requiring your decision, oldest first"
        count={pendingCount}
        countLabel={`${pendingCount} pending`}
      />

      {/* Status tabs */}
      <div className="flex gap-2 mb-6 border-b border-gray-200 dark:border-gray-800">
        {TABS.map((t) => (
          <Link
            key={t.value}
            href={`/principal/approvals-inbox?status=${t.value}`}
            className={`px-4 py-3 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap no-underline ${
              statusTab === t.value
                ? "border-primary text-primary"
                : "border-transparent text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200 hover:border-gray-300 dark:hover:border-gray-700"
            }`}
          >
            {t.label}
          </Link>
        ))}
      </div>

      {/* Filters */}
      <InboxFilters
        typeFilters={TYPE_FILTERS}
        ageFilters={AGE_FILTERS}
        currentType={typeFilter}
        currentAge={searchParams.age}
      />

      {requests.length === 0 ? (
        <div className="card text-center py-16">
          <p className="text-5xl mb-3" aria-hidden="true">
            {statusTab === "PENDING" ? "✅" : "📋"}
          </p>
          <p className="text-gray-500 dark:text-gray-400">
            {statusTab === "PENDING"
              ? "All caught up. No pending requests."
              : `No ${statusTab.toLowerCase()} requests.`}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {requests.map((r) => {
            const age  = ageDays(r.createdAt);
            const isPending = ACTIONABLE_STATUSES.includes(r.status as ApprovalRequestStatus);
            
            // Build a descriptive title
            let title = TYPE_LABELS[r.type] ?? r.type.replace(/_/g, " ");
            // Use reason for details since we don't have relations
            if (r.reason) {
              const reasonPreview = r.reason.length > 50 ? r.reason.substring(0, 50) + '...' : r.reason;
              title += ` - ${reasonPreview}`;
            }

            return (
              <Link
                key={r.id}
                href={`/principal/approvals-inbox/${r.id}`}
                className="card flex items-start gap-4 hover:shadow-md transition-shadow no-underline block"
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-2">
                    <h2 className="font-semibold text-sm text-gray-900 dark:text-gray-100">
                      {title}
                    </h2>
                    <span className={`badge ${STATUS_BADGE[r.status] ?? "badge-info"}`}>
                      {STATUS_LABEL[r.status] ?? r.status.replace(/_/g, " ")}
                    </span>
                  </div>
                  <p className="text-xs text-gray-600 dark:text-gray-400 line-clamp-2 mb-2">{r.reason}</p>
                  <p className="text-xs">
                    <span className="text-gray-500 dark:text-gray-400">
                      From {r.initiator.name} ({r.initiator.role.replace(/_/g, " ")}){" "}
                    </span>
                    <span className={isPending ? ageClass(age) : "text-gray-500 dark:text-gray-400"}>
                      {ageLabel(age)}
                    </span>
                  </p>
                </div>
                {r.amount != null && (
                  <p className="font-bold text-primary flex-shrink-0">
                    UGX {r.amount.toLocaleString()}
                  </p>
                )}
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
