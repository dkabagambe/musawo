"use client";

import { useState } from "react";

interface Props {
  userId: string;
  userName: string;
  currentStatus: string;
}

export default function SuspendRequestButton({ userId, userName, currentStatus }: Props) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const isSuspended = currentStatus === "SUSPENDED";

  async function handleSuspend() {
    const reason = prompt(
      `Enter the reason for suspending ${userName}'s account:`
    );
    
    if (!reason || reason.trim().length < 10) {
      if (reason !== null) {
        alert("Reason must be at least 10 characters");
      }
      return;
    }

    if (!confirm(`Are you sure you want to suspend ${userName}?\n\nReason: ${reason}\n\nThis action will immediately suspend their account.`)) {
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/director/staff/suspend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: userId,
          reason: reason.trim(),
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Failed to suspend account");
        return;
      }

      alert(`${userName}'s account has been suspended successfully`);
      window.location.reload();
    } catch (err) {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function handleReinstate() {
    const reason = prompt(
      `Enter the reason for reinstating ${userName}'s account:`
    );
    
    if (!reason || reason.trim().length < 10) {
      if (reason !== null) {
        alert("Reason must be at least 10 characters");
      }
      return;
    }

    if (!confirm(`Are you sure you want to reinstate ${userName}?\n\nReason: ${reason}\n\nThis will reactivate their account.`)) {
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/director/staff/reinstate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: userId,
          reason: reason.trim(),
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Failed to reinstate account");
        return;
      }

      alert(`${userName}'s account has been reinstated successfully`);
      window.location.reload();
    } catch (err) {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  if (isSuspended) {
    return (
      <div>
        <button
          onClick={handleReinstate}
          disabled={loading}
          className="text-xs text-success hover:underline disabled:opacity-50"
        >
          {loading ? "Reinstating..." : "Reinstate"}
        </button>
        {error && <p className="text-xs text-danger mt-1">{error}</p>}
      </div>
    );
  }

  return (
    <div>
      <button
        onClick={handleSuspend}
        disabled={loading}
        className="text-xs text-danger hover:underline disabled:opacity-50"
      >
        {loading ? "Suspending..." : "Suspend"}
      </button>
      {error && <p className="text-xs text-danger mt-1">{error}</p>}
    </div>
  );
}
