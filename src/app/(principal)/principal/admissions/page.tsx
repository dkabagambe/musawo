import { auth } from "@/lib/auth/server";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { can } from "@/lib/rbac";
import { format } from "date-fns";
import Link from "next/link";
import PageHeader from "@/components/ui/PageHeader";
import Breadcrumb from "@/components/ui/Breadcrumb";
import Badge from "@/components/ui/Badge";
import EmptyState from "@/components/ui/EmptyState";
import { FileText } from "lucide-react";
export const dynamic = "force-dynamic";

export const metadata = { title: "Admissions - Principal" };

interface Props {
  searchParams: { status?: string; page?: string };
}

export default async function PrincipalAdmissionsPage({ searchParams }: Props) {
  const session = await auth();
  if (!session?.user || !can(session.user.role, "applications.process"))
    redirect("/403");

  const statusFilter = searchParams.status ?? "ALL";
  const page = Math.max(1, Number(searchParams.page ?? 1));
  const take = 30;
  const skip = (page - 1) * take;

  const where: Record<string, unknown> = {};
  if (statusFilter !== "ALL") where.status = statusFilter;

  const [applications, total, approvalsPending] = await Promise.all([
    db.application.findMany({
      where,
      orderBy: { createdAt: "desc" },
      take,
      skip,
      include: {
        course: { select: { id: true, title: true, courseCode: true } },
        intake: { select: { id: true, label: true } },
      },
    }),
    db.application.count({ where }),
    db.approvalRequest.count({
      where: { type: "ADMISSION", status: { in: ["SUBMITTED", "IN_REVIEW"] } },
    }),
  ]);

  const totalPages = Math.ceil(total / take);

  const TABS = [
    { value: "SUBMITTED",    label: "New", count: 0 },
    { value: "UNDER_REVIEW", label: "In Review", count: 0 },
    { value: "ACCEPTED",     label: "Accepted", count: 0 },
    { value: "REJECTED",     label: "Rejected", count: 0 },
    { value: "ALL",          label: "All", count: total },
  ];

  const getStatusBadge = (status: string) => {
    const map: Record<string, { variant: "warning" | "info" | "success" | "danger", label: string }> = {
      SUBMITTED: { variant: "warning", label: "Submitted" },
      UNDER_REVIEW: { variant: "info", label: "In Review" },
      ACCEPTED: { variant: "success", label: "Accepted" },
      REJECTED: { variant: "danger", label: "Rejected" },
      WITHDRAWN: { variant: "danger", label: "Withdrawn" },
    };
    return map[status] || { variant: "info", label: status };
  };

  return (
    <div className="max-w-[1200px] mx-auto px-8 py-6">
      <Breadcrumb
        items={[
          { label: "People", href: "/principal" },
          { label: "Admissions" },
        ]}
        className="mb-4"
      />

      <PageHeader
        title="Admissions"
        subtitle="Review and process student applications"
        count={total}
        countLabel={`${total} ${total === 1 ? "application" : "applications"}`}
        action={
          approvalsPending > 0 ? (
            <Link href="/principal/approvals-inbox?status=PENDING" className="btn-primary no-underline">
              {approvalsPending} pending approval{approvalsPending !== 1 ? "s" : ""}
            </Link>
          ) : undefined
        }
      />

      <div className="flex gap-3 mb-6 flex-wrap">
        {TABS.map((t) => (
          <Link
            key={t.value}
            href={`/principal/admissions?status=${t.value}`}
            className={`px-4 py-2 rounded-lg text-sm font-medium no-underline transition-colors ${
              statusFilter === t.value
                ? "bg-primary text-white"
                : "bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700"
            }`}
          >
            {t.label}
          </Link>
        ))}
      </div>

      {applications.length === 0 ? (
        <EmptyState
          icon={<FileText className="w-16 h-16" />}
          title="No applications found"
          description={statusFilter !== "ALL" ? `No applications with status: ${statusFilter}` : "No applications have been submitted yet"}
        />
      ) : (
        <div className="space-y-3">
          {applications.map((app) => {
            const statusBadge = getStatusBadge(app.status);
            return (
              <Link
                key={app.id}
                href={`/principal/admissions/${app.id}`}
                className="card p-5 hover:shadow-md transition-shadow no-underline block"
              >
                <div className="flex items-start gap-4 justify-between">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 flex-wrap mb-2">
                      <h2 className="font-bold text-gray-900 dark:text-gray-100">{app.fullName}</h2>
                      <Badge variant={statusBadge.variant}>{statusBadge.label}</Badge>
                    </div>
                    <div className="text-sm text-gray-600 dark:text-gray-400 space-y-1">
                      <p>{app.email} • {app.phone}</p>
                      <p>
                        <span className="font-medium">{app.course?.title ?? "No course"}</span>
                        {app.intake?.label && <span className="text-gray-500"> • {app.intake.label}</span>}
                      </p>
                      <p className="text-xs text-gray-500">
                        Applied {format(new Date(app.createdAt), "d MMM yyyy")}
                      </p>
                    </div>
                  </div>
                  <button className="btn-secondary text-sm px-4 h-9">
                    View Details
                  </button>
                </div>
              </Link>
            );
          })}
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex gap-2 justify-center mt-6">
          {page > 1 && (
            <Link
              href={`/principal/admissions?status=${statusFilter}&page=${page - 1}`}
              className="btn-secondary no-underline"
            >
              Previous
            </Link>
          )}
          <span className="px-4 py-2 text-sm text-gray-600 dark:text-gray-400">
            Page {page} of {totalPages}
          </span>
          {page < totalPages && (
            <Link
              href={`/principal/admissions?status=${statusFilter}&page=${page + 1}`}
              className="btn-secondary no-underline"
            >
              Next
            </Link>
          )}
        </div>
      )}

      <p className="text-xs text-gray-500 dark:text-gray-400 mt-6">
        Admission approvals are actioned in{" "}
        <Link href="/principal/approvals-inbox" className="underline">
          Approvals Inbox
        </Link>
        . The Admin registers students from the Admissions tab in their dashboard.
      </p>
    </div>
  );
}
