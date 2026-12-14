"use client";

import { useState } from "react";
import {
  ChevronDown,
  ChevronUp,
  Loader2,
  CheckCircle2,
  Inbox,
  Download,
  Trash2,
  FileText,
  Star,
  SendHorizontal,
  User,
} from "lucide-react";

interface FreeSubmission {
  id: string;
  studentName: string;
  studentNumber: string | null;
  courseTitle: string;
  title: string;
  description: string | null;
  textBody: string | null;
  fileS3Key: string | null;
  submittedAt: string;
  grade: number | null;
  feedback: string | null;
  status: string;
}

interface Props {
  submissions: FreeSubmission[];
}

export default function FreeSubmissionsPanel({ submissions: initial }: Props) {
  const [submissions, setSubmissions] = useState(initial);
  const [expanded, setExpanded]       = useState<string | null>(null);
  const [grades, setGrades]           = useState<Record<string, { grade: string; feedback: string }>>(() => {
    const init: Record<string, { grade: string; feedback: string }> = {};
    for (const s of initial) {
      init[s.id] = { grade: s.grade?.toString() ?? "", feedback: s.feedback ?? "" };
    }
    return init;
  });
  const [saving, setSaving]           = useState<string | null>(null);
  const [deleting, setDeleting]       = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);
  const [saved, setSaved]             = useState<Record<string, boolean>>({});
  const [errors, setErrors]           = useState<Record<string, string>>({});

  if (submissions.length === 0) return null;

  const ungraded = submissions.filter((s) => s.grade === null).length;
  const graded   = submissions.length - ungraded;

  async function handleGrade(id: string) {
    const g = grades[id] ?? { grade: "", feedback: "" };
    const gradeVal = parseInt(g.grade, 10);
    if (isNaN(gradeVal) || gradeVal < 0 || gradeVal > 100) {
      setErrors((p) => ({ ...p, [id]: "Enter a mark between 0 and 100." }));
      return;
    }
    setSaving(id);
    setSaved((p) => ({ ...p, [id]: false }));
    setErrors((p) => ({ ...p, [id]: "" }));
    try {
      const res = await fetch("/api/tutor/assignments/free", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ submissionId: id, grade: gradeVal, feedback: g.feedback || null }),
      });
      const data = await res.json() as { error?: string };
      if (!res.ok) {
        setErrors((p) => ({ ...p, [id]: data.error ?? "Failed to submit mark." }));
        return;
      }
      setSubmissions((prev) =>
        prev.map((s) =>
          s.id === id ? { ...s, grade: gradeVal, feedback: g.feedback || null, status: "GRADED" } : s,
        ),
      );
      setSaved((p) => ({ ...p, [id]: true }));
    } finally {
      setSaving(null);
    }
  }

  async function handleDelete(id: string) {
    setDeleting(id);
    setErrors((p) => ({ ...p, [id]: "" }));
    try {
      const res = await fetch(`/api/tutor/assignments/free?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      const data = await res.json() as { error?: string };
      if (!res.ok) {
        setErrors((p) => ({ ...p, [id]: data.error ?? "Failed to delete." }));
        return;
      }
      setSubmissions((prev) => prev.filter((s) => s.id !== id));
      if (expanded === id) setExpanded(null);
      setConfirmDelete(null);
    } finally {
      setDeleting(null);
    }
  }

  return (
    <div className="space-y-4">
      {/* Panel header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-2">
          <Inbox className="w-5 h-5 text-primary" />
          <h2 className="font-semibold text-primary">Student-submitted work</h2>
        </div>
        <div className="flex items-center gap-2">
          {ungraded > 0 && (
            <span className="badge badge-warning text-xs">
              {ungraded} awaiting mark{ungraded !== 1 ? "s" : ""}
            </span>
          )}
          {graded > 0 && (
            <span className="badge badge-success text-xs">{graded} marked</span>
          )}
        </div>
      </div>
      <p className="text-sm text-gray-500 -mt-2">
        Work students submitted on their own initiative, e.g. from verbal assignments given on Google Meet.
      </p>

      {submissions.map((sub) => {
        const isOpen      = expanded === sub.id;
        const g           = grades[sub.id] ?? { grade: "", feedback: "" };
        const isConfirming = confirmDelete === sub.id;
        const isMarked    = sub.grade !== null;

        return (
          <div
            key={sub.id}
            className={`rounded-2xl border bg-white dark:bg-gray-900 shadow-card overflow-hidden transition-all ${
              isMarked
                ? "border-success/40"
                : "border-warning/40"
            }`}
          >
            {/* Coloured top strip */}
            <div className={`h-1 w-full ${isMarked ? "bg-success" : "bg-warning"}`} />

            {/* Row header */}
            <button
              type="button"
              className="w-full flex items-center justify-between gap-3 px-5 py-4 text-left hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
              onClick={() => setExpanded(isOpen ? null : sub.id)}
            >
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className={`w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 text-sm font-bold ${
                    isMarked
                      ? "bg-success/15 text-success"
                      : "bg-warning/15 text-warning"
                  }`}
                >
                  {isMarked ? <CheckCircle2 className="w-4 h-4" /> : <User className="w-4 h-4" />}
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-semibold text-sm text-primary">{sub.studentName}</span>
                    {sub.studentNumber && (
                      <span className="text-xs text-gray-400">{sub.studentNumber}</span>
                    )}
                    {isMarked ? (
                      <span className="inline-flex items-center gap-1 text-sm font-bold text-success">
                        <Star className="w-3.5 h-3.5" />
                        {sub.grade}/100
                      </span>
                    ) : (
                      <span className="badge badge-warning text-xs">Not marked</span>
                    )}
                  </div>
                  <p className="text-xs text-gray-500 mt-0.5 truncate">
                    <span className="font-medium">{sub.title}</span>
                    {" · "}{sub.courseTitle}
                    {" · "}Submitted {new Date(sub.submittedAt).toLocaleDateString("en-UG")}
                  </p>
                </div>
              </div>
              {isOpen
                ? <ChevronUp className="w-4 h-4 shrink-0 text-gray-400" />
                : <ChevronDown className="w-4 h-4 shrink-0 text-gray-400" />}
            </button>

            {/* Expanded panel */}
            {isOpen && (
              <div className="border-t border-gray-100 dark:border-gray-700">

                {/* ── SECTION 1: Student's work ──────────────────────── */}
                <div className="px-5 py-4 bg-gray-50/70 dark:bg-gray-800/40 space-y-3">
                  <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest flex items-center gap-1.5">
                    <FileText className="w-3.5 h-3.5" /> Student&rsquo;s work
                  </p>

                  {/* Assignment description (student-provided) */}
                  {sub.description && (
                    <div className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 px-4 py-3">
                      <p className="text-xs font-semibold text-gray-500 mb-1">
                        Assignment description (student-provided)
                      </p>
                      <p className="text-sm text-gray-700 dark:text-gray-300">{sub.description}</p>
                    </div>
                  )}

                  {/* Written answer */}
                  {sub.textBody ? (
                    <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 p-4 text-sm text-gray-700 dark:text-gray-200 whitespace-pre-wrap leading-relaxed max-h-80 overflow-y-auto">
                      {sub.textBody}
                    </div>
                  ) : (
                    <p className="text-sm text-gray-400 italic">No written answer — file only.</p>
                  )}

                  {/* File download */}
                  {sub.fileS3Key && (
                    <a
                      href={`/api/files/download?key=${encodeURIComponent(sub.fileS3Key)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border-2 border-primary/30 text-primary text-sm font-medium hover:bg-primary/5 hover:border-primary transition-colors no-underline"
                    >
                      <Download className="w-4 h-4" />
                      View / Download attached file
                    </a>
                  )}
                </div>

                {/* ── SECTION 2: Mark entry ──────────────────────────── */}
                <div className="px-5 py-5 space-y-4">
                  <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest flex items-center gap-1.5">
                    <Star className="w-3.5 h-3.5" /> Enter mark
                  </p>

                  <div className="grid gap-4 sm:grid-cols-2">
                    {/* Grade input */}
                    <div>
                      <label htmlFor={`fg-${sub.id}`} className="label">
                        Mark <span className="text-gray-400 font-normal">(out of 100)</span>
                        <span className="text-danger ml-0.5">*</span>
                      </label>
                      <div className="relative">
                        <input
                          id={`fg-${sub.id}`}
                          type="number"
                          min={0}
                          max={100}
                          className="input pr-16 text-lg font-semibold"
                          value={g.grade}
                          onChange={(e) =>
                            setGrades((p) => ({ ...p, [sub.id]: { ...g, grade: e.target.value } }))
                          }
                          placeholder="0"
                        />
                        <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-sm text-gray-400 font-medium">
                          / 100
                        </span>
                      </div>
                      {g.grade !== "" && !isNaN(parseInt(g.grade, 10)) && (
                        <div className="mt-2">
                          <div className="h-1.5 rounded-full bg-gray-200 dark:bg-gray-700 overflow-hidden">
                            <div
                              className={`h-full rounded-full transition-all ${
                                parseInt(g.grade, 10) >= 70
                                  ? "bg-success"
                                  : parseInt(g.grade, 10) >= 50
                                  ? "bg-warning"
                                  : "bg-danger"
                              }`}
                              style={{ width: `${Math.min(100, parseInt(g.grade, 10))}%` }}
                            />
                          </div>
                          <p className="text-xs text-gray-400 mt-1">{parseInt(g.grade, 10)}%</p>
                        </div>
                      )}
                    </div>

                    {/* Feedback */}
                    <div>
                      <label htmlFor={`ff-${sub.id}`} className="label">
                        Feedback <span className="text-gray-400 font-normal">(optional)</span>
                      </label>
                      <textarea
                        id={`ff-${sub.id}`}
                        className="input resize-y min-h-[88px]"
                        value={g.feedback}
                        onChange={(e) =>
                          setGrades((p) => ({ ...p, [sub.id]: { ...g, feedback: e.target.value } }))
                        }
                        placeholder="Brief feedback visible to the student…"
                        maxLength={2000}
                      />
                      <p className="text-xs text-gray-400 mt-1 text-right">
                        {g.feedback.length}/2000
                      </p>
                    </div>
                  </div>

                  {/* Error */}
                  {errors[sub.id] && (
                    <div className="rounded-xl bg-danger/10 border border-danger/20 px-4 py-2.5 text-sm text-danger">
                      {errors[sub.id]}
                    </div>
                  )}

                  {/* Success confirmation */}
                  {saved[sub.id] && !errors[sub.id] && (
                    <div className="rounded-xl bg-success/10 border border-success/20 px-4 py-2.5 text-sm text-success flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      Mark submitted — {sub.studentName} scored {sub.grade}/100.
                    </div>
                  )}

                  {/* ── Action row ───────────────────────────────────── */}
                  <div className="flex items-center gap-3 flex-wrap pt-1 border-t border-gray-100 dark:border-gray-700">
                    <button
                      type="button"
                      onClick={() => void handleGrade(sub.id)}
                      disabled={saving === sub.id}
                      className="btn-primary text-sm flex-shrink-0"
                    >
                      {saving === sub.id ? (
                        <><Loader2 className="w-4 h-4 animate-spin" /> Submitting…</>
                      ) : isMarked ? (
                        <><SendHorizontal className="w-4 h-4" /> Update mark</>
                      ) : (
                        <><SendHorizontal className="w-4 h-4" /> Submit mark</>
                      )}
                    </button>

                    {/* Delete — far right */}
                    <div className="ml-auto">
                      {!isConfirming ? (
                        <button
                          type="button"
                          onClick={() => setConfirmDelete(sub.id)}
                          className="btn-action border-danger/30 text-danger hover:bg-danger/10 text-xs"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Delete
                        </button>
                      ) : (
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-xs text-danger font-medium">Remove this submission?</span>
                          <button
                            type="button"
                            onClick={() => void handleDelete(sub.id)}
                            disabled={deleting === sub.id}
                            className="btn-danger text-xs px-3 py-1.5"
                          >
                            {deleting === sub.id
                              ? <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              : "Yes, delete"}
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDelete(null)}
                            className="btn-ghost text-xs px-3 py-1.5"
                          >
                            Cancel
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
