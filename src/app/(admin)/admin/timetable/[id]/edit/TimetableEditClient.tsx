"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Calendar, Clock, Users, MapPin, Trash2 } from "lucide-react";
import Link from "next/link";

type Course = {
  id: string;
  title: string;
  courseCode: string;
  blocks: Array<{
    id: string;
    title: string;
    order: number;
  }>;
};

type Instructor = {
  id: string;
  name: string;
  email: string | null;
};

type LiveClass = {
  id: string;
  title: string;
  scheduledAt: Date;
  durationMinutes: number | null;
  venue: string | null;
  meetLink: string | null;
  maxStudents: number | null;
  status: string;
  course: Course;
  block: {
    id: string;
    title: string;
    order: number;
  } | null;
  tutor: {
    id: string;
    name: string;
  };
};

interface Props {
  liveClass: LiveClass;
  courses: Course[];
  instructors: Instructor[];
}

export default function TimetableEditClient({
  liveClass,
  courses,
  instructors,
}: Props) {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [error, setError] = useState("");

  const scheduledDate = new Date(liveClass.scheduledAt);
  const [courseId, setCourseId] = useState(liveClass.course.id);
  const [blockId, setBlockId] = useState(liveClass.block?.id || "");
  const [title, setTitle] = useState(liveClass.title);
  const [instructorId, setInstructorId] = useState(liveClass.tutor.id);
  const [scheduledDateStr, setScheduledDateStr] = useState(
    scheduledDate.toISOString().split("T")[0]
  );
  const [scheduledTime, setScheduledTime] = useState(
    scheduledDate.toTimeString().slice(0, 5)
  );
  const [durationMinutes, setDurationMinutes] = useState(
    (liveClass.durationMinutes ?? 60).toString()
  );
  const [venue, setVenue] = useState(liveClass.venue || "");
  const [meetLink, setMeetLink] = useState(liveClass.meetLink || "");
  const [maxStudents, setMaxStudents] = useState(
    (liveClass.maxStudents ?? 30).toString()
  );

  const selectedCourse = courses.find((c) => c.id === courseId);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const scheduledAt = new Date(`${scheduledDateStr}T${scheduledTime}`);

      const response = await fetch(`/api/admin/timetable/${liveClass.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          courseId,
          blockId: blockId || null,
          title,
          instructorId,
          scheduledAt: scheduledAt.toISOString(),
          durationMinutes: parseInt(durationMinutes, 10),
          venue: venue || null,
          meetLink: meetLink || null,
          maxStudents: parseInt(maxStudents, 10),
        }),
      });

      if (!response.ok) {
        const result = await response.json();
        throw new Error(result.error || "Failed to update session");
      }

      router.push("/admin/timetable");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update session");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete() {
    setDeleting(true);
    setError("");

    try {
      const response = await fetch(`/api/admin/timetable/${liveClass.id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        const result = await response.json();
        throw new Error(result.error || "Failed to delete session");
      }

      router.push("/admin/timetable");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete session");
      setDeleting(false);
      setShowDeleteConfirm(false);
    }
  }

  return (
    <div>
      <Link
        href="/admin/timetable"
        className="inline-flex items-center gap-2 text-sm text-gray-600 hover:text-primary mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Timetable
      </Link>

      {/* Status Badge */}
      <div className="mb-6">
        <span
          className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${
            liveClass.status === "SCHEDULED"
              ? "bg-blue-100 text-blue-700"
              : liveClass.status === "LIVE"
              ? "bg-green-100 text-green-700"
              : "bg-gray-100 text-gray-700"
          }`}
        >
          {liveClass.status}
        </span>
      </div>

      <form onSubmit={handleSubmit} className="card space-y-6">
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <p className="text-sm text-red-600">{error}</p>
          </div>
        )}

        {/* Course Selection */}
        <div>
          <label className="label">
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-gray-400" />
              <span>Course</span>
            </div>
            <select
              value={courseId}
              onChange={(e) => {
                setCourseId(e.target.value);
                setBlockId("");
              }}
              className="input"
              required
            >
              <option value="">Select a course</option>
              {courses.map((course) => (
                <option key={course.id} value={course.id}>
                  {course.courseCode} - {course.title}
                </option>
              ))}
            </select>
          </label>
        </div>

        {/* Block Selection */}
        {selectedCourse && selectedCourse.blocks.length > 0 && (
          <div>
            <label className="label">
              <span>Module/Block</span>
              <select
                value={blockId}
                onChange={(e) => setBlockId(e.target.value)}
                className="input"
              >
                <option value="">Select a module (optional)</option>
                {selectedCourse.blocks.map((block) => (
                  <option key={block.id} value={block.id}>
                    Block {block.order}: {block.title}
                  </option>
                ))}
              </select>
            </label>
          </div>
        )}

        {/* Session Title */}
        <div>
          <label className="label">
            <span>Session Title</span>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="input"
              required
              minLength={5}
              maxLength={200}
            />
          </label>
        </div>

        {/* Instructor */}
        <div>
          <label className="label">
            <span>Instructor</span>
            <select
              value={instructorId}
              onChange={(e) => setInstructorId(e.target.value)}
              className="input"
              required
            >
              <option value="">Select an instructor</option>
              {instructors.map((instructor) => (
                <option key={instructor.id} value={instructor.id}>
                  {instructor.name}
                  {instructor.email && ` (${instructor.email})`}
                </option>
              ))}
            </select>
          </label>
        </div>

        {/* Date and Time */}
        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <label className="label">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-gray-400" />
                <span>Date</span>
              </div>
              <input
                type="date"
                value={scheduledDateStr}
                onChange={(e) => setScheduledDateStr(e.target.value)}
                className="input"
                required
              />
            </label>
          </div>

          <div>
            <label className="label">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-gray-400" />
                <span>Start Time</span>
              </div>
              <input
                type="time"
                value={scheduledTime}
                onChange={(e) => setScheduledTime(e.target.value)}
                className="input"
                required
              />
            </label>
          </div>
        </div>

        {/* Duration */}
        <div>
          <label className="label">
            <span>Duration (minutes)</span>
            <select
              value={durationMinutes}
              onChange={(e) => setDurationMinutes(e.target.value)}
              className="input"
              required
            >
              <option value="60">1 hour</option>
              <option value="90">1.5 hours</option>
              <option value="120">2 hours</option>
              <option value="150">2.5 hours</option>
              <option value="180">3 hours</option>
            </select>
          </label>
        </div>

        {/* Venue */}
        <div>
          <label className="label">
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-gray-400" />
              <span>Venue (Optional)</span>
            </div>
            <input
              type="text"
              value={venue}
              onChange={(e) => setVenue(e.target.value)}
              className="input"
              placeholder="e.g., Skills Lab, Room A"
              maxLength={100}
            />
          </label>
        </div>

        {/* Meet Link */}
        <div>
          <label className="label">
            <span>Google Meet Link (Optional)</span>
            <input
              type="url"
              value={meetLink}
              onChange={(e) => setMeetLink(e.target.value)}
              className="input"
              placeholder="https://meet.google.com/xxx-xxxx-xxx"
            />
          </label>
        </div>

        {/* Max Students */}
        <div>
          <label className="label">
            <span>Maximum Students</span>
            <input
              type="number"
              value={maxStudents}
              onChange={(e) => setMaxStudents(e.target.value)}
              className="input"
              min="1"
              max="100"
              required
            />
          </label>
        </div>

        {/* Actions */}
        <div className="flex justify-between items-center pt-4 border-t">
          {!showDeleteConfirm ? (
            <button
              type="button"
              onClick={() => setShowDeleteConfirm(true)}
              disabled={deleting || submitting}
              className="inline-flex items-center gap-2 px-4 py-2 border border-red-300 dark:border-red-800 text-red-700 dark:text-red-400 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors font-medium text-sm disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Trash2 className="w-4 h-4" />
              Delete Session
            </button>
          ) : (
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 px-3 py-2 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
                <svg className="w-5 h-5 text-red-600 dark:text-red-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
                <span className="text-sm font-medium text-red-900 dark:text-red-200">
                  Confirm deletion?
                </span>
              </div>
              <button
                type="button"
                onClick={handleDelete}
                disabled={deleting}
                className="inline-flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-medium text-sm disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
              >
                <Trash2 className="w-4 h-4" />
                {deleting ? "Deleting..." : "Yes, Delete"}
              </button>
              <button
                type="button"
                onClick={() => setShowDeleteConfirm(false)}
                disabled={deleting}
                className="inline-flex items-center px-4 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors font-medium text-sm disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Cancel
              </button>
            </div>
          )}

          <div className="flex gap-3">
            <Link href="/admin/timetable" className="inline-flex items-center px-4 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors font-medium text-sm">
              Cancel
            </Link>
            <button type="submit" disabled={submitting || showDeleteConfirm} className="inline-flex items-center px-6 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors font-medium text-sm shadow-sm disabled:opacity-50 disabled:cursor-not-allowed">
              {submitting ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
