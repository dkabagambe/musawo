"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

interface Course {
  id: string;
  title: string;
  courseCode: string | null;
}

interface Intake {
  id: string;
  label: string;
  startDate: Date;
  endDate: Date;
  seats: number;
  isOpen: boolean;
  course: { id: string; title: string; courseCode: string | null };
  _count: { enrolments: number; applications: number };
}

interface Props {
  intakes: Intake[];
  courses: Course[];
  canEdit: boolean;
}

export default function SemestersClient({ intakes, courses, canEdit }: Props) {
  const router = useRouter();
  const [showDialog, setShowDialog] = useState(false);
  const [editingIntake, setEditingIntake] = useState<Intake | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    courseId: "",
    label: "",
    seats: 50,
    isOpen: true,
  });

  const handleCreate = () => {
    setFormData({
      courseId: "",
      label: "",
      seats: 50,
      isOpen: true,
    });
    setEditingIntake(null);
    setShowDialog(true);
  };

  const handleEdit = (intake: Intake) => {
    setFormData({
      courseId: intake.course.id,
      label: intake.label,
      seats: intake.seats,
      isOpen: intake.isOpen,
    });
    setEditingIntake(intake);
    setShowDialog(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/principal/intakes", {
        method: editingIntake ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          id: editingIntake?.id,
        }),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Failed to save intake");
      }

      router.refresh();
      setShowDialog(false);
      setEditingIntake(null);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  // Group intakes by label to show unique intake periods
  const uniqueIntakes = Array.from(
    new Map(intakes.map(intake => [intake.label, intake])).values()
  );

  return (
  return (
    <div className="max-w-[1200px] mx-auto px-8 py-6">
      <div className="flex items-start justify-between gap-4 flex-wrap mb-6">
        <div>
          <h1 className="page-title">Academic Intakes</h1>
          <p className="subtitle">
            Musawo Training Center has 3 intake periods per year
          </p>
        </div>
        {canEdit && (
          <button onClick={handleCreate} className="btn-primary">
            + Create Intake
          </button>
        )}
      </div>

      {uniqueIntakes.length === 0 ? (
        <div className="card text-center py-16">
          <p className="text-5xl mb-3" aria-hidden="true">📅</p>
          <p className="text-gray-500 dark:text-gray-400">No intakes configured yet.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {uniqueIntakes.map((intake) => {
            const now = new Date();
            const startDate = new Date(intake.startDate);
            const endDate = new Date(intake.endDate);
            const isActive = intake.isOpen && startDate <= now && endDate >= now;

            return (
              <div
                key={intake.id}
                className="card hover:shadow-md transition-shadow"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="text-3xl" aria-hidden="true">📅</div>
                    <div>
                      <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100">
                        {intake.label}
                      </h3>
                      <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                        {intake.isOpen ? (
                          isActive ? (
                            <span className="text-green-600 dark:text-green-500 font-medium">
                              ✓ Currently Open
                            </span>
                          ) : (
                            <span className="text-blue-600 dark:text-blue-500 font-medium">
                              Open for Applications
                            </span>
                          )
                        ) : (
                          <span className="text-gray-500 dark:text-gray-400">Closed</span>
                        )}
                      </p>
                    </div>
                  </div>

                  {canEdit && (
                    <button
                      onClick={() => handleEdit(intake)}
                      className="btn-ghost text-sm"
                    >
                      ✏ Edit
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div className="mt-6 card bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800">
        <p className="text-sm text-blue-900 dark:text-blue-200">
          <strong>ℹ About Intakes:</strong>
        </p>
        <p className="text-sm text-blue-800 dark:text-blue-300 mt-2">
          Musawo Training Center (MTC) operates three intake periods annually:
        </p>
        <ul className="text-sm text-blue-800 dark:text-blue-300 mt-2 ml-6 space-y-1">
          <li><strong>November Intake</strong> - Primary intake period</li>
          <li><strong>March Intake</strong> - Mid-year intake</li>
          <li><strong>August Intake</strong> - Secondary intake period</li>
        </ul>
      </div>

      {showDialog && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="card w-full max-w-2xl">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold">
                {editingIntake ? "Edit Intake" : "Create Intake"}
              </h2>
              <button onClick={() => setShowDialog(false)} className="btn-ghost text-lg">
                ×
              </button>
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-4 text-sm">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">
                  Programme <span className="text-red-500">*</span>
                </label>
                <select
                  required
                  value={formData.courseId}
                  onChange={(e) => setFormData({ ...formData, courseId: e.target.value })}
                  className="input w-full"
                  disabled={!!editingIntake}
                >
                  <option value="">Select programme...</option>
                  {courses.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.title} {c.courseCode ? `(${c.courseCode})` : ""}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">
                  Intake Label <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={formData.label}
                  onChange={(e) => setFormData({ ...formData, label: e.target.value })}
                  className="input w-full"
                  placeholder="November 2026"
                />
                <p className="text-xs text-gray-500 mt-1">
                  ℹ️ Official intakes: <strong>November, March, August</strong>
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">
                  Available Seats <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  required
                  min={1}
                  max={500}
                  value={formData.seats}
                  onChange={(e) =>
                    setFormData({ ...formData, seats: parseInt(e.target.value) })
                  }
                  className="input w-full"
                />
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="isOpen"
                  checked={formData.isOpen}
                  onChange={(e) => setFormData({ ...formData, isOpen: e.target.checked })}
                  className="w-4 h-4"
                />
                <label htmlFor="isOpen" className="text-sm font-medium">
                  Open for applications
                </label>
              </div>

              <div className="flex gap-3 justify-end pt-2">
                <button
                  type="button"
                  onClick={() => setShowDialog(false)}
                  className="btn-ghost"
                  disabled={loading}
                >
                  Cancel
                </button>
                <button type="submit" className="btn-primary" disabled={loading}>
                  {loading ? "Saving..." : editingIntake ? "Update" : "Create"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
