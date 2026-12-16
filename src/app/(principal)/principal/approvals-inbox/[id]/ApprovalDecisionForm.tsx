"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  XCircle,
  ArrowRight,
  MessageSquare,
  RotateCcw,
} from "lucide-react";

interface Props {
  requestId: string;
  requestType: string;
  actions: string[];
}

type ActionKey = "APPROVE" | "REJECT" | "FORWARD" | "REQUEST_INFO" | "SEND_BACK" | "RETURN" | "CONFIRM";

interface ActionConfig {
  label: string;
  description: string;
  Icon: React.ElementType;
  /* Tailwind classes for the unselected card */
  cardBase: string;
  /* Tailwind classes for the selected/active card */
  cardSelected: string;
  /* Tailwind classes for the submit button */
  btnClass: string;
  needsNote: boolean;
  notePlaceholder: string;
}

const ACTION_CONFIG: Record<ActionKey, ActionConfig> = {
  APPROVE: {
    label: "Approve",
    description: "Grant the request and apply changes.",
    Icon: CheckCircle2,
    cardBase: "border-border hover:border-green-400 hover:bg-green-50 dark:hover:bg-green-900/20",
    cardSelected: "border-green-500 bg-green-50 dark:bg-green-900/20 ring-2 ring-green-500/30",
    btnClass: "bg-green-600 hover:bg-green-700 text-white focus-visible:outline-green-600",
    needsNote: false,
    notePlaceholder: "Optional: add any remarks or conditions…",
  },
  CONFIRM: {
    label: "Confirm",
    description: "Confirm and proceed with this action.",
    Icon: CheckCircle2,
    cardBase: "border-border hover:border-green-400 hover:bg-green-50 dark:hover:bg-green-900/20",
    cardSelected: "border-green-500 bg-green-50 dark:bg-green-900/20 ring-2 ring-green-500/30",
    btnClass: "bg-green-600 hover:bg-green-700 text-white focus-visible:outline-green-600",
    needsNote: false,
    notePlaceholder: "Optional: add a note…",
  },
  FORWARD: {
    label: "Forward to Director",
    description: "Escalate to the Director for final approval.",
    Icon: ArrowRight,
    cardBase: "border-border hover:border-primary/60 hover:bg-primary/5 dark:hover:bg-primary/10",
    cardSelected: "border-primary bg-primary/5 dark:bg-primary/10 ring-2 ring-primary/30",
    btnClass: "bg-primary hover:bg-primary/90 text-white focus-visible:outline-primary",
    needsNote: false,
    notePlaceholder: "Optional: add context for the Director…",
  },
  REJECT: {
    label: "Reject",
    description: "Decline the request with a reason.",
    Icon: XCircle,
    cardBase: "border-border hover:border-red-400 hover:bg-red-50 dark:hover:bg-red-900/20",
    cardSelected: "border-red-500 bg-red-50 dark:bg-red-900/20 ring-2 ring-red-500/30",
    btnClass: "bg-red-600 hover:bg-red-700 text-white focus-visible:outline-red-600",
    needsNote: true,
    notePlaceholder: "Explain why this request is being rejected…",
  },
  SEND_BACK: {
    label: "Send back",
    description: "Return to the sender with comments.",
    Icon: RotateCcw,
    cardBase: "border-border hover:border-amber-400 hover:bg-amber-50 dark:hover:bg-amber-900/20",
    cardSelected: "border-amber-500 bg-amber-50 dark:bg-amber-900/20 ring-2 ring-amber-500/30",
    btnClass: "bg-amber-600 hover:bg-amber-700 text-white focus-visible:outline-amber-600",
    needsNote: true,
    notePlaceholder: "Explain what needs to be corrected or added…",
  },
  RETURN: {
    label: "Return to Admin",
    description: "Send back to Admin with a reason.",
    Icon: RotateCcw,
    cardBase: "border-border hover:border-amber-400 hover:bg-amber-50 dark:hover:bg-amber-900/20",
    cardSelected: "border-amber-500 bg-amber-50 dark:bg-amber-900/20 ring-2 ring-amber-500/30",
    btnClass: "bg-amber-600 hover:bg-amber-700 text-white focus-visible:outline-amber-600",
    needsNote: true,
    notePlaceholder: "Explain why you are returning this request…",
  },
  REQUEST_INFO: {
    label: "Request more information",
    description: "Ask the sender to provide additional details.",
    Icon: MessageSquare,
    cardBase: "border-border hover:border-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20",
    cardSelected: "border-blue-500 bg-blue-50 dark:bg-blue-900/20 ring-2 ring-blue-500/30",
    btnClass: "bg-blue-600 hover:bg-blue-700 text-white focus-visible:outline-blue-600",
    needsNote: true,
    notePlaceholder: "Describe what additional information is needed…",
  },
};

