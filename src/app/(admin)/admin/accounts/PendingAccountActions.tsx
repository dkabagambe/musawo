"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

interface Props {
  studentId: string;
  studentName: string;
  compact?: boolean;
}

export default function PendingAccountActions({ studentId, studentName, compact }: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState("");

  async function resend() {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/admin/accounts/resend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ studentId }),
      });
      const d = (await res.json()) as { error?: string; message?: string };
      if (!res.ok) {
        setError(d.error ?? "Failed to resend the link.");
        return;
      }
      setDone(d.message ?? "New link sent.");
      router.refresh();
    } catch {
      setError("Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  if (done) {
    return (
      <p className={`text-xs text-green-700 font-medium ${compact ? "max-w-48 text-right" : ""}`}>
        {done}
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-1">
      <button
        className="btn-outline text-xs px-3 py-1.5"
        disabled={loading}
        onClick={() => void resend()}
      >
        {loading ? "Sending..." : "Resend activation link"}
      </button>
      {error && (
        <p className={`text-xs text-danger ${compact ? "max-w-48 text-right" : ""}`}>{error}</p>
      )}
    </div>
  );
}
