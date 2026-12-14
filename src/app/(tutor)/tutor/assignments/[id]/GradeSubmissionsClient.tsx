"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ChevronDown,
  ChevronUp,
  Loader2,
  CheckCircle2,
  ClipboardList,
  Download,
  Trash2,
  FileText,
  User,
  Star,
  SendHorizontal,
} from "lucide-react";

interface Submission {
  id: string;
  userId: string;
  studentName: string;
  studentNumber: string | null;
  textBody: string | null;
  fileS3Key: string | null;
  submittedAt: string | null;
  grade: number | null;
  feedback: string | null;
  status: string;
}

interface Props {
  assignmentId: string;
  maxPoints: number;
  dueDate: string | null;
  submissions: Submission[];
}

export default function GradeSubmissionsClient({
  assignmentId,
  maxPoints,
  dueDate,
  submissions: initial,
}: Props) {
  const router = useRouter();
  const [submissions, setSubmissions] = useState<Submission[]>(initial);
  const [expanded, setExpanded]       = useState<string | null>(null);
  const [grades, setGrades]           = useState<Record<string, { grade: string; feedback: string }>>(() => {
    const init: Record<string, { grade: string; feedback: string }> = {};
    for (const s of initial) {
      init[s.id] = { grade: s.grade?.toString() ?? "", feedback: s.feedback ?? "" };
    }
    return init;
  });
  const [saving, setSaving]         = useState<string | null>(null);
  const [returning, setReturning]   = useState<string | null>(null);
  const [deleting, setDeleting]     = useState<string | null>(null);
  const [confirmDel, setConfirmDel] = useState<string | null>(null);
  const [saved, setSaved]           = useState<Record<string, boolean>>({});
  const [errors, setErrors]         = useState<Record<string, string>>({});

  function toggle(id: string) {
    setExpanded((e) => (e === id ? null : id));
  }

  async function handleGrade(subId: string) {
    const { grade, feedback } = grades[subId] ?? {};
    const gradeNum = parseInt(grade ?? "", 10);
    if (isNaN(gradeNum) || gradeNum < 0 || gradeNum > maxPoints) {
      setErrors((e) => ({ ...e, [subId]: `Grade must be between 0 and ${maxPoints}.` }));
      return;
    }
    setSaving(subId);
    setSaved((p) => ({ ...p, [subId]: false }));
    setErrors((e) => ({ ...e, [subId]: "" }));
    try {
      const res = await fetch(`/api/tutor/assignments/${assignmentId}/submissions`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ submissionId: subId, grade: gradeNum, feedback: feedback || null }),
      });
      const data = await res.json() as { error?: string };
      if (!res.ok) {
        setErrors((e) => ({ ...e, [subId]: data.error ?? "Failed to submit mark." }));
        return;
      }
      setSubmissions((prev) =>
        prev.map((s) =>
          s.id === subId
            ? { ...s, grade: gradeNum, feedback: feedback || null, status: "GRADED" }
            : s,
        ),
      );
      setSaved((p) => ({ ...p, [subId]: true }));
      router.refresh();
    } catch {
      setErrors((e) => ({ ...e, [subId]: "Network error. Please try again." }));
    } finally {
      setSaving(null);
    }
  }

  async function handleReturn(sub: Submission) {
    if (sub.grade === null) {
      setErrors((e) => ({ ...e, [sub.id]: "Submit a grade before returning to the student." }));
      return;
    }
    setReturning(sub.id);
    try {
      const res = await fetch(`/api/tutor/assignments/${assignmentId}/submissions`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ submissionId: sub.id, returned: true }),
      });
      if (res.ok) {
        setSubmissions((prev) =>
          prev.map((s) => (s.id === sub.id ? { ...s, status: "RETURNED" } : s)),
        );
        router.refresh();
      } else {
        const d = await res.json() as { error?: string };
        setErrors((e) => ({ ...e, [sub.id]: d.error ?? "Return failed." }));
      }
    } catch {
      setErrors((e) => ({ ...e, [sub.id]: "Network error." }));
    } finally {
      setReturning(null);
    }
  }

  async function handleDelete(subId: string) {
    setDeleting(subId);
    setErrors((e) => ({ ...e, [subId]: "" }));
    try {
      const res = await fetch(
        `/api/tutor/assignments/${assignmentId}/submissions?submissionId=${encodeURIComponent(subId)}`,
        { method: "DELETE" },
      );
      const data = await res.json() as { error?: string };
      if (!res.ok) {
        setErrors((e) => ({ ...e, [subId]: data.error ?? "Failed to delete." }));
        return;
      }
      setSubmissions((prev) => prev.filter((s) => s.id !== subId));
      setConfirmDel(null);
      if (expanded === subId) setExpanded(null);
      router.refresh();
    } finally {
      setDeleting(null);
    }
  }

  if (submissions.length === 0) {
    return (
      <div className="card text-center py-14">
        <ClipboardList className="w-10 h-10 mx-auto mb-3 text-gray-300" />
        <p className="font-medium text-gray-500">No submissions yet</p>
        <p className="text-sm text-gray-400 mt-1">Students will appear here once they submit their work.</p>
      </div>
    );
  }

  const graded   = submissions.filter((s) => s.grade !== null).length;
  const ungraded = submissions.length - graded;

  return (
    <div className="space-y-4">
      {/* Summary bar */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <h2 className="text-base font-semibold text-primary">
          Submissions <span className="text-gray-400 font-normal">({submissions.length})</span>
        </h2>
        <div className="flex items-center gap-2">
          {ungraded > 0 && (
            <span className="badge badge-warning text-xs">
              {ungraded} awaiting mark{ungraded !== 1 ? "s" : ""}
            </span>
          )}
          {graded > 0 && (
            <span className="badge badge-success text-xs">
              {graded} marked
            </span>
          )}
        </div>
      </div>

      {submissions.map((sub) => {
        const isOpen       = expanded === sub.id;
        const g            = grades[sub.id] ?? { grade: "", feedback: "" };
        const isConfirming = confirmDel === sub.id;
        const isMarked     = sub.grade !== null;
        const isReturned   = sub.status === "RETURNED";
        const isLate       = !!(dueDate && sub.submittedAt && new Date(sub.submittedAt) > new Date(dueDate));

        return (
          <div
            key={sub.id}
            className={`rounded-2xl border bg-white dark:bg-gray-900 shadow-card overflow-hidden transition-all ${
              isReturned
                ? "border-success/40"
                : isMarked
                ? "border-blue-200 dark:border-blue-800"
                : "border-warning/40"
            }`}
          >
            {/* Coloured top strip */}
            <div
              className={`h-1 w-full ${
                isReturned ? "bg-success" : isMarked ? "bg-blue-400" : "bg-warning"
              }`}
            />

            {/* Row header — click to expand */}
            <button
              type="button"
              onClick={() => toggle(sub.id)}
              className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
              aria-expanded={isOpen}
            >
              {/* Avatar + name */}
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className={`w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 text-sm font-bold ${
                    isReturned
                      ? "bg-success/15 text-success"
                      : isMarked
                      ? "bg-blue-100 dark:bg-blue-900 text-blue-600 dark:text-blue-300"
                      : "bg-warning/15 text-warning"
                  }`}
                >
                  {isReturned || isMarked
                    ? <CheckCircle2 className="w-4 h-4" />
                    : <User className="w-4 h-4" />}
                </div>
                <div className="min-w-0">
                  <p className="font-semibold text-sm text-primary truncate leading-tight">
                    {sub.studentName}
                  </p>
                  <p className="text-xs text-gray-400 leading-tight mt-0.5">
                    {sub.studentNumber ?? "No student number"}
                    {sub.submittedAt && (
                      <> · {new Date(sub.submittedAt).toLocaleDateString("en-UG")}</>
                    )}
                  </p>
                </div>
              </div>

              {/* Right side chips */}
              <div className="flex items-center gap-2 flex-shrink-0 flex-wrap justify-end">
                {isLate && (
                  <span className="badge badge-danger text-xs">Late</span>
                )}
                {isReturned ? (
                  <span className="badge badge-success text-xs flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" /> Returned
                  </span>
                ) : isMarked ? (
                  <span className="inline-flex items-center gap-1 text-sm font-bold text-blue-600 dark:text-blue-300">
                    <Star className="w-3.5 h-3.5" />
                    {sub.grade}/{maxPoints}
                  </span>
                ) : (
                  <span className="badge badge-warning text-xs">Not marked</span>
                )}
                {isOpen
                  ? <ChevronUp className="w-4 h-4 text-gray-400" />
                  : <ChevronDown className="w-4 h-4 text-gray-400" />}
              </div>
            </button>

            {/* Expanded panel */}
            {isOpen && (
              <div className="border-t border-gray-100 dark:border-gray-700">

                {/* ── SECTION 1: Student's work ──────────────────────── */}
                <div className="px-5 py-4 bg-gray-50/70 dark:bg-gray-800/40">
                  <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-3 flex items-center gap-1.5">
                    <FileText className="w-3.5 h-3.5" /> Student&rsquo;s work
                  </p>

                  {sub.textBody ? (
                    <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-700 p-4 text-sm text-gray-700 dark:text-gray-200 whitespace-pre-wrap leading-relaxed max-h-80 overflow-y-auto">
                      {sub.textBody}
                    </div>
                  ) : (
                    <p className="text-sm text-gray-400 italic">No written answer — file only.</p>
                  )}

                  {sub.fileS3Key && (
                    <a
                      href={`/api/files/download?key=${encodeURIComponent(sub.fileS3Key)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-3 inline-flex items-center gap-2 px-4 py-2 rounded-xl border-2 border-primary/30 text-primary text-sm font-medium hover:bg-primary/5 hover:border-primary transition-colors no-underline"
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
                      <label htmlFor={`grade-${sub.id}`} className="label">
                        Mark <span className="text-gray-400 font-normal">(out of {maxPoints})</span>
                        <span className="text-danger ml-0.5">*</span>
                      </label>
                      <div className="relative">
                        <input
                          id={`grade-${sub.id}`}
                          type="number"
                          min={0}
                          max={maxPoints}
                          className="input pr-16 text-lg font-semibold"
                          value={g.grade}
                          onChange={(e) =>
                            setGrades((prev) => ({
                              ...prev,
                              [sub.id]: { ...prev[sub.id], grade: e.target.value },
                            }))
                          }
                          placeholder="0"
                        />
                        <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-sm text-gray-400 font-medium">
                          / {maxPoints}
                        </span>
                      </div>
                      {/* Visual percentage bar */}
                      {g.grade !== "" && !isNaN(parseInt(g.grade, 10)) && (
                        <div className="mt-2">
                          <div className="h-1.5 rounded-full bg-gray-200 dark:bg-gray-700 overflow-hidden">
                            <div
                              className={`h-full rounded-full transition-all ${
                                parseInt(g.grade, 10) / maxPoints >= 0.7
                                  ? "bg-success"
                                  : parseInt(g.grade, 10) / maxPoints >= 0.5
                                  ? "bg-warning"
                                  : "bg-danger"
                              }`}
                              style={{
                                width: `${Math.min(100, (parseInt(g.grade, 10) / maxPoints) * 100)}%`,
                              }}
                            />
                          </div>
                          <p className="text-xs text-gray-400 mt-1">
                            {Math.round((parseInt(g.grade, 10) / maxPoints) * 100)}%
                          </p>
                        </div>
                      )}
                    </div>

                    {/* Feedback */}
                    <div>
                      <label htmlFor={`fb-${sub.id}`} className="label">
                        Feedback <span className="text-gray-400 font-normal">(optional)</span>
                      </label>
                      <textarea
                        id={`fb-${sub.id}`}
                        className="input resize-y min-h-[88px]"
                        value={g.feedback}
                        onChange={(e) =>
                          setGrades((prev) => ({
                            ...prev,
                            [sub.id]: { ...prev[sub.id], feedback: e.target.value },
                          }))
                        }
                        placeholder="Write brief feedback visible to the student…"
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
                      Mark submitted — {sub.studentName} scored {sub.grade}/{maxPoints}.
                    </div>
                  )}

                  {/* ── Action row ───────────────────────────────────── */}
                  <div className="flex items-center gap-3 flex-wrap pt-1 border-t border-gray-100 dark:border-gray-700">
                    {/* Primary: Submit mark */}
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

                    {/* Return to student (after graded) */}
                    {isMarked && !isReturned && (
                      <button
                        type="button"
                        onClick={() => void handleReturn(sub)}
                        disabled={returning === sub.id}
                        className="btn-secondary text-sm flex-shrink-0"
                      >
                        {returning === sub.id
                          ? <><Loader2 className="w-4 h-4 animate-spin" /> Returning…</>
                          : "Return to student"}
                      </button>
                    )}

                    {isReturned && (
                      <span className="text-sm text-success font-medium flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4" /> Returned to student
                      </span>
                    )}

                    {/* Delete — far right */}
                    <div className="ml-auto">
                      {!isConfirming ? (
                        <button
                          type="button"
                          onClick={() => setConfirmDel(sub.id)}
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
                            onClick={() => setConfirmDel(null)}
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
