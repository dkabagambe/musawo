import { auth } from "@/lib/auth/server";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { can } from "@/lib/rbac";
import { getSetting } from "@/lib/settings";
import Link from "next/link";
import AccountActions from "./AccountActions";
import PendingAccountActions from "./PendingAccountActions";
export const dynamic = "force-dynamic";


export const metadata = { title: "Accounts - Admin" };

const STATUS_BADGE: Record<string, string> = {
  SUBMITTED:          "badge-warning",
  UNDER_REVIEW:       "badge-info",
  ACCEPTED:           "badge-success",
  REJECTED:           "badge-danger",
  WITHDRAWN:          "badge-danger",
  PENDING_ACCEPTANCE: "badge-warning",
  ACTIVE:             "badge-success",
  DETAILS_DISPUTED:   "badge-danger",
  SUSPENDED:          "badge-danger",
};

const STATUS_LABEL: Record<string, string> = {
  SUBMITTED:          "Application received",
  UNDER_REVIEW:       "Under review",
  ACCEPTED:           "Account created",
  REJECTED:           "Rejected",
  WITHDRAWN:          "Withdrawn",
  PENDING_ACCEPTANCE: "Awaiting student acceptance",
  ACTIVE:             "Active",
  DETAILS_DISPUTED:   "Details disputed",
  SUSPENDED:          "Suspended",
};

function Row({ label, value }: { label: string; value: string | null | undefined }) {
  if (!value) return null;
  return (
    <div className="flex gap-2 text-[13px]">
      <span className="text-portal-muted w-40 flex-shrink-0">{label}</span>
      <span className="text-portal-text font-medium">{value}</span>
    </div>
  );
}

interface Props {
  searchParams: { view?: string; page?: string };
}

