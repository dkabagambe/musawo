"use client";

import { useState } from "react";
import { Pencil, Trash2, X } from "lucide-react";
import Button from "@/components/ui/Button";
import Badge from "@/components/ui/Badge";
import EmptyState from "@/components/ui/EmptyState";

type Course = { id: string; title: string };
type LiveClassOption = { id: string; title: string; courseId: string };
type Announcement = {
  id: string;
  title: string;
  body: string;
  pinned: boolean;
  course: string;
  courseId: string;
  createdAt: string;
};

interface Props {
  courses: Course[];
  classes: LiveClassOption[];
  initial: Announcement[];
}

export default function AnnouncementComposer({ courses, classes, initial }: Props) {
  const [items, setItems] = useState(initial);
  const [courseId, setCourseId] = useState(courses[0]?.id ?? "");
  const [classId, setClassId] = useState(""); // empty = whole course
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [pinned, setPinned] = useState(false);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Filter classes to selected course
  const filteredClasses = classes.filter((c) => c.courseId === courseId);

  function startEdit(item: Announcement) {
    setEditingId(item.id);
    setTitle(item.title);
    setBody(item.body);
    setPinned(item.pinned);
    setCourseId(item.courseId);
    setClassId("");
    setError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function cancelEdit() {
    setEditingId(null);
    setTitle("");
    setBody("");
    setPinned(false);
    setCourseId(courses[0]?.id ?? "");
    setClassId("");
    setError("");
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      if (editingId) {
        // ── Edit mode ────────────────────────────────────────────────────
        const res = await fetch(`/api/announcements/${editingId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ title, body, pinned }),
        });
        const data = await res.json();
        if (!res.ok) { setError(data.error ?? "Could not update announcement."); return; }
        setItems((rows) =>
          rows.map((r) =>
            r.id === editingId ? { ...r, title, body, pinned } : r
          )
        );
        cancelEdit();
      } else {
        // ── Create mode ──────────────────────────────────────────────────
        const res = await fetch("/api/announcements", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ courseId, liveClassId: classId || undefined, title, body, pinned }),
        });
        const data = await res.json();
        if (!res.ok) { setError(data.error ?? "Could not send announcement."); return; }
        setItems((rows) => [{
          id: data.announcement.id,
          title,
          body,
          pinned,
          course: courses.find((c) => c.id === courseId)?.title ?? "Course",
          courseId,
          createdAt: new Date().toISOString(),
        }, ...rows]);
        setTitle("");
        setBody("");
        setPinned(false);
        setClassId("");
      }
    } catch {
      setError(editingId ? "Could not update announcement." : "Could not send announcement.");
    } finally {
      setSaving(false);
    }
  }

  async function deleteAnnouncement(id: string) {
    if (!confirm("Delete this announcement? Students will no longer see it.")) return;
    setDeleting(id);
    try {
      const res = await fetch(`/api/announcements/${id}`, { method: "DELETE" });
      if (res.ok) {
        setItems((rows) => rows.filter((r) => r.id !== id));
        if (editingId === id) cancelEdit();
      }
    } catch {
      // silent
    } finally {
      setDeleting(null);
    }
  }

  return (
    <div className="space-y-6">
      {/* Form section */}
      <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-6 shadow-sm">
        <form onSubmit={submit} className="space-y-5">
        {courses.length === 0 ? (
          <p className="text-sm text-gray-500">You have no assigned courses yet.</p>
        ) : (
          <>
            <div className="flex items-center justify-between">
              <h2 className="font-semibold text-gray-900 dark:text-gray-100">
                {editingId ? "Edit announcement" : "New announcement"}
              </h2>
              {editingId && (
                <button
                  type="button"
                  onClick={cancelEdit}
                  className="text-xs text-gray-400 hover:text-gray-600 flex items-center gap-1"
                >
                  <X className="w-3.5 h-3.5" /> Cancel edit
                </button>
              )}
            </div>

            {error && <p role="alert" className="text-sm text-danger bg-danger/10 border border-danger/20 rounded-lg px-4 py-3">{error}</p>}

            {!editingId && (
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2" htmlFor="ann-course">
                    Course *
                  </label>
                  <select
                    id="ann-course"
                    className="w-full px-4 py-2.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-primary focus:border-transparent"
                    required
                    value={courseId}
                    onChange={(e) => { setCourseId(e.target.value); setClassId(""); }}
                  >
                    {courses.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2" htmlFor="ann-class">
                    Target class (optional)
                  </label>
                  <select
                    id="ann-class"
                    className="w-full px-4 py-2.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-primary focus:border-transparent"
                    value={classId}
                    onChange={(e) => setClassId(e.target.value)}
                  >
                    <option value="">All students in this course</option>
                    {filteredClasses.map((c) => (
                      <option key={c.id} value={c.id}>{c.title}</option>
                    ))}
                  </select>
                  <p className="text-xs text-gray-500 mt-1.5">
                    {classId
                      ? "Only students in this class will receive the notification."
                      : "All enrolled students will receive the notification."}
                  </p>
                </div>
              </div>
            )}

            <div>
              <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2" htmlFor="ann-title">
                Title *
              </label>
              <input
                id="ann-title"
                className="w-full px-4 py-2.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-primary focus:border-transparent"
                required
                minLength={3}
                maxLength={160}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2" htmlFor="ann-body">
                Message *
              </label>
              <textarea
                id="ann-body"
                className="w-full px-4 py-2.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-primary focus:border-transparent min-h-[120px]"
                required
                minLength={3}
                maxLength={10000}
                value={body}
                onChange={(e) => setBody(e.target.value)}
              />
            </div>

            <label className="flex items-center gap-2.5 text-sm text-gray-700 dark:text-gray-300 cursor-pointer">
              <input 
                type="checkbox" 
                checked={pinned} 
                onChange={(e) => setPinned(e.target.checked)} 
                className="w-4 h-4 rounded text-primary focus:ring-2 focus:ring-primary" 
              />
              Pin this announcement (shows at the top)
            </label>

            <Button
              type="submit"
              variant="primary"
              size="medium"
              loading={saving}
              disabled={courses.length === 0}
            >
              {saving
                ? editingId ? "Saving..." : "Sending..."
                : editingId ? "Save changes" : "Send announcement"}
            </Button>
          </>
        )}
      </form>
      </div>

      {/* Recent announcements */}
      <section className="space-y-3">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">Recent announcements</h2>
        {items.length === 0 ? (
          <EmptyState
            icon={<Pencil className="w-16 h-16" />}
            title="No announcements yet"
            description="Create your first announcement to notify students"
          />
        ) : (
          items.map((item) => (
            <article
              key={item.id}
              className={`bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-5 transition-colors ${editingId === item.id ? "ring-2 ring-primary/40" : ""}`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <h3 className="font-bold text-gray-900 dark:text-gray-100">
                      {item.pinned && "📌 "}{item.title}
                    </h3>
                    {editingId === item.id && (
                      <Badge variant="info">Editing</Badge>
                    )}
                  </div>
                  <p className="text-xs text-primary font-medium mb-1">{item.course}</p>
                  <p className="text-xs text-gray-500">
                    {new Date(item.createdAt).toLocaleDateString("en-US", { day: "numeric", month: "short", year: "numeric" })}
                  </p>
                </div>
                <div className="flex items-center gap-1 flex-shrink-0">
                  <button
                    type="button"
                    onClick={() => startEdit(item)}
                    className="p-2 rounded-lg text-gray-400 hover:text-primary hover:bg-primary/10 transition-colors"
                    aria-label={`Edit announcement: ${item.title}`}
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteAnnouncement(item.id)}
                    disabled={deleting === item.id}
                    className="p-2 rounded-lg text-gray-400 hover:text-danger hover:bg-danger/10 transition-colors disabled:opacity-50"
                    aria-label={`Delete announcement: ${item.title}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <p className="whitespace-pre-wrap text-sm text-gray-700 dark:text-gray-300 mt-3 leading-relaxed">{item.body}</p>
            </article>
          ))
        )}
      </section>
    </div>
  );
}
