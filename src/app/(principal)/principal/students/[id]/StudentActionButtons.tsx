"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, Trash2, UserX, UserCheck } from "lucide-react";

interface Props {
  studentId: string;
  studentName: string;
  currentStatus: string;
}

export default function StudentActionButtons({ studentId, studentName, currentStatus }: Props) {
  const router = useRouter();
  const [isProcessing, setIsProcessing] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showSuspendConfirm, setShowSuspendConfirm] = useState(false);
  const [suspendReason, setSuspendReason] = useState("");
  const [error, setError] = useState<string | null>(null);

  const isSuspended = currentStatus === "SUSPENDED";

  const handleSuspend = async () => {
    if (!suspendReason.trim()) {
      setError("Please provide a reason for suspension");
      return;
    }

    setIsProcessing(true);
    setError(null);

    try {
      const response = await fetch(`/api/principal/students/${studentId}/suspend`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reason: suspendReason }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Failed to suspend student");
      }

      router.refresh();
      setShowSuspendConfirm(false);
      setSuspendReason("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleRestore = async () => {
    setIsProcessing(true);
    setError(null);

    try {
      const response = await fetch(`/api/principal/students/${studentId}/restore`, {
        method: "POST",
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Failed to restore student");
      }

      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDelete = async () => {
    setIsProcessing(true);
    setError(null);

    try {
      const response = await fetch(`/api/principal/students/${studentId}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Failed to delete student");
      }

      // Redirect to students list after successful deletion
      router.push("/principal/students");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
      setIsProcessing(false);
    }
  };

  return (
    <>
      {error && (
        <div className="fixed top-4 right-4 bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded shadow-lg z-50 max-w-md">
          <div className="flex items-start gap-2">
            <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-medium">Error</p>
              <p className="text-sm">{error}</p>
            </div>
            <button
              onClick={() => setError(null)}
              className="ml-auto text-red-600 hover:text-red-800"
            >
              ×
            </button>
          </div>
        </div>
      )}

      {/* Suspend/Restore Button */}
      {!isSuspended ? (
        <button
          onClick={() => setShowSuspendConfirm(true)}
          disabled={isProcessing}
          className="btn-outline text-sm flex items-center gap-1 text-orange-600 border-orange-600 hover:bg-orange-50"
        >
          <UserX className="w-4 h-4" />
          Suspend
        </button>
      ) : (
        <button
          onClick={handleRestore}
          disabled={isProcessing}
          className="btn-outline text-sm flex items-center gap-1 text-green-600 border-green-600 hover:bg-green-50"
        >
          <UserCheck className="w-4 h-4" />
          {isProcessing ? "Restoring..." : "Restore"}
        </button>
      )}

      {/* Delete Button */}
      <button
        onClick={() => setShowDeleteConfirm(true)}
        disabled={isProcessing}
        className="btn-outline text-sm flex items-center gap-1 text-red-600 border-red-600 hover:bg-red-50"
      >
        <Trash2 className="w-4 h-4" />
        Delete
      </button>

      {/* Suspend Confirmation Modal */}
      {showSuspendConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
            <div className="flex items-start gap-3 mb-4">
              <div className="bg-orange-100 rounded-full p-2">
                <UserX className="w-6 h-6 text-orange-600" />
              </div>
              <div>
                <h3 className="text-lg font-bold">Suspend Student</h3>
                <p className="text-sm text-gray-600 mt-1">
                  Are you sure you want to suspend <strong>{studentName}</strong>?
                </p>
              </div>
            </div>

            <div className="mb-4">
              <label htmlFor="suspendReason" className="block text-sm font-medium mb-2">
                Reason for suspension <span className="text-red-500">*</span>
              </label>
              <textarea
                id="suspendReason"
                value={suspendReason}
                onChange={(e) => setSuspendReason(e.target.value)}
                placeholder="Enter reason for suspension..."
                rows={4}
                className="input w-full"
                required
              />
              <p className="text-xs text-gray-500 mt-1">
                This will prevent the student from accessing the platform and attending classes.
              </p>
            </div>

            <div className="flex gap-3 justify-end">
              <button
                onClick={() => {
                  setShowSuspendConfirm(false);
                  setSuspendReason("");
                  setError(null);
                }}
                disabled={isProcessing}
                className="btn-outline text-sm"
              >
                Cancel
              </button>
              <button
                onClick={handleSuspend}
                disabled={isProcessing || !suspendReason.trim()}
                className="bg-orange-600 text-white px-4 py-2 rounded hover:bg-orange-700 disabled:opacity-50 text-sm"
              >
                {isProcessing ? "Suspending..." : "Suspend Student"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
            <div className="flex items-start gap-3 mb-4">
              <div className="bg-red-100 rounded-full p-2">
                <Trash2 className="w-6 h-6 text-red-600" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-red-600">Delete Student</h3>
                <p className="text-sm text-gray-600 mt-1">
                  Are you sure you want to permanently delete <strong>{studentName}</strong>?
                </p>
              </div>
            </div>

            <div className="bg-red-50 border border-red-200 rounded p-3 mb-4">
              <p className="text-sm text-red-800">
                <strong>Warning:</strong> This action cannot be undone. All student data including:
              </p>
              <ul className="text-xs text-red-700 mt-2 ml-4 list-disc space-y-1">
                <li>Enrolments and course progress</li>
                <li>Attendance records</li>
                <li>Exam attempts and grades</li>
                <li>Certificates</li>
                <li>Payment records</li>
                <li>All related data</li>
              </ul>
              <p className="text-sm text-red-800 mt-2">
                will be permanently deleted from the database.
              </p>
            </div>

            <div className="flex gap-3 justify-end">
              <button
                onClick={() => {
                  setShowDeleteConfirm(false);
                  setError(null);
                }}
                disabled={isProcessing}
                className="btn-outline text-sm"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                disabled={isProcessing}
                className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700 disabled:opacity-50 text-sm"
              >
                {isProcessing ? "Deleting..." : "Delete Permanently"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