export default async function AdminAccountsPage({ searchParams }: Props) {
  const session = await auth();
  if (!session?.user || !can(session.user.role, "applications.view"))
    redirect("/403");

  const view = searchParams.view === "pending" ? "pending" : "applications";
  const page = Math.max(1, Number(searchParams.page ?? 1));
  const take = 20;
  const skip = (page - 1) * take;

  const requireApprovalSetting = await getSetting("policy.requireAdmissionApproval", "true");
  const requireApproval = requireApprovalSetting !== "false";

  const [applications, total, pendingAccounts, pendingCount] = await Promise.all([
    db.application.findMany({
      where: { createdUserId: null },
      orderBy: { createdAt: "desc" },
      take,
      skip,
      include: {
        course: { select: { id: true, title: true, courseCode: true } },
        intake: { select: { id: true, label: true } },
      },
    }),
    db.application.count({ where: { createdUserId: null } }),
    // Student accounts created from applications but not yet accepted
    db.user.findMany({
      where: { role: "STUDENT", status: "PENDING_ACCEPTANCE" },
      orderBy: { createdAt: "desc" },
      take: 20,
      include: {
        studentInvites: {
          where: { role: "STUDENT", acceptedAt: null },
          orderBy: { createdAt: "desc" },
          take: 1,
        },
      },
    }),
    db.user.count({ where: { role: "STUDENT", status: "PENDING_ACCEPTANCE" } }),
  ]);

  // Application -> createdUser (Application has no Prisma relation, fetch by id)
  const createdIds = applications
    .map((a) => a.createdUserId)
    .filter((x): x is string => Boolean(x));
  const createdUsers = createdIds.length
    ? await db.user.findMany({
        where: { id: { in: createdIds } },
        select: { id: true, name: true, email: true, studentNumber: true, status: true },
      })
    : [];
  const createdMap = new Map(createdUsers.map((u) => [u.id, u]));

  const totalPages = Math.max(1, Math.ceil(total / take));

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold text-portal-text mb-2">Accounts</h1>
        <p className="text-[14px] text-portal-muted">
          Applications from the public Apply form and the student accounts created from them
        </p>
      </div>

      {/* View tabs */}
      <div className="flex gap-2 mb-8 border-b border-portal-card-border pb-2 flex-wrap">
        <Link
          href="/admin/accounts"
          className={`px-4 py-2 rounded-lg text-[14px] font-medium no-underline transition-colors ${
            view === "applications" ? "bg-portal-sidebar text-white" : "text-portal-muted hover:bg-portal-primary-light"
          }`}
        >
          Applications ({total})
        </Link>
        <Link
          href="/admin/accounts?view=pending"
          className={`px-4 py-2 rounded-lg text-[14px] font-medium no-underline transition-colors ${
            view === "pending" ? "bg-portal-sidebar text-white" : "text-portal-muted hover:bg-portal-primary-light"
          }`}
        >
          Awaiting acceptance ({pendingCount})
        </Link>
      </div>

      {view === "pending" ? (
        <PendingAccountsList students={pendingAccounts} />
      ) : (
        <div className="space-y-5">
          {applications.length === 0 && (
            <div className="bg-white rounded-xl border border-portal-card-border shadow-sm p-16 text-center">
              <p className="text-3xl mb-3" aria-hidden="true">📭</p>
              <p className="text-[14px] text-portal-muted">
                No applications yet. They will appear here as soon as someone applies at /apply.
              </p>
            </div>
          )}
          {applications.map((app) => {
            const created = app.createdUserId ? createdMap.get(app.createdUserId) : undefined;
            const canCreate =
              !created &&
              app.email != null &&
              (app.status === "SUBMITTED" ||
                app.status === "UNDER_REVIEW" ||
                app.status === "ACCEPTED");
            const effectiveRequireApproval = requireApproval && app.status !== "ACCEPTED";
            return (
              <div key={app.id} className="bg-white rounded-xl border border-portal-card-border shadow-sm p-6 hover:shadow-md transition-shadow">
                <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-3">
                      <h2 className="text-[15px] font-semibold text-portal-text">{app.fullName}</h2>
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${STATUS_BADGE[app.status] ?? "badge-info"}`}>
                        {STATUS_LABEL[app.status] ?? app.status}
                      </span>
                      {created && (
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${STATUS_BADGE[created.status] ?? "badge-info"}`}>
                          {STATUS_LABEL[created.status] ?? created.status}
                        </span>
                      )}
                    </div>

                    <div className="space-y-1 mt-3">
                      <Row label="Email" value={app.email ?? "Not provided"} />
                      <Row label="Phone" value={app.phone} />
                      <Row label="Course" value={app.course?.title ?? undefined} />
                      <Row label="Intake" value={app.intake?.label ?? undefined} />
                      <Row label="Category" value={app.category === "PROFESSIONAL" ? "Professional" : "Open to all"} />
                      <Row label="Professional title" value={app.professionalTitle ?? undefined} />
                      <Row label="Registration number" value={app.registrationNumber ?? undefined} />
                      <Row label="Highest qualification" value={app.highestQualification ?? undefined} />
                      <Row label="Date of birth" value={app.dateOfBirth ? new Date(app.dateOfBirth).toLocaleDateString("en-UG") : undefined} />
                      <Row label="Gender" value={app.gender ?? undefined} />
                      <Row label="District" value={app.district ?? undefined} />
                      <Row label="Heard about us via" value={app.howHeard ?? undefined} />
                      <Row label="Notes" value={app.notes ?? undefined} />
                      <Row label="Data consent" value={app.dataConsentAt ? new Date(app.dataConsentAt).toLocaleString("en-UG") : undefined} />
                      <Row label="Applied" value={new Date(app.createdAt).toLocaleString("en-UG")} />
                      {app.rejectionReason && <Row label="Rejection reason" value={app.rejectionReason} />}
                      {created && <Row label="Student number" value={created.studentNumber ?? "Pending"} />}
                    </div>

                    {app.notes && (
                      <p className="text-[13px] text-portal-muted mt-3 italic line-clamp-2">{app.notes}</p>
                    )}
                  </div>

                  <div className="flex flex-col gap-2 flex-shrink-0 lg:min-w-44">
                    {canCreate && (
                      <AccountActions
                        applicationId={app.id}
                        applicantName={app.fullName}
                        courseName={app.course?.title ?? undefined}
                        hasEmail={Boolean(app.email)}
                        requireApproval={effectiveRequireApproval}
                      />
                    )}
                    {created && (
                      <>
                        <Link
                          href={`/admin/students/${created.id}`}
                          className="inline-flex items-center justify-center px-3 py-1.5 rounded-lg text-[13px] font-medium bg-white border border-portal-card-border text-portal-text hover:border-portal-sidebar transition-colors no-underline"
                        >
                          View student
                        </Link>
                        {created.status === "PENDING_ACCEPTANCE" && (
                          <PendingAccountActions studentId={created.id} studentName={created.name} compact />
                        )}
                      </>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
          {totalPages > 1 && (
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mt-6">
              <span className="text-[13px] text-portal-muted">
                Page {page} of {totalPages}
              </span>
              <div className="flex gap-2">
                {page > 1 && (
                  <Link
                    href={`/admin/accounts?view=${view}&page=${page - 1}`}
                    className="inline-flex items-center px-4 py-2 rounded-lg text-[14px] font-medium bg-white border border-portal-card-border text-portal-text hover:border-portal-sidebar transition-colors no-underline"
                  >
                    Previous
                  </Link>
                )}
                {page < totalPages && (
                  <Link
                    href={`/admin/accounts?view=${view}&page=${page + 1}`}
                    className="inline-flex items-center px-4 py-2 rounded-lg text-[14px] font-medium bg-portal-sidebar text-white hover:bg-opacity-90 transition-colors no-underline"
                  >
                    Next
                  </Link>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function PendingAccountsList({ students }: {
  students: Array<{
    id: string; name: string; email: string | null; studentNumber: string | null;
    createdAt: Date;
    studentInvites: Array<{ id: string; expiresAt: Date; createdAt: Date }>;
  }>;
}) {
  if (students.length === 0) {
    return (
      <div className="bg-white rounded-xl border border-portal-card-border shadow-sm p-16 text-center">
        <p className="text-3xl mb-3" aria-hidden="true">✅</p>
        <p className="text-[14px] text-portal-muted">
          No accounts are waiting for acceptance. Every created student account has been activated.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl border border-portal-card-border shadow-sm overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm min-w-[800px]">
          <thead>
            <tr className="border-b border-portal-card-border text-left text-xs text-portal-muted bg-gray-50">
              <th className="py-3 px-4 font-semibold whitespace-nowrap">Name</th>
              <th className="py-3 px-4 font-semibold whitespace-nowrap">Email</th>
              <th className="py-3 px-4 font-semibold whitespace-nowrap">Student No.</th>
              <th className="py-3 px-4 font-semibold whitespace-nowrap">Waiting</th>
              <th className="py-3 px-4 font-semibold whitespace-nowrap">Link expires</th>
              <th className="py-3 px-4 font-semibold text-right whitespace-nowrap">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-portal-card-border">
            {students.map((s) => {
              const invite = s.studentInvites[0];
              const expired = invite ? invite.expiresAt < new Date() : true;
              const daysWaiting = Math.floor((Date.now() - new Date(s.createdAt).getTime()) / (1000 * 60 * 60 * 24));
              return (
                <tr key={s.id} className="hover:bg-gray-50 transition-colors">
                  <td className="py-3 px-4 align-middle">
                    <span className="font-semibold text-[14px] text-portal-text">{s.name}</span>
                  </td>
                  <td className="py-3 px-4 text-[14px] text-portal-muted align-middle">{s.email ?? "Not provided"}</td>
                  <td className="py-3 px-4 font-mono text-[13px] text-portal-muted align-middle">{s.studentNumber ?? "Pending"}</td>
                  <td className="py-3 px-4 text-[13px] text-portal-muted align-middle">{daysWaiting} day{daysWaiting !== 1 ? "s" : ""}</td>
                  <td className="py-3 px-4 text-[13px] align-middle">
                    {invite
                      ? (expired
                          ? <span className="text-red-600 font-semibold">Expired</span>
                          : <span className="text-portal-muted">{new Date(invite.expiresAt).toLocaleDateString("en-UG")}</span>)
                      : <span className="text-red-600 font-semibold">No active link</span>}
                  </td>
                  <td className="py-3 px-4 text-right align-middle">
                    <div className="flex items-center justify-end gap-2">
                      <Link
                        href={`/admin/students/${s.id}`}
                        className="btn-action-primary"
                      >
                        <span>View</span>
                        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                        </svg>
                      </Link>
                      <PendingAccountActions studentId={s.id} studentName={s.name} />
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
