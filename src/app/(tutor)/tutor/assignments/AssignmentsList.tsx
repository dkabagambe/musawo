"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Pencil, Trash2, Loader2, CheckCircle2, X, Eye,
  CalendarDays, Award, AlertCircle, ChevronDown, ChevronUp,
} from "lucide-react";
import Link from "next/link";
import Badge from "@/components/ui/Badge";

interface Course { id: string; title: string }

interface Assignment {
  id: string;
  title: string;
  instructions: string;
  status: string;
  maxPoints: number;
  dueDate: string | null;
  courseId: string;
  courseTitle: string;
  totalSubmissions: number;
  pendingGrading: number;
}

interface Props {
  assignments: Assignment[];
  courses: Course[];
}

type EditForm = {
  title: string;
  body: string;
  dueDate: string;
  maxPoints: number;
  status: "DRAFT" | "PUBLISHED" | "CLOSED";
};

function fmtDate(d: string | null) {
  if (!d) return null;
  return new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

export default function AssignmentsList({ assignments: initial, courses }: Props) {
  const router = useRouter();
  const [assignments, setAssignments] = useState<Assignment[]>(initial);
  const [expanded, setExpanded]       = useState<string | null>(null);
  const [editing, setEditing]         = useState<string | null>(null);
  const [confirmDel, setConfirmDel]   = useState<string | null>(null);
  const [editForms, setEditForms]     = useState<Record<string, EditForm>>({});
  const [saving, setSaving]           = useState<string | null>(null);
  const [deleting, setDeleting]       = useState<string | null>(null);
  const [errors, setErrors]           = useState<Record<string, string>>({});

  function openEdit(a: Assignment) {
    setEditing(a.id);
    setConfirmDel(null);
    setExpanded(null);
    setEditForms((prev) => ({
      ...prev,
      [a.id]: {
        title:     a.title,
        body:      a.instructions,
        dueDate:   a.dueDate ? a.dueDate.slice(0, 16) : "",
        maxPoints: a.maxPoints,
        status:    a.status as EditForm["status"],
      },
    }));
  }

  function setField<K extends keyof EditForm>(id: string, k: K, v: EditForm[K]) {
    setEditForms((prev) => ({ ...prev, [id]: { ...prev[id], [k]: v } }));
  }

  async function handleSave(id: string) {
    const f = editForms[id];
    if (!f.title.trim() || !f.body.trim()) {
      setErrors((p) => ({ ...p, [id]: "Title and instructions are required." }));
      return;
    }
    setSaving(id);
    setErrors((p) => ({ ...p, [id]: "" }));
    try {
      const res = await fetch(`/api/tutor/assignments/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title:     f.title.trim(),
          body:      f.body.trim(),
          dueDate:   f.dueDate ? new Date(f.dueDate).toISOString() : null,
          maxPoints: f.maxPoints,
          status:    f.status,
        }),
      });
      const data = await res.json() as { error?: string; assignment?: Assignment };
      if (!res.ok) { setErrors((p) => ({ ...p, [id]: data.error ?? "Failed to save." })); return; }
      const updated = data.assignment!;
      setAssignments((prev) =>
        prev.map((a) => a.id === id
          ? { ...a, title: updated.title, instructions: updated.instructions, dueDate: updated.dueDate, maxPoints: updated.maxPoints, status: updated.status }
          : a,
        ),
      );
      setEditing(null);
      router.refresh();
    } finally {
      setSaving(null);
    }
  }

  async function handleDelete(id: string) {
    setDeleting(id);
    setErrors((p) => ({ ...p, [id]: "" }));
    try {
      const res = await fetch(`/api/tutor/assignments/${id}`, { method: "DELETE" });
      const data = await res.json() as { error?: string };
      if (!res.ok) { setErrors((p) => ({ ...p, [id]: data.error ?? "Failed to delete." })); return; }
      setAssignments((prev) => prev.filter((a) => a.id !== id));
      setConfirmDel(null);
      router.refresh();
    } finally {
      setDeleting(null);
    }
  }

  async function handleStatusToggle(a: Assignment) {
    const newStatus = a.status === "PUBLISHED" ? "CLOSED" : "PUBLISHED";
    setSaving(a.id);
    try {
      const res = await fetch(`/api/tutor/assignments/${a.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      if (res.ok) {
        setAssignments((prev) => prev.map((x) => (x.id === a.id ? { ...x, status: newStatus } : x)));
        router.refresh();
      }
    } finally {
      setSaving(null);
    }
  }

  return (
    <div className="space-y-3">
      {assignments.map((a) => {
        const isExpanded   = expanded === a.id;
        const isEditing    = editing === a.id;
        const isConfirming = confirmDel === a.id;
        const f            = editForms[a.id];
        const dueStr       = fmtDate(a.dueDate);
        const submPct      = a.totalSubmissions > 0
          ? Math.round((a.totalSubmissions / Math.max(a.totalSubmissions, 1)) * 100)
          : 0;

        // ── Edit mode ──────────────────────────────────────────────
        if (isEditing && f) {
          return (
            <div key={a.id} className="bg-white dark:bg-gray-900 rounded-2xl border border-accent/40 shadow-card p-5 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-bold text-sm text-gray-900 dark:text-gray-100">Edit assignment</h2>
                <button
                  type="button"
                  onClick={() => { setEditing(null); setErrors((p) => ({ ...p, [a.id]: "" })); }}
                  className="text-gray-400 hover:text-gray-600 p-1 rounded"
                  aria-label="Cancel edit"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {errors[a.id] && (
                <div className="flex items-start gap-2 bg-danger/5 border border-danger/20 rounded-xl px-4 py-3 text-sm text-danger">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  {errors[a.id]}
                </div>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label htmlFor={`et-${a.id}`} className="label">Title</label>
                  <input id={`et-${a.id}`} type="text" className="input" value={f.title} onChange={(e) => setField(a.id, "title", e.target.value)} maxLength={300} />
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor={`ei-${a.id}`} className="label">Instructions</label>
                  <textarea id={`ei-${a.id}`} className="input resize-y min-h-[120px]" value={f.body} onChange={(e) => setField(a.id, "body", e.target.value)} maxLength={10000} />
                </div>
                <div>
                  <label htmlFor={`ed-${a.id}`} className="label">Due date (optional)</label>
                  <input id={`ed-${a.id}`} type="datetime-local" className="input" value={f.dueDate} onChange={(e) => setField(a.id, "dueDate", e.target.value)} />
                </div>
                <div>
                  <label htmlFor={`em-${a.id}`} className="label">Max points</label>
                  <input id={`em-${a.id}`} type="number" className="input" min={1} max={100} value={f.maxPoints} onChange={(e) => setField(a.id, "maxPoints", parseInt(e.target.value, 10) || 100)} />
                </div>
                <div>
                  <label htmlFor={`es-${a.id}`} className="label">Status</label>
                  <select id={`es-${a.id}`} className="input" value={f.status} onChange={(e) => setField(a.id, "status", e.target.value as EditForm["status"])}>
                    <option value="PUBLISHED">Published</option>
                    <option value="DRAFT">Draft</option>
                    <option value="CLOSED">Closed</option>
                  </select>
                </div>
              </div>

              <div className="flex gap-3 pt-1">
                <button type="button" onClick={() => void handleSave(a.id)} disabled={saving === a.id}
                  className="btn-primary text-sm">
                  {saving === a.id ? <><Loader2 className="w-4 h-4 animate-spin" /> Saving…</> : <><CheckCircle2 className="w-4 h-4" /> Save changes</>}
                </button>
                <button type="button" onClick={() => { setEditing(null); setErrors((p) => ({ ...p, [a.id]: "" })); }}
                  className="btn-ghost text-sm">
                  Cancel
                </button>
              </div>
            </div>
          );
        }

        // ── Normal card view ───────────────────────────────────────
        return (
          <div
            key={a.id}
            className={`bg-white dark:bg-gray-900 rounded-2xl border shadow-card overflow-hidden ${
              a.pendingGrading > 0 ? "border-warning/40" : "border-border"
            }`}
          >
            <div className={`h-1.5 w-full ${a.status === "PUBLISHED" ? "bg-success" : a.status === "CLOSED" ? "bg-gray-300" : "bg-warning"}`} />

            <div className="px-5 py-4">
              <div className="flex items-start gap-4">
                <div className="flex-1 min-w-0">
                  {/* Title row */}
                  <div className="flex items-center gap-2 flex-wrap mb-1.5">
                    <h2 className="font-bold text-gray-900 dark:text-gray-100">{a.title}</h2>
                    <Badge variant={a.status === "PUBLISHED" ? "success" : a.status === "CLOSED" ? "neutral" : "warning"}>
                      {a.status.charAt(0) + a.status.slice(1).toLowerCase()}
                    </Badge>
                    {a.pendingGrading > 0 && (
                      <Badge variant="warning">
                        {a.pendingGrading} to grade
                      </Badge>
                    )}
                  </div>

                  {/* Meta */}
                  <p className="text-xs text-gray-500 mb-2">{a.courseTitle}</p>
                  <div className="flex items-center gap-4 text-xs text-gray-400 flex-wrap">
                    {dueStr && (
                      <span className="flex items-center gap-1">
                        <CalendarDays className="w-3.5 h-3.5" />
                        Due {dueStr}
                      </span>
                    )}
                    <span className="flex items-center gap-1">
                      <Award className="w-3.5 h-3.5" />
                      {a.maxPoints} pts
                    </span>
                    <span>{a.totalSubmissions} submission{a.totalSubmissions !== 1 ? "s" : ""}</span>
                  </div>

                  {/* Submission bar */}
                  {a.totalSubmissions > 0 && (
                    <div className="mt-3">
                      <div className="h-1.5 w-full max-w-xs bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full ${a.pendingGrading === 0 ? "bg-success" : "bg-warning"}`}
                          style={{ width: `${Math.round(((a.totalSubmissions - a.pendingGrading) / a.totalSubmissions) * 100)}%` }}
                        />
                      </div>
                      <p className="text-xs text-gray-400 mt-1">
                        {a.totalSubmissions - a.pendingGrading} of {a.totalSubmissions} graded
                      </p>
                    </div>
                  )}
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2 flex-shrink-0 flex-wrap justify-end">
                  <Link
                    href={`/tutor/assignments/${a.id}`}
                    className="inline-flex items-center gap-1.5 h-9 px-4 rounded-lg bg-accent text-white text-sm font-semibold hover:bg-accent-600 transition-colors no-underline whitespace-nowrap"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    View and grade
                  </Link>
                  <button
                    type="button"
                    onClick={() => openEdit(a)}
                    className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg border border-border text-gray-600 dark:text-gray-300 text-sm font-medium hover:border-primary hover:text-primary transition-colors"
                    aria-label="Edit assignment"
                    title="Edit assignment"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => setExpanded(isExpanded ? null : a.id)}
                    className="inline-flex items-center justify-center h-9 w-9 rounded-lg border border-border text-gray-400 hover:border-gray-400 hover:text-gray-600 transition-colors"
                    aria-label={isExpanded ? "Collapse" : "More options"}
                    title={isExpanded ? "Collapse" : "More options"}
                  >
                    {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            </div>

            {/* Expanded actions */}
            {isExpanded && (
              <div className="border-t border-border px-5 py-4 bg-surface/40 dark:bg-gray-800/30 space-y-3">
                <div>
                  <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Instructions</p>
                  <p className="text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap leading-relaxed max-h-40 overflow-y-auto bg-white dark:bg-gray-900 rounded-xl border border-border px-4 py-3">
                    {a.instructions}
                  </p>
                </div>

                <div className="flex items-center gap-3 flex-wrap pt-1">
                  <button
                    type="button"
                    onClick={() => void handleStatusToggle(a)}
                    disabled={saving === a.id}
                    className={`inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border text-xs font-semibold transition-colors ${
                      a.status === "PUBLISHED"
                        ? "border-warning/40 text-warning hover:bg-warning/10"
                        : "border-success/40 text-success hover:bg-success/10"
                    }`}
                  >
                    {saving === a.id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : null}
                    {a.status === "PUBLISHED" ? "Close submissions" : "Reopen submissions"}
                  </button>

                  <div className="ml-auto">
                    {!isConfirming ? (
                      <button
                        type="button"
                        onClick={() => setConfirmDel(a.id)}
                        className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg border border-danger/30 text-danger text-xs font-semibold hover:bg-danger/10 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Delete
                      </button>
                    ) : (
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xs text-danger font-medium">Delete permanently?</span>
                        <button
                          type="button"
                          onClick={() => void handleDelete(a.id)}
                          disabled={deleting === a.id}
                          className="inline-flex items-center h-8 px-3 rounded-lg bg-danger text-white text-xs font-semibold hover:bg-red-600 transition-colors"
                        >
                          {deleting === a.id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : "Yes, delete"}
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDel(null)}
                          className="inline-flex items-center h-8 px-3 rounded-lg border border-border text-gray-500 text-xs font-medium hover:bg-surface transition-colors"
                        >
                          Cancel
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {errors[a.id] && (
                  <p className="text-sm text-danger">{errors[a.id]}</p>
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