export default function ApprovalDecisionForm({ requestId, requestType, actions }: Props) {
  const router = useRouter();
  const [selectedAction, setSelectedAction] = useState<ActionKey | null>(null);
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const config = selectedAction ? ACTION_CONFIG[selectedAction] : null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAction || !config) return;
    if (config.needsNote && note.trim().length < 5) {
      setError("A note of at least 5 characters is required for this action.");
      return;
    }

    setLoading(true);
    setError(null);

    const buildBody = () => {
      if (selectedAction === "FORWARD") {
        return { action: "FORWARD", reviewNote: note.trim() || undefined };
      }
      // REJECT, SEND_BACK, RETURN, and REQUEST_INFO all use SEND_BACK action
      // (Principal cannot make final decisions; only forward or send back)
      if (selectedAction === "REJECT" || selectedAction === "SEND_BACK" || selectedAction === "RETURN" || selectedAction === "REQUEST_INFO") {
        return { action: "SEND_BACK", decisionNote: note.trim() };
      }
      // APPROVE and CONFIRM are final decisions (only for specific types where Principal has authority)
      return {
        decision: selectedAction === "APPROVE" || selectedAction === "CONFIRM" ? "APPROVED" : "REJECTED",
        decisionNote:
          note.trim() ||
          (selectedAction === "APPROVE" || selectedAction === "CONFIRM"
            ? "Approved by Principal"
            : "Rejected by Principal"),
      };
    };

    try {
      const res = await fetch(`/api/approvals/${requestId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(buildBody()),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to process decision");
      router.push("/principal/approvals-inbox");
      router.refresh();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "An unexpected error occurred");
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">

      {/* ── Action selection ──────────────────────────────────────── */}
      <div>
        <p className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
          Choose an action
        </p>
        <div className="grid gap-2 sm:grid-cols-2">
          {(actions as ActionKey[]).map((action) => {
            const cfg = ACTION_CONFIG[action];
            if (!cfg) return null;
            const { Icon } = cfg;
            const isSelected = selectedAction === action;
            return (
              <button
                key={action}
                type="button"
                onClick={() => { setSelectedAction(action); setNote(""); setError(null); }}
                className={`flex items-start gap-3 p-4 rounded-xl border-2 text-left transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
                  isSelected ? cfg.cardSelected : cfg.cardBase
                }`}
              >
                <Icon
                  className={`w-5 h-5 mt-0.5 shrink-0 ${
                    isSelected ? "opacity-100" : "opacity-50"
                  }`}
                />
                <div className="min-w-0">
                  <p className={`text-sm font-semibold leading-snug ${isSelected ? "" : "text-gray-700 dark:text-gray-300"}`}>
                    {cfg.label}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5 leading-snug">
                    {cfg.description}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* ── Note textarea (shown once an action is selected) ──────── */}
      {selectedAction && config && (
        <div>
          <label
            htmlFor="decision-note"
            className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1.5"
          >
            {config.needsNote ? "Note" : "Note"}
            {config.needsNote
              ? <span className="text-red-500 ml-0.5">*</span>
              : <span className="text-gray-400 font-normal ml-1">(optional)</span>}
          </label>
          <textarea
            id="decision-note"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            required={config.needsNote}
            rows={4}
            className="w-full rounded-xl border border-border bg-white dark:bg-gray-800 px-4 py-3 text-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary transition resize-none"
            placeholder={config.notePlaceholder}
          />
        </div>
      )}

      {/* ── Error ─────────────────────────────────────────────────── */}
      {error && (
        <div className="flex items-start gap-2.5 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl">
          <XCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
          <p className="text-sm text-red-700 dark:text-red-300">{error}</p>
        </div>
      )}

      {/* ── Submit + cancel ───────────────────────────────────────── */}
      {selectedAction && config && (
        <div className="flex gap-3 pt-1">
          <button
            type="submit"
            disabled={loading}
            className={`flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold transition-all focus-visible:outline-2 focus-visible:outline-offset-2 disabled:opacity-50 disabled:cursor-not-allowed ${config.btnClass}`}
          >
            {loading ? (
              <>
                <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                Processing…
              </>
            ) : (
              <>
                <config.Icon className="w-4 h-4" />
                Confirm: {config.label}
              </>
            )}
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={() => { setSelectedAction(null); setNote(""); setError(null); }}
            className="px-5 py-3 rounded-xl border-2 border-border text-sm font-semibold text-gray-600 dark:text-gray-300 hover:border-gray-400 transition-colors disabled:opacity-50"
          >
            Cancel
          </button>
        </div>
      )}
    </form>
  );
}
