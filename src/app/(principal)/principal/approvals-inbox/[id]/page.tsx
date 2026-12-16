import { auth } from "@/lib/auth/server";
import { can } from "@/lib/rbac";
import { redirect, notFound } from "next/navigation";
import { db } from "@/lib/db";
import Link from "next/link";
import {
  ArrowLeft,
  User,
  BookOpen,
  ClipboardCheck,
  Banknote,
  FileText,
  Info,
  CheckCircle2,
  XCircle,
} from "lucide-react";
import ApprovalDecisionForm from "./ApprovalDecisionForm";

export const metadata = { title: "Approval Detail - Principal" };
export const dynamic = "force-dynamic";

const TYPE_LABELS: Record<string, string> = {
  ADMISSION:             "Student Admission",
  MARKS_CHANGE:          "Marks Change",
  PAYMENT_PROOF:         "Payment Proof",
  RESULTS_PUBLICATION:   "Results Publication",
  EQUIPMENT_REQUEST:     "Equipment Request",
  STORAGE_CLEARING:      "Storage Clearing",
  CERTIFICATE_ISSUANCE:  "Certificate Issuance",
  INSTITUTION_ANNOUNCEMENT: "Institution Announcement",
};

const STATUS_STYLES: Record<string, string> = {
  SUBMITTED: "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300",
  IN_REVIEW: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300",
  APPROVED:  "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300",
  APPLIED:   "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300",
  REJECTED:  "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300",
  EXPIRED:   "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400",
};

const STATUS_LABEL: Record<string, string> = {
  SUBMITTED: "Awaiting review",
  IN_REVIEW: "In review",
  APPROVED:  "Approved",
  APPLIED:   "Applied",
  REJECTED:  "Rejected",
  EXPIRED:   "Expired",
};

function formatDate(date: Date): string {
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Africa/Kampala",
  }).format(date);
}

function timeAgo(date: Date): string {
  const diff = Date.now() - date.getTime();
  const days = Math.floor(diff / 86_400_000);
  const hours = Math.floor(diff / 3_600_000);
  if (days === 0) return hours <= 1 ? "just now" : `${hours} hours ago`;
  return days === 1 ? "yesterday" : `${days} days ago`;
}

interface Props {
  params: { id: string };
}

