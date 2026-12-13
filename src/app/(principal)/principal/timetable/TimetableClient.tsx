"use client";

// Timetable management for Principal dashboard
import { useState } from "react";
import { useRouter } from "next/navigation";
import { format, addDays } from "date-fns";

interface Course {
  id: string;
  title: string;
  courseCode: string | null;
}

interface Block {
  id: string;
  title: string;
}

interface Instructor {
  id: string;
  name: string;
}

interface LiveClass {
  id: string;
  title: string;
  scheduledAt: Date;
  durationMin: number;
  venue: string | null;
  status: string;
  course: { id: string; title: string };
  block: { id: string; title: string } | null;
  tutor: { id: string; name: string };
  joinUrl: string;
  cancelReason: string | null;
  _count: { attendance: number };
}

interface Conflict {
  type: "instructor" | "venue";
  message: string;
  existingClass: {
    id: string;
    title: string;
    scheduledAt: Date;
    durationMin: number;
  };
}

interface Props {
  classes: LiveClass[];
  courses: Course[];
  blocks: { [courseId: string]: Block[] };
  instructors: Instructor[];
  canEdit: boolean;
}

export default function TimetableClient({
  classes,
  courses,
  blocks,
  instructors,
  canEdit,
}: Props) {
  const router = useRouter();
  const [view, setView] = useState<"week" | "list">("week");
  const [showDialog, setShowDialog] = useState(false);
  const [editingClass, setEditingClass] = useState<LiveClass | null>(null);
  const [showCancelDialog, setShowCancelDialog] = useState(false);
  const [cancelingClass, setCancelingClass] = useState<LiveClass | null>(null);
  const [conflicts, setConflicts] = useState<Conflict[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    courseId: "",
    blockId: "",
    tutorId: "",
    title: "",
    description: "",
    scheduledAt: "",
    durationMin: 60,
    venue: "Online",
    joinUrl: "",
  });

  const handleCreate = () => {
    setFormData({
      courseId: "",
      blockId: "",
      tutorId: "",
      title: "",
      description: "",
      scheduledAt: "",
      durationMin: 60,
      venue: "Online",
      joinUrl: "",
    });
    setEditingClass(null);
    setConflicts([]);
    setShowDialog(true);
  };

  const handleEdit = (liveClass: LiveClass) => {
    setFormData({
      courseId: liveClass.course.id,
      blockId: liveClass.block?.id || "",
      tutorId: liveClass.tutor.id,
      title: liveClass.title,
      description: "",
      scheduledAt: new Date(liveClass.scheduledAt).toISOString().slice(0, 16),
      durationMin: liveClass.durationMin,
      venue: liveClass.venue || "Online",
      joinUrl: liveClass.joinUrl,
    });
    setEditingClass(liveClass);
    setConflicts([]);
    setShowDialog(true);
  };

  const checkConflicts = async () => {
    if (!formData.scheduledAt || !formData.tutorId) return;

    try {
      const res = await fetch("/api/principal/timetable/conflicts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          scheduledAt: formData.scheduledAt,
          durationMin: formData.durationMin,
          tutorId: formData.tutorId,
          venue: formData.venue,
          excludeClassId: editingClass?.id,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        setConflicts(data.conflicts || []);
      }
    } catch (err) {
      console.error("Failed to check conflicts:", err);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/principal/timetable", {
        method: editingClass ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          id: editingClass?.id,
        }),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Failed to save class");
      }

      router.refresh();
      setShowDialog(false);
      setEditingClass(null);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = (liveClass: LiveClass) => {
    setCancelingClass(liveClass);
    setShowCancelDialog(true);
  };

  const confirmCancel = async (reason: string) => {
    if (!cancelingClass || !reason.trim()) return;

    setLoading(true);
    try {
      const res = await fetch("/api/principal/timetable", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: cancelingClass.id,
          cancelReason: reason,
        }),
      });

      if (!res.ok) throw new Error("Failed to cancel class");

      router.refresh();
      setShowCancelDialog(false);
      setCancelingClass(null);
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  const handleReschedule = (liveClass: LiveClass) => {
    setFormData({
      courseId: liveClass.course.id,
      blockId: liveClass.block?.id || "",
      tutorId: liveClass.tutor.id,
      title: liveClass.title,
      description: "",
      scheduledAt: "", // User needs to pick new time
      durationMin: liveClass.durationMin,
      venue: liveClass.venue || "Online",
      joinUrl: liveClass.joinUrl,
    });
    setEditingClass(liveClass);
    setConflicts([]);
    setShowDialog(true);
  };

  // Group classes by date for week view
  const groupByDate = (classList: LiveClass[]) => {
    const groups: { [key: string]: LiveClass[] } = {};
    classList.forEach((c) => {
      const date = format(new Date(c.scheduledAt), "yyyy-MM-dd");
      if (!groups[date]) groups[date] = [];
      groups[date].push(c);
    });
    return groups;
  };

  const grouped = groupByDate(classes);
  const dates = Object.keys(grouped).sort();

  const courseBlocks = formData.courseId ? blocks[formData.courseId] || [] : [];

  return (
    <div className="max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-start justify-between gap-4 flex-wrap mb-4">
          <div>
            <h1 className="text-3xl font-bold mb-2">Class Timetable</h1>
            <p className="text-gray-600 dark:text-gray-400">
              Schedule and manage live classes for all courses
            </p>
          </div>
          {canEdit && (
            <button onClick={handleCreate} className="btn-primary">
              <span className="text-lg mr-2">+</span>
              Schedule New Class
            </button>
          )}
        </div>

        {/* View Toggle */}
        <div className="flex items-center gap-3">
          <span className="text-sm font-medium text-gray-600 dark:text-gray-400">View:</span>
          <div className="inline-flex rounded-lg border border-gray-300 dark:border-gray-600 overflow-hidden">
            <button
              onClick={() => setView("week")}
              className={`px-4 py-2 text-sm font-medium transition-colors ${
                view === "week"
                  ? "bg-primary text-white"
                  : "bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700"
              }`}
            >
              📅 Calendar View
            </button>
            <button
              onClick={() => setView("list")}
              className={`px-4 py-2 text-sm font-medium transition-colors border-l border-gray-300 dark:border-gray-600 ${
                view === "list"
                  ? "bg-primary text-white"
                  : "bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700"
              }`}
            >
              📋 List View
            </button>
          </div>
        </div>
      </div>

      {/* Empty State */}
      {classes.length === 0 ? (
        <div className="card text-center py-20">
          <div className="max-w-md mx-auto">
            <div className="text-6xl mb-4">📅</div>
            <h3 className="text-xl font-semibold mb-2">No Classes Scheduled</h3>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              Get started by scheduling your first live class
            </p>
            {canEdit && (
              <button onClick={handleCreate} className="btn-primary btn-lg">
                <span className="text-lg mr-2">+</span>
                Schedule First Class
              </button>
            )}
          </div>
        </div>
      ) : view === "list" ? (
        /* List View */
        /* List View */
        <div className="space-y-4">
          {classes.map((liveClass) => {
            const isPast = new Date(liveClass.scheduledAt) < new Date();
            const isToday =
              format(new Date(liveClass.scheduledAt), "yyyy-MM-dd") ===
              format(new Date(), "yyyy-MM-dd");

            return (
              <div
                key={liveClass.id}
                className={`card hover:shadow-lg transition-all ${
                  isToday ? "border-l-4 border-l-primary" : ""
                }`}
              >
                <div className="flex items-start justify-between gap-6">
                  {/* Left: Time & Status */}
                  <div className="flex-shrink-0 text-center min-w-[120px]">
                    <div className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-1">
                      {format(new Date(liveClass.scheduledAt), "EEE, MMM d")}
                    </div>
                    <div className="text-2xl font-bold text-gray-900 dark:text-white mb-1">
                      {format(new Date(liveClass.scheduledAt), "h:mm")}
                    </div>
                    <div className="text-sm text-gray-600 dark:text-gray-400">
                      {format(new Date(liveClass.scheduledAt), "a")}
                    </div>
                    <div className="mt-3">
                      <span
                        className={`inline-flex px-3 py-1 text-xs font-semibold rounded-full ${
                          liveClass.status === "SCHEDULED"
                            ? "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300"
                            : liveClass.status === "LIVE"
                              ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300"
                              : liveClass.status === "COMPLETED"
                                ? "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300"
                                : "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300"
                        }`}
                      >
                        {liveClass.status}
                      </span>
                    </div>
                  </div>

                  {/* Middle: Class Details */}
                  <div className="flex-1 min-w-0">
                    <h3 className="text-lg font-semibold mb-2 text-gray-900 dark:text-white">
                      {liveClass.title}
                    </h3>

                    <div className="space-y-2 text-sm">
                      <div className="flex items-center gap-2 text-gray-700 dark:text-gray-300">
                        <span className="font-medium">📚 Course:</span>
                        <span>{liveClass.course.title}</span>
                        {liveClass.block && (
                          <>
                            <span className="text-gray-400">•</span>
                            <span className="text-gray-600 dark:text-gray-400">
                              {liveClass.block.title}
                            </span>
                          </>
                        )}
                      </div>

                      <div className="flex items-center gap-2 text-gray-700 dark:text-gray-300">
                        <span className="font-medium">👨 Instructor:</span>
                        <span>{liveClass.tutor.name}</span>
                      </div>

                      <div className="flex items-center gap-4 text-gray-600 dark:text-gray-400">
                        <div className="flex items-center gap-1">
                          <span>⏱️</span>
                          <span>{liveClass.durationMin} minutes</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <span>📍</span>
                          <span>{liveClass.venue || "Online"}</span>
                        </div>
                        {liveClass._count.attendance > 0 && (
                          <div className="flex items-center gap-1">
                            <span>👥</span>
                            <span>{liveClass._count.attendance} registered</span>
                          </div>
                        )}
                      </div>

                      {liveClass.cancelReason && (
                        <div className="mt-3 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
                          <p className="text-sm font-medium text-red-800 dark:text-red-300">
                            ❌ Cancelled: {liveClass.cancelReason}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Right: Actions */}
                  {canEdit && liveClass.status === "SCHEDULED" && !liveClass.cancelReason && (
                    <div className="flex flex-col gap-2 flex-shrink-0">
                      <button
                        onClick={() => handleEdit(liveClass)}
                        className="btn-secondary text-sm px-4"
                        title="Edit class details"
                      >
                        ✏️ Edit
                      </button>
                      <button
                        onClick={() => handleReschedule(liveClass)}
                        className="btn-secondary text-sm px-4"
                        title="Change schedule"
                      >
                        🔄 Reschedule
                      </button>
                      <button
                        onClick={() => handleCancel(liveClass)}
                        className="btn-danger text-sm px-4"
                        title="Cancel this class"
                      >
                        🗑️ Cancel
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* Calendar/Week View */
        <div className="space-y-8">
          {dates.map((date) => {
            const isToday = date === format(new Date(), "yyyy-MM-dd");
            const isPast = new Date(date) < new Date(new Date().setHours(0, 0, 0, 0));

            return (
              <div key={date} className={`${isPast ? "opacity-60" : ""}`}>
                {/* Date Header */}
                <div
                  className={`flex items-center gap-3 mb-4 pb-3 border-b-2 ${
                    isToday
                      ? "border-primary"
                      : "border-gray-200 dark:border-gray-700"
                  }`}
                >
                  <div
                    className={`text-3xl font-bold ${
                      isToday ? "text-primary" : "text-gray-900 dark:text-white"
                    }`}
                  >
                    {format(new Date(date), "d")}
                  </div>
                  <div>
                    <div
                      className={`text-lg font-semibold ${
                        isToday ? "text-primary" : "text-gray-900 dark:text-white"
                      }`}
                    >
                      {format(new Date(date), "EEEE")}
                    </div>
                    <div className="text-sm text-gray-600 dark:text-gray-400">
                      {format(new Date(date), "MMMM yyyy")}
                      {isToday && (
                        <span className="ml-2 px-2 py-0.5 bg-primary text-white text-xs font-semibold rounded-full">
                          Today
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Classes for this date */}
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {grouped[date]
                    .sort(
                      (a, b) =>
                        new Date(a.scheduledAt).getTime() - new Date(b.scheduledAt).getTime(),
                    )
                    .map((liveClass) => (
                      <div
                        key={liveClass.id}
                        className="card hover:shadow-lg transition-all group border-l-4 border-l-primary"
                      >
                        {/* Time Badge */}
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex items-center gap-2">
                            <div className="bg-primary/10 dark:bg-primary/20 px-3 py-1 rounded-lg">
                              <div className="text-lg font-bold text-primary">
                                {format(new Date(liveClass.scheduledAt), "h:mm a")}
                              </div>
                            </div>
                            <div className="text-xs text-gray-600 dark:text-gray-400">
                              <div>{liveClass.durationMin} min</div>
                            </div>
                          </div>

                          {/* Status Badge */}
                          <span
                            className={`text-xs px-2 py-1 rounded-full font-medium ${
                              liveClass.status === "SCHEDULED"
                                ? "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300"
                                : liveClass.status === "LIVE"
                                  ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300"
                                  : liveClass.status === "COMPLETED"
                                    ? "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300"
                                    : "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300"
                            }`}
                          >
                            {liveClass.status}
                          </span>
                        </div>

                        {/* Class Info */}
                        <h3 className="font-semibold text-base mb-2 text-gray-900 dark:text-white line-clamp-2">
                          {liveClass.title}
                        </h3>

                        <div className="space-y-1.5 text-sm text-gray-600 dark:text-gray-400 mb-4">
                          <div className="flex items-center gap-1.5">
                            <span>📚</span>
                            <span className="line-clamp-1">{liveClass.course.title}</span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <span>👨</span>
                            <span className="line-clamp-1">{liveClass.tutor.name}</span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <span>📍</span>
                            <span>{liveClass.venue || "Online"}</span>
                          </div>
                          {liveClass._count.attendance > 0 && (
                            <div className="flex items-center gap-1.5 text-primary font-medium">
                              <span>👥</span>
                              <span>{liveClass._count.attendance} registered</span>
                            </div>
                          )}
                        </div>

                        {/* Actions */}
                        {canEdit && liveClass.status === "SCHEDULED" && !liveClass.cancelReason && (
                          <div className="flex gap-2 pt-3 border-t border-gray-200 dark:border-gray-700">
                            <button
                              onClick={() => handleEdit(liveClass)}
                              className="flex-1 btn-secondary text-xs py-2"
                              title="Edit"
                            >
                              ✏️
                            </button>
                            <button
                              onClick={() => handleReschedule(liveClass)}
                              className="flex-1 btn-secondary text-xs py-2"
                              title="Reschedule"
                            >
                              🔄
                            </button>
                            <button
                              onClick={() => handleCancel(liveClass)}
                              className="flex-1 btn-danger text-xs py-2"
                              title="Cancel"
                            >
                              🗑️
                            </button>
                          </div>
                        )}

                        {liveClass.cancelReason && (
                          <div className="mt-3 p-2 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded text-xs text-red-700 dark:text-red-300">
                            ❌ {liveClass.cancelReason}
                          </div>
                        )}
                      </div>
                    ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create/Edit Dialog */}
      {showDialog && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-6 py-4 flex items-center justify-between">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                {editingClass ? "✏️ Edit Class" : "➕ Schedule New Class"}
              </h2>
              <button
                onClick={() => {
                  setShowDialog(false);
                  setEditingClass(null);
                  setConflicts([]);
                }}
                className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 text-2xl"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-5">
              {error && (
                <div className="bg-red-50 dark:bg-red-900/20 border-l-4 border-red-500 p-4 rounded">
                  <p className="text-sm font-medium text-red-800 dark:text-red-300">{error}</p>
                </div>
              )}

                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                    Course <span className="text-red-500">*</span>
                  </label>
                  <select
                    className="input w-full"
                    value={formData.courseId}
                    onChange={(e) => {
                      setFormData({ ...formData, courseId: e.target.value, blockId: "" });
                      setConflicts([]);
                    }}
                    required
                  >
                    <option value="">Select course...</option>
                    {courses.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.courseCode ? `${c.courseCode} - ` : ""}{c.title}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                    Block <span className="text-gray-500 text-xs">(Optional)</span>
                  </label>
                  <select
                    className="input w-full"
                    value={formData.blockId}
                    onChange={(e) => setFormData({ ...formData, blockId: e.target.value })}
                  >
                    <option value="">Select block...</option>
                    {courseBlocks.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.title}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                    Instructor <span className="text-red-500">*</span>
                  </label>
                  <select
                    className="input w-full"
                    value={formData.tutorId}
                    onChange={(e) => {
                      setFormData({ ...formData, tutorId: e.target.value });
                      setConflicts([]);
                    }}
                    onBlur={checkConflicts}
                    required
                  >
                    <option value="">Select instructor...</option>
                    {instructors.map((i) => (
                      <option key={i.id} value={i.id}>
                        {i.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                    Class Title <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    className="input w-full"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    placeholder="e.g., Introduction to Home Care"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                    Scheduled Date & Time <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="datetime-local"
                    className="input w-full"
                    value={formData.scheduledAt}
                    onChange={(e) => {
                      setFormData({ ...formData, scheduledAt: e.target.value });
                      setConflicts([]);
                    }}
                    onBlur={checkConflicts}
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                      Duration (minutes) <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="number"
                      className="input w-full"
                      value={formData.durationMin}
                      onChange={(e) => {
                        setFormData({ ...formData, durationMin: parseInt(e.target.value) });
                        setConflicts([]);
                      }}
                      onBlur={checkConflicts}
                      min="15"
                      max="480"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                      Venue
                    </label>
                    <input
                      type="text"
                      className="input w-full"
                      value={formData.venue}
                      onChange={(e) => {
                        setFormData({ ...formData, venue: e.target.value });
                        setConflicts([]);
                      }}
                      onBlur={checkConflicts}
                      placeholder="Online"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                    Meeting Link <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="url"
                    className="input w-full"
                    value={formData.joinUrl}
                    onChange={(e) => setFormData({ ...formData, joinUrl: e.target.value })}
                    placeholder="https://meet.google.com/..."
                    required
                  />
                </div>

                {conflicts.length > 0 && (
                  <div className="bg-yellow-50 dark:bg-yellow-900/20 border-l-4 border-yellow-500 p-4 rounded">
                    <div>
                      <h3 className="font-semibold text-yellow-800 dark:text-yellow-300 mb-2 flex items-center gap-2">
                        <span>⚠️</span>
                        <span>Scheduling Conflicts Detected</span>
                      </h3>
                      <ul className="text-sm space-y-1 text-yellow-700 dark:text-yellow-400 ml-6 list-disc">
                        {conflicts.map((c, i) => (
                          <li key={i}>
                            <strong>{c.type === "instructor" ? "Instructor" : "Venue"}:</strong>{" "}
                            {c.message}
                          </li>
                        ))}
                      </ul>
                      <p className="text-xs mt-2 text-yellow-600 dark:text-yellow-500">
                        You can still schedule this class, but conflicts should be resolved.
                      </p>
                    </div>
                  </div>
                )}

                <div className="flex gap-3 justify-end pt-4 border-t border-gray-200 dark:border-gray-700">
                  <button
                    type="button"
                    onClick={() => {
                      setShowDialog(false);
                      setEditingClass(null);
                      setConflicts([]);
                    }}
                    className="btn-secondary px-6"
                    disabled={loading}
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn-primary px-6" disabled={loading}>
                    {loading
                      ? "Saving..."
                      : editingClass
                        ? "✓ Update Class"
                        : "✓ Schedule Class"}
                  </button>
                </div>
              </form>
            </div>
          </div>
      )}

      {/* Cancel Dialog */}
      {showCancelDialog && cancelingClass && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl max-w-md w-full">
            <div className="p-6">
              <h2 className="text-2xl font-bold mb-4 text-gray-900 dark:text-white">
                🗑️ Cancel Class
              </h2>
              <p className="text-sm text-gray-700 dark:text-gray-300 mb-4">
                Are you sure you want to cancel <strong>"{cancelingClass.title}"</strong>?
              </p>
              <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-3 mb-4">
                <p className="text-sm text-yellow-800 dark:text-yellow-300">
                  ⚠️ Students and the instructor will be notified about this cancellation.
                </p>
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const form = e.currentTarget;
                  const reason = (form.elements.namedItem("reason") as HTMLTextAreaElement).value;
                  confirmCancel(reason);
                }}
              >
                <div className="mb-4">
                  <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                    Cancellation Reason <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    name="reason"
                    className="input w-full"
                    rows={4}
                    placeholder="Explain why this class is being cancelled..."
                    required
                    minLength={10}
                  />
                </div>
                <div className="flex gap-3 justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      setShowCancelDialog(false);
                      setCancelingClass(null);
                    }}
                    className="btn-secondary px-6"
                    disabled={loading}
                  >
                    Keep Class
                  </button>
                  <button type="submit" className="btn-danger px-6" disabled={loading}>
                    {loading ? "Cancelling..." : "Cancel Class"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
