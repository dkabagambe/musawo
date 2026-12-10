"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { DollarSign, Loader2, X } from "lucide-react";

interface RecordPaymentFormProps {
  enrolmentId: string;
  courseName: string;
  courseFees: number;
  totalPaid: number;
  studentName: string;
  studentId: string;
}

export default function RecordPaymentForm({
  enrolmentId,
  courseName,
  courseFees,
  totalPaid,
  studentName,
  studentId,
}: RecordPaymentFormProps) {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const balance = courseFees - totalPaid;

  const [formData, setFormData] = useState({
    amount: balance > 0 ? balance : 0,
    method: "CASH" as const,
    reference: "",
    paidBy: "",
    notes: "",
  });

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/admin/payments/record", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentId,
          enrolmentId,
          amount: formData.amount,
          method: formData.method,
          reference: formData.reference,
          paidBy: formData.paidBy,
          notes: formData.notes,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to record payment");
      }

      setSuccess(true);
      setTimeout(() => {
        setIsOpen(false);
        setSuccess(false);
        router.refresh();
      }, 1500);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to record payment");
    } finally {
      setLoading(false);
    }
  }

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="btn-primary text-sm inline-flex items-center gap-2"
      >
        <DollarSign className="w-4 h-4" />
        Record Payment
      </button>
    );
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-xl max-w-lg w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b border-border px-6 py-4 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-primary">Record Payment</h2>
            <p className="text-xs text-gray-500 mt-0.5">
              {studentName} &middot; {courseName}
            </p>
          </div>
          <button
            onClick={() => setIsOpen(false)}
            className="text-gray-400 hover:text-gray-600 transition-colors"
            disabled={loading}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6">
          {/* Payment Summary */}
          <div className="bg-surface rounded-lg p-4 mb-6 space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-500">Course Fees:</span>
              <span className="font-medium">UGX {courseFees.toLocaleString()}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Already Paid:</span>
              <span className="font-medium">UGX {totalPaid.toLocaleString()}</span>
            </div>
            <div className="flex justify-between pt-2 border-t border-border">
              <span className="text-gray-500">Balance:</span>
              <span className={`font-bold ${balance > 0 ? "text-danger" : "text-success"}`}>
                UGX {balance.toLocaleString()}
              </span>
            </div>
          </div>

          {success && (
            <div className="bg-success/10 border border-success/20 text-success rounded-lg px-4 py-3 mb-4 text-sm">
              ✓ Payment recorded successfully! Student will be notified.
            </div>
          )}

          {error && (
            <div className="bg-danger/10 border border-danger/20 text-danger rounded-lg px-4 py-3 mb-4 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Amount */}
            <div>
              <label className="label">
                Amount (UGX) <span className="text-danger">*</span>
              </label>
              <input
                type="number"
                required
                min="1"
                max={balance > 0 ? balance : courseFees}
                value={formData.amount}
                onChange={(e) =>
                  setFormData({ ...formData, amount: parseInt(e.target.value) || 0 })
                }
                className="input"
                placeholder="Enter amount"
                disabled={loading || success}
              />
              <p className="text-xs text-gray-500 mt-1">
                Maximum: UGX {(balance > 0 ? balance : courseFees).toLocaleString()}
              </p>
            </div>

            {/* Payment Method */}
            <div>
              <label className="label">
                Payment Method <span className="text-danger">*</span>
              </label>
              <select
                required
                value={formData.method}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    method: e.target.value as typeof formData.method,
                  })
                }
                className="input"
                disabled={loading || success}
              >
                <option value="CASH">Cash</option>
                <option value="MTN_MOMO">MTN Mobile Money</option>
                <option value="AIRTEL_MONEY">Airtel Money</option>
              </select>
            </div>

            {/* Reference Number */}
            <div>
              <label className="label">Reference Number</label>
              <input
                type="text"
                value={formData.reference}
                onChange={(e) =>
                  setFormData({ ...formData, reference: e.target.value })
                }
                className="input"
                placeholder="e.g., TXN123456 or Receipt No."
                maxLength={50}
                disabled={loading || success}
              />
            </div>

            {/* Paid By */}
            <div>
              <label className="label">Paid By</label>
              <input
                type="text"
                value={formData.paidBy}
                onChange={(e) => setFormData({ ...formData, paidBy: e.target.value })}
                className="input"
                placeholder="Name of person who paid (if different from student)"
                maxLength={100}
                disabled={loading || success}
              />
            </div>

            {/* Notes */}
            <div>
              <label className="label">Internal Notes</label>
              <textarea
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                className="input resize-none"
                rows={3}
                placeholder="Optional notes for record keeping..."
                maxLength={500}
                disabled={loading || success}
              />
            </div>

            {/* Actions */}
            <div className="flex gap-3 pt-4">
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="btn-ghost flex-1"
                disabled={loading}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn-primary flex-1 inline-flex items-center justify-center gap-2"
                disabled={loading || success || formData.amount <= 0}
              >
                {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                {loading ? "Recording..." : success ? "✓ Recorded" : "Record Payment"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