export default async function ApprovalDetailPage({ params }: Props) {
  const session = await auth();
  if (!session?.user || !can(session.user.role, "content.approve")) redirect("/login");

  const request = await db.approvalRequest.findUnique({
    where: { id: params.id },
    include: {
      initiator: { select: { id: true, name: true, role: true, email: true } },
      reviewer:  { select: { name: true } },
      decidedBy: { select: { name: true } },
    },
  });

  if (!request) notFound();

  const student = request.studentId
    ? await db.user.findUnique({
        where: { id: request.studentId },
        select: { id: true, name: true, studentNumber: true, email: true, phone: true, status: true },
      })
    : null;

  const course = request.courseId
    ? await db.course.findUnique({
        where: { id: request.courseId },
        select: { id: true, title: true, courseCode: true },
      })
    : null;

  const exam = request.examId
    ? await db.exam.findUnique({
        where: { id: request.examId },
        select: { id: true, title: true },
      })
    : null;

  const canDecide =
    ["SUBMITTED", "IN_REVIEW"].includes(request.status) && !request.decidedById;
  const typeConfig = getTypeConfig(request.type);
  const isDecided = ["APPROVED", "APPLIED", "REJECTED"].includes(request.status);

  return (
    <div className="max-w-2xl mx-auto pb-16">

      {/* Back link */}
      <Link
        href="/principal/approvals-inbox"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-gray-500 hover:text-primary transition-colors mb-6 group"
      >
        <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-0.5" />
        Back to inbox
      </Link>

      {/* ── Header card ─────────────────────────────────────────────── */}
      <div className="bg-white dark:bg-gray-900 rounded-2xl border border-border shadow-sm overflow-hidden mb-4">

        {/* Coloured top stripe */}
        <div className={`h-1.5 w-full ${
          request.status === "APPROVED" || request.status === "APPLIED"
            ? "bg-green-500"
            : request.status === "REJECTED"
            ? "bg-red-500"
            : "bg-primary"
        }`} />

        <div className="p-6">
          {/* Type + status row */}
          <div className="flex items-start justify-between gap-3 mb-1">
            <h1 className="text-xl font-bold text-gray-900 dark:text-white leading-tight">
              {TYPE_LABELS[request.type] ?? request.type.replace(/_/g, " ")}
            </h1>
            <span className={`shrink-0 inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold ${STATUS_STYLES[request.status] ?? STATUS_STYLES.IN_REVIEW}`}>
              {STATUS_LABEL[request.status] ?? request.status}
            </span>
          </div>

          {/* Request ID */}
          <p className="text-xs text-gray-400 font-mono mb-4">
            Request ID: {request.id.slice(0, 8)}
          </p>

          {/* From + date */}
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-gray-500">
            <span className="flex items-center gap-1.5">
              <User className="w-3.5 h-3.5" />
              From&nbsp;<strong className="text-gray-800 dark:text-gray-200">{request.initiator.name}</strong>
              <span className="text-gray-400">({request.initiator.role.replace(/_/g, " ")})</span>
            </span>
            <span className="text-gray-300 dark:text-gray-700">·</span>
            <span>
              Submitted {formatDate(request.createdAt)}&nbsp;
              <span className="text-gray-400">({timeAgo(request.createdAt)})</span>
            </span>
          </div>
        </div>
      </div>

      {/* ── Detail cards ────────────────────────────────────────────── */}
      <div className="space-y-3 mb-4">

        {/* Student */}
        {student && (
          <section className="bg-white dark:bg-gray-900 rounded-2xl border border-border shadow-sm p-5">
            <h2 className="flex items-center gap-2 text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
              <User className="w-4 h-4 text-primary" />
              Student Information
            </h2>
            <dl className="grid grid-cols-2 gap-x-6 gap-y-2 text-sm">
              <dt className="text-gray-500">Name</dt>       <dd className="font-medium">{student.name}</dd>
              <dt className="text-gray-500">Number</dt>     <dd className="font-medium font-mono">{student.studentNumber}</dd>
              <dt className="text-gray-500">Email</dt>      <dd className="font-medium">{student.email}</dd>
              <dt className="text-gray-500">Phone</dt>      <dd className="font-medium">{student.phone ?? "—"}</dd>
              <dt className="text-gray-500">Status</dt>     <dd className="font-medium">{student.status}</dd>
            </dl>
          </section>
        )}

        {/* Course */}
        {course && (
          <section className="bg-white dark:bg-gray-900 rounded-2xl border border-border shadow-sm p-5">
            <h2 className="flex items-center gap-2 text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
              <BookOpen className="w-4 h-4 text-primary" />
              Course
            </h2>
            <dl className="grid grid-cols-2 gap-x-6 gap-y-2 text-sm">
              <dt className="text-gray-500">Title</dt>  <dd className="font-medium">{course.title}</dd>
              <dt className="text-gray-500">Code</dt>   <dd className="font-medium font-mono">{course.courseCode ?? "—"}</dd>
            </dl>
          </section>
        )}

        {/* Exam */}
        {exam && (
          <section className="bg-white dark:bg-gray-900 rounded-2xl border border-border shadow-sm p-5">
            <h2 className="flex items-center gap-2 text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
              <ClipboardCheck className="w-4 h-4 text-primary" />
              Exam
            </h2>
            <p className="text-sm font-medium">{exam.title}</p>
          </section>
        )}

        {/* Amount */}
        {request.amount != null && (
          <section className="bg-primary/5 dark:bg-primary/10 rounded-2xl border border-primary/20 p-5">
            <h2 className="flex items-center gap-2 text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">
              <Banknote className="w-4 h-4 text-primary" />
              Amount
            </h2>
            <p className="text-3xl font-bold text-primary">
              UGX {request.amount.toLocaleString()}
            </p>
          </section>
        )}

        {/* Reason / Details */}
        <section className="bg-white dark:bg-gray-900 rounded-2xl border border-border shadow-sm p-5">
          <h2 className="flex items-center gap-2 text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
            <FileText className="w-4 h-4 text-primary" />
            Reason / Details
          </h2>
          <p className="text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap leading-relaxed">
            {request.reason}
          </p>
        </section>

        {/* Supporting document — only show for types where evidence is a real file URL */}
        {request.evidence &&
          request.type !== "STAFF_ACCOUNT_ROLE_CHANGE" &&
          request.type !== "INSTITUTION_ANNOUNCEMENT" && (
          <section className="bg-white dark:bg-gray-900 rounded-2xl border border-border shadow-sm p-5">
            <h2 className="flex items-center gap-2 text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
              <FileText className="w-4 h-4 text-primary" />
              Supporting Document
            </h2>
            <a
              href={request.evidence}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-primary text-white text-sm font-semibold hover:bg-primary/90 transition-colors no-underline"
            >
              View document →
            </a>
          </section>
        )}

        {/* Previous review note */}
        {request.reviewNote && (
          <section className="bg-blue-50 dark:bg-blue-900/20 rounded-2xl border border-blue-200 dark:border-blue-800 p-5">
            <h2 className="text-sm font-semibold text-blue-800 dark:text-blue-300 mb-2">Review Note</h2>
            <p className="text-sm text-blue-700 dark:text-blue-300">{request.reviewNote}</p>
            {request.reviewedAt && (
              <p className="text-xs text-blue-500 mt-2">Reviewed {formatDate(request.reviewedAt)}</p>
            )}
          </section>
        )}

        {/* Final decision */}
        {request.decisionNote && (
          <section className={`rounded-2xl border p-5 ${
            isDecided && (request.status === "APPROVED" || request.status === "APPLIED")
              ? "bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800"
              : "bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800"
          }`}>
            <h2 className={`flex items-center gap-2 text-sm font-semibold mb-2 ${
              request.status === "APPROVED" || request.status === "APPLIED"
                ? "text-green-800 dark:text-green-300"
                : "text-red-800 dark:text-red-300"
            }`}>
              {request.status === "APPROVED" || request.status === "APPLIED"
                ? <CheckCircle2 className="w-4 h-4" />
                : <XCircle className="w-4 h-4" />}
              Decision
            </h2>
            <p className="text-sm">{request.decisionNote}</p>
            {request.decidedAt && request.decidedBy && (
              <p className="text-xs text-gray-500 mt-2">
                By {request.decidedBy.name} on {formatDate(request.decidedAt)}
              </p>
            )}
          </section>
        )}

        {/* Guidance */}
        <section className="bg-amber-50 dark:bg-amber-900/20 rounded-2xl border border-amber-200 dark:border-amber-800 p-5">
          <h2 className="flex items-center gap-2 text-sm font-semibold text-amber-800 dark:text-amber-300 mb-2">
            <Info className="w-4 h-4" />
            Guidance
          </h2>
          <p className="text-sm text-amber-800 dark:text-amber-200 leading-relaxed">
            {typeConfig.guidance}
          </p>
        </section>
      </div>

      {/* ── Decision form ────────────────────────────────────────────── */}
      {canDecide && (
        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-border shadow-sm p-6">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-5">Your Decision</h2>
          <ApprovalDecisionForm
            requestId={request.id}
            requestType={request.type}
            actions={typeConfig.actions}
          />
        </div>
      )}
    </div>
  );
}

