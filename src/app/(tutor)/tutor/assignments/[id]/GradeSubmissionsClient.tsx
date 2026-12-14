"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Loader2,
  CheckCircle2,
  ClipboardList,
  Download,
  Trash2,
  FileText,
  User,
  Star,
  SendHorizontal,
  ChevronDown,
  ChevronUp,
  Clock,
  AlertCircle,
  BookOpen,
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

  async function handleGrade(subId: string) {
    const { grade, feedback } = grades[subId] ?? {};
    const gradeNum = parseInt(grade ?? "", 10);
    if (isNaN(gradeNum) || gradeNum < 0 || gradeNum > maxPoints) {
      setErrors((e) => ({ ...e, [subId]: `Mark must be between 0 and ${maxPoints}.` }));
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
          s.id === subId ? { ...s, grade: gradeNum, feedback: feedback || null, status: "GRADED" } : s,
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
      setErrors((e) => ({ ...e, [sub.id]: "Submit a mark before returning to the student." }));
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
      <div className="rounded-2xl border border-dashed border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-center py-16 px-6">
        <div className="w-14 h-14 rounded-2xl bg-gray-100 dark:bg-gray-800 flex items-center justify-center mx-auto mb-4">
          <ClipboardList className="w-7 h-7 text-gray-300 dark:text-gray-600" />
        </div>
        <p className="font-semibold text-gray-500 dark:text-gray-400">No submissions yet</p>
        <p className="text-sm text-gray-400 mt-1">Students will appear here once they submit their work.</p>
      </div>
    );
  }

  const graded   = submissions.filter((s) => s.grade !== null).length;
  const ungraded = submissions.length - graded;

  return (
    <div className="space-y-3">
      {/* ── Section header ──────────────────────────────────────────── */}
      <div className="flex items-center justify-between flex-wrap gap-3 pb-1">
        <div className="flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-primary" />
          <h2 className="text-base font-bold text-primary">
            Student Submissions
            <span className="ml-2 text-sm font-normal text-gray-400">({submissions.length})</span>
          </h2>
        </div>
        <div className="flex items-center gap-2">
          {ungraded > 0 && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-warning/15 text-warning text-xs font-semibold">
              <AlertCircle className="w-3.5 h-3.5" />
              {ungraded} need{ungraded === 1 ? "s" : ""} marking
            </span>
          )}
          {graded > 0 && (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-success/15 text-success text-xs font-semibold">
              <CheckCircle2 className="w-3.5 h-3.5" />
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

        // Colour scheme per state
        const accent = isReturned
          ? { strip: "bg-success", ring: "border-success/40", avatar: "bg-success/15 text-success", badge: "bg-success/15 text-success" }
          : isMarked
          ? { strip: "bg-blue-400", ring: "border-blue-200 dark:border-blue-800", avatar: "bg-blue-100 dark:bg-blue-900/50 text-blue-600 dark:text-blue-300", badge: "bg-blue-100 text-blue-600" }
          : { strip: "bg-warning", ring: "border-warning/40", avatar: "bg-warning/15 text-warning", badge: "bg-warning/15 text-warning" };

        return (
          <div
            key={sub.id}
            className={`rounded-2xl border bg-white dark:bg-gray-900 shadow-sm overflow-hidden transition-shadow hover:shadow-md ${accent.ring}`}
          >
            {/* Top colour strip */}
            <div className={`h-1.5 w-full ${accent.strip}`} />

            {/* ── Card body (always visible) ─────────────────────── */}
            <div className="px-5 py-4">
              <div className="flex items-start gap-4">

                {/* Avatar */}
                <div className={`w-11 h-11 rounded-full flex items-center justify-center flex-shrink-0 font-bold text-base ${accent.avatar}`}>
                  {isReturned || isMarked
                    ? <CheckCircle2 className="w-5 h-5" />
                    : <User className="w-5 h-5" />}
                </div>

                {/* Name + meta */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-bold text-base text-primary leading-tight">{sub.studentName}</span>
                    {isLate && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-danger/15 text-danger text-xs font-semibold">
                        <Clock className="w-3 h-3" /> Late
                      </span>
                    )}
                    {isReturned && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-success/15 text-success text-xs font-semibold">
                        <CheckCircle2 className="w-3 h-3" /> Returned
                      </span>
                    )}
                    {!isReturned && isMarked && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-300 text-xs font-semibold">
                        <Star className="w-3 h-3" /> Marked: {sub.grade}/{maxPoints}
                      </span>
                    )}
                    {!isMarked && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-warning/15 text-warning text-xs font-semibold">
                        <AlertCircle className="w-3 h-3" /> Awaiting mark
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-gray-400 mt-0.5">
                    {sub.studentNumber ?? "No student number"}
                    {sub.submittedAt && (
                      <> &middot; Submitted {new Date(sub.submittedAt).toLocaleDateString("en-UG", { day: "numeric", month: "short", year: "numeric" })}</>
                    )}
                  </p>
                </div>

                {/* Open/Close button — explicit, always visible */}
                <button
                  type="button"
                  onClick={() => setExpanded(isOpen ? null : sub.id)}
                  aria-expanded={isOpen}
                  className={`flex-shrink-0 inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-colors ${
                    isOpen
                      ? "bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700"
                      : isMarked
                      ? "bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-300 hover:bg-blue-100 dark:hover:bg-blue-900/50 border border-blue-200 dark:border-blue-700"
                      : "bg-primary text-white hover:bg-primary/90"
                  }`}
                >
                  {isOpen ? (
                    <><ChevronUp className="w-4 h-4" /> Close</>
                  ) : isMarked ? (
                    <><Star className="w-4 h-4" /> Review</>
                  ) : (
                    <><BookOpen className="w-4 h-4" /> Open &amp; Grade</>
                  )}
                </button>
              </div>
            </div>

            {/* ── Expanded panel ─────────────────────────────────── */}
            {isOpen && (
              <div className="border-t border-gray-100 dark:border-gray-700">

                {/* SECTION 1 — Student's work */}
                <div className="px-5 py-5 bg-gray-50/60 dark:bg-gray-800/30 space-y-3">
                  <p className="text-xs font-bold text-gray-400 uppercase tracking-widest flex items-center gap-1.5">
                    <FileText className="w-3.5 h-3.5" /> Student&rsquo;s Work
                  </p>

                  {sub.textBody ? (
                    <div className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 p-4 text-sm text-gray-700 dark:text-gray-200 whitespace-pre-wrap leading-relaxed max-h-72 overflow-y-auto">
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
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-primary text-white text-sm font-semibold hover:bg-primary/90 transition-colors no-underline"
                    >
                      <Download className="w-4 h-4" />
                      Download submitted file
                    </a>
                  )}
                </div>

                {/* SECTION 2 — Mark entry */}
                <div className="px-5 py-5 space-y-5">
                  <p className="text-xs font-bold text-gray-400 uppercase tracking-widest flex items-center gap-1.5">
                    <Star className="w-3.5 h-3.5" /> Enter Mark
                  </p>

                  <div className="grid gap-4 sm:grid-cols-2">
                    {/* Grade input */}
                    <div>
                      <label htmlFor={`grade-${sub.id}`} className="label text-sm font-semibold text-gray-700 dark:text-gray-200 mb-1 block">
                        Mark <span className="font-normal text-gray-400">(out of {maxPoints})</span>
                        <span className="text-danger ml-1">*</span>
                      </label>
                      <div className="relative">
                        <input
                          id={`grade-${sub.id}`}
                          type="number"
                          min={0}
                          max={maxPoints}
                          className="input pr-16 text-2xl font-bold"
                          value={g.grade}
                          onChange={(e) =>
                            setGrades((prev) => ({ ...prev, [sub.id]: { ...prev[sub.id], grade: e.target.value } }))
                          }
                          placeholder="0"
                        />
                        <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-sm text-gray-400 font-medium">
                          / {maxPoints}
                        </span>
                      </div>
                      {g.grade !== "" && !isNaN(parseInt(g.grade, 10)) && (
                        <div className="mt-2.5">
                          <div className="h-2 rounded-full bg-gray-200 dark:bg-gray-700 overflow-hidden">
                            <div
                              className={`h-full rounded-full transition-all duration-300 ${
                                parseInt(g.grade, 10) / maxPoints >= 0.7
                                  ? "bg-success"
                                  : parseInt(g.grade, 10) / maxPoints >= 0.5
                                  ? "bg-warning"
                                  : "bg-danger"
                              }`}
                              style={{ width: `${Math.min(100, (parseInt(g.grade, 10) / maxPoints) * 100)}%` }}
                            />
                          </div>
                          <p className="text-xs text-gray-500 mt-1 font-medium">
                            {Math.round((parseInt(g.grade, 10) / maxPoints) * 100)}%
                          </p>
                        </div>
                      )}
                    </div>

                    {/* Feedback */}
                    <div>
                      <label htmlFor={`fb-${sub.id}`} className="label text-sm font-semibold text-gray-700 dark:text-gray-200 mb-1 block">
                        Feedback <span className="font-normal text-gray-400">(optional)</span>
                      </label>
                      <textarea
                        id={`fb-${sub.id}`}
                        className="input resize-y min-h-[96px] text-sm"
                        value={g.feedback}
                        onChange={(e) =>
                          setGrades((prev) => ({ ...prev, [sub.id]: { ...prev[sub.id], feedback: e.target.value } }))
                        }
                        placeholder="Write brief feedback visible to the student…"
                        maxLength={2000}
                      />
                      <p className="text-xs text-gray-400 mt-1 text-right">{g.feedback.length}/2000</p>
                    </div>
                  </div>

                  {/* Error */}
                  {errors[sub.id] && (
                    <div className="rounded-xl bg-danger/10 border border-danger/20 px-4 py-3 text-sm text-danger flex items-start gap-2">
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                      {errors[sub.id]}
                    </div>
                  )}

                  {/* Success */}
                  {saved[sub.id] && !errors[sub.id] && (
                    <div className="rounded-xl bg-success/10 border border-success/20 px-4 py-3 text-sm text-success flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      Mark saved — {sub.studentName} scored <strong className="ml-1">{sub.grade}/{maxPoints}</strong>.
                    </div>
                  )}

                  {/* Action row */}
                  <div className="flex items-center gap-3 flex-wrap pt-2 border-t border-gray-100 dark:border-gray-700">
                    <button
                      type="button"
                      onClick={() => void handleGrade(sub.id)}
                      disabled={saving === sub.id}
                      className="btn-primary text-sm px-5 py-2.5 font-semibold"
                    >
                      {saving === sub.id
                        ? <><Loader2 className="w-4 h-4 animate-spin" /> Saving…</>
                        : isMarked
                        ? <><SendHorizontal className="w-4 h-4" /> Update mark</>
                        : <><SendHorizontal className="w-4 h-4" /> Submit mark</>}
                    </button>

                    {isMarked && !isReturned && (
                      <button
                        type="button"
                        onClick={() => void handleReturn(sub)}
                        disabled={returning === sub.id}
                        className="btn-secondary text-sm px-5 py-2.5 font-semibold"
                      >
                        {returning === sub.id
                          ? <><Loader2 className="w-4 h-4 animate-spin" /> Sending…</>
                          : "Return to student"}
                      </button>
                    )}

                    {isReturned && (
                      <span className="text-sm text-success font-semibold flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4" /> Returned to student
                      </span>
                    )}

                    {/* Delete */}
                    <div className="ml-auto">
                      {!isConfirming ? (
                        <button
                          type="button"
                          onClick={() => setConfirmDel(sub.id)}
                          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-danger/30 text-danger text-xs font-medium hover:bg-danger/10 transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" /> Delete
                        </button>
                      ) : (
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-xs text-danger font-medium">Remove this submission?</span>
                          <button
                            type="button"
                            onClick={() => void handleDelete(sub.id)}
                            disabled={deleting === sub.id}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-danger text-white text-xs font-semibold hover:bg-danger/90 transition-colors"
                          >
                            {deleting === sub.id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : "Yes, delete"}
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDel(null)}
                            className="inline-flex items-center px-3 py-1.5 rounded-xl border border-gray-300 text-gray-500 text-xs font-medium hover:bg-gray-50 transition-colors"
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
