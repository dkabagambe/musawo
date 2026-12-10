"use client";

import { useState } from "react";

interface Props {
  userId: string;
  userName: string;
}

export default function SuspendRequestButton({ userId, userName }: Props) {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleRequest() {
    const reason = prompt(
      `Enter the reason for suspending ${userName}'s account:\n\n(This will create an approval request that requires Director approval)`
    );
    
    if (!reason || reason.trim().length < 10) {
      if (reason !== null) {
        alert("Reason must be at least 10 characters");
      }
      return;
    }

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const res = await fetch("/api/approvals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "STAFF_ACCOUNT_SUSPEND",
          staffUserId: userId,
          reason: reason.trim(),
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Failed to create suspension request");
        return;
      }

      setResult("Suspension request submitted successfully");
      setTimeout(() => {
        window.location.href = "/director/approvals";
      }, 1500);
    } catch (err) {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <button
        onClick={handleRequest}
        disabled={loading}
        className="text-xs text-danger hover:underline disabled:opacity-50"
      >
        {loading ? "Submitting..." : "Request suspend"}
      </button>
      {result && <p className="text-xs text-success mt-1">{result}</p>}
      {error && <p className="text-xs text-danger mt-1">{error}</p>}
    </div>
  );
}
