"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, CheckCircle2, Paperclip, X, FileText } from "lucide-react";
import Link from "next/link";

interface Props {
  assignmentId: string;
  existingSubmission?: {
    textBody:   string | null;
    fileS3Key:  string | null;
    status:     string;
  } | null;
}

const ACCEPTED = ".pdf,.doc,.docx,.jpg,.jpeg,.png";
const ACCEPTED_TYPES: Record<string, string> = {
  "application/pdf":    "pdf",
  "application/msword": "doc",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "docx",
  "image/jpeg": "jpg",
  "image/png":  "png",
};
const MAX_BYTES = 20 * 1024 * 1024; // 20 MB

export default function AssignmentSubmitForm({ assignmentId, existingSubmission }: Props) {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);

  const [text, setText]           = useState(existingSubmission?.textBody ?? "");
  const [file, setFile]           = useState<File | null>(null);
  const [existingKey, setExistingKey] = useState(existingSubmission?.fileS3Key ?? null);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [loading, setLoading]     = useState(false);
  const [done, setDone]           = useState(false);
  const [error, setError]         = useState("");

  const alreadySubmitted =
    existingSubmission != null && existingSubmission.status !== "DRAFT";

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0] ?? null;
    if (!f) return;
    if (!ACCEPTED_TYPES[f.type]) {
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

  function removeFile() {
    setFile(null);
    setExistingKey(null);
    if (fileRef.current) fileRef.current.value = "";
  }

  async function uploadFile(f: File): Promise<string> {
    // 1. Get a presigned URL from the server
    const res = await fetch(
      `/api/assignments/upload-url?assignmentId=${encodeURIComponent(assignmentId)}&contentType=${encodeURIComponent(f.type)}`,
    );
    const data = await res.json() as { uploadUrl?: string; s3Key?: string; error?: string };
    if (!res.ok || !data.uploadUrl || !data.s3Key)
      throw new Error(data.error ?? "Could not get upload URL.");

    // 2. PUT the file directly to S3
    setUploadProgress(0);
    await new Promise<void>((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.upload.onprogress = (evt) => {
        if (evt.lengthComputable)
          setUploadProgress(Math.round((evt.loaded / evt.total) * 100));
      };
      xhr.onload  = () => (xhr.status < 300 ? resolve() : reject(new Error(`Upload failed: ${xhr.status}`)));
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
    if (!text.trim() && !file && !existingKey) {
      setError("Please write your answer or attach a file before submitting.");
      return;
    }
    setError("");
    setLoading(true);
    try {
      // Upload the file first (if one was chosen)
      let fileS3Key: string | null = existingKey;
      if (file) fileS3Key = await uploadFile(file);

      const res = await fetch("/api/assignments", {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify({
          assignmentId,
          textBody:  text || undefined,
          fileS3Key: fileS3Key ?? undefined,
        }),
      });
      const data = await res.json() as { error?: string };
      if (!res.ok) {
        setError(data.error ?? "Submission failed.");
        return;
      }
      setDone(true);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  if (done) {
    return (
      <div className="card text-center py-12">
        <CheckCircle2 className="w-12 h-12 text-success mx-auto mb-3" aria-hidden="true" />
        <h2 className="text-xl font-bold text-primary mb-2">Assignment submitted!</h2>
        <p className="text-sm text-gray-500 mb-6">
          Your tutor will review and grade it. You&apos;ll see the result here once it&apos;s marked.
        </p>
        <Link href="/dashboard/assignments" className="btn-secondary no-underline text-sm">
          Back to assignments
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="card p-6 space-y-5">
      {alreadySubmitted && (
        <div className="bg-info/10 border border-info/20 text-sm text-blue-800 rounded-xl px-4 py-3">
          You already submitted this assignment. You can update your answer before the deadline.
        </div>
      )}

      {error && (
        <div role="alert" className="auth-banner-error">
          {error}
        </div>
      )}

      {/* Text answer */}
      <div>
        <label htmlFor="answer" className="label">Your answer <span className="text-gray-400 font-normal">(optional if attaching a file)</span></label>
        <textarea
          id="answer"
          rows={10}
          value={text}
          onChange={(e) => setText(e.target.value)}
          className="input py-3 resize-y"
          placeholder="Type your answer here…"
        />
        <p className="text-xs text-gray-400 mt-1">{text.length} / 20,000 characters</p>
      </div>

      {/* File attachment */}
      <div>
        <p className="label mb-2">Attach a file <span className="text-gray-400 font-normal">(optional — PDF, Word, JPG, PNG · max 20 MB)</span></p>

        {/* Show existing file or newly chosen file */}
        {(file || existingKey) ? (
          <div className="flex items-center gap-3 rounded-xl border border-gray-200 bg-gray-50 dark:bg-gray-800 px-4 py-3">
            <FileText className="w-5 h-5 text-primary shrink-0" aria-hidden="true" />
            <span className="text-sm text-gray-700 dark:text-gray-200 truncate flex-1">
              {file ? file.name : "Previously attached file"}
            </span>
            {existingKey && !file && (
              <a
                href={`/api/files/download?key=${encodeURIComponent(existingKey)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-primary hover:underline shrink-0"
              >
                View
              </a>
            )}
            <button
              type="button"
              onClick={removeFile}
              className="text-gray-400 hover:text-danger shrink-0"
              aria-label="Remove file"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <label
            htmlFor="file-upload"
            className="flex items-center gap-2 cursor-pointer rounded-xl border-2 border-dashed border-gray-300 hover:border-primary px-4 py-5 transition-colors"
          >
            <Paperclip className="w-5 h-5 text-gray-400" aria-hidden="true" />
            <span className="text-sm text-gray-500">Click to choose a file</span>
          </label>
        )}

        <input
          ref={fileRef}
          id="file-upload"
          type="file"
          accept={ACCEPTED}
          className="sr-only"
          onChange={handleFileChange}
        />

        {/* Upload progress bar */}
        {uploadProgress !== null && (
          <div className="mt-2">
            <div className="h-2 rounded-full bg-gray-200 overflow-hidden">
              <div
                className="h-full bg-primary transition-all"
                style={{ width: `${uploadProgress}%` }}
              />
            </div>
            <p className="text-xs text-gray-500 mt-1">Uploading… {uploadProgress}%</p>
          </div>
        )}
      </div>

      <button type="submit" disabled={loading} className="auth-btn-primary">
        {loading && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
        {loading
          ? uploadProgress !== null ? "Uploading file…" : "Submitting…"
          : alreadySubmitted
          ? "Update submission"
          : "Submit assignment"}
      </button>
    </form>
  );
}
