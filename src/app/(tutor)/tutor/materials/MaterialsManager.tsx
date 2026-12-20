"use client";

import { useState } from "react";
import { FileText, Video, Upload, Lock, Eye, EyeOff, Clock, Loader2, AlertCircle, CheckCircle2, Trash2, ChevronDown } from "lucide-react";

interface Course {
  id: string;
  title: string;
  slug: string;
  blocks: Array<{
    id: string;
    title: string;
    order: number;
    lessons: Array<{
      id: string;
      title: string;
      type: string;
      notesS3Key: string | null;
      bunnyVideoId: string | null;
      isFree: boolean;
      isFreePreview: boolean;
      durationSec: number | null;
      archivedAt: string | null;
      releaseAt: string | null;
      visibleScope: string;
    }>;
  }>;
}

export default function MaterialsManager({ courses }: { courses: Course[] }) {
  const [selectedCourseId, setSelectedCourseId] = useState(courses[0]?.id ?? "");
  const [showUpload, setShowUpload] = useState(false);
  const [uploadType, setUploadType] = useState<"NOTES" | "VIDEO">("NOTES");
  const [fileName, setFileName] = useState("");
  const [lessonTitle, setLessonTitle] = useState("");
  const [blockId, setBlockId] = useState("");
  const [videoUrl, setVideoUrl] = useState("");
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [expandedBlocks, setExpandedBlocks] = useState<Set<string>>(new Set());

  const selectedCourse = courses.find((c) => c.id === selectedCourseId);

  async function handleUpload(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!lessonTitle.trim()) { setError("Lesson title is required."); return; }

    if (uploadType === "NOTES" && !fileName.trim()) { setError("Select a file to upload."); return; }
    if (uploadType === "VIDEO" && !videoUrl.trim()) { setError("Enter a Bunny Stream video ID or URL."); return; }

    setUploading(true);
    try {
      if (uploadType === "NOTES") {
        // Step 1: get presigned upload URL
        const fileInput = document.getElementById("fileInput") as HTMLInputElement;
        const file = fileInput?.files?.[0];
        if (!file) { setError("Select a file."); setUploading(false); return; }

        const res = await fetch("/api/tutor/materials", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            fileName: file.name,
            contentType: file.type || "application/pdf",
            fileSize: file.size,
            courseId: selectedCourseId,
            blockId: blockId || undefined,
            lessonTitle,
            lessonType: "NOTES",
          }),
        });

        if (!res.ok) {
          const d = await res.json();
          setError(d.error ?? "Failed to prepare upload.");
          setUploading(false);
          return;
        }

        const { uploadUrl, s3Key, lessonId } = await res.json();

        // Step 2: upload file to S3
        const putRes = await fetch(uploadUrl, {
          method: "PUT",
          headers: { "Content-Type": file.type || "application/pdf" },
          body: file,
        });

        if (!putRes.ok) { setError("File upload failed. Please try again."); setUploading(false); return; }

        // Step 3: confirm upload and update lesson
        const confirmRes = await fetch("/api/tutor/materials", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ lessonId, s3Key, durationSec: 600 }),
        });

        if (!confirmRes.ok) { setError("Upload succeeded but could not update the lesson. Contact IT."); setUploading(false); return; }

        setSuccess(`"${lessonTitle}" uploaded successfully.`);
      } else {
        // Video link: just create the lesson with the Bunny video ID
        const bunnyId = videoUrl.trim().replace(/^https?:\/\/.*\//, "").split("?")[0];

        const res = await fetch("/api/tutor/materials", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            fileName: "video",
            contentType: "video/mp4",
            courseId: selectedCourseId,
            blockId: blockId || undefined,
            lessonTitle,
            lessonType: "VIDEO",
          }),
        });

        if (!res.ok) {
          const d = await res.json();
          setError(d.error ?? "Failed to create video lesson.");
          setUploading(false);
          return;
        }

        const { lessonId } = await res.json();

        // Update with Bunny video ID
        const patchRes = await fetch("/api/tutor/materials", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ lessonId, bunnyVideoId: bunnyId, durationSec: 1800 }),
        });

        if (!patchRes.ok) { setError("Could not link the video. The lesson was created but has no video."); setUploading(false); return; }

        setSuccess(`"${lessonTitle}" video linked successfully.`);
      }

      setShowUpload(false);
      setLessonTitle("");
      setFileName("");
      setVideoUrl("");
      setBlockId("");
      // Refresh the page to show new material
      setTimeout(() => window.location.reload(), 1200);
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setUploading(false);
    }
  }

  async function togglePreview(lessonId: string, current: boolean) {
    setTogglingId(lessonId);
    try {
      const res = await fetch("/api/tutor/materials", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lessonId, isFreePreview: !current }),
      });
      if (res.ok) window.location.reload();
    } catch {
      // ignore
    } finally {
      setTogglingId(null);
    }
  }

  async function archiveLesson(lessonId: string, archive: boolean) {
    setTogglingId(lessonId);
    try {
      const res = await fetch("/api/tutor/materials", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lessonId, archivedAt: archive ? new Date().toISOString() : null }),
      });
      if (res.ok) window.location.reload();
    } catch {
      // ignore
    } finally {
      setTogglingId(null);
    }
  }

  async function deleteLesson(lessonId: string) {
    setDeletingId(lessonId);
    setConfirmDeleteId(null);
    try {
      const res = await fetch("/api/tutor/materials", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lessonId }),
      });
      if (res.ok) {
        window.location.reload();
      } else {
        const d = await res.json();
        setError(d.error ?? "Failed to delete material.");
      }
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setDeletingId(null);
    }
  }

  const selectedCourse = courses.find((c) => c.id === selectedCourseId);
  const totalLessons = selectedCourse?.blocks.reduce((s, b) => s + b.lessons.length, 0) ?? 0;

  function toggleBlock(blockId: string) {
    setExpandedBlocks(prev => {
      const next = new Set(prev);
      if (next.has(blockId)) {
        next.delete(blockId);
      } else {
        next.add(blockId);
      }
      return next;
    });
  }

  return (
    <div className="materials-page">
      <div className="materials-content">
        {/* Header */}
        <div className="materials-header">
          <div className="materials-header-top">
            <div className="materials-header-left">
              <div className="materials-header-title-row">
                <h1 className="materials-title">Learning Materials</h1>
                <span className="materials-count-badge">{totalLessons} total materials</span>
              </div>
              <p className="materials-subtitle">
                Upload and manage course content, videos, and notes
              </p>
            </div>
            <button
              onClick={() => setShowUpload((v) => !v)}
              className={showUpload ? "materials-cancel-btn" : "materials-upload-btn"}
            >
              {showUpload ? (
                "Cancel"
              ) : (
                <>
                  <Upload />
                  Upload material
                </>
              )}
            </button>
          </div>
        </div>

        {/* Materials Card */}
        <div className="materials-card">
          <div className="materials-card-header">
            <div className="materials-card-header-left">
              <h2 className="materials-card-title">Materials</h2>
              <p className="materials-card-description">
                Upload PDFs, notes, slides and videos for your courses. Students can only view them online (no downloads).
              </p>
            </div>
          </div>

          {/* Course tabs */}
          {courses.length > 0 && (
            <div className="materials-tabs">
              {courses.map((c) => (
                <button
                  key={c.id}
                  onClick={() => setSelectedCourseId(c.id)}
                  className={`materials-tab ${c.id === selectedCourseId ? "active" : ""}`}
                >
                  {c.title}
                </button>
              ))}
            </div>
          )}

          {/* Upload form */}
          {showUpload && (
            <div className="materials-upload-form">
              <h3 className="materials-upload-form-title">Upload new material</h3>
              {error && (
                <div className="materials-alert error">
                  <AlertCircle /> {error}
                </div>
              )}
              <form onSubmit={handleUpload}>
                {/* Type selector - Card grid */}
                <div className="materials-type-selector">
                  <button
                    type="button"
                    onClick={() => setUploadType("NOTES")}
                    className={`materials-type-card ${uploadType === "NOTES" ? "active" : ""}`}
                    aria-pressed={uploadType === "NOTES"}
                  >
                    <FileText />
                    PDF / Notes / Slides
                  </button>
                  <button
                    type="button"
                    onClick={() => setUploadType("VIDEO")}
                    className={`materials-type-card ${uploadType === "VIDEO" ? "active" : ""}`}
                    aria-pressed={uploadType === "VIDEO"}
                  >
                    <Video />
                    Video (Bunny Stream)
                  </button>
                </div>

                {/* Lesson title */}
                <div className="materials-form-group">
                  <label className="materials-form-label" htmlFor="lessonTitle">
                    Lesson title
                  </label>
                  <input
                    id="lessonTitle"
                    type="text"
                    required
                    value={lessonTitle}
                    onChange={(e) => setLessonTitle(e.target.value)}
                    className="materials-form-input"
                    placeholder="e.g. Introduction to Infection Control"
                  />
                </div>

                {/* Block selector */}
                <div className="materials-form-group">
                  <label className="materials-form-label" htmlFor="blockId">
                    Block (optional)
                  </label>
                  <select
                    id="blockId"
                    value={blockId}
                    onChange={(e) => setBlockId(e.target.value)}
                    className="materials-form-select"
                  >
                    <option value="">Auto-create a block</option>
                    {selectedCourse?.blocks.map((b) => (
                      <option key={b.id} value={b.id}>
                        Block {b.order}: {b.title}
                      </option>
                    ))}
                  </select>
                </div>

                {/* File input or video URL */}
                {uploadType === "NOTES" ? (
                  <div className="materials-form-group">
                    <label className="materials-form-label" htmlFor="fileInput">
                      PDF, DOCX, PPTX or image file
                    </label>
                    <div className="materials-file-upload-area">
                      <input
                        id="fileInput"
                        type="file"
                        accept=".pdf,.docx,.pptx,.png,.jpg,.jpeg"
                        onChange={(e) => setFileName(e.target.files?.[0]?.name ?? "")}
                        style={{ display: "none" }}
                      />
                      <label htmlFor="fileInput" className="materials-file-upload-btn">
                        Choose File
                      </label>
                      <span className={`materials-file-name ${fileName ? "selected" : ""}`}>
                        {fileName || "No file chosen"}
                      </span>
                    </div>
                    <p className="materials-form-hint">
                      Max 50 MB. Students will view this in-browser with a watermark (no download).
                    </p>
                  </div>
                ) : (
                  <div className="materials-form-group">
                    <label className="materials-form-label" htmlFor="videoUrl">
                      Bunny Stream video ID or URL
                    </label>
                    <input
                      id="videoUrl"
                      type="text"
                      required
                      value={videoUrl}
                      onChange={(e) => setVideoUrl(e.target.value)}
                      className="materials-form-input"
                      placeholder="e.g. abc123def456 or https://iframe.mediadelivery.net/embed/12345/abc123"
                    />
                    <p className="materials-form-hint">
                      Videos stream inside the platform with no download link. External links are flagged as shareable.
                    </p>
                  </div>
                )}

                <div className="materials-form-actions">
                  <button
                    type="button"
                    onClick={() => setShowUpload(false)}
                    className="materials-form-cancel-btn"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={uploading}
                    className="materials-form-submit-btn"
                  >
                    {uploading ? (
                      <>
                        <Loader2 style={{ animation: "spin 1s linear infinite" }} />
                        Uploading...
                      </>
                    ) : (
                      <>
                        <Upload />
                        Upload and publish
                      </>
                    )}
                  </button>
                </div>
              </form>
              {success && (
                <div className="materials-alert success" style={{ marginTop: 16 }}>
                  <CheckCircle2 /> {success}
                </div>
              )}
            </div>
          )}

          {/* Materials list */}
          {selectedCourse && (
            <div className="materials-blocks">
              {selectedCourse.blocks.length === 0 ? (
                <div className="materials-empty">
                  <div className="materials-empty-icon">📄</div>
                  <h3 className="materials-empty-title">No materials uploaded for this course yet.</h3>
                  <p className="materials-empty-text">
                    <button
                      onClick={() => setShowUpload(true)}
                      style={{
                        background: "none",
                        border: "none",
                        color: "#0B5D4E",
                        fontWeight: 600,
                        cursor: "pointer",
                        textDecoration: "underline",
                      }}
                    >
                      Upload your first material
                    </button>
                  </p>
                </div>
              ) : (
                selectedCourse.blocks.map((block) => {
                  const isExpanded = expandedBlocks.has(block.id);
                  return (
                    <div key={block.id} className="materials-block">
                      <button
                        className="materials-block-header"
                        onClick={() => toggleBlock(block.id)}
                        aria-expanded={isExpanded}
                      >
                        <div className="materials-block-header-left">
                          <div className="materials-block-number">{block.order}</div>
                          <h3 className="materials-block-title">
                            Block {block.order}: {block.title}
                          </h3>
                        </div>
                        <div className="materials-block-header-right">
                          <span className="materials-block-count">
                            {block.lessons.length} item{block.lessons.length !== 1 ? "s" : ""}
                          </span>
                          <ChevronDown className="materials-block-chevron" />
                        </div>
                      </button>

                      {isExpanded && (
                        <div className="materials-block-content">
                          {block.lessons.length === 0 ? (
                            <div className="materials-block-empty">
                              No materials in this block yet
                            </div>
                          ) : (
                            <div className="materials-block-lessons">
                              {block.lessons.map((lesson) => (
                                <div key={lesson.id} className="materials-lesson" style={{ opacity: lesson.archivedAt ? 0.5 : 1 }}>
                                  <div className={`materials-lesson-icon ${lesson.type === "VIDEO" ? "video" : "notes"}`}>
                                    {lesson.type === "VIDEO" ? <Video /> : <FileText />}
                                  </div>
                                  <div className="materials-lesson-info">
                                    <h4 className="materials-lesson-title">{lesson.title}</h4>
                                    <div className="materials-lesson-meta">
                                      {lesson.type === "VIDEO" ? (
                                        <span style={{ display: "flex", alignItems: "center", gap: 4 }}>
                                          <Video /> Video
                                        </span>
                                      ) : lesson.notesS3Key ? (
                                        <span style={{ display: "flex", alignItems: "center", gap: 4, color: "#10B981" }}>
                                          <CheckCircle2 /> Uploaded
                                        </span>
                                      ) : (
                                        <span style={{ display: "flex", alignItems: "center", gap: 4 }}>
                                          <Clock /> Pending upload
                                        </span>
                                      )}
                                      {lesson.durationSec && <span>{Math.floor(lesson.durationSec / 60)} min</span>}
                                      {lesson.archivedAt ? (
                                        <span style={{ color: "#F59E0B", fontWeight: 600 }}>Archived</span>
                                      ) : lesson.isFreePreview ? (
                                        <span style={{ display: "flex", alignItems: "center", gap: 4, color: "#10B981" }}>
                                          <Eye /> Free preview
                                        </span>
                                      ) : (
                                        <span style={{ display: "flex", alignItems: "center", gap: 4 }}>
                                          <Lock /> Enrolled only
                                        </span>
                                      )}
                                      {lesson.releaseAt && new Date(lesson.releaseAt) > new Date() && (
                                        <span style={{ color: "#0B5D4E" }}>
                                          Releases {new Date(lesson.releaseAt).toLocaleDateString("en-UG")}
                                        </span>
                                      )}
                                    </div>
                                  </div>
                                  {/* Actions */}
                                  <div className="materials-lesson-actions">
                                    {/* Preview */}
                                    {lesson.notesS3Key && (
                                      <a
                                        href={`/api/lesson/${lesson.id}/view`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="materials-lesson-btn"
                                        title="Preview as student (watermarked, no download)"
                                        style={{ textDecoration: "none", width: "auto", padding: "0 12px", height: 36 }}
                                      >
                                        Preview
                                      </a>
                                    )}
                                    {/* Visibility toggle */}
                                    <button
                                      onClick={() => togglePreview(lesson.id, lesson.isFreePreview)}
                                      disabled={togglingId === lesson.id}
                                      className="materials-lesson-btn"
                                      title={lesson.isFreePreview ? "Make enrolled-only" : "Make free preview"}
                                    >
                                      {togglingId === lesson.id ? <Loader2 /> : lesson.isFreePreview ? <EyeOff /> : <Eye />}
                                    </button>
                                    {/* Archive / unarchive */}
                                    <button
                                      onClick={() => archiveLesson(lesson.id, !lesson.archivedAt)}
                                      disabled={togglingId === lesson.id}
                                      className="materials-lesson-btn"
                                      title={lesson.archivedAt ? "Unarchive" : "Archive (hide from students)"}
                                      style={{
                                        width: "auto",
                                        padding: "0 12px",
                                        borderColor: lesson.archivedAt ? "#0B5D4E" : "#E5E7EB",
                                        color: lesson.archivedAt ? "#0B5D4E" : "#6B7280",
                                      }}
                                    >
                                      {lesson.archivedAt ? "Unarchive" : "Archive"}
                                    </button>
                                    {/* Delete */}
                                    {confirmDeleteId === lesson.id ? (
                                      <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                                        <button
                                          onClick={() => deleteLesson(lesson.id)}
                                          disabled={deletingId === lesson.id}
                                          className="materials-lesson-btn"
                                          style={{
                                            width: "auto",
                                            padding: "0 12px",
                                            borderColor: "#DC2626",
                                            color: "#DC2626",
                                          }}
                                        >
                                          {deletingId === lesson.id ? <Loader2 /> : "Yes, delete"}
                                        </button>
                                        <button
                                          onClick={() => setConfirmDeleteId(null)}
                                          className="materials-lesson-btn"
                                        >
                                          Cancel
                                        </button>
                                      </div>
                                    ) : (
                                      <button
                                        onClick={() => setConfirmDeleteId(lesson.id)}
                                        disabled={deletingId === lesson.id}
                                        className="materials-lesson-btn"
                                        title="Delete this material permanently"
                                      >
                                        <Trash2 />
                                      </button>
                                    )}
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          )}

          {courses.length === 0 && (
            <div className="materials-empty">
              <div className="materials-empty-icon">📄</div>
              <h3 className="materials-empty-title">You are not assigned to any published courses yet.</h3>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
