"use client";

import { useEffect, useRef, useState } from "react";
import { Loader2, CheckCircle2, Paperclip, X, FileText, ChevronDown } from "lucide-react";

interface Course  { id: string; title: string; }
interface Tutor   { id: string; name: string; }

interface Props {
  courses: Course[];
  onClose: () => void;
  onSubmitted: () => void;
}

const ACCEPTED = ".pdf,.doc,.docx,.jpg,.jpeg,.png";
const ALLOWED_TYPES: Record<string, string> = {
  "application/pdf": "pdf",
  "application/msword": "doc",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "docx",
  "image/jpeg": "jpg",
  "image/png": "png",
};
const MAX_BYTES = 20 * 1024 * 1024;

export default function FreeSubmitForm({ courses, onClose, onSubmitted }: Props) {
  const fileRef = useRef<HTMLInputElement>(null);

  const [courseId, setCourseId]         = useState(courses[0]?.id ?? "");
  const [tutors, setTutors]             = useState<Tutor[]>([]);
  const [tutorId, setTutorId]           = useState("");
  const [loadingTutors, setLoadingTutors] = useState(false);
  const [title, setTitle]               = useState("");
  const [description, setDescription]   = useState("");
  const [text, setText]                 = useState("");
  const [file, setFile]                 = useState<File | null>(null);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [loading, setLoading]           = useState(false);
  const [done, setDone]                 = useState(false);
  const [error, setError]               = useState("");

  // Load tutors whenever the course changes
  useEffect(() => {
    if (!courseId) return;
    setLoadingTutors(true);
    setTutors([]);
    setTutorId("");
    fetch(`/api/assignments/free/tutors?courseId=${encodeURIComponent(courseId)}`)
      .then((r) => r.json())
      .then((d: { tutors?: Tutor[] }) => {
        const list = d.tutors ?? [];
        setTutors(list);
        setTutorId(list[0]?.id ?? "");
      })
      .catch(() => {})
      .finally(() => setLoadingTutors(false));
  }, [courseId]);

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0] ?? null;
    if (!f) return;
    if (!ALLOWED_TYPES[f.type]) {
      setError("Unsupported file type. Use PDF, Word document, or an image (JPG/PNG).");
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

  async function uploadFile(f: File, cId: string): Promise<string> {
    const res = await fetch(
      `/api/assignments/free/upload-url?courseId=${encodeURIComponent(cId)}&contentType=${encodeURIComponent(f.type)}`,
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
    if (!title.trim()) { setError("Please give your submission a title."); return; }
    if (!text.trim() && !file) { setError("Please write an answer or attach a file."); return; }
    setError("");
    setLoading(true);
    try {
      let fileS3Key: string | undefined;
      if (file) fileS3Key = await uploadFile(file, courseId);

      const res = await fetch("/api/assignments/free", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          courseId,
          tutorId:     tutorId || undefined,
          title:       title.trim(),
          description: description.trim() || undefined,
          textBody:    text.trim() || undefined,
          fileS3Key,
        }),
      });
      const data = await res.json() as { error?: string };
      if (!res.ok) { setError(data.error ?? "Submission failed."); return; }
      setDone(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  if (done) {
    return (
      <div className="card text-center py-10">
        <CheckCircle2 className="w-10 h-10 text-success mx-auto mb-3" />
        <h2 className="text-lg font-bold text-primary mb-1">Work submitted!</h2>
        <p className="text-sm text-gray-500 mb-5">
          Your tutor will see it and can grade it.
        </p>
        <button onClick={onSubmitted} className="btn-primary text-sm">Done</button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && <div role="alert" className="auth-banner-error">{error}</div>}

      {/* Course picker */}
      <div>
        <label className="label" htmlFor="fs-course">Course</label>
        <div className="relative">
          <select
            id="fs-course"
            value={courseId}
            onChange={(e) => setCourseId(e.target.value)}
            className="input appearance-none pr-8"
            required
          >
            {courses.map((c) => (
              <option key={c.id} value={c.id}>{c.title}</option>
            ))}
          </select>
          <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        </div>
      </div>

      {/* Tutor picker */}
      <div>
        <label className="label" htmlFor="fs-tutor">Submitting to</label>
        {loadingTutors ? (
          <p className="text-sm text-gray-400 flex items-center gap-2">
            <Loader2 className="w-4 h-4 animate-spin" /> Loading tutors…
          </p>
        ) : tutors.length === 0 ? (
          <p className="text-sm text-gray-400 italic">No tutors found for this course.</p>
        ) : (
          <div className="relative">
            <select
              id="fs-tutor"
              value={tutorId}
              onChange={(e) => setTutorId(e.target.value)}
              className="input appearance-none pr-8"
              required
            >
              {tutors.map((t) => (
                <option key={t.id} value={t.id}>{t.name}</option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          </div>
        )}
      </div>

      {/* Title */}
      <div>
        <label className="label" htmlFor="fs-title">Assignment title *</label>
        <input
          id="fs-title"
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="input"
          placeholder="e.g. Week 3 Reflection, Hand Hygiene Assignment…"
          maxLength={300}
          required
        />
        <p className="text-xs text-gray-400 mt-1">What did your tutor call it?</p>
      </div>

      {/* Description */}
      <div>
        <label className="label" htmlFor="fs-desc">
          Assignment description <span className="text-gray-400 font-normal">(optional)</span>
        </label>
        <textarea
          id="fs-desc"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={2}
          className="input resize-y"
          placeholder="Briefly describe what was asked of you…"
          maxLength={2000}
        />
      </div>

      {/* Answer */}
      <div>
        <label className="label" htmlFor="fs-text">
          Your answer <span className="text-gray-400 font-normal">(optional if attaching a file)</span>
        </label>
        <textarea
          id="fs-text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={8}
          className="input resize-y"
          placeholder="Type your answer here…"
          maxLength={20000}
        />
        <p className="text-xs text-gray-400 mt-1">{text.length} / 20,000 characters</p>
      </div>

      {/* File attachment */}
      <div>
        <p className="label mb-2">
          Attach a file <span className="text-gray-400 font-normal">(optional — PDF, Word, JPG, PNG · max 20 MB)</span>
        </p>
        {file ? (
          <div className="flex items-center gap-3 rounded-xl border border-gray-200 bg-gray-50 dark:bg-gray-800 px-4 py-3">
            <FileText className="w-5 h-5 text-primary shrink-0" />
            <span className="text-sm truncate flex-1">{file.name}</span>
            <button
              type="button"
              onClick={() => { setFile(null); if (fileRef.current) fileRef.current.value = ""; }}
              className="text-gray-400 hover:text-danger"
              aria-label="Remove file"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <label
            htmlFor="fs-file"
            className="flex items-center gap-2 cursor-pointer rounded-xl border-2 border-dashed border-gray-300 hover:border-primary px-4 py-5 transition-colors"
          >
            <Paperclip className="w-5 h-5 text-gray-400" />
            <span className="text-sm text-gray-500">Click to choose a file</span>
          </label>
        )}
        <input
          ref={fileRef}
          id="fs-file"
          type="file"
          accept={ACCEPTED}
          className="sr-only"
          onChange={handleFileChange}
        />
        {uploadProgress !== null && (
          <div className="mt-2">
            <div className="h-2 rounded-full bg-gray-200 overflow-hidden">
              <div className="h-full bg-primary transition-all" style={{ width: `${uploadProgress}%` }} />
            </div>
            <p className="text-xs text-gray-500 mt-1">Uploading… {uploadProgress}%</p>
          </div>
        )}
      </div>

      <div className="flex gap-3 pt-1">
        <button type="submit" disabled={loading || loadingTutors} className="auth-btn-primary flex-1">
          {loading && <Loader2 className="w-4 h-4 animate-spin" />}
          {loading ? (uploadProgress !== null ? "Uploading…" : "Submitting…") : "Submit work"}
        </button>
        <button type="button" onClick={onClose} className="btn-outline flex-shrink-0">
          Cancel
        </button>
      </div>
    </form>
  );
}

interface Course { id: string; title: string; }

interface Props {
  courses: Course[];
  onClose: () => void;
  onSubmitted: () => void;
}

const ACCEPTED = ".pdf,.doc,.docx,.jpg,.jpeg,.png";
const ALLOWED_TYPES: Record<string, string> = {
  "application/pdf": "pdf",
  "application/msword": "doc",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "docx",
  "image/jpeg": "jpg",
  "image/png": "png",
};
const MAX_BYTES = 20 * 1024 * 1024;

export default function FreeSubmitForm({ courses, onClose, onSubmitted }: Props) {
  const fileRef = useRef<HTMLInputElement>(null);

  const [courseId, setCourseId]     = useState(courses[0]?.id ?? "");
  const [title, setTitle]           = useState("");
  const [description, setDescription] = useState("");
  const [text, setText]             = useState("");
  const [file, setFile]             = useState<File | null>(null);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [loading, setLoading]       = useState(false);
  const [done, setDone]             = useState(false);
  const [error, setError]           = useState("");

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0] ?? null;
    if (!f) return;
    if (!ALLOWED_TYPES[f.type]) {
      setError("Unsupported file type. Use PDF, Word document, or an image (JPG/PNG).");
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

  async function uploadFile(f: File, cId: string): Promise<string> {
    const res = await fetch(
      `/api/assignments/free/upload-url?courseId=${encodeURIComponent(cId)}&contentType=${encodeURIComponent(f.type)}`,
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
    if (!title.trim()) { setError("Please give your submission a title."); return; }
    if (!text.trim() && !file) { setError("Please write an answer or attach a file."); return; }
    setError("");
    setLoading(true);
    try {
      let fileS3Key: string | undefined;
      if (file) fileS3Key = await uploadFile(file, courseId);

      const res = await fetch("/api/assignments/free", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          courseId,
          title: title.trim(),
          description: description.trim() || undefined,
          textBody: text.trim() || undefined,
          fileS3Key,
        }),
      });
      const data = await res.json() as { error?: string };
      if (!res.ok) { setError(data.error ?? "Submission failed."); return; }
      setDone(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  if (done) {
    return (
      <div className="card text-center py-10">
        <CheckCircle2 className="w-10 h-10 text-success mx-auto mb-3" />
        <h2 className="text-lg font-bold text-primary mb-1">Work submitted!</h2>
        <p className="text-sm text-gray-500 mb-5">
          Your tutor will see it and can grade it.
        </p>
        <button onClick={onSubmitted} className="btn-primary text-sm">Done</button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && <div role="alert" className="auth-banner-error">{error}</div>}

      {/* Course picker */}
      <div>
        <label className="label" htmlFor="fs-course">Course</label>
        <div className="relative">
          <select
            id="fs-course"
            value={courseId}
            onChange={(e) => setCourseId(e.target.value)}
            className="input appearance-none pr-8"
            required
          >
            {courses.map((c) => (
              <option key={c.id} value={c.id}>{c.title}</option>
            ))}
          </select>
          <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        </div>
      </div>

      {/* Title */}
      <div>
        <label className="label" htmlFor="fs-title">Assignment title *</label>
        <input
          id="fs-title"
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="input"
          placeholder="e.g. Week 3 Reflection, Hand Hygiene Assignment…"
          maxLength={300}
          required
        />
        <p className="text-xs text-gray-400 mt-1">What did your tutor call it?</p>
      </div>

      {/* Description */}
      <div>
        <label className="label" htmlFor="fs-desc">
          Assignment description <span className="text-gray-400 font-normal">(optional)</span>
        </label>
        <textarea
          id="fs-desc"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={2}
          className="input resize-y"
          placeholder="Briefly describe what was asked of you…"
          maxLength={2000}
        />
      </div>

      {/* Answer */}
      <div>
        <label className="label" htmlFor="fs-text">
          Your answer <span className="text-gray-400 font-normal">(optional if attaching a file)</span>
        </label>
        <textarea
          id="fs-text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={8}
          className="input resize-y"
          placeholder="Type your answer here…"
          maxLength={20000}
        />
        <p className="text-xs text-gray-400 mt-1">{text.length} / 20,000 characters</p>
      </div>

      {/* File attachment */}
      <div>
        <p className="label mb-2">
          Attach a file <span className="text-gray-400 font-normal">(optional — PDF, Word, JPG, PNG · max 20 MB)</span>
        </p>
        {file ? (
          <div className="flex items-center gap-3 rounded-xl border border-gray-200 bg-gray-50 dark:bg-gray-800 px-4 py-3">
            <FileText className="w-5 h-5 text-primary shrink-0" />
            <span className="text-sm truncate flex-1">{file.name}</span>
            <button
              type="button"
              onClick={() => { setFile(null); if (fileRef.current) fileRef.current.value = ""; }}
              className="text-gray-400 hover:text-danger"
              aria-label="Remove file"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <label
            htmlFor="fs-file"
            className="flex items-center gap-2 cursor-pointer rounded-xl border-2 border-dashed border-gray-300 hover:border-primary px-4 py-5 transition-colors"
          >
            <Paperclip className="w-5 h-5 text-gray-400" />
            <span className="text-sm text-gray-500">Click to choose a file</span>
          </label>
        )}
        <input
          ref={fileRef}
          id="fs-file"
          type="file"
          accept={ACCEPTED}
          className="sr-only"
          onChange={handleFileChange}
        />
        {uploadProgress !== null && (
          <div className="mt-2">
            <div className="h-2 rounded-full bg-gray-200 overflow-hidden">
              <div className="h-full bg-primary transition-all" style={{ width: `${uploadProgress}%` }} />
            </div>
            <p className="text-xs text-gray-500 mt-1">Uploading… {uploadProgress}%</p>
          </div>
        )}
      </div>

      <div className="flex gap-3 pt-1">
        <button type="submit" disabled={loading} className="auth-btn-primary flex-1">
          {loading && <Loader2 className="w-4 h-4 animate-spin" />}
          {loading ? (uploadProgress !== null ? "Uploading…" : "Submitting…") : "Submit work"}
        </button>
        <button type="button" onClick={onClose} className="btn-outline flex-shrink-0">
          Cancel
        </button>
      </div>
    </form>
  );
}
