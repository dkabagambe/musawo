"use client";

import React, { useState, useEffect } from "react";
import { Trash2, AlertTriangle, X } from "lucide-react";
import PresentationPanel from "@/components/live/PresentationPanel";
import GroupPanel from "@/components/live/GroupPanel";
import GroupWorkPanel from "@/components/live/GroupWorkPanel";

interface LiveClass {
  id: string;
  title: string;
  scheduledAt: string;
  durationMin: number;
  joinUrl: string;
  platform: string;
  status: string;
  recordingUrl: string | null;
  studentsMaySpeak?: boolean;
  recordingStatus?: string;
  course: { id: string; title: string };
}

interface Course {
  id: string;
  title: string;
  blocks: { id: string; title: string; order: number }[];
}

function DeleteConfirmModal({
  cls,
  onConfirm,
  onCancel,
  deleting,
}: {
  cls: LiveClass;
  onConfirm: () => void;
  onCancel: () => void;
  deleting: boolean;
}) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50"
      onClick={onCancel}
    >
      <div
        className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl w-full max-w-sm p-6 space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start gap-3">
          <div className="flex-shrink-0 w-10 h-10 rounded-full bg-danger/10 flex items-center justify-center">
            <AlertTriangle className="w-5 h-5 text-danger" />
          </div>
          <div className="flex-1 min-w-0">
            <h2 className="font-bold text-gray-900 dark:text-gray-100">Delete class?</h2>
            <p className="text-sm text-gray-500 mt-1">
              <span className="font-medium text-gray-700 dark:text-gray-300">{cls.title}</span> will be permanently removed. This cannot be undone.
            </p>
          </div>
          <button onClick={onCancel} className="flex-shrink-0 p-1 rounded-lg hover:bg-surface transition-colors">
            <X className="w-4 h-4 text-gray-400" />
          </button>
        </div>
        <div className="flex gap-3 pt-2">
          <button onClick={onCancel} className="btn-outline flex-1" disabled={deleting}>
            Cancel
          </button>
          <button
            onClick={onConfirm}
            disabled={deleting}
            className="flex-1 bg-danger text-white rounded-xl px-4 py-2 text-sm font-semibold hover:bg-red-600 transition-colors disabled:opacity-50"
          >
            {deleting ? "Deleting…" : "Delete"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function TutorClassesPage() {
  const [classes, setClasses] = useState<LiveClass[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [canManageClasses, setCanManageClasses] = useState(false);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    courseId: "", blockId: "", title: "", description: "",
    scheduledAt: "", durationMin: "60", joinUrl: "", platform: "google_meet", selfCheckIn: false,
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [classMessage, setClassMessage] = useState("");
  const [recordingUrls, setRecordingUrls] = useState<Record<string, string>>({});
  const [deleteTarget, setDeleteTarget] = useState<LiveClass | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    Promise.all([
      fetch("/api/tutor/classes").then((r) => r.json()),
      fetch("/api/tutor/courses").then((r) => r.json()),
    ]).then(([classData, courseData]) => {
      setClasses(classData.classes ?? []);
      setCourses(courseData.courses ?? []);
      setCanManageClasses(Boolean(courseData.canManageClasses));
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  const selectedCourse = courses.find((c) => c.id === form.courseId);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const scheduledAtISO = form.scheduledAt
        ? new Date(form.scheduledAt).toISOString()
        : "";
      const res = await fetch("/api/tutor/classes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          scheduledAt: scheduledAtISO,
          joinUrl: form.joinUrl || undefined,
          durationMin: Number(form.durationMin),
          blockId: form.blockId || undefined,
        }),
      });
      if (!res.ok) {
        const d = await res.json();
        setError(d.error ?? "Failed to create class.");
        return;
      }
      const newClass = await res.json();
      setClasses((prev) => [newClass, ...prev]);
      setShowForm(false);
      setForm({ courseId: "", blockId: "", title: "", description: "", scheduledAt: "", durationMin: "60", joinUrl: "", platform: "google_meet", selfCheckIn: false });
    } catch {
      setError("Something went wrong.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleStartStop(cls: LiveClass) {
    const action = cls.status === "LIVE" ? "stop" : "start";
    const response = await fetch("/api/tutor/classes", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ classId: cls.id, action }),
    });
    if (response.ok) {
      const result = await response.json();
      setClasses((rows) =>
        rows.map((row) =>
          row.id === cls.id
            ? { ...row, status: result.class?.status ?? (action === "start" ? "LIVE" : "COMPLETED"), joinUrl: result.joinUrl ?? row.joinUrl }
            : row
        )
      );
      if (result.externalRoomMustBeEnded)
        setClassMessage("Platform room still open. End the meeting in Google Meet or Zoom to disconnect existing guests.");
      if (result.recordingPending)
        setClassMessage("Recording pending. Add a replay link once the provider finishes processing it.");
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/tutor/classes/${deleteTarget.id}`, { method: "DELETE" });
      if (res.ok) setClasses((prev) => prev.filter((c) => c.id !== deleteTarget.id));
    } finally {
      setDeleting(false);
      setDeleteTarget(null);
    }
  }

  const upcoming = classes.filter((c) => new Date(c.scheduledAt) > new Date() || c.status === "LIVE");
  const scheduled = classes.filter((c) => new Date(c.scheduledAt) <= new Date() && c.status !== "LIVE");

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl">Live Classes</h1>
        {canManageClasses && (
          <button onClick={() => setShowForm((v) => !v)} className="btn-primary text-sm">
            {showForm ? "Cancel" : "+ New class"}
          </button>
        )}
      </div>

      {classMessage && (
        <p role="status" className="mb-4 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-800">
          {classMessage}
        </p>
      )}

      {showForm && (
        <div className="card mb-8">
          <h2 className="font-semibold mb-4">Schedule a new class</h2>
          {error && (
            <div role="alert" className="bg-danger/10 border border-danger/20 text-danger text-sm rounded-xl px-4 py-3 mb-4">
              {error}
            </div>
          )}
          <form onSubmit={handleSubmit} className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="label" htmlFor="courseId">Course</label>
              <select id="courseId" value={form.courseId} onChange={(e) => setForm((f) => ({ ...f, courseId: e.target.value, blockId: "" }))} className="input" required>
                <option value="">Select course…</option>
                {courses.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
              </select>
            </div>
            <div>
              <label className="label" htmlFor="blockId">Block (optional)</label>
              <select id="blockId" value={form.blockId} onChange={(e) => setForm((f) => ({ ...f, blockId: e.target.value }))} className="input">
                <option value="">No specific block</option>
                {selectedCourse?.blocks.map((b) => <option key={b.id} value={b.id}>Block {b.order}: {b.title}</option>)}
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="label" htmlFor="title">Title</label>
              <input id="title" type="text" required value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} className="input" placeholder="Week 1 Introduction" />
            </div>
            <div>
              <label className="label" htmlFor="scheduledAt">Date & Time</label>
              <input id="scheduledAt" type="datetime-local" required value={form.scheduledAt} onChange={(e) => setForm((f) => ({ ...f, scheduledAt: e.target.value }))} className="input" />
            </div>
            <div>
              <label className="label" htmlFor="durationMin">Duration (minutes)</label>
              <input id="durationMin" type="number" min="15" max="240" value={form.durationMin} onChange={(e) => setForm((f) => ({ ...f, durationMin: e.target.value }))} className="input" />
            </div>
            <div>
              <label className="label" htmlFor="platform">Platform</label>
              <select id="platform" value={form.platform} onChange={(e) => setForm((f) => ({ ...f, platform: e.target.value }))} className="input">
                <option value="google_meet">Google Meet</option>
                <option value="zoom">Zoom</option>
              </select>
            </div>
            <div>
              <label className="label" htmlFor="joinUrl">Join URL</label>
              <input id="joinUrl" type="url" required value={form.joinUrl} onChange={(e) => setForm((f) => ({ ...f, joinUrl: e.target.value }))} className="input" placeholder="https://meet.google.com/… or https://zoom.us/j/…" />
              <p className="mt-1 text-xs text-gray-400">Provide the meeting link for students to join your class.</p>
            </div>
            <label className="sm:col-span-2 flex items-center gap-2 text-sm text-gray-600">
              <input type="checkbox" checked={form.selfCheckIn} onChange={(event) => setForm((f) => ({ ...f, selfCheckIn: event.target.checked }))} />
              Allow self check-in from 15 minutes before class until 30 minutes after start
            </label>
            <div className="sm:col-span-2">
              <button type="submit" disabled={submitting} className="btn-primary">
                {submitting ? "Scheduling…" : "Schedule class"}
              </button>
            </div>
          </form>
        </div>
      )}

      {loading ? (
        <p className="text-gray-400 text-center py-8">Loading…</p>
      ) : (
        <>
          {/* ── Upcoming & Live ─────────────────────────────────── */}
          <section className="mb-8">
            <h2 className="text-lg font-semibold mb-4">Upcoming ({upcoming.length})</h2>
            {upcoming.length === 0 ? (
              <p className="text-gray-400 text-sm">No upcoming classes.</p>
            ) : (
              <div className="space-y-3">
                {upcoming.map((cls) => (
                  <React.Fragment key={cls.id}>
                    <div className="card flex items-center gap-4">
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-sm">{cls.title}</p>
                        <p className="text-xs text-gray-400">
                          {cls.course.title} · {new Date(cls.scheduledAt).toLocaleString("en-UG")} · {cls.durationMin} min
                        </p>
                      </div>
                      <a href={`/tutor/attendance?classId=${cls.id}`} className="btn-outline text-xs no-underline">
                        Roll call
                      </a>
                      {canManageClasses && (
                        <button
                          type="button"
                          className={`btn-outline text-xs ${cls.status === "LIVE" ? "text-danger border-danger/40" : ""}`}
                          onClick={() => handleStartStop(cls)}
                        >
                          {cls.status === "LIVE" ? "Stop class" : "Start class"}
                        </button>
                      )}
                      {canManageClasses && cls.status === "LIVE" && (
                        <button
                          type="button"
                          className="btn-outline text-xs"
                          onClick={async () => {
                            const allow = !cls.studentsMaySpeak;
                            const response = await fetch("/api/tutor/classes", {
                              method: "PATCH",
                              headers: { "Content-Type": "application/json" },
                              body: JSON.stringify({ classId: cls.id, action: "students_may_speak", studentsMaySpeak: allow }),
                            });
                            if (response.ok)
                              setClasses((rows) => rows.map((row) => row.id === cls.id ? { ...row, studentsMaySpeak: allow } : row));
                          }}
                        >
                          {cls.studentsMaySpeak ? "Students may speak" : "Students muted"}
                        </button>
                      )}
                      {cls.status === "LIVE" && (
                        <a href={cls.joinUrl} target="_blank" rel="noopener noreferrer" className="btn-primary text-xs px-4 py-1.5 no-underline">
                          Open room
                        </a>
                      )}
                      {canManageClasses && cls.status !== "LIVE" && (
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(cls)}
                          className="p-1.5 rounded-lg text-gray-400 hover:text-danger hover:bg-danger/10 transition-colors"
                          aria-label={`Delete ${cls.title}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                    {(cls.status === "LIVE" || cls.status === "SCHEDULED") && canManageClasses && (
                      <div className="mt-3 space-y-3">
                        <PresentationPanel classId={cls.id} />
                        <GroupPanel classId={cls.id} courseId={cls.course.id} />
                        <GroupWorkPanel classId={cls.id} isInstructor />
                      </div>
                    )}
                  </React.Fragment>
                ))}
              </div>
            )}
          </section>

          {/* ── Scheduled classes (past) ─────────────────────────── */}
          <section>
            <h2 className="text-lg font-semibold mb-4">
              Scheduled classes ({scheduled.length})
            </h2>
            {scheduled.length === 0 ? (
              <p className="text-gray-400 text-sm">No past scheduled classes.</p>
            ) : (
              <div className="space-y-2">
                {scheduled.map((cls) => (
                  <div key={cls.id} className="card flex flex-wrap items-center gap-3 py-3">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium">{cls.title}</p>
                      <p className="text-xs text-gray-400">
                        {cls.course.title} · {new Date(cls.scheduledAt).toLocaleDateString("en-UG")}
                        {" · "}
                        <span className={`font-medium ${cls.status === "CANCELLED" ? "text-danger" : cls.status === "COMPLETED" ? "text-success" : "text-gray-500"}`}>
                          {cls.status.toLowerCase()}
                        </span>
                      </p>
                    </div>
                    <a href={`/api/tutor/attendance/export?classId=${cls.id}&format=csv`} className="btn-outline text-xs no-underline" download>
                      Attendance CSV
                    </a>
                    <a href={`/api/tutor/attendance/export?classId=${cls.id}&format=pdf`} className="btn-outline text-xs no-underline" download>
                      Attendance PDF
                    </a>
                    {canManageClasses && !cls.recordingUrl && cls.status === "COMPLETED" && (
                      <div className="flex flex-1 gap-2 min-w-64">
                        <input
                          aria-label="Class replay link"
                          className="input !py-1.5 text-xs"
                          type="url"
                          placeholder="Replay link, if available"
                          value={recordingUrls[cls.id] ?? ""}
                          onChange={(event) => setRecordingUrls((v) => ({ ...v, [cls.id]: event.target.value }))}
                        />
                        <button
                          type="button"
                          className="btn-outline text-xs"
                          onClick={async () => {
                            const response = await fetch("/api/tutor/classes", {
                              method: "PATCH",
                              headers: { "Content-Type": "application/json" },
                              body: JSON.stringify({ classId: cls.id, action: "recording", recordingUrl: recordingUrls[cls.id] }),
                            });
                            if (response.ok) {
                              setClasses((rows) => rows.map((row) => row.id === cls.id ? { ...row, recordingUrl: recordingUrls[cls.id] } : row));
                              setClassMessage("Replay saved for enrolled students.");
                            }
                          }}
                        >
                          Save replay
                        </button>
                        <span className="text-xs text-amber-700 self-center">Recording pending</span>
                      </div>
                    )}
                    {cls.recordingUrl && (
                      <a href={cls.recordingUrl} target="_blank" rel="noopener noreferrer" className="btn-outline text-xs">
                        Replay saved
                      </a>
                    )}
                    {canManageClasses && (
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(cls)}
                        className="p-1.5 rounded-lg text-gray-400 hover:text-danger hover:bg-danger/10 transition-colors"
                        aria-label={`Delete ${cls.title}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>
        </>
      )}

      {deleteTarget && (
        <DeleteConfirmModal
          cls={deleteTarget}
          onConfirm={confirmDelete}
          onCancel={() => setDeleteTarget(null)}
          deleting={deleting}
        />
      )}
    </div>
  );
}
