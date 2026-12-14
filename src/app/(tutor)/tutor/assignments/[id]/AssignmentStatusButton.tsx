"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";

export default function AssignmentStatusButton({
  assignmentId,
  currentStatus,
}: {
  assignmentId: string;
  currentStatus: string;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState("");

  if (currentStatus === "DRAFT") return null;

  const isOpen  = currentStatus === "PUBLISHED";
  const label   = isOpen ? "Close submissions" : "Reopen submissions";
  const newStatus = isOpen ? "CLOSED" : "PUBLISHED";

  async function handleClick() {
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`/api/tutor/assignments/${assignmentId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      if (!res.ok) {
        const d = await res.json() as { error?: string };
        setError(d.error ?? "Action failed.");
        return;
      }
      router.refresh();
    } catch {
      setError("Network error.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      {error && <p className="text-xs text-danger mb-1">{error}</p>}
      <button
        type="button"
        onClick={handleClick}
        disabled={loading}
        className={`btn-action text-xs ${
          isOpen
            ? "border-warning/40 text-warning hover:bg-warning/10"
            : "border-success/40 text-success hover:bg-success/10"
        }`}
      >
        {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : null}
        {label}
      </button>
    </div>
  );
}
