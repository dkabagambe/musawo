"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

const LESSON_ICON: Record<string, string> = {
  VIDEO: "🎥",
  NOTES: "📄",
  QUIZ: "📝",
};

type Material = {
  id: string;
  title: string;
  type: string;
  bunnyVideoId: string | null;
  notesS3Key: string | null;
  isFreePreview: boolean;
  archivedAt: Date | null;
  durationSec: number | null;
  visibleScope: string;
  block: {
    id: string;
    title: string;
    course: {
      id: string;
      title: string;
      courseCode: string;
    };
  };
  _count: {
    progress: number;
  };
};

type Props = {
  materials: Material[];
  courses: { id: string; title: string; courseCode: string }[];
  selectedCourseId: string | null;
  searchQuery: string;
  statusFilter: string;
  typeFilter: string;
  archivedCount: number;
  canUpload: boolean;
  canArchive: boolean;
  userId: string;
};

export default function MaterialsView({
  materials,
  courses,
  selectedCourseId,
  searchQuery,
  statusFilter,
  typeFilter,
  archivedCount,
  canUpload,
  canArchive,
  userId,
}: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState(searchQuery);
  const [previewMaterial, setPreviewMaterial] = useState<Material | null>(null);
  const [editingMaterial, setEditingMaterial] = useState<Material | null>(null);
  const [deletingMaterial, setDeletingMaterial] = useState<Material | null>(null);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const [editForm, setEditForm] = useState({
    title: "",
    isFreePreview: false,
  });

  const handleFilterChange = (key: string, value: string) => {
    const params = new URLSearchParams();
    if (selectedCourseId) params.set("courseId", selectedCourseId);
    if (search && key !== "search") params.set("search", search);
    if (statusFilter && key !== "status") params.set("status", statusFilter);
    if (typeFilter && key !== "type") params.set("type", typeFilter);
    
    if (value) params.set(key, value);
    
    router.push(`/principal/materials?${params.toString()}`);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    handleFilterChange("search", search);
  };

  const handleEditClick = (material: Material) => {
    setEditingMaterial(material);
    setEditForm({
      title: material.title,
      isFreePreview: material.isFreePreview,
    });
    setError("");
    setSuccessMessage("");
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingMaterial) return;

    setLoading(true);
    setError("");
    setSuccessMessage("");

    try {
      const response = await fetch(`/api/principal/materials/${editingMaterial.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editForm),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || "Failed to update material");
        return;
      }

      setSuccessMessage("Material updated successfully");
      setTimeout(() => {
        setEditingMaterial(null);
        router.refresh();
      }, 1000);
    } catch (err) {
      console.error(err);
      setError("Failed to update material");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteClick = (material: Material) => {
    setDeletingMaterial(material);
    setError("");
  };

  const handleDeleteConfirm = async () => {
    if (!deletingMaterial) return;

    setLoading(true);
    setError("");

    try {
      const response = await fetch(`/api/principal/materials/${deletingMaterial.id}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || "Failed to delete material");
        return;
      }

      setDeletingMaterial(null);
      router.refresh();
    } catch (err) {
      console.error(err);
      setError("Failed to delete material");
    } finally {
      setLoading(false);
    }
  };

  const handleArchive = async (materialId: string, archive: boolean) => {
    const action = archive ? "archive" : "restore";
    const reason = prompt(`Reason for ${action} (required):`);
    
    if (!reason || reason.trim().length < 10) {
      setError("Reason must be at least 10 characters");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await fetch(`/api/principal/materials/${materialId}/${action}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reason }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || `Failed to ${action} material`);
        return;
      }

      router.refresh();
    } catch (err) {
      console.error(err);
      setError(`Failed to ${action} material`);
    } finally {
      setLoading(false);
    }
  };

  const formatDuration = (seconds: number | null) => {
    if (!seconds) return null;
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  return (
    <div className="max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-6 flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold">Learning Materials</h1>
          <p className="text-sm text-gray-500 mt-1">
            Manage all course materials across programmes
          </p>
        </div>
        {canUpload && (
          <Link href="/principal/materials/upload" className="btn-primary no-underline">
            + Upload Material
          </Link>
        )}
      </div>

      {/* Error/Success Messages */}
      {error && (
        <div className="card bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800 mb-4">
          <p className="text-sm text-red-700 dark:text-red-300">❌ {error}</p>
        </div>
      )}

      {successMessage && (
        <div className="card bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800 mb-4">
          <p className="text-sm text-green-700 dark:text-green-300">✅ {successMessage}</p>
        </div>
      )}

      {/* Filters */}
      <div className="card mb-6">
        <div className="space-y-4">
          {/* Search */}
          <form onSubmit={handleSearch} className="flex gap-2">
            <input
              type="text"
              placeholder="Search materials..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="input flex-1"
            />
            <button type="submit" className="btn-primary">
              Search
            </button>
            {search && (
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  handleFilterChange("search", "");
                }}
                className="btn-secondary"
              >
                Clear
              </button>
            )}
          </form>

          {/* Filter row */}
          <div className="flex gap-3 flex-wrap">
            <div>
              <label className="text-xs text-gray-500 mb-1 block">Course</label>
              <select
                value={selectedCourseId || ""}
                onChange={(e) => handleFilterChange("courseId", e.target.value)}
                className="input text-sm"
              >
                <option value="">All Courses</option>
                {courses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.courseCode} - {c.title}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs text-gray-500 mb-1 block">Type</label>
              <select
                value={typeFilter}
                onChange={(e) => handleFilterChange("type", e.target.value)}
                className="input text-sm"
              >
                <option value="">All Types</option>
                <option value="VIDEO">Video</option>
                <option value="NOTES">Notes/PDF</option>
                <option value="QUIZ">Quiz</option>
              </select>
            </div>

            <div>
              <label className="text-xs text-gray-500 mb-1 block">Status</label>
              <select
                value={statusFilter}
                onChange={(e) => handleFilterChange("status", e.target.value)}
                className="input text-sm"
              >
                <option value="active">Active ({materials.length})</option>
                <option value="archived">Archived ({archivedCount})</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Results - Horizontal Cards */}
      {materials.length === 0 ? (
        <div className="card text-center py-16">
          <p className="text-3xl mb-3">📖</p>
          <p className="text-gray-500 text-sm">
            {search
              ? `No materials found for "${search}"`
              : statusFilter === "archived"
              ? "No archived materials"
              : "No materials found"}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {materials.map((material) => (
            <div
              key={material.id}
              className="card hover:shadow-md transition-shadow"
            >
              <div className="flex items-center gap-4">
                {/* Icon */}
                <div className="text-3xl flex-shrink-0">
                  {LESSON_ICON[material.type] ?? "📄"}
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1">
                      <h3 className="font-semibold text-sm mb-1">{material.title}</h3>
                      <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400 flex-wrap">
                        <span className="font-medium">{material.type}</span>
                        <span>•</span>
                        <span>{material.block.course.courseCode}</span>
                        <span>•</span>
                        <span className="line-clamp-1">{material.block.title}</span>
                        {material.durationSec && (
                          <>
                            <span>•</span>
                            <span>⏱️ {formatDuration(material.durationSec)}</span>
                          </>
                        )}
                        {material._count.progress > 0 && (
                          <>
                            <span>•</span>
                            <span>👥 {material._count.progress}</span>
                          </>
                        )}
                      </div>
                    </div>

                    {/* Badges */}
                    <div className="flex items-center gap-2">
                      {material.isFreePreview && (
                        <span className="badge badge-info text-xs">Preview</span>
                      )}
                      {material.archivedAt && (
                        <span className="badge badge-secondary text-xs">Archived</span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2 flex-shrink-0">
                  <button
                    onClick={() => setPreviewMaterial(material)}
                    className="btn-secondary text-xs px-3 py-1"
                    title="Preview"
                  >
                    👁️
                  </button>
                  <button
                    onClick={() => handleEditClick(material)}
                    className="btn-secondary text-xs px-3 py-1"
                    title="Edit"
                  >
                    ✏️
                  </button>
                  {canArchive && !material.archivedAt && (
                    <button
                      onClick={() => handleArchive(material.id, true)}
                      disabled={loading}
                      className="btn-secondary text-xs px-3 py-1"
                      title="Archive"
                    >
                      🗃️
                    </button>
                  )}
                  {canArchive && material.archivedAt && (
                    <button
                      onClick={() => handleArchive(material.id, false)}
                      disabled={loading}
                      className="btn-secondary text-xs px-3 py-1"
                      title="Restore"
                    >
                      ↩️
                    </button>
                  )}
                  <button
                    onClick={() => handleDeleteClick(material)}
                    className="btn-danger text-xs px-3 py-1"
                    title="Delete"
                  >
                    🗑️
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Edit Modal */}
      {editingMaterial && (
        <div
          className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50"
          onClick={() => setEditingMaterial(null)}
        >
          <div
            className="card w-full max-w-lg"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold">Edit Material</h2>
              <button
                onClick={() => setEditingMaterial(null)}
                className="btn-ghost text-lg"
              >
                ×
              </button>
            </div>

            {error && (
              <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 p-3 rounded-lg mb-4">
                <p className="text-sm text-red-700 dark:text-red-300">{error}</p>
              </div>
            )}

            {successMessage && (
              <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 p-3 rounded-lg mb-4">
                <p className="text-sm text-green-700 dark:text-green-300">{successMessage}</p>
              </div>
            )}

            <form onSubmit={handleEditSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">
                  Title <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={editForm.title}
                  onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
                  className="input w-full"
                />
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="isFreePreview"
                  checked={editForm.isFreePreview}
                  onChange={(e) =>
                    setEditForm({ ...editForm, isFreePreview: e.target.checked })
                  }
                  className="w-4 h-4"
                />
                <label htmlFor="isFreePreview" className="text-sm font-medium">
                  Free Preview (visible to non-enrolled students)
                </label>
              </div>

              <div className="flex gap-3 justify-end pt-2">
                <button
                  type="button"
                  onClick={() => setEditingMaterial(null)}
                  className="btn-ghost"
                  disabled={loading}
                >
                  Cancel
                </button>
                <button type="submit" className="btn-primary" disabled={loading}>
                  {loading ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deletingMaterial && (
        <div
          className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50"
          onClick={() => setDeletingMaterial(null)}
        >
          <div
            className="card w-full max-w-md"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold">Delete Material</h2>
              <button
                onClick={() => setDeletingMaterial(null)}
                className="btn-ghost text-lg"
              >
                ×
              </button>
            </div>

            {error && (
              <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 p-3 rounded-lg mb-4">
                <p className="text-sm text-red-700 dark:text-red-300">{error}</p>
              </div>
            )}

            <p className="text-sm text-gray-700 dark:text-gray-300 mb-4">
              Are you sure you want to delete <strong>{deletingMaterial.title}</strong>?
            </p>

            <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 p-3 rounded-lg mb-4">
              <p className="text-sm text-red-700 dark:text-red-300">
                <strong>⚠️ Warning:</strong> This action cannot be undone. The material will be
                permanently deleted.
              </p>
            </div>

            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setDeletingMaterial(null)}
                className="btn-ghost"
                disabled={loading}
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteConfirm}
                className="btn-danger"
                disabled={loading}
              >
                {loading ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Preview Modal */}
      {previewMaterial && (
        <div
          className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50"
          onClick={() => setPreviewMaterial(null)}
        >
          <div
            className="bg-white dark:bg-gray-800 rounded-lg max-w-4xl w-full max-h-[90vh] overflow-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h2 className="text-xl font-bold">{previewMaterial.title}</h2>
                  <p className="text-sm text-gray-500 mt-1">
                    {previewMaterial.block.course.courseCode} - {previewMaterial.block.title}
                  </p>
                </div>
                <button
                  onClick={() => setPreviewMaterial(null)}
                  className="text-2xl text-gray-400 hover:text-gray-600"
                >
                  ×
                </button>
              </div>

              <div className="bg-gray-50 dark:bg-gray-900 rounded-lg p-8 text-center">
                {previewMaterial.type === "VIDEO" && previewMaterial.bunnyVideoId ? (
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                      🎥 Video ID: {previewMaterial.bunnyVideoId}
                    </p>
                    <p className="text-xs text-gray-500">
                      Protected video player would be embedded here (Bunny Stream)
                    </p>
                  </div>
                ) : previewMaterial.type === "NOTES" && previewMaterial.notesS3Key ? (
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                      📄 Document: {previewMaterial.notesS3Key.split("/").pop()}
                    </p>
                    <p className="text-xs text-gray-500">
                      Protected document viewer would be embedded here (S3 presigned URL)
                    </p>
                  </div>
                ) : (
                  <div>
                    <p className="text-gray-500">No preview available for this material type</p>
                  </div>
                )}
              </div>

              <div className="mt-4 p-4 bg-blue-50 dark:bg-blue-950 rounded-lg text-sm">
                <p className="font-medium text-blue-800 dark:text-blue-200 mb-2">
                  🔒 Protected Content
                </p>
                <p className="text-xs text-blue-700 dark:text-blue-300">
                  Students can only view/stream materials within the platform. No downloads allowed.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const LESSON_ICON: Record<string, string> = {
  VIDEO: "🎥",
  NOTES: "📄",
  QUIZ: "📝",
};

type Material = {
  id: string;
  title: string;
  type: string;
  bunnyVideoId: string | null;
  notesS3Key: string | null;
  isFreePreview: boolean;
  archivedAt: Date | null;
  durationSec: number | null;
  visibleScope: string;
  block: {
    id: string;
    title: string;
    course: {
      id: string;
      title: string;
      courseCode: string;
    };
  };
  _count: {
    progress: number;
  };
};

type Props = {
  materials: Material[];
  courses: { id: string; title: string; courseCode: string }[];
  selectedCourseId: string | null;
  searchQuery: string;
  statusFilter: string;
  typeFilter: string;
  archivedCount: number;
  canUpload: boolean;
  canArchive: boolean;
  userId: string;
};

export default function MaterialsView({
  materials,
  courses,
  selectedCourseId,
  searchQuery,
  statusFilter,
  typeFilter,
  archivedCount,
  canUpload,
  canArchive,
  userId,
}: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState(searchQuery);
  const [previewMaterial, setPreviewMaterial] = useState<Material | null>(null);
  const [editingMaterial, setEditingMaterial] = useState<Material | null>(null);
  const [deletingMaterial, setDeletingMaterial] = useState<Material | null>(null);

  const [editForm, setEditForm] = useState({
    title: "",
    isFreePreview: false,
  });

  const handleFilterChange = (key: string, value: string) => {
    const params = new URLSearchParams();
    if (selectedCourseId) params.set("courseId", selectedCourseId);
    if (search && key !== "search") params.set("search", search);
    if (statusFilter && key !== "status") params.set("status", statusFilter);
    if (typeFilter && key !== "type") params.set("type", typeFilter);
    
    if (value) params.set(key, value);
    
    router.push(`/principal/materials?${params.toString()}`);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    handleFilterChange("search", search);
  };

  const handleEditClick = (material: Material) => {
    setEditingMaterial(material);
    setEditForm({
      title: material.title,
      isFreePreview: material.isFreePreview,
    });
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingMaterial) return;

    setLoading(true);
    try {
      const response = await fetch(`/api/principal/materials/${editingMaterial.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editForm),
      });

      if (!response.ok) throw new Error("Failed to update material");

      router.refresh();
      setEditingMaterial(null);
    } catch (error) {
      console.error(error);
      alert("Failed to update material");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteClick = (material: Material) => {
    setDeletingMaterial(material);
  };

  const handleDeleteConfirm = async () => {
    if (!deletingMaterial) return;

    setLoading(true);
    try {
      const response = await fetch(`/api/principal/materials/${deletingMaterial.id}`, {
        method: "DELETE",
      });

      if (!response.ok) throw new Error("Failed to delete material");

      router.refresh();
      setDeletingMaterial(null);
    } catch (error) {
      console.error(error);
      alert("Failed to delete material");
    } finally {
      setLoading(false);
    }
  };

  const handleArchive = async (materialId: string, archive: boolean) => {
    const action = archive ? "archive" : "restore";
    const reason = prompt(`Reason for ${action} (required):`);
    
    if (!reason || reason.trim().length < 10) {
      alert("Reason must be at least 10 characters");
      return;
    }

    if (!confirm(`${archive ? "Archive" : "Restore"} this material?`)) {
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`/api/principal/materials/${materialId}/${action}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reason }),
      });

      if (!response.ok) throw new Error(`Failed to ${action} material`);

      router.refresh();
    } catch (error) {
      console.error(error);
      alert(`Failed to ${action} material`);
    } finally {
      setLoading(false);
    }
  };

  const formatDuration = (seconds: number | null) => {
    if (!seconds) return null;
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  return (
    <div className="max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-6 flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold">Learning Materials</h1>
          <p className="text-sm text-gray-500 mt-1">
            Manage all course materials across programmes
          </p>
        </div>
        {canUpload && (
          <Link href="/principal/materials/upload" className="btn-primary no-underline">
            + Upload Material
          </Link>
        )}
      </div>

      {/* Filters */}
      <div className="card mb-6">
        <div className="space-y-4">
          {/* Search */}
          <form onSubmit={handleSearch} className="flex gap-2">
            <input
              type="text"
              placeholder="Search materials..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="input flex-1"
            />
            <button type="submit" className="btn-primary">
              Search
            </button>
            {search && (
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  handleFilterChange("search", "");
                }}
                className="btn-secondary"
              >
                Clear
              </button>
            )}
          </form>

          {/* Filter row */}
          <div className="flex gap-3 flex-wrap">
            <div>
              <label className="text-xs text-gray-500 mb-1 block">Course</label>
              <select
                value={selectedCourseId || ""}
                onChange={(e) => handleFilterChange("courseId", e.target.value)}
                className="input text-sm"
              >
                <option value="">All Courses</option>
                {courses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.courseCode} - {c.title}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs text-gray-500 mb-1 block">Type</label>
              <select
                value={typeFilter}
                onChange={(e) => handleFilterChange("type", e.target.value)}
                className="input text-sm"
              >
                <option value="">All Types</option>
                <option value="VIDEO">Video</option>
                <option value="NOTES">Notes/PDF</option>
                <option value="QUIZ">Quiz</option>
              </select>
            </div>

            <div>
              <label className="text-xs text-gray-500 mb-1 block">Status</label>
              <select
                value={statusFilter}
                onChange={(e) => handleFilterChange("status", e.target.value)}
                className="input text-sm"
              >
                <option value="active">Active ({materials.length})</option>
                <option value="archived">Archived ({archivedCount})</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Results - Card Grid */}
      {materials.length === 0 ? (
        <div className="card text-center py-16">
          <p className="text-3xl mb-3">📖</p>
          <p className="text-gray-500 text-sm">
            {search
              ? `No materials found for "${search}"`
              : statusFilter === "archived"
              ? "No archived materials"
              : "No materials found"}
          </p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {materials.map((material) => (
            <div
              key={material.id}
              className="card hover:shadow-lg transition-shadow flex flex-col"
            >
              {/* Icon and type */}
              <div className="flex items-start justify-between mb-3">
                <div className="text-4xl">{LESSON_ICON[material.type] ?? "📄"}</div>
                <div className="flex flex-col items-end gap-1">
                  <span className="text-xs font-medium text-gray-500 dark:text-gray-400">
                    {material.type}
                  </span>
                  {material.isFreePreview && (
                    <span className="badge badge-info text-xs">Preview</span>
                  )}
                  {material.archivedAt && (
                    <span className="badge badge-secondary text-xs">Archived</span>
                  )}
                </div>
              </div>

              {/* Title */}
              <h3 className="font-semibold text-sm mb-2 line-clamp-2 flex-grow">
                {material.title}
              </h3>

              {/* Course info */}
              <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">
                {material.block.course.courseCode}
              </p>
              <p className="text-xs text-gray-600 dark:text-gray-400 mb-3 line-clamp-1">
                {material.block.title}
              </p>

              {/* Stats */}
              <div className="flex items-center gap-3 text-xs text-gray-500 mb-3 pb-3 border-t border-border pt-3">
                {material.durationSec && (
                  <div className="flex items-center gap-1">
                    <span>⏱️</span>
                    <span>{formatDuration(material.durationSec)}</span>
                  </div>
                )}
                {material._count.progress > 0 && (
                  <div className="flex items-center gap-1">
                    <span>👥</span>
                    <span>{material._count.progress}</span>
                  </div>
                )}
              </div>

              {/* Actions */}
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => setPreviewMaterial(material)}
                  className="btn-secondary text-xs"
                  title="Preview"
                >
                  👁️ View
                </button>
                <button
                  onClick={() => handleEditClick(material)}
                  className="btn-secondary text-xs"
                  title="Edit"
                >
                  ✏️ Edit
                </button>
                {canArchive && !material.archivedAt && (
                  <button
                    onClick={() => handleArchive(material.id, true)}
                    disabled={loading}
                    className="btn-secondary text-xs"
                    title="Archive"
                  >
                    🗃️ Archive
                  </button>
                )}
                {canArchive && material.archivedAt && (
                  <button
                    onClick={() => handleArchive(material.id, false)}
                    disabled={loading}
                    className="btn-secondary text-xs"
                    title="Restore"
                  >
                    ↩️ Restore
                  </button>
                )}
                <button
                  onClick={() => handleDeleteClick(material)}
                  className="btn-danger text-xs"
                  title="Delete"
                >
                  🗑️ Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Edit Modal */}
      {editingMaterial && (
        <div
          className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50"
          onClick={() => setEditingMaterial(null)}
        >
          <div
            className="card w-full max-w-lg"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold">Edit Material</h2>
              <button
                onClick={() => setEditingMaterial(null)}
                className="btn-ghost text-lg"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleEditSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">
                  Title <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={editForm.title}
                  onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
                  className="input w-full"
                />
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="isFreePreview"
                  checked={editForm.isFreePreview}
                  onChange={(e) =>
                    setEditForm({ ...editForm, isFreePreview: e.target.checked })
                  }
                  className="w-4 h-4"
                />
                <label htmlFor="isFreePreview" className="text-sm font-medium">
                  Free Preview (visible to non-enrolled students)
                </label>
              </div>

              <div className="flex gap-3 justify-end pt-2">
                <button
                  type="button"
                  onClick={() => setEditingMaterial(null)}
                  className="btn-ghost"
                  disabled={loading}
                >
                  Cancel
                </button>
                <button type="submit" className="btn-primary" disabled={loading}>
                  {loading ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deletingMaterial && (
        <div
          className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50"
          onClick={() => setDeletingMaterial(null)}
        >
          <div
            className="card w-full max-w-md"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold">Delete Material</h2>
              <button
                onClick={() => setDeletingMaterial(null)}
                className="btn-ghost text-lg"
              >
                ×
              </button>
            </div>

            <p className="text-sm text-gray-700 dark:text-gray-300 mb-4">
              Are you sure you want to delete <strong>{deletingMaterial.title}</strong>?
            </p>

            <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 p-3 rounded-lg mb-4">
              <p className="text-sm text-red-700 dark:text-red-300">
                <strong>⚠️ Warning:</strong> This action cannot be undone. The material will be
                permanently deleted.
              </p>
            </div>

            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setDeletingMaterial(null)}
                className="btn-ghost"
                disabled={loading}
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteConfirm}
                className="btn-danger"
                disabled={loading}
              >
                {loading ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Preview Modal */}
      {previewMaterial && (
        <div
          className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50"
          onClick={() => setPreviewMaterial(null)}
        >
          <div
            className="bg-white dark:bg-gray-800 rounded-lg max-w-4xl w-full max-h-[90vh] overflow-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h2 className="text-xl font-bold">{previewMaterial.title}</h2>
                  <p className="text-sm text-gray-500 mt-1">
                    {previewMaterial.block.course.courseCode} - {previewMaterial.block.title}
                  </p>
                </div>
                <button
                  onClick={() => setPreviewMaterial(null)}
                  className="text-2xl text-gray-400 hover:text-gray-600"
                >
                  ×
                </button>
              </div>

              <div className="bg-gray-50 dark:bg-gray-900 rounded-lg p-8 text-center">
                {previewMaterial.type === "VIDEO" && previewMaterial.bunnyVideoId ? (
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                      🎥 Video ID: {previewMaterial.bunnyVideoId}
                    </p>
                    <p className="text-xs text-gray-500">
                      Protected video player would be embedded here (Bunny Stream)
                    </p>
                  </div>
                ) : previewMaterial.type === "NOTES" && previewMaterial.notesS3Key ? (
                  <div>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                      📄 Document: {previewMaterial.notesS3Key.split("/").pop()}
                    </p>
                    <p className="text-xs text-gray-500">
                      Protected document viewer would be embedded here (S3 presigned URL)
                    </p>
                  </div>
                ) : (
                  <div>
                    <p className="text-gray-500">No preview available for this material type</p>
                  </div>
                )}
              </div>

              <div className="mt-4 p-4 bg-blue-50 dark:bg-blue-950 rounded-lg text-sm">
                <p className="font-medium text-blue-800 dark:text-blue-200 mb-2">
                  🔒 Protected Content
                </p>
                <p className="text-xs text-blue-700 dark:text-blue-300">
                  Students can only view/stream materials within the platform. No downloads allowed.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
