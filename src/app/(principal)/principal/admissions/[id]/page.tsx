import { auth } from "@/lib/auth/server";
import { redirect, notFound } from "next/navigation";
import { db } from "@/lib/db";
import { can } from "@/lib/rbac";
import Link from "next/link";
export const dynamic = "force-dynamic";

interface Props {
  params: { id: string };
}

export async function generateMetadata({ params }: Props) {
  const application = await db.application.findUnique({
    where: { id: params.id },
    select: { fullName: true },
  });
  return {
    title: application ? `${application.fullName} - Application` : "Application Not Found",
  };
}

const STATUS_BADGE: Record<string, string> = {
  SUBMITTED: "badge-warning",
  UNDER_REVIEW: "badge-info",
  ACCEPTED: "badge-success",
  REJECTED: "badge-danger",
  WITHDRAWN: "badge-danger",
};

export default async function ApplicationDetailPage({ params }: Props) {
  const session = await auth();
  if (!session?.user || !can(session.user.role, "applications.process")) {
    redirect("/403");
  }

  const application = await db.application.findUnique({
    where: { id: params.id, deletedAt: null },
    include: {
      course: { select: { id: true, title: true, courseCode: true } },
      intake: { select: { id: true, label: true } },
      user: {
        select: {
          id: true,
          email: true,
          status: true,
          role: true,
          studentProfile: {
            select: {
              studentNumber: true,
              enrollmentStatus: true,
            },
          },
        },
      },
    },
  });

  if (!application) {
    notFound();
  }

  return (
    <div className="max-w-4xl mx-auto">
      {/* Back Button */}
      <Link
        href="/principal/admissions"
        className="inline-flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white mb-6 no-underline"
      >
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
        </svg>
        Back to Admissions
      </Link>

      {/* Header */}
      <div className="card mb-6">
        <div className="flex items-start justify-between gap-4 mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
              {application.fullName}
            </h1>
            <div className="flex items-center gap-2 flex-wrap">
              <span
                className={`badge ${STATUS_BADGE[application.status] ?? "badge-info"}`}
              >
                {application.status.replace(/_/g, " ")}
              </span>
              {application.user && (
                <span className="badge badge-success">Account Created</span>
              )}
            </div>
          </div>
        </div>

        {/* Contact Information */}
        <div className="grid md:grid-cols-2 gap-6 mb-6">
          <div>
            <label className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">
              Email
            </label>
            <p className="text-gray-900 dark:text-white font-medium">{application.email}</p>
          </div>
          <div>
            <label className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">
              Phone
            </label>
            <p className="text-gray-900 dark:text-white font-medium">{application.phone}</p>
          </div>
        </div>

        {/* Application Details */}
        <div className="border-t border-gray-200 dark:border-gray-700 pt-6">
          <h2 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white">
            Application Details
          </h2>
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <label className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">
                Course Applied
              </label>
              <p className="text-gray-900 dark:text-white font-medium">
                {application.course ? (
                  <>
                    {application.course.courseCode && `${application.course.courseCode} - `}
                    {application.course.title}
                  </>
                ) : (
                  <span className="text-gray-500">No course selected</span>
                )}
              </p>
            </div>
            <div>
              <label className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">
                Intake
              </label>
              <p className="text-gray-900 dark:text-white font-medium">
                {application.intake?.label || (
                  <span className="text-gray-500">No intake selected</span>
                )}
              </p>
            </div>
            <div>
              <label className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">
                Application Date
              </label>
              <p className="text-gray-900 dark:text-white font-medium">
                {new Date(application.createdAt).toLocaleDateString("en-UG", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
              </p>
            </div>
            {application.submittedAt && (
              <div>
                <label className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">
                  Submitted On
                </label>
                <p className="text-gray-900 dark:text-white font-medium">
                  {new Date(application.submittedAt).toLocaleDateString("en-UG", {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Rejection Reason */}
        {application.rejectionReason && (
          <div className="border-t border-gray-200 dark:border-gray-700 pt-6 mt-6">
            <h2 className="text-lg font-semibold mb-3 text-gray-900 dark:text-white">
              Rejection Reason
            </h2>
            <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
              <p className="text-sm text-red-800 dark:text-red-300">
                {application.rejectionReason}
              </p>
            </div>
          </div>
        )}

        {/* User Account Information */}
        {application.user && (
          <div className="border-t border-gray-200 dark:border-gray-700 pt-6 mt-6">
            <h2 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white">
              Account Information
            </h2>
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <label className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">
                  User Status
                </label>
                <p className="text-gray-900 dark:text-white font-medium">
                  <span
                    className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                      application.user.status === "ACTIVE"
                        ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300"
                        : "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300"
                    }`}
                  >
                    {application.user.status}
                  </span>
                </p>
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">
                  Role
                </label>
                <p className="text-gray-900 dark:text-white font-medium">
                  {application.user.role}
                </p>
              </div>
              {application.user.studentProfile?.studentNumber && (
                <div>
                  <label className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">
                    Student Number
                  </label>
                  <p className="text-gray-900 dark:text-white font-medium font-mono">
                    {application.user.studentProfile.studentNumber}
                  </p>
                </div>
              )}
              {application.user.studentProfile?.enrollmentStatus && (
                <div>
                  <label className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">
                    Enrollment Status
                  </label>
                  <p className="text-gray-900 dark:text-white font-medium">
                    {application.user.studentProfile.enrollmentStatus}
                  </p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="card">
        <h2 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white">Actions</h2>
        <div className="space-y-3">
          {application.status === "ACCEPTED" && application.user && (
            <Link
              href={`/principal/students?search=${application.user.email}`}
              className="btn-primary w-full no-underline text-center"
            >
              View Student Profile
            </Link>
          )}
          <Link
            href="/principal/approvals-inbox?status=PENDING"
            className="btn-secondary w-full no-underline text-center"
          >
            Go to Approvals Inbox
          </Link>
          <Link
            href="/principal/admissions"
            className="btn-secondary w-full no-underline text-center"
          >
            Back to All Applications
          </Link>
        </div>
      </div>

      <p className="text-xs text-gray-400 mt-6 text-center">
        Admission approvals are processed in the{" "}
        <Link href="/principal/approvals-inbox" className="underline">
          Approvals Inbox
        </Link>
        . The Admin registers students from their dashboard.
      </p>
    </div>
  );
}
