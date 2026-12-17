import { auth } from "@/lib/auth/server";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import Link from "next/link";
import {
  CreditCard, CheckCircle2, Clock, XCircle, ArrowRight,
  AlertCircle, FileText, Download, ShieldAlert,
} from "lucide-react";
import PageHeader from "@/components/ui/PageHeader";
import Container from "@/components/ui/Container";
export const dynamic = "force-dynamic";

export const metadata = { title: "My Fees" };

/** Map a claim status to a human-readable phase status label. */
function claimStatusLabel(status: string): string {
  switch (status) {
    case "SUBMITTED": return "Submitted - with Admin";
    case "UNDER_REVIEW": return "With Principal (second review)";
    case "VERIFIED": return "Approved";
    case "REJECTED": return "Rejected";
    default: return status;
  }
}

export default async function PaymentsPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const enrolments = await db.enrolment.findMany({
    where: { userId: session.user.id },
    include: {
      course: { select: { title: true, slug: true } },
      payments: {
        orderBy: { createdAt: "desc" },
        select: {
          id: true, amount: true, method: true, status: true,
          createdAt: true, gatewayRef: true, receiptNumber: true,
          paidAt: true,
        },
      },
      instalments: {
        orderBy: { number: "asc" },
        select: { id: true, number: true, amount: true, dueDate: true, paidAt: true },
      },
      claims: {
        orderBy: { createdAt: "desc" },
        select: {
          id: true, status: true, amount: true, transactionId: true,
          rejectionReason: true, createdAt: true, method: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  const METHOD_LABEL: Record<string, string> = {
    MTN_MOMO: "MTN MoMo", AIRTEL_MONEY: "Airtel Money",
    BANK_TRANSFER: "Bank Transfer", MANUAL: "Manual",
  };

  const CLAIM_METHOD_LABEL: Record<string, string> = {
    MOBILE_MONEY_MTN: "MTN MoMo",
    MOBILE_MONEY_AIRTEL: "Airtel Money",
    BANK_TRANSFER: "Bank Transfer",
    CASH: "Cash",
  };

  const PHASE_LABELS = ["50% before reporting", "25% mid-course", "25% final"];
  const now = new Date();

  const outstanding = enrolments.filter(
    (e) => ["PENDING_PAYMENT", "PARTIALLY_PAID", "OVERDUE"].includes(e.status),
  );

  return (
    <Container maxWidth="narrow">
      <PageHeader
        title="My Fees"
        subtitle="Your payment phases, claims and receipts"
        count={enrolments.length}
        countLabel={`${enrolments.length} enrolments`}
      />

      {/* Outstanding balance reminder */}
      {outstanding.length > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex flex-col xs:flex-row items-start gap-3">
          <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" aria-hidden="true" />
          <div className="flex-1 min-w-0">
            <p className="label font-semibold text-amber-800">Outstanding balance</p>
            <p className="caption text-amber-700 mt-0.5 break-words">
              {outstanding.length === 1
                ? `You have an outstanding balance for ${outstanding[0]!.course.title}. `
                : `You have outstanding balances across ${outstanding.length} courses. `}
              Fees are paid in three phases: 50% before reporting, then 25%, then the final 25%.
              Your content access matches what you have paid.
            </p>
          </div>
          <Link
            href="/dashboard/payments/claim"
            className="btn-primary caption no-underline flex-shrink-0 self-center w-full xs:w-auto text-center"
          >
            Submit payment
          </Link>
        </div>
      )}

      {enrolments.length === 0 && (
        <div className="bg-white rounded-2xl border border-border p-8 sm:p-12 text-center">
          <div className="w-14 h-14 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <CreditCard className="w-7 h-7 text-primary/40" />
          </div>
          <p className="body-text-secondary">No payment records yet.</p>
        </div>
      )}

      {enrolments.map((enr) => {
        const paidPct = enr.totalAmountUgx > 0
          ? Math.min(100, Math.round((enr.paidAmountUgx / enr.totalAmountUgx) * 100))
          : 0;
        const remaining = enr.totalAmountUgx - enr.paidAmountUgx;
        const isOverdue = enr.status === "OVERDUE";

        // Active (non-rejected) claims for this enrolment
        const activeClaims = enr.claims.filter((c) => c.status !== "REJECTED");
        const latestClaim = activeClaims[0] ?? null;

        return (
          <div key={enr.id} className="bg-white rounded-2xl border border-border shadow-sm overflow-hidden">
            {/* Course header */}
            <div className="p-4 sm:px-6 sm:py-5 border-b border-border">
              <div className="flex items-start justify-between gap-3 sm:gap-4">
                <h2 className="card-title text-text-primary break-words min-w-0">{enr.course.title}</h2>
                <span className={`caption font-medium px-2.5 py-1 rounded-full flex-shrink-0 whitespace-nowrap ${
                  enr.status === "ACTIVE"    ? "bg-success/10 text-success" :
                  enr.status === "COMPLETED" ? "bg-primary/10 text-primary" :
                  enr.status === "OVERDUE"   ? "bg-danger/10 text-danger"   :
                                               "bg-warning/10 text-amber-700"}`}>
                  {enr.status.replace(/_/g, " ")}
                </span>
              </div>

              {/* Payment summary */}
              <div className="grid grid-cols-3 gap-2 sm:gap-4 mt-4 mb-4">
                <div className="text-center p-2 sm:p-3 bg-surface rounded-xl">
                  <p className="caption text-text-muted mb-1">Total Fee</p>
                  <p className="label font-semibold text-text-primary break-words">UGX {enr.totalAmountUgx.toLocaleString()}</p>
                </div>
                <div className="text-center p-2 sm:p-3 bg-success/5 rounded-xl">
                  <p className="caption text-text-muted mb-1">Paid</p>
                  <p className="label font-semibold text-success break-words">UGX {enr.paidAmountUgx.toLocaleString()}</p>
                </div>
                <div className="text-center p-2 sm:p-3 bg-surface rounded-xl">
                  <p className="caption text-text-muted mb-1">Remaining</p>
                  <p className={`label font-semibold break-words ${remaining > 0 ? "text-warning" : "text-success"}`}>
                    {remaining > 0 ? `UGX ${remaining.toLocaleString()}` : "Fully paid"}
                  </p>
                </div>
              </div>

              {/* Progress bar */}
              <div>
                <div className="flex items-center justify-between caption text-text-muted mb-1.5">
                  <span>Payment progress</span>
                  <span className="label font-medium text-text-primary">{paidPct}%</span>
                </div>
                <div className="h-2 bg-surface rounded-full overflow-hidden">
                  <div className="h-full bg-success rounded-full transition-all" style={{ width: `${paidPct}%` }} />
                </div>
              </div>
            </div>

            {/* Payment hold banner */}
            {isOverdue && (
              <div className="p-4 sm:px-6 sm:py-4 bg-danger/5 border-b border-danger/20">
                <div className="flex flex-col xs:flex-row items-start gap-3">
                  <ShieldAlert className="w-5 h-5 text-danger flex-shrink-0 mt-0.5" aria-hidden="true" />
                  <div className="flex-1 min-w-0">
                    <p className="label font-semibold text-danger">Payment hold</p>
                    <p className="caption text-danger mt-0.5 break-words">
                      Your instalment is overdue{enr.graceUntil && enr.graceUntil > now ? `. Grace period ends ${enr.graceUntil.toLocaleDateString("en-UG")}.` : "."}
                      {" "}Submit your next payment to restore access to your course content.
                    </p>
                    <Link
                      href="/dashboard/payments/claim"
                      className="inline-flex items-center gap-1 caption font-medium text-primary no-underline hover:underline mt-2"
                    >
                      Pay now <ArrowRight className="w-3 h-3" />
                    </Link>
                  </div>
                </div>
              </div>
            )}

            {/* Fee phases with status */}
            {enr.instalments.length > 1 && (
              <div className="p-4 sm:px-6 sm:py-4 border-b border-border">
                <h3 className="table-header text-text-muted mb-3">Fee Phases</h3>
                <div className="space-y-3">
                  {enr.instalments.map((inst, idx) => {
                    const phaseLabel = PHASE_LABELS[idx] ?? `Phase ${inst.number}`;
                    const isPaid = !!inst.paidAt;
                    const isDue = !isPaid && inst.dueDate && new Date(inst.dueDate) <= now;
                    const isNotDue = !isPaid && inst.dueDate && new Date(inst.dueDate) > now;

                    // Determine status: check if there's a claim that could be for this phase
                    let phaseStatus: string;
                    let statusColor: string;
                    if (isPaid) {
                      phaseStatus = "Approved";
                      statusColor = "text-success";
                    } else if (latestClaim && latestClaim.status !== "VERIFIED") {
                      phaseStatus = claimStatusLabel(latestClaim.status);
                      statusColor = latestClaim.status === "REJECTED" ? "text-danger" : "text-amber-700";
                    } else if (isDue) {
                      phaseStatus = "Due";
                      statusColor = "text-warning";
                    } else if (isNotDue) {
                      phaseStatus = "Not due";
                      statusColor = "text-gray-400";
                    } else {
                      phaseStatus = "Pending";
                      statusColor = "text-gray-400";
                    }

                    return (
                      <div key={inst.id} className="flex flex-col xs:flex-row items-start xs:items-center gap-3 body-text">
                        <div className={`w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 ${
                          isPaid ? "bg-success/10" : isDue ? "bg-danger/10" : "bg-surface"
                        }`}>
                          {isPaid
                            ? <CheckCircle2 className="w-4 h-4 text-success" />
                            : isDue
                            ? <AlertCircle className="w-4 h-4 text-danger" />
                            : <Clock className="w-4 h-4 text-gray-300" />}
                        </div>
                        <div className="flex-1 min-w-0">
                          <span className="text-text-primary font-medium break-words">Phase {inst.number}: {phaseLabel}</span>
                          <span className="block caption text-text-muted break-words">
                            UGX {inst.amount.toLocaleString()}
                            {inst.dueDate && !isPaid && (
                              <> - due {new Date(inst.dueDate).toLocaleDateString("en-GB", { day: "2-digit", month: "short" })}</>
                            )}
                          </span>
                        </div>
                        <span className={`caption font-medium ${statusColor} flex-shrink-0 whitespace-nowrap`}>
                          {phaseStatus}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Active claims with approval-chain status */}
            {activeClaims.length > 0 && (
              <div className="p-4 sm:px-6 sm:py-4 border-b border-border">
                <h3 className="table-header text-text-muted mb-3">Payment Claims</h3>
                <div className="space-y-2">
                  {activeClaims.map((claim) => (
                    <div key={claim.id} className="flex flex-col xs:flex-row items-start xs:items-center gap-3 py-2 border-b border-border/50 last:border-0">
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${
                        claim.status === "VERIFIED" ? "bg-success/10" :
                        claim.status === "REJECTED" ? "bg-danger/10" : "bg-warning/10"
                      }`}>
                        {claim.status === "VERIFIED"
                          ? <CheckCircle2 className="w-4 h-4 text-success" />
                          : claim.status === "REJECTED"
                          ? <XCircle className="w-4 h-4 text-danger" />
                          : <Clock className="w-4 h-4 text-amber-500" />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="label font-semibold text-text-primary">
                          UGX {claim.amount.toLocaleString()}
                        </p>
                        <p className="caption text-text-muted break-all">
                          {CLAIM_METHOD_LABEL[claim.method] ?? claim.method.replace(/_/g, " ")}
                          {" "}- {claim.transactionId}
                        </p>
                        {claim.status === "REJECTED" && claim.rejectionReason && (
                          <p className="caption text-danger mt-1 break-words">
                            Reason: {claim.rejectionReason}
                          </p>
                        )}
                      </div>
                      <span className={`caption font-medium px-2.5 py-1 rounded-full flex-shrink-0 whitespace-nowrap ${
                        claim.status === "VERIFIED" ? "bg-success/10 text-success" :
                        claim.status === "REJECTED" ? "bg-danger/10 text-danger" :
                        "bg-warning/10 text-amber-700"
                      }`}>
                        {claimStatusLabel(claim.status)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Transaction history with receipts */}
            {enr.payments.length > 0 && (
              <div className="p-4 sm:px-6 sm:py-4">
                <h3 className="table-header text-text-muted mb-3">Transactions</h3>
                <div className="space-y-2">
                  {enr.payments.map((pmt) => (
                    <div key={pmt.id} className="flex flex-col xs:flex-row items-start xs:items-center gap-3 py-2 border-b border-border last:border-0">
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${
                        pmt.status === "COMPLETED" ? "bg-success/10" :
                        pmt.status === "REFUNDED"  ? "bg-danger/10"  : "bg-warning/10"}`}>
                        {pmt.status === "COMPLETED" ? <CheckCircle2 className="w-4 h-4 text-success" /> :
                         pmt.status === "REFUNDED"  ? <XCircle className="w-4 h-4 text-danger" /> :
                                                      <Clock className="w-4 h-4 text-amber-500" />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="label font-semibold text-text-primary">UGX {pmt.amount.toLocaleString()}</p>
                        <p className="caption text-text-muted">
                          {METHOD_LABEL[pmt.method] ?? pmt.method.replace(/_/g," ")}
                          {" "}- {new Date(pmt.createdAt).toLocaleDateString("en-UG")}
                        </p>
                        {pmt.receiptNumber && (
                          <p className="caption text-text-muted font-mono break-all">{pmt.receiptNumber}</p>
                        )}
                      </div>
                      {/* Receipt download */}
                      {pmt.status === "COMPLETED" && (
                        <Link
                          href={`/api/payments/${pmt.id}/receipt`}
                          className="inline-flex items-center gap-1.5 caption font-medium text-primary no-underline hover:underline flex-shrink-0 whitespace-nowrap"
                        >
                          <Download className="w-3.5 h-3.5" />
                          Receipt
                        </Link>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Pay CTA */}
            {remaining > 0 && enr.status !== "PENDING_PAYMENT" && !isOverdue && (
              <div className="p-4 sm:px-6 sm:py-4 bg-surface border-t border-border">
                <Link href="/dashboard/payments/claim"
                  className="btn-primary no-underline inline-flex items-center justify-center gap-2 body-text w-full xs:w-auto">
                  Submit next payment <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            )}
            {(enr.status === "PENDING_PAYMENT" || isOverdue) && remaining > 0 && (
              <div className="p-4 sm:px-6 sm:py-4 bg-warning/5 border-t border-border">
                <p className="caption text-amber-700 mb-3 break-words">
                  {isOverdue
                    ? "Your instalment is overdue. Submit proof of payment to restore access."
                    : "Your enrolment is awaiting payment. Submit proof of payment to unlock course content."}
                </p>
                <Link href="/dashboard/payments/claim"
                  className="btn-primary no-underline inline-flex items-center justify-center gap-2 body-text w-full xs:w-auto">
                  Submit payment claim <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            )}
          </div>
        );
      })}
    </Container>
  );
}
