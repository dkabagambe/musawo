"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { GraduationCap, Loader2, X } from "lucide-react";

interface ApplyBursaryFormProps {
  enrolmentId: string;
  courseName: string;
  originalFee: number;
  currentTotalFee: number;
  currentPaid: number;
  studentName: string;
  bursaryApplied: boolean;
  currentDiscount: number;
  currentDiscountReason?: string | null;
}

export default function ApplyBursaryForm({
  enrolmentId,
  courseName,
  originalFee,
  currentTotalFee,
  currentPaid,
  studentName,
  bursaryApplied,
  currentDiscount,
  currentDiscountReason,
}: ApplyBursaryFormProps) {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const [formData, setFormData] = useState({
    discountType: "fixed" as "fixed" | "percentage",
    discountAmount: 0,
    discountPercentage: 0,
    discountReason: currentDiscountReason || "Bursary",
    notes: "",
  });

  const calculatedDiscount =
    formData.discountType === "fixed"
      ? formData.discountAmount
      : Math.round((originalFee * formData.discountPercentage) / 100);

  const newTotalFee = originalFee - calculatedDiscount;
  const newBalance = newTotalFee - currentPaid;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (calculatedDiscount <= 0) {
      setError("Discount amount must be greater than 0");
      return;
    }

    if (calculatedDiscount >= originalFee) {
      setError("Discount cannot be equal to or greater than the original fee");
      return;
    }

    if (newTotalFee < currentPaid) {
      setError(
        `New total fee (UGX ${newTotalFee.toLocaleString()}) cannot be less than amount already paid (UGX ${currentPaid.toLocaleString()})`
      );
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("/api/admin/enrolments/apply-bursary", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          enrolmentId,
          discountAmount: calculatedDiscount,
          discountReason: formData.discountReason,
          notes: formData.notes,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to apply bursary");
      }

      setSuccess(true);
      setTimeout(() => {
        setIsOpen(false);
        setSuccess(false);
        router.refresh();
      }, 1500);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to apply bursary");
    } finally {
      setLoading(false);
    }
  }

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className={`${
          bursaryApplied
            ? "btn-ghost text-sm"
            : "btn-primary text-sm"
        } inline-flex items-center gap-2`}
      >
        <GraduationCap className="w-4 h-4" />
        {bursaryApplied ? "Modify Bursary" : "Apply Bursary"}
      </button>
    );
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-xl max-w-lg w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b border-border px-6 py-4 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-primary">
              {bursaryApplied ? "Modify Bursary / Discount" : "Apply Bursary / Discount"}
            </h2>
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
          {/* Current Status */}
          <div className="bg-surface rounded-lg p-4 mb-6 space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-500">Original Course Fee:</span>
              <span className="font-medium">UGX {originalFee.toLocaleString()}</span>
            </div>
            {bursaryApplied && (
              <>
                <div className="flex justify-between">
                  <span className="text-gray-500">Current Discount:</span>
                  <span className="font-medium text-primary">
                    - UGX {currentDiscount.toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Discount Reason:</span>
                  <span className="font-medium">{currentDiscountReason}</span>
                </div>
              </>
            )}
            <div className="flex justify-between">
              <span className="text-gray-500">Current Total Fee:</span>
              <span className="font-medium">UGX {currentTotalFee.toLocaleString()}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Already Paid:</span>
              <span className="font-medium">UGX {currentPaid.toLocaleString()}</span>
            </div>
            <div className="flex justify-between pt-2 border-t border-border">
              <span className="text-gray-500">Current Balance:</span>
              <span className="font-bold text-danger">
                UGX {(currentTotalFee - currentPaid).toLocaleString()}
              </span>
            </div>
          </div>

          {success && (
            <div className="bg-success/10 border border-success/20 text-success rounded-lg px-4 py-3 mb-4 text-sm">
              ✓ Bursary applied successfully! Student will be notified.
            </div>
          )}

          {error && (
            <div className="bg-danger/10 border border-danger/20 text-danger rounded-lg px-4 py-3 mb-4 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Discount Type */}
            <div>
              <label className="label">
                Discount Type <span className="text-danger">*</span>
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() =>
                    setFormData({ ...formData, discountType: "fixed" })
                  }
                  className={`py-2 px-4 rounded-lg border-2 transition-colors ${
                    formData.discountType === "fixed"
                      ? "border-primary bg-primary/5 text-primary font-medium"
                      : "border-border hover:border-gray-400"
                  }`}
                  disabled={loading || success}
                >
                  Fixed Amount
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setFormData({ ...formData, discountType: "percentage" })
                  }
                  className={`py-2 px-4 rounded-lg border-2 transition-colors ${
                    formData.discountType === "percentage"
                      ? "border-primary bg-primary/5 text-primary font-medium"
                      : "border-border hover:border-gray-400"
                  }`}
                  disabled={loading || success}
                >
                  Percentage
                </button>
              </div>
            </div>

            {/* Discount Amount/Percentage */}
            {formData.discountType === "fixed" ? (
              <div>
                <label className="label">
                  Discount Amount (UGX) <span className="text-danger">*</span>
                </label>
                <input
                  type="number"
                  required
                  min="1"
                  max={originalFee - 1}
                  value={formData.discountAmount}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      discountAmount: parseInt(e.target.value) || 0,
                    })
                  }
                  className="input"
                  placeholder="e.g., 100000"
                  disabled={loading || success}
                />
              </div>
            ) : (
              <div>
                <label className="label">
                  Discount Percentage <span className="text-danger">*</span>
                </label>
                <div className="relative">
                  <input
                    type="number"
                    required
                    min="1"
                    max="99"
                    value={formData.discountPercentage}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        discountPercentage: parseInt(e.target.value) || 0,
                      })
                    }
                    className="input pr-10"
                    placeholder="e.g., 25"
                    disabled={loading || success}
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
                    %
                  </span>
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  = UGX {calculatedDiscount.toLocaleString()} discount
                </p>
              </div>
            )}

            {/* Discount Reason */}
            <div>
              <label className="label">
                Reason <span className="text-danger">*</span>
              </label>
              <select
                required
                value={formData.discountReason}
                onChange={(e) =>
                  setFormData({ ...formData, discountReason: e.target.value })
                }
                className="input"
                disabled={loading || success}
              >
                <option value="Bursary">Bursary</option>
                <option value="Scholarship">Scholarship</option>
                <option value="Financial Aid">Financial Aid</option>
                <option value="Early Bird Discount">Early Bird Discount</option>
                <option value="Referral Discount">Referral Discount</option>
                <option value="Staff Discount">Staff Discount</option>
                <option value="Other">Other</option>
              </select>
            </div>

            {/* Notes */}
            <div>
              <label className="label">Internal Notes</label>
              <textarea
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                className="input resize-none"
                rows={3}
                placeholder="Optional notes about this bursary/discount..."
                maxLength={500}
                disabled={loading || success}
              />
            </div>

            {/* New Fee Calculation */}
            {calculatedDiscount > 0 && (
              <div className="bg-primary/5 border border-primary/20 rounded-lg p-4 space-y-2 text-sm">
                <p className="font-medium text-primary">After Discount:</p>
                <div className="flex justify-between">
                  <span className="text-gray-600">Discount:</span>
                  <span className="font-medium">
                    - UGX {calculatedDiscount.toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">New Total Fee:</span>
                  <span className="font-bold">UGX {newTotalFee.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">New Balance:</span>
                  <span className={`font-bold ${newBalance > 0 ? "text-danger" : "text-success"}`}>
                    UGX {newBalance.toLocaleString()}
                  </span>
                </div>
              </div>
            )}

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
                disabled={loading || success || calculatedDiscount <= 0}
              >
                {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                {loading
                  ? "Applying..."
                  : success
                  ? "✓ Applied"
                  : bursaryApplied
                  ? "Update Bursary"
                  : "Apply Bursary"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
