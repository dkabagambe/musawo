"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { DollarSign, User, CreditCard } from "lucide-react";

type Student = {
  id: string;
  name: string;
  studentNumber: string | null;
  phone: string | null;
  enrolments: {
    id: string;
    totalAmountUgx: number;
    paidAmountUgx: number;
    status: string;
    course: {
      title: string;
      courseCode: string;
    };
  }[];
};

interface Props {
  students: Student[];
  selectedStudent: Student | null | undefined;
}

export default function RecordPaymentForm({ students, selectedStudent }: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [formData, setFormData] = useState({
    studentId: selectedStudent?.id ?? "",
    enrolmentId: selectedStudent?.enrolments[0]?.id ?? "",
    amount: "",
    method: "MTN_MOMO" as "MTN_MOMO" | "AIRTEL_MONEY" | "CASH",
    reference: "",
    paidBy: "",
    notes: "",
    receiptFile: null as File | null,
  });

  const selectedStudentData = students.find((s) => s.id === formData.studentId);
  const selectedEnrolment = selectedStudentData?.enrolments.find(
    (e) => e.id === formData.enrolmentId
  );

  const balance = selectedEnrolment
    ? selectedEnrolment.totalAmountUgx - selectedEnrolment.paidAmountUgx
    : 0;

  function handleChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) {
    const { name, value } = e.target;
    setFormData((prev) => {
      const updated = { ...prev, [name]: value };
      
      // If student changes, reset enrolment
      if (name === "studentId") {
        const student = students.find((s) => s.id === value);
        updated.enrolmentId = student?.enrolments[0]?.id ?? "";
      }
      
      return updated;
    });
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0] ?? null;
    setFormData((prev) => ({ ...prev, receiptFile: file }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    try {
      const response = await fetch("/api/admin/payments/record", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          amount: parseInt(formData.amount, 10), // Convert string to number
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error ?? "Failed to record payment");
      }

      setSuccess(
        `Payment recorded successfully! Receipt: ${data.receiptNumber}. Student has been notified.`
      );
      
      // Reset form
      setFormData({
        studentId: "",
        enrolmentId: "",
        amount: "",
        method: "MTN_MOMO",
        reference: "",
        paidBy: "",
        notes: "",
        receiptFile: null,
      });

      // Refresh after 2 seconds
      setTimeout(() => {
        router.push("/admin/payments");
        router.refresh();
      }, 2000);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to record payment");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="card p-6 space-y-6">
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-sm text-red-800">
          <strong>Error:</strong> {error}
        </div>
      )}

      {success && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-4 text-sm text-green-800">
          <strong>Success!</strong> {success}
        </div>
      )}

      {/* Student Selection */}
      <div>
        <label className="label">
          <User className="w-4 h-4" />
          Student *
        </label>
        <select
          name="studentId"
          value={formData.studentId}
          onChange={handleChange}
          className="input"
          required
        >
          <option value="">Select a student...</option>
          {students.map((student) => (
            <option key={student.id} value={student.id}>
              {student.name} {student.studentNumber ? `(${student.studentNumber})` : ""}
            </option>
          ))}
        </select>
        {selectedStudentData && (
          <p className="text-xs text-gray-500 mt-1">
            Phone: {selectedStudentData.phone ?? "N/A"}
          </p>
        )}
      </div>

      {/* Enrolment Selection */}
      {selectedStudentData && selectedStudentData.enrolments.length > 0 && (
        <div>
          <label className="label">Course / Enrolment *</label>
          <select
            name="enrolmentId"
            value={formData.enrolmentId}
            onChange={handleChange}
            className="input"
            required
          >
            {selectedStudentData.enrolments.map((enrolment) => {
              const owed = enrolment.totalAmountUgx - enrolment.paidAmountUgx;
              return (
                <option key={enrolment.id} value={enrolment.id}>
                  {enrolment.course.courseCode} - {enrolment.course.title} (Balance: UGX{" "}
                  {owed.toLocaleString()})
                </option>
              );
            })}
          </select>
        </div>
      )}

      {/* Show warning if no enrolments */}
      {selectedStudentData && selectedStudentData.enrolments.length === 0 && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 text-sm text-yellow-800">
          ⚠️ This student has no active enrolments. Please enroll them in a course first before recording a payment.
        </div>
      )}

      {/* Payment Details - Show when student is selected */}
      {selectedStudentData && (
        <>
          <div className="grid md:grid-cols-2 gap-4">
            {/* Amount */}
            <div>
              <label className="label">
                <DollarSign className="w-4 h-4" />
                Amount (UGX) *
              </label>
              <input
                type="number"
                name="amount"
                value={formData.amount}
                onChange={handleChange}
                className="input"
                min="1000"
                max={balance}
                step="1000"
                required
                placeholder="e.g. 500000"
                disabled={!selectedEnrolment}
              />
              <p className="text-xs text-gray-500 mt-1">
                {selectedEnrolment 
                  ? `Outstanding balance: UGX ${balance.toLocaleString()}`
                  : "Select a course first"}
              </p>
            </div>

            {/* Payment Method */}
            <div>
              <label className="label">
                <CreditCard className="w-4 h-4" />
                Payment Method *
              </label>
              <select
                name="method"
                value={formData.method}
                onChange={handleChange}
                className="input"
                required
              >
                <option value="MTN_MOMO">MTN Mobile Money</option>
                <option value="AIRTEL_MONEY">Airtel Money</option>
                <option value="CASH">Cash</option>
              </select>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            {/* Transaction Reference */}
            <div>
              <label className="label">Transaction Reference</label>
              <input
                type="text"
                name="reference"
                value={formData.reference}
                onChange={handleChange}
                className="input"
                placeholder="e.g. MM123456789"
                maxLength={50}
              />
              <p className="text-xs text-gray-500 mt-1">
                Mobile money transaction ID (optional)
              </p>
            </div>

            {/* Paid By */}
            <div>
              <label className="label">Paid By</label>
              <input
                type="text"
                name="paidBy"
                value={formData.paidBy}
                onChange={handleChange}
                className="input"
                placeholder="Student's name or payer's name"
                maxLength={100}
              />
              <p className="text-xs text-gray-500 mt-1">
                Who made the payment (optional)
              </p>
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className="label">Internal Notes (Optional)</label>
            <textarea
              name="notes"
              value={formData.notes}
              onChange={handleChange}
              className="input"
              rows={3}
              maxLength={500}
              placeholder="Any additional notes for this payment..."
            />
          </div>

          {/* Optional Receipt Upload */}
          <div>
            <label className="label">Receipt Image (Optional)</label>
            <input
              type="file"
              accept="image/*,application/pdf"
              onChange={handleFileChange}
              className="input"
            />
            <p className="text-xs text-gray-500 mt-1">
              Upload a photo of the receipt if available (optional)
            </p>
            {formData.receiptFile && (
              <p className="text-xs text-green-600 mt-1">
                ✓ File selected: {formData.receiptFile.name}
              </p>
            )}
          </div>

          {/* Submit */}
          <div className="flex gap-3 pt-2">
            <button
              type="submit"
              disabled={loading || !formData.studentId || !formData.enrolmentId || !formData.amount || selectedStudentData?.enrolments.length === 0}
              className="btn-primary"
            >
              {loading ? "Recording..." : "Record Payment"}
            </button>
            <button
              type="button"
              onClick={() => router.push("/admin/payments")}
              className="btn-secondary"
            >
              Cancel
            </button>
          </div>
        </>
      )}
    </form>
  );
}
