"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

interface Props {
  applicationId: string;
  applicantName: string;
  courseName?: string;
  hasEmail: boolean;
  requireApproval: boolean;
}

export default function AccountActions({
  applicationId,
  applicantName,
  courseName,
  hasEmail,
  requireApproval,
}: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState("");

  async function submitForApproval() {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/approvals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "ADMISSION",
          reason: `Admission request for ${applicantName}${courseName ? ` to ${courseName}` : ""}. Submitted by Admin for Principal approval.`,
          applicationId,
        }),
      });
      const d = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(d.error ?? "Failed to submit for approval.");
        return;
      }
      setDone("Submitted for Principal approval. The account is created when the Principal approves.");
      router.refresh();
    } catch {
      setError("Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  async function createAccount() {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/admin/accounts/create-from-application", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ applicationId }),
      });
      const d = (await res.json()) as { error?: string; details?: string[] | Record<string, unknown>[]; message?: string };
      if (!res.ok) {
        let errorMsg = d.error ?? "Failed to create the account.";
        if (d.details && Array.isArray(d.details)) {
          errorMsg += "\n" + d.details.map(detail => 
            typeof detail === 'string' ? detail : JSON.stringify(detail)
          ).join('\n');
        }
        setError(errorMsg);
        console.error("Account creation error:", d);
        return;
      }
      setDone(d.message ?? "Account created and activation email sent.");
      router.refresh();
    } catch {
      setError("Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  if (done) {
    return (
      <p className="text-xs text-green-700 font-medium max-w-48 text-right">{done}</p>
    );
  }

  if (!hasEmail) {
    return (
      <p className="text-xs text-gray-500 max-w-48 text-right">
        This application has no email address, so an account link cannot be sent.
        Ask the student for an email or register them as a walk-in.
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-1">
      <button
        className="btn-primary text-xs px-3 py-1.5"
        disabled={loading}
        onClick={() => (requireApproval ? void submitForApproval() : void createAccount())}
      >
        {loading ? "Working..." : requireApproval ? "Submit for Principal approval" : "Create student account"}
      </button>
      {error && <p className="text-xs text-danger max-w-48 text-right">{error}</p>}
    </div>
  );
}
