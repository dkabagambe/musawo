"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Calendar, Clock, Users, MapPin } from "lucide-react";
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

interface Props {
  courses: Course[];
  instructors: Instructor[];
}

export default function TimetableCreateClient({ courses, instructors }: Props) {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const [courseId, setCourseId] = useState("");
  const [blockId, setBlockId] = useState("");
  const [title, setTitle] = useState("");
  const [instructorId, setInstructorId] = useState("");
  const [scheduledDate, setScheduledDate] = useState("");
  const [scheduledTime, setScheduledTime] = useState("");
  const [durationMinutes, setDurationMinutes] = useState("120");
  const [venue, setVenue] = useState("");
  const [meetLink, setMeetLink] = useState("");
  const [maxStudents, setMaxStudents] = useState("30");

  const selectedCourse = courses.find((c) => c.id === courseId);
  const selectedBlock = selectedCourse?.blocks.find((b) => b.id === blockId);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      // Combine date and time
      const scheduledAt = new Date(`${scheduledDate}T${scheduledTime}`);
      
      console.log('Creating timetable session:', {
        courseId,
        blockId,
        title,
        instructorId,
        scheduledDate,
        scheduledTime,
        scheduledAt: scheduledAt.toISOString(),
        durationMinutes: parseInt(durationMinutes, 10),
        venue,
        meetLink,
        maxStudents: parseInt(maxStudents, 10),
      });

      const response = await fetch("/api/admin/timetable", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          courseId,
          blockId,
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
        console.error('API Error:', result);
        
        let errorMessage = result.error || "Failed to create session";
        
        // Add validation details if present
        if (result.details && Array.isArray(result.details)) {
          const detailMessages = result.details.map((d: any) => 
            `${d.path.join('.')}: ${d.message}`
          ).join(', ');
          errorMessage = `${errorMessage} - ${detailMessages}`;
        } else if (result.message) {
          errorMessage = `${errorMessage}: ${result.message}`;
        }
        
        throw new Error(errorMessage);
      }

      router.push("/admin/timetable");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create session");
    } finally {
      setSubmitting(false);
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
                required
              >
                <option value="">Select a module</option>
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
              placeholder="e.g., Introduction to Home Care Basics"
              required
              minLength={5}
              maxLength={200}
            />
          </label>
          <p className="text-xs text-gray-500 mt-1">
            Suggested: {selectedBlock ? selectedBlock.title : "Select a block first"}
          </p>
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
                value={scheduledDate}
                onChange={(e) => setScheduledDate(e.target.value)}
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

        {/* Submit */}
        <div className="flex gap-3 pt-4">
          <button
            type="submit"
            disabled={submitting}
            className="btn-primary"
          >
            {submitting ? "Creating..." : "Create Session"}
          </button>
          <Link href="/admin/timetable" className="btn-secondary">
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
}
