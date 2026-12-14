"use client";

import { useState } from "react";
import { ChevronDown, ChevronUp, Loader2, CheckCircle2, Inbox } from "lucide-react";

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
  const [grades, setGrades]           = useState<Record<string, { grade: string; feedback: string }>>({});
  const [saving, setSaving]           = useState<string | null>(null);
  const [errors, setErrors]           = useState<Record<string, string>>({});

  if (submissions.length === 0) return null;

  const ungraded = submissions.filter((s) => s.grade === null).length;

  async function handleGrade(id: string) {
    const g = grades[id];
    const gradeVal = parseInt(g?.grade ?? "", 10);
    if (isNaN(gradeVal) || gradeVal < 0 || gradeVal > 100) {
      setErrors((p) => ({ ...p, [id]: "Enter a grade between 0 and 100." }));
      return;
    }
    setSaving(id);
    setErrors((p) => ({ ...p, [id]: "" }));
    try {
      const res = await fetch("/api/tutor/assignments/free", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ submissionId: id, grade: gradeVal, feedback: g?.feedback ?? null }),
      });
      const data = await res.json() as { error?: string };
      if (!res.ok) { setErrors((p) => ({ ...p, [id]: data.error ?? "Failed to save." })); return; }
      setSubmissions((prev) =>
        prev.map((s) => s.id === id ? { ...s, grade: gradeVal, feedback: g?.feedback ?? null, status: "GRADED" } : s),
      );
    } finally {
      setSaving(null);
    }
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <Inbox className="w-5 h-5 text-primary" />
        <h2 className="font-semibold text-primary">
          Student-submitted work
        </h2>
        {ungraded > 0 && (
          <span className="badge badge-warning text-xs">{ungraded} to grade</span>
        )}
      </div>
      <p className="text-sm text-gray-500 -mt-1">
        Work submitted by students on their own initiative (e.g. from verbal assignments given on Google Meet).
      </p>

      {submissions.map((sub) => {
        const isOpen = expanded === sub.id;
        const g = grades[sub.id] ?? { grade: sub.grade?.toString() ?? "", feedback: sub.feedback ?? "" };
        return (
          <div key={sub.id} className="card p-0 overflow-hidden">
            <button
              type="button"
              className="w-full flex items-center justify-between gap-3 px-5 py-4 text-left hover:bg-surface/60 transition-colors"
              onClick={() => setExpanded(isOpen ? null : sub.id)}
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-medium text-sm">{sub.studentName}</span>
                  {sub.studentNumber && (
                    <span className="text-xs text-gray-400">{sub.studentNumber}</span>
                  )}
                  {sub.grade !== null ? (
                    <span className="badge badge-success text-xs">{sub.grade}/100</span>
                  ) : (
                    <span className="badge badge-warning text-xs">Ungraded</span>
                  )}
                </div>
                <p className="text-xs text-gray-500 mt-0.5 truncate">
                  <span className="font-medium">{sub.title}</span>
                  {" · "}{sub.courseTitle}
                  {" · "}Submitted {new Date(sub.submittedAt).toLocaleDateString("en-UG")}
                </p>
              </div>
              {isOpen ? <ChevronUp className="w-4 h-4 shrink-0 text-gray-400" /> : <ChevronDown className="w-4 h-4 shrink-0 text-gray-400" />}
            </button>

            {isOpen && (
              <div className="px-5 pb-5 border-t border-border space-y-4 pt-4">
                {/* What they said the assignment was */}
                {sub.description && (
                  <div>
                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">Assignment description (student-provided)</p>
                    <p className="text-sm text-gray-700 bg-gray-50 dark:bg-gray-800 rounded-lg p-3">{sub.description}</p>
                  </div>
                )}

                {/* Their answer */}
                <div>
                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">Answer</p>
                  {sub.textBody ? (
                    <div className="bg-gray-50 dark:bg-gray-700 rounded-xl p-4 text-sm text-gray-700 dark:text-gray-200 whitespace-pre-wrap leading-relaxed max-h-72 overflow-y-auto">
                      {sub.textBody}
                    </div>
                  ) : (
                    <p className="text-sm text-gray-400 italic">No text submitted.</p>
                  )}
                  {sub.fileS3Key && (
                    <a
                      href={`/api/files/download?key=${encodeURIComponent(sub.fileS3Key)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-2 inline-flex items-center gap-1.5 text-sm text-primary hover:underline"
                    >
                      📎 View attached file
                    </a>
                  )}
                </div>

                {/* Grading */}
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor={`fg-${sub.id}`} className="label">Grade (0 – 100)</label>
                    <input
                      id={`fg-${sub.id}`}
                      type="number" min={0} max={100}
                      className="input"
                      value={g.grade}
                      onChange={(e) => setGrades((p) => ({ ...p, [sub.id]: { ...g, grade: e.target.value } }))}
                      placeholder="0 – 100"
                    />
                  </div>
                  <div>
                    <label htmlFor={`ff-${sub.id}`} className="label">Feedback (optional)</label>
                    <textarea
                      id={`ff-${sub.id}`}
                      className="input resize-y min-h-[72px]"
                      value={g.feedback}
                      onChange={(e) => setGrades((p) => ({ ...p, [sub.id]: { ...g, feedback: e.target.value } }))}
                      placeholder="Brief feedback for the student…"
                      maxLength={2000}
                    />
                  </div>
                </div>

                {errors[sub.id] && <p className="text-sm text-danger">{errors[sub.id]}</p>}

                <button
                  type="button"
                  onClick={() => void handleGrade(sub.id)}
                  disabled={saving === sub.id}
                  className="btn-primary text-sm"
                >
                  {saving === sub.id
                    ? <><Loader2 className="w-4 h-4 animate-spin inline mr-1" />Saving…</>
                    : sub.grade !== null ? "Update grade" : "Save grade"}
                </button>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
