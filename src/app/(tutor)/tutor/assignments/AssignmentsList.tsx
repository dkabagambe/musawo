"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ChevronDown,
  ChevronUp,
  Pencil,
  Trash2,
  Loader2,
  CheckCircle2,
  X,
  Eye,
} from "lucide-react";
import Link from "next/link";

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

const STATUS_BADGE: Record<string, string> = {
  PUBLISHED: "badge-success",
  DRAFT: "badge-warning",
  CLOSED: "badge",
};

export default function AssignmentsList({ assignments: initial, courses }: Props) {
  const router = useRouter();
  const [assignments, setAssignments] = useState<Assignment[]>(initial);

  // expanded details panel
  const [expanded, setExpanded] = useState<string | null>(null);
  // which row is in edit mode
  const [editing, setEditing]   = useState<string | null>(null);
  // which row is confirming delete
  const [confirmDel, setConfirmDel] = useState<string | null>(null);

  const [editForms, setEditForms] = useState<Record<string, EditForm>>({});
  const [saving, setSaving]       = useState<string | null>(null);
  const [deleting, setDeleting]   = useState<string | null>(null);
  const [errors, setErrors]       = useState<Record<string, string>>({});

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
      const data = await res.json() as { error?: string; assignment?: { title: string; instructions: string; dueDate: string | null; maxPoints: number; status: string } };
      if (!res.ok) {
        setErrors((p) => ({ ...p, [id]: data.error ?? "Failed to save." }));
        return;
      }
      const updated = data.assignment!;
      setAssignments((prev) =>
        prev.map((a) =>
          a.id === id
            ? {
                ...a,
                title: updated.title,
                instructions: updated.instructions,
                dueDate: updated.dueDate,
                maxPoints: updated.maxPoints,
                status: updated.status,
              }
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
      if (!res.ok) {
        setErrors((p) => ({ ...p, [id]: data.error ?? "Failed to delete." }));
        return;
      }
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
        setAssignments((prev) =>
          prev.map((x) => (x.id === a.id ? { ...x, status: newStatus } : x)),
        );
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
        const isEditing    = editing  === a.id;
        const isConfirming = confirmDel === a.id;
        const f            = editForms[a.id];

        // ── Edit mode ────────────────────────────────────────────────
        if (isEditing && f) {
          return (
            <div key={a.id} className="card border-accent/40 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-semibold text-primary text-sm">Edit assignment</h2>
                <button
                  type="button"
                  onClick={() => { setEditing(null); setErrors((p) => ({ ...p, [a.id]: "" })); }}
                  className="text-gray-400 hover:text-gray-600"
                  aria-label="Cancel edit"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {errors[a.id] && (
                <p className="text-sm text-danger bg-danger/10 rounded-xl px-4 py-2">{errors[a.id]}</p>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label htmlFor={`et-${a.id}`} className="label">Title *</label>
                  <input
                    id={`et-${a.id}`}
                    type="text"
                    className="input"
                    value={f.title}
                    onChange={(e) => setField(a.id, "title", e.target.value)}
                    maxLength={300}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor={`ei-${a.id}`} className="label">Instructions *</label>
                  <textarea
                    id={`ei-${a.id}`}
                    className="input resize-y min-h-[120px]"
                    value={f.body}
                    onChange={(e) => setField(a.id, "body", e.target.value)}
                    maxLength={10000}
                  />
                </div>
                <div>
                  <label htmlFor={`ed-${a.id}`} className="label">Due date (optional)</label>
                  <input
                    id={`ed-${a.id}`}
                    type="datetime-local"
                    className="input"
                    value={f.dueDate}
                    onChange={(e) => setField(a.id, "dueDate", e.target.value)}
                  />
                </div>
                <div>
                  <label htmlFor={`em-${a.id}`} className="label">Max points</label>
                  <input
                    id={`em-${a.id}`}
                    type="number"
                    className="input"
                    min={1}
                    max={100}
                    value={f.maxPoints}
                    onChange={(e) => setField(a.id, "maxPoints", parseInt(e.target.value, 10) || 100)}
                  />
                </div>
                <div>
                  <label htmlFor={`es-${a.id}`} className="label">Status</label>
                  <select
                    id={`es-${a.id}`}
                    className="input"
                    value={f.status}
                    onChange={(e) => setField(a.id, "status", e.target.value as EditForm["status"])}
                  >
                    <option value="PUBLISHED">Published</option>
                    <option value="DRAFT">Draft</option>
                    <option value="CLOSED">Closed</option>
                  </select>
                </div>
              </div>

              <div className="flex gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => void handleSave(a.id)}
                  disabled={saving === a.id}
                  className="btn-primary text-sm"
                >
                  {saving === a.id
                    ? <><Loader2 className="w-4 h-4 animate-spin" /> Saving…</>
                    : <><CheckCircle2 className="w-4 h-4" /> Save changes</>}
                </button>
                <button
                  type="button"
                  onClick={() => { setEditing(null); setErrors((p) => ({ ...p, [a.id]: "" })); }}
                  className="btn-ghost text-sm"
                >
                  Cancel
                </button>
              </div>
            </div>
          );
        }

        // ── Normal / expanded view ───────────────────────────────────
        return (
          <div
            key={a.id}
            className={`card p-0 overflow-hidden transition-all ${a.pendingGrading > 0 ? "border-warning/40" : ""}`}
          >
            {a.pendingGrading > 0 && (
              <div className="h-1 bg-warning rounded-t-xl" />
            )}

            {/* Header row */}
            <div className="flex items-start justify-between gap-4 flex-wrap px-5 py-4">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 flex-wrap mb-1">
                  <h2 className="font-semibold text-primary">{a.title}</h2>
                  <span className={`badge text-xs ${STATUS_BADGE[a.status] ?? "badge-info"}`}>
                    {a.status}
                  </span>
                  {a.pendingGrading > 0 && (
                    <span className="badge badge-warning text-xs">
                      {a.pendingGrading} to grade
                    </span>
                  )}
                </div>
                <p className="text-xs text-gray-500">{a.courseTitle}</p>
                <p className="text-xs text-gray-400 mt-0.5">
                  {a.totalSubmissions} submission{a.totalSubmissions !== 1 ? "s" : ""}
                  {a.dueDate ? ` · Due ${new Date(a.dueDate).toLocaleDateString("en-UG")}` : ""}
                  {" · "}Max {a.maxPoints} pts
                </p>
              </div>

              {/* Action buttons */}
              <div className="flex items-center gap-2 flex-wrap flex-shrink-0">
                <Link
                  href={`/tutor/assignments/${a.id}`}
                  className="btn-action border-accent/30 text-accent hover:bg-accent hover:text-white no-underline"
                >
                  <Eye className="w-3.5 h-3.5" />
                  View &amp; Grade
                </Link>
                <button
                  type="button"
                  onClick={() => openEdit(a)}
                  className="btn-action border-gray-200 text-gray-600 hover:border-accent hover:text-accent"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => setExpanded(isExpanded ? null : a.id)}
                  className="btn-action border-gray-200 text-gray-500 hover:border-gray-400"
                  aria-label={isExpanded ? "Collapse" : "Expand"}
                >
                  {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>

            {/* Expanded detail */}
            {isExpanded && (
              <div className="border-t border-border px-5 py-4 space-y-4">
                {/* Instructions preview */}
                <div>
                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">Instructions</p>
                  <p className="text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap leading-relaxed max-h-48 overflow-y-auto bg-gray-50 dark:bg-gray-800 rounded-xl p-3">
                    {a.instructions}
                  </p>
                </div>

                {/* Open / close toggle */}
                <div className="flex items-center gap-3 flex-wrap">
                  {(a.status === "PUBLISHED" || a.status === "DRAFT" || a.status === "CLOSED") && (
                    <button
                      type="button"
                      onClick={() => void handleStatusToggle(a)}
                      disabled={saving === a.id}
                      className={`btn-action ${a.status === "PUBLISHED" ? "border-warning/40 text-warning hover:bg-warning/10" : "border-success/40 text-success hover:bg-success/10"}`}
                    >
                      {saving === a.id
                        ? <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        : a.status === "PUBLISHED" ? "Close submissions" : "Reopen submissions"}
                    </button>
                  )}

                  {/* Delete — inline confirm */}
                  {!isConfirming ? (
                    <button
                      type="button"
                      onClick={() => setConfirmDel(a.id)}
                      className="btn-action border-danger/30 text-danger hover:bg-danger/10 ml-auto"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Delete assignment
                    </button>
                  ) : (
                    <div className="ml-auto flex items-center gap-2 flex-wrap">
                      <span className="text-sm text-danger font-medium">
                        Delete &ldquo;{a.title}&rdquo;? This cannot be undone.
                      </span>
                      <button
                        type="button"
                        onClick={() => void handleDelete(a.id)}
                        disabled={deleting === a.id}
                        className="btn-danger text-xs px-3 py-1.5"
                      >
                        {deleting === a.id
                          ? <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          : "Yes, delete"}
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDel(null)}
                        className="btn-ghost text-xs px-3 py-1.5"
                      >
                        Cancel
                      </button>
                    </div>
                  )}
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
