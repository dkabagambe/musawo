import { auth } from "@/lib/auth/server";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { can } from "@/lib/rbac";
import { getSetting } from "@/lib/settings";
import Link from "next/link";
import AdminAdmissionActions from "./AdminAdmissionActions";
export const dynamic = "force-dynamic";


export const metadata = { title: "Admissions - Admin" };

const STATUS_BADGE: Record<string, string> = {
  SUBMITTED:    "badge-warning",
  UNDER_REVIEW: "badge-info",
  ACCEPTED:     "badge-success",
  REJECTED:     "badge-danger",
  WITHDRAWN:    "badge-danger",
};

const STATUS_LABEL: Record<string, string> = {
  SUBMITTED:    "New",
  UNDER_REVIEW: "Under Review",
  ACCEPTED:     "Accepted",
  REJECTED:     "Rejected",
  WITHDRAWN:    "Withdrawn",
};

interface Props {
  searchParams: { status?: string; page?: string };
}

export default async function AdminAdmissionsPage({ searchParams }: Props) {
  const session = await auth();
  if (!session?.user || !can(session.user.role, "applications.process"))
    redirect("/403");

  const statusFilter = searchParams.status ?? "SUBMITTED";
  const page = Math.max(1, Number(searchParams.page ?? 1));
  const take = 30;
  const skip = (page - 1) * take;

  const where: Record<string, unknown> = {};
  if (statusFilter !== "ALL") where.status = statusFilter;

  const [applications, total, counts, requireApprovalSetting] = await Promise.all([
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
    db.application.groupBy({
      by: ["status"],
      _count: { _all: true },
    }),
    getSetting("policy.requireAdmissionApproval", "true"),
  ]);
  const requireApproval = requireApprovalSetting !== "false";

  const countMap = Object.fromEntries(
    counts.map((c) => [c.status, c._count._all])
  );
  const totalPages = Math.ceil(total / take);

  const TABS = [
    { value: "SUBMITTED",    label: `New (${countMap.SUBMITTED ?? 0})` },
    { value: "UNDER_REVIEW", label: `In Review (${countMap.UNDER_REVIEW ?? 0})` },
    { value: "ACCEPTED",     label: `Accepted (${countMap.ACCEPTED ?? 0})` },
    { value: "REJECTED",     label: `Rejected (${countMap.REJECTED ?? 0})` },
    { value: "ALL",          label: "All" },
  ];

  return (
    <div className="portal-content">
      <div className="max-w-5xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div className="min-w-0">
            <h1 className="text-2xl font-semibold text-portal-text leading-tight mb-2">Admissions</h1>
            <p className="text-sm text-portal-muted">
              Review applications and register admitted students • <span className="font-semibold text-portal-text">{total}</span> total
            </p>
          </div>
          <Link
            href="/admin/students/create"
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-portal-sidebar text-white rounded-lg hover:bg-portal-primary-dark transition-all font-semibold text-sm shadow-sm whitespace-nowrap"
          >
            <span>Register Walk-in Student</span>
          </Link>
        </div>

        {/* Status tabs */}
        <div className="flex gap-2 mb-6 border-b border-portal-card-border pb-2 overflow-x-auto">
          {TABS.map((t) => (
            <Link
              key={t.value}
              href={`/admin/admissions?status=${t.value}`}
              className={`px-4 py-2 rounded-lg text-sm font-semibold no-underline transition-all whitespace-nowrap ${
                statusFilter === t.value
                  ? "bg-portal-sidebar text-white shadow-sm"
                  : "text-portal-muted hover:bg-portal-primary-light hover:text-portal-sidebar"
              }`}
            >
              {t.label}
            </Link>
          ))}
        </div>

        {applications.length === 0 ? (
          <div className="bg-white rounded-xl border border-portal-card-border text-center py-16 shadow-sm">
            <p className="text-6xl mb-4" aria-hidden="true">📭</p>
            <h3 className="text-lg font-semibold text-portal-text mb-2">No Applications Found</h3>
            <p className="text-portal-muted text-sm">
              No {statusFilter === "ALL" ? "" : statusFilter.toLowerCase().replace("_", " ")} applications at the moment.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {applications.map((app) => (
              <div key={app.id} className="bg-white rounded-xl border border-portal-card-border p-5 hover:shadow-md hover:border-portal-sidebar transition-all">
                <div className="flex items-start gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2.5 flex-wrap mb-2">
                      <h2 className="font-semibold text-base text-portal-text">{app.fullName}</h2>
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${STATUS_BADGE[app.status] ?? "badge-info"}`}>
                        {STATUS_LABEL[app.status] ?? app.status}
                      </span>
                    </div>
                    <p className="text-sm text-portal-muted flex items-center gap-2 mb-1.5">
                      <svg className="h-4 w-4 text-portal-sidebar flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                      </svg>
                      <span>{app.email}</span>
                      <span className="text-portal-card-border">•</span>
                      <span>{app.phone}</span>
                    </p>
                    <p className="text-xs text-portal-muted mb-1.5">
                      <span className="font-medium text-portal-text">{app.course?.title ?? "No course"}</span>
                      {app.intake?.label && <span> ({app.intake.label})</span>}
                      <span className="text-portal-card-border"> • </span>
                      <span>Applied {new Date(app.createdAt).toLocaleDateString("en-UG")}</span>
                    </p>
                    {app.howHeard && (
                      <p className="text-xs text-portal-muted">Heard via: {app.howHeard}</p>
                    )}
                    {app.notes && (
                      <p className="text-xs text-portal-muted mt-2 italic line-clamp-2 bg-portal-primary-light p-2 rounded-lg">{app.notes}</p>
                    )}
                    {app.rejectionReason && (
                      <p className="text-xs text-danger mt-2 bg-red-50 p-2 rounded-lg">Reason: {app.rejectionReason}</p>
                    )}
                  </div>
                  {/* Action buttons - only for pending/reviewing */}
                  {(app.status === "SUBMITTED" || app.status === "UNDER_REVIEW") && (
                    <div className="flex flex-col gap-2 flex-shrink-0">
                      <Link
                        href={`/admin/students/create?applicationId=${app.id}`}
                        className="inline-flex items-center justify-center px-3 py-2 bg-portal-sidebar text-white rounded-lg hover:bg-portal-primary-dark transition-all font-semibold text-xs shadow-sm whitespace-nowrap"
                      >
                        Create Student
                      </Link>
                      <AdminAdmissionActions
                        applicationId={app.id}
                        applicantName={app.fullName}
                        courseName={app.course?.title}
                        currentStatus={app.status}
                        requireApproval={requireApproval}
                      />
                    </div>
                  )}
                  {app.status === "ACCEPTED" && (
                    <span className="text-xs text-green-600 font-semibold flex-shrink-0 bg-green-50 px-3 py-1.5 rounded-lg">
                      ✓ Account created
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex justify-between items-center mt-6 bg-white rounded-xl border border-portal-card-border px-6 py-4 shadow-sm">
            <p className="text-sm text-portal-muted">
              Page <span className="font-semibold text-portal-text">{page}</span> of <span className="font-semibold text-portal-text">{totalPages}</span> • <span className="font-semibold text-portal-text">{total}</span> total
            </p>
            <div className="flex gap-2">
              {page > 1 && (
                <Link
                  href={`/admin/admissions?status=${statusFilter}&page=${page - 1}`}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-white border border-portal-card-border text-portal-text rounded-lg hover:bg-portal-primary-light hover:border-portal-sidebar transition-all font-medium text-sm"
                >
                  <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                  </svg>
                  <span>Previous</span>
                </Link>
              )}
              {page < totalPages && (
                <Link
                  href={`/admin/admissions?status=${statusFilter}&page=${page + 1}`}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-portal-sidebar text-white rounded-lg hover:bg-portal-primary-dark transition-all font-semibold text-sm shadow-sm"
                >
                  <span>Next</span>
                  <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </Link>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
