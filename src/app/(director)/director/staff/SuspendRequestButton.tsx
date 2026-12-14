"use client";

import { useState } from "react";
import Button from "@/components/ui/Button";

interface Props {
  userId: string;
  userName: string;
  currentStatus: string;
}

export default function SuspendRequestButton({ userId, userName, currentStatus }: Props) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showConfirm, setShowConfirm] = useState(false);
  const [reason, setReason] = useState("");
  const isSuspended = currentStatus === "SUSPENDED";

  async function handleConfirm() {
    if (!reason || reason.trim().length < 10) {
      alert("Reason must be at least 10 characters");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const endpoint = isSuspended ? "/api/director/staff/reinstate" : "/api/director/staff/suspend";
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: userId,
          reason: reason.trim(),
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || `Failed to ${isSuspended ? "reinstate" : "suspend"} account`);
        return;
      }

      window.location.reload();
    } catch (err) {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  if (showConfirm) {
    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
        <div className="bg-white dark:bg-gray-800 rounded-lg p-6 max-w-md w-full">
          <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100 mb-4">
            {isSuspended ? "Reinstate" : "Suspend"} {userName}?
          </h3>
          <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
            {isSuspended
              ? "This will reactivate their account."
              : "This action will immediately suspend their account."}
          </p>
          <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
            Reason (minimum 10 characters)
          </label>
          <textarea
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            className="w-full h-24 px-3 py-2 border border-border rounded-control focus:outline-none focus:ring-2 focus:ring-primary/40 text-sm"
            placeholder="Enter reason..."
          />
          {error && <p className="text-xs text-red-600 mt-2">{error}</p>}
          <div className="flex gap-2 mt-4">
            <Button
              onClick={handleConfirm}
              variant={isSuspended ? "primary" : "danger"}
              size="medium"
              loading={loading}
              className="flex-1"
            >
              Confirm
            </Button>
            <Button
              onClick={() => {
                setShowConfirm(false);
                setReason("");
                setError(null);
              }}
              variant="ghost"
              size="medium"
              disabled={loading}
              className="flex-1"
            >
              Cancel
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <Button
      onClick={() => setShowConfirm(true)}
      variant={isSuspended ? "secondary" : "danger-ghost"}
      size="small"
    >
      {isSuspended ? "Reinstate" : "Suspend"}
    </Button>
  );
}