function getTypeConfig(type: string): { actions: string[]; guidance: string } {
  const configs: Record<string, { actions: string[]; guidance: string }> = {
    ADMISSION: {
      actions: ["APPROVE", "REJECT", "REQUEST_INFO"],
      guidance:
        "Review the applicant details, uploaded documents, and eligibility. For professional courses, verify the professional title and registration number. Approve to create the student account and send a login link. Reject with a reason if ineligible. Request more information if documents are incomplete.",
    },
    MARKS_CHANGE: {
      actions: ["APPROVE", "REJECT"],
      guidance:
        "Review the requested marks change. You have final authority on marks changes after release. Approve if the correction is justified, or reject with a reason.",
    },
    PAYMENT_PROOF: {
      actions: ["FORWARD", "RETURN"],
      guidance:
        "Review the proof and automatic checks (unique transaction ID, duplicate image, amount vs phase, time window). Forward to the Director for final approval, or return to Admin with a reason if issues are found.",
    },
    RESULTS_PUBLICATION: {
      actions: ["FORWARD", "SEND_BACK"],
      guidance:
        "Review marks, pass rate, distribution, missing marks and outliers. Send back to the instructor with a comment if corrections are needed, or forward to the Director for final approval.",
    },
    EQUIPMENT_REQUEST: {
      actions: ["APPROVE", "FORWARD"],
      guidance:
        "Review the equipment request prepared by Admin. You may approve directly, or forward to the Director for a decision.",
    },
    STORAGE_CLEARING: {
      actions: ["CONFIRM"],
      guidance:
        "Confirm after reviewing the storage clearing preview. The Director will be notified once you confirm.",
    },
    CERTIFICATE_ISSUANCE: {
      actions: ["FORWARD"],
      guidance:
        "Review the certificate list prepared by Admin. Forward to the Director to request issuance.",
    },
    INSTITUTION_ANNOUNCEMENT: {
      actions: ["FORWARD", "REJECT"],
      guidance:
        "Review the announcement content and audience. Forward to the Director for publication, or reject if the content is inappropriate or incomplete.",
    },
  };

  return (
    configs[type] ?? {
      actions: ["FORWARD", "REJECT"],
      guidance: "Review the request details carefully before making your decision.",
    }
  );
}
