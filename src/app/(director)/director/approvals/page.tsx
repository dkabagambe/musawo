import { auth } from "@/lib/auth/server";
import { can } from "@/lib/rbac";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import Link from "next/link";
import PageHeader from "@/components/ui/PageHeader";
import Breadcrumb from "@/components/ui/Breadcrumb";
import Badge, { formatStatusText } from "@/components/ui/Badge";
import EmptyState from "@/components/ui/EmptyState";
import { CheckCircle, FileText } from "lucide-react";
import {
  getApprovableTypes,
  countPendingFor,
  TYPE_LABELS,
  ACTIONABLE_STATUSES,
  DECIDED_STATUSES,
  ageDays,
  ageLabel,
  ageClass,
} from "@/lib/data/approvals";

export const metadata = { title: "Approval Inbox - Director" };

import type { ApprovalRequestStatus } from "@prisma/client";
export const dynamic = "force-dynamic";

interface Props {
  searchParams: { status?: string };
}

export default async function ApprovalsPage({ searchParams }: Props) {
  const session = await auth();
  if (!session?.user || !can(session.user.role, "approvals.decide")) redirect("/login");

  const tab = searchParams.status ?? "PENDING";
  const DIRECTOR_TYPES = getApprovableTypes(session.user.role);

  const statusFilter =
    tab === "ALL"     ? undefined :
    tab === "PENDING" ? { status: { in: ACTIONABLE_STATUSES } } :
    { status: tab as ApprovalRequestStatus };

  const requests = await db.approvalRequest.findMany({
    where: {
      type: { in: DIRECTOR_TYPES },
      ...statusFilter,
    },
    // Pending: oldest first (most urgent at top). Others: newest first.
    orderBy: { createdAt: tab === "PENDING" ? "asc" : "desc" },
    take: 100,
    include: {
      initiator: { select: { name: true, role: true } },
      decidedBy: { select: { name: true } },
      reviewer:  { select: { name: true } },
    },
  });

  const pendingCount = await countPendingFor(session.user.id, session.user.role);

  const TABS = [
    { label: `Pending (${pendingCount})`, value: "PENDING" },
    { label: "Approved",                  value: "APPROVED" },
    { label: "Rejected",                  value: "REJECTED" },
    { label: "All",                       value: "ALL" },
  ];

  return (
    <div className="max-w-[1200px] mx-auto px-8 py-6">
      <Breadcrumb
        items={[
          { label: "Overview", href: "/director" },
          { label: "Approvals" },
        ]}
        className="mb-4"
      />

      <PageHeader
        title="Approvals"
        subtitle="Requests requiring your decision, oldest first"
        count={pendingCount}
        countLabel={`${pendingCount} pending ${pendingCount === 1 ? "request" : "requests"}`}
      />

      <div className="flex gap-2 mb-6 border-b border-border pb-2 flex-wrap">
        {TABS.map((t) => (
          <Link
            key={t.value}
            href={`/director/approvals?status=${t.value}`}
            className={`px-4 py-2 rounded-lg text-sm font-semibold no-underline transition-colors whitespace-nowrap flex-shrink-0 ${
              tab === t.value
                ? "bg-primary text-white"
                : "text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700"
            }`}
          >
            {t.label}
          </Link>
        ))}
      </div>

      {requests.length === 0 ? (
        <EmptyState
          icon={tab === "PENDING" ? <CheckCircle size={48} /> : <FileText size={48} />}
          title={tab === "PENDING" ? "All caught up" : `No ${tab.toLowerCase()} requests`}
          description={tab === "PENDING" ? "No pending requests at this time." : undefined}
        />
      ) : (
        <div className="space-y-4">
          {requests.map((r) => {
            const age  = ageDays(r.createdAt);
            const isPending = ACTIONABLE_STATUSES.includes(r.status as ApprovalRequestStatus);
            const statusVariant = 
              r.status === "APPROVED" || r.status === "APPLIED" ? "success" :
              r.status === "REJECTED" || r.status === "EXPIRED" ? "danger" :
              r.status === "IN_REVIEW" ? "info" : "warning";
            
            return (
              <Link
                key={r.id}
                href={`/director/approvals/${r.id}`}
                className="block bg-white dark:bg-gray-800 rounded-lg border border-border p-6 hover:shadow-md transition-shadow no-underline"
              >
                <div className="flex items-start gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 flex-wrap mb-2">
                      <h2 className="font-bold text-base text-gray-900 dark:text-gray-100">
                        {TYPE_LABELS[r.type] ?? formatStatusText(r.type)}
                      </h2>
                      <Badge variant={statusVariant}>
                        {r.status === "SUBMITTED" ? "Waiting" :
                         r.status === "IN_REVIEW" ? "In review" :
                         formatStatusText(r.status)}
                      </Badge>
                      {r.reviewer && (
                        <span className="text-sm text-gray-500 dark:text-gray-400">
                          via {r.reviewer.name}
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2 mb-2">{r.reason}</p>
                    <p className="text-sm">
                      <span className="text-gray-500 dark:text-gray-400">
                        {r.initiator.name} ({formatStatusText(r.initiator.role)})
                      </span>
                      <span className="mx-2 text-gray-300 dark:text-gray-600">•</span>
                      <span className={isPending ? ageClass(age) : "text-gray-500 dark:text-gray-400"}>
                        {ageLabel(age)}
                      </span>
                    </p>
                  </div>
                  {r.amount != null && (
                    <p className="font-bold text-lg text-primary flex-shrink-0 whitespace-nowrap">
                      UGX {r.amount.toLocaleString()}
                    </p>
                  )}
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
