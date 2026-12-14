"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, ChevronDown, ChevronUp, Loader2, Paperclip, X, FileText } from "lucide-react";

interface Course { id: string; title: string }

const ACCEPTED = ".pdf,.doc,.docx,.jpg,.jpeg,.png";
const ALLOWED_TYPES: Record<string, string> = {
  "application/pdf":    "pdf",
  "application/msword": "doc",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "docx",
  "image/jpeg": "jpg",
  "image/png":  "png",
};
const MAX_BYTES = 20 * 1024 * 1024;

export default function CreateAssignmentForm({ courses }: { courses: Course[] }) {
  const router  = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);

  const [open, setOpen]       = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState("");
  const [form, setForm] = useState({
    courseId:  courses[0]?.id ?? "",
    title:     "",
    body:      "",
    dueDate:   "",
    maxPoints: 100,
    status:    "PUBLISHED" as "DRAFT" | "PUBLISHED",
  });

  // Attachment state
  const [file, setFile]               = useState<File | null>(null);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);

  function set<K extends keyof typeof form>(k: K, v: (typeof form)[K]) {
    setForm((f) => ({ ...f, [k]: v }));
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0] ?? null;
    if (!f) return;
    if (!ALLOWED_TYPES[f.type]) {
      setError("Unsupported file type. Use PDF, Word, JPG, or PNG.");
      e.target.value = "";
      return;
    }
    if (f.size > MAX_BYTES) {
      setError("File is too large. Maximum size is 20 MB.");
      e.target.value = "";
      return;
    }
    setError("");
    setFile(f);
  }

  function removeFile() {
    setFile(null);
    if (fileRef.current) fileRef.current.value = "";
  }

  async function uploadAttachment(f: File): Promise<string> {
    const res = await fetch(
      `/api/tutor/assignments/upload-url?contentType=${encodeURIComponent(f.type)}`,
    );
    const data = await res.json() as { uploadUrl?: string; s3Key?: string; error?: string };
    if (!res.ok || !data.uploadUrl || !data.s3Key)
      throw new Error(data.error ?? "Could not get upload URL.");

    setUploadProgress(0);
    await new Promise<void>((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.upload.onprogress = (evt) => {
        if (evt.lengthComputable)
          setUploadProgress(Math.round((evt.loaded / evt.total) * 100));
      };
      xhr.onload  = () => xhr.status < 300 ? resolve() : reject(new Error(`Upload failed: ${xhr.status}`));
      xhr.onerror = () => reject(new Error("Network error during upload."));
      xhr.open("PUT", data.uploadUrl!);
      xhr.setRequestHeader("Content-Type", f.type);
      xhr.send(f);
    });
    setUploadProgress(null);
    return data.s3Key;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.courseId || !form.title.trim() || !form.body.trim()) {
      setError("Course, title, and instructions are required.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      let attachmentS3Key: string | undefined;
      if (file) attachmentS3Key = await uploadAttachment(file);

      const res = await fetch("/api/tutor/assignments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          courseId:        form.courseId,
          title:           form.title.trim(),
          body:            form.body.trim(),
          dueDate:         form.dueDate ? new Date(form.dueDate).toISOString() : null,
          maxPoints:       form.maxPoints,
          status:          form.status,
          attachmentS3Key: attachmentS3Key ?? null,
        }),
      });
      const data = await res.json() as { error?: string };
      if (!res.ok) { setError(data.error ?? "Failed to create assignment."); return; }
      setOpen(false);
      setForm({ courseId: courses[0]?.id ?? "", title: "", body: "", dueDate: "", maxPoints: 100, status: "PUBLISHED" });
      setFile(null);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
      setUploadProgress(null);
    }
  }

  return (
    <div className="card">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center justify-between gap-2 text-sm font-semibold text-primary"
        aria-expanded={open}
      >
        <span className="flex items-center gap-2">
          <Plus className="w-4 h-4" /> Create new assignment
        </span>
        {open ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
      </button>

      {open && (
        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {error && (
            <p className="text-sm text-danger bg-danger/10 rounded-xl px-4 py-3">{error}</p>
          )}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="a-course" className="label">Course *</label>
              <select
                id="a-course"
                className="input"
                value={form.courseId}
                onChange={(e) => set("courseId", e.target.value)}
                required
              >
                <option value="">Select a course...</option>
                {courses.map((c) => (
                  <option key={c.id} value={c.id}>{c.title}</option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="a-title" className="label">Title *</label>
              <input
                id="a-title"
                type="text"
                className="input"
                placeholder="e.g. Week 3 Reflection"
                value={form.title}
                onChange={(e) => set("title", e.target.value)}
                required
                maxLength={300}
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="a-body" className="label">Instructions *</label>
              <textarea
                id="a-body"
                className="input min-h-[120px] resize-y"
                placeholder="Describe what students must do, any references to use, word count, etc."
                value={form.body}
                onChange={(e) => set("body", e.target.value)}
                required
                maxLength={10000}
              />
            </div>

            {/* ── Reference file attachment ─────────────────────────── */}
            <div className="sm:col-span-2">
              <label className="label">Reference file (optional)</label>
              <p className="text-xs text-gray-400 mb-2">
                Attach a PDF, Word doc, or image for students to reference when completing this assignment.
              </p>

              {file ? (
                <div className="flex items-center gap-3 rounded-xl border border-primary/30 bg-primary/5 px-4 py-3">
                  <FileText className="w-5 h-5 text-primary flex-shrink-0" />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-primary truncate">{file.name}</p>
                    <p className="text-xs text-gray-400">{(file.size / 1024).toFixed(0)} KB</p>
                  </div>
                  {uploadProgress !== null ? (
                    <div className="flex items-center gap-2 text-xs text-primary">
                      <Loader2 className="w-4 h-4 animate-spin" />
                      {uploadProgress}%
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={removeFile}
                      className="text-gray-400 hover:text-danger transition-colors"
                      aria-label="Remove file"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  className="flex items-center gap-2 px-4 py-2.5 rounded-xl border-2 border-dashed border-gray-300 dark:border-gray-600 text-sm text-gray-500 hover:border-primary hover:text-primary transition-colors w-full justify-center"
                >
                  <Paperclip className="w-4 h-4" />
                  Attach reference file (PDF, Word, JPG, PNG — max 20 MB)
                </button>
              )}

              <input
                ref={fileRef}
                type="file"
                accept={ACCEPTED}
                className="hidden"
                onChange={handleFileChange}
              />
            </div>

            <div>
              <label htmlFor="a-due" className="label">Due date (optional)</label>
              <input
                id="a-due"
                type="datetime-local"
                className="input"
                value={form.dueDate}
                onChange={(e) => set("dueDate", e.target.value)}
              />
            </div>

            <div>
              <label htmlFor="a-max" className="label">Max points</label>
              <input
                id="a-max"
                type="number"
                className="input"
                min={1}
                max={100}
                value={form.maxPoints}
                onChange={(e) => set("maxPoints", parseInt(e.target.value, 10) || 100)}
              />
            </div>

            <div>
              <label htmlFor="a-status" className="label">Status</label>
              <select
                id="a-status"
                className="input"
                value={form.status}
                onChange={(e) => set("status", e.target.value as "DRAFT" | "PUBLISHED")}
              >
                <option value="PUBLISHED">Published (students can see and submit)</option>
                <option value="DRAFT">Draft (not visible to students)</option>
              </select>
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <button type="submit" className="btn-primary" disabled={loading}>
              {loading
                ? <><Loader2 className="w-4 h-4 animate-spin" /> {uploadProgress !== null ? `Uploading… ${uploadProgress}%` : "Creating…"}</>
                : "Create assignment"}
            </button>
            <button
              type="button"
              className="btn-ghost"
              onClick={() => { setOpen(false); setError(""); setFile(null); }}
            >
              Cancel
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
