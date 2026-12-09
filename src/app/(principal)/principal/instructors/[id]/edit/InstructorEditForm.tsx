"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, AlertCircle } from "lucide-react";

interface Instructor {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  professionalTitle: string | null;
  registrationNumber: string | null;
  dateOfBirth: string | null;
  gender: string | null;
  status: string;
}

interface Course {
  id: string;
  title: string;
  courseCode: string;
  mainTutorId: string | null;
}

interface Props {
  instructor: Instructor;
  allCourses: Course[];
  currentCourseIds: string[];
}

export default function InstructorEditForm({
  instructor,
  allCourses,
  currentCourseIds,
}: Props) {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const [formData, setFormData] = useState({
    name: instructor.name,
    email: instructor.email ?? "",
    phone: instructor.phone ?? "",
    professionalTitle: instructor.professionalTitle ?? "",
    registrationNumber: instructor.registrationNumber ?? "",
    dateOfBirth: instructor.dateOfBirth ?? "",
    gender: instructor.gender ?? "",
    status: instructor.status,
  });

  const [selectedCourses, setSelectedCourses] = useState<string[]>(currentCourseIds);

  const handleCourseToggle = (courseId: string) => {
    setSelectedCourses((prev) =>
      prev.includes(courseId)
        ? prev.filter((id) => id !== courseId)
        : [...prev, courseId]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);
    setSuccess(false);

    try {
      const response = await fetch(`/api/principal/instructors/${instructor.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          dateOfBirth: formData.dateOfBirth || null,
          courseIds: selectedCourses,
        }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Failed to submit changes");
      }

      const data = await response.json();
      setSuccess(true);

      // Redirect after a short delay
      setTimeout(() => {
        router.push(`/principal/instructors/${instructor.id}`);
        router.refresh();
      }, 2000);
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setIsSubmitting(false);
    }
  };

  const hasChanges =
    formData.name !== instructor.name ||
    formData.email !== (instructor.email ?? "") ||
    formData.phone !== (instructor.phone ?? "") ||
    formData.professionalTitle !== (instructor.professionalTitle ?? "") ||
    formData.registrationNumber !== (instructor.registrationNumber ?? "") ||
    formData.dateOfBirth !== (instructor.dateOfBirth ?? "") ||
    formData.gender !== (instructor.gender ?? "") ||
    formData.status !== instructor.status ||
    JSON.stringify(selectedCourses.sort()) !==
      JSON.stringify(currentCourseIds.sort());

  const coursesAdded = selectedCourses.filter((id) => !currentCourseIds.includes(id));
  const coursesRemoved = currentCourseIds.filter((id) => !selectedCourses.includes(id));

  return (
    <>
      <Link
        href={`/principal/instructors/${instructor.id}`}
        className="inline-flex items-center gap-1 text-sm text-primary hover:text-accent no-underline mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to instructor details
      </Link>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded mb-6">
          <div className="flex items-start gap-2">
            <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-medium">Error</p>
              <p className="text-sm">{error}</p>
            </div>
          </div>
        </div>
      )}

      {success && (
        <div className="bg-green-50 border border-green-200 text-green-800 px-4 py-3 rounded mb-6">
          <p className="font-medium">✓ Changes submitted for Director approval</p>
          <p className="text-sm mt-1">
            Your changes have been sent to the Director for approval. You will be redirected shortly...
          </p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Information */}
        <div className="card">
          <h2 className="text-lg font-bold mb-4">Basic Information</h2>
          <div className="space-y-4">
            {/* Name */}
            <div>
              <label htmlFor="name" className="block text-sm font-medium mb-1">
                Full Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                id="name"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="input w-full"
              />
            </div>

            {/* Email */}
            <div>
              <label htmlFor="email" className="block text-sm font-medium mb-1">
                Email
              </label>
              <input
                type="email"
                id="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="input w-full"
              />
            </div>

            {/* Phone */}
            <div>
              <label htmlFor="phone" className="block text-sm font-medium mb-1">
                Phone
              </label>
              <input
                type="tel"
                id="phone"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className="input w-full"
                placeholder="+256..."
              />
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              {/* Professional Title */}
              <div>
                <label
                  htmlFor="professionalTitle"
                  className="block text-sm font-medium mb-1"
                >
                  Professional Title
                </label>
                <input
                  type="text"
                  id="professionalTitle"
                  value={formData.professionalTitle}
                  onChange={(e) =>
                    setFormData({ ...formData, professionalTitle: e.target.value })
                  }
                  className="input w-full"
                  placeholder="e.g., RN, MSc"
                />
              </div>

              {/* Registration Number */}
              <div>
                <label
                  htmlFor="registrationNumber"
                  className="block text-sm font-medium mb-1"
                >
                  Registration Number
                </label>
                <input
                  type="text"
                  id="registrationNumber"
                  value={formData.registrationNumber}
                  onChange={(e) =>
                    setFormData({ ...formData, registrationNumber: e.target.value })
                  }
                  className="input w-full"
                  placeholder="Professional registration #"
                />
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              {/* Date of Birth */}
              <div>
                <label htmlFor="dateOfBirth" className="block text-sm font-medium mb-1">
                  Date of Birth
                </label>
                <input
                  type="date"
                  id="dateOfBirth"
                  value={formData.dateOfBirth}
                  onChange={(e) =>
                    setFormData({ ...formData, dateOfBirth: e.target.value })
                  }
                  className="input w-full"
                />
              </div>

              {/* Gender */}
              <div>
                <label htmlFor="gender" className="block text-sm font-medium mb-1">
                  Gender
                </label>
                <select
                  id="gender"
                  value={formData.gender}
                  onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                  className="input w-full"
                >
                  <option value="">Select...</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>
            </div>

            {/* Status */}
            <div>
              <label htmlFor="status" className="block text-sm font-medium mb-1">
                Status
              </label>
              <select
                id="status"
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                className="input w-full"
              >
                <option value="ACTIVE">Active</option>
                <option value="SUSPENDED">Suspended</option>
                <option value="PENDING_VERIFICATION">Pending Verification</option>
              </select>
            </div>
          </div>
        </div>

        {/* Course Assignments */}
        <div className="card">
          <h2 className="text-lg font-bold mb-4">Course Assignments (Lead Tutor)</h2>
          <p className="text-sm text-gray-600 mb-4">
            Select the courses this instructor will teach as the main/lead tutor.
          </p>

          {allCourses.length === 0 ? (
            <p className="text-sm text-gray-400">No published courses available</p>
          ) : (
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {allCourses.map((course) => {
                const isSelected = selectedCourses.includes(course.id);
                const isAssignedToOther =
                  course.mainTutorId &&
                  course.mainTutorId !== instructor.id &&
                  !isSelected;

                return (
                  <label
                    key={course.id}
                    className={`flex items-start gap-3 p-3 border rounded cursor-pointer hover:bg-gray-50 ${
                      isSelected ? "border-primary bg-primary/5" : "border-border"
                    } ${isAssignedToOther ? "opacity-60" : ""}`}
                  >
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => handleCourseToggle(course.id)}
                      disabled={isAssignedToOther}
                      className="mt-1"
                    />
                    <div className="flex-1">
                      <p className="font-medium text-sm">
                        {course.title} ({course.courseCode})
                      </p>
                      {isAssignedToOther && (
                        <p className="text-xs text-gray-500 mt-1">
                          Already assigned to another instructor
                        </p>
                      )}
                    </div>
                  </label>
                );
              })}
            </div>
          )}

          {/* Summary of changes */}
          {(coursesAdded.length > 0 || coursesRemoved.length > 0) && (
            <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded text-sm">
              <p className="font-medium text-blue-900 mb-2">Course Changes:</p>
              {coursesAdded.length > 0 && (
                <p className="text-blue-800">
                  <strong>Adding ({coursesAdded.length}):</strong>{" "}
                  {coursesAdded
                    .map(
                      (id) => allCourses.find((c) => c.id === id)?.title ?? "Unknown"
                    )
                    .join(", ")}
                </p>
              )}
              {coursesRemoved.length > 0 && (
                <p className="text-blue-800">
                  <strong>Removing ({coursesRemoved.length}):</strong>{" "}
                  {coursesRemoved
                    .map(
                      (id) => allCourses.find((c) => c.id === id)?.title ?? "Unknown"
                    )
                    .join(", ")}
                </p>
              )}
            </div>
          )}
        </div>

        {/* Approval Notice */}
        <div className="card bg-yellow-50 border-yellow-200">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-medium text-yellow-900">Director Approval Required</p>
              <p className="text-sm text-yellow-800 mt-1">
                Changes to instructor details and course assignments require Director approval.
                Your changes will be saved as a pending approval request and the Director will
                be notified to review and approve them.
              </p>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-3">
          <button
            type="submit"
            disabled={isSubmitting || !hasChanges || success}
            className="btn-primary"
          >
            {isSubmitting
              ? "Submitting for Approval..."
              : success
              ? "Submitted ✓"
              : "Submit for Director Approval"}
          </button>
          <Link
            href={`/principal/instructors/${instructor.id}`}
            className="btn-outline no-underline"
          >
            Cancel
          </Link>
        </div>

        {!hasChanges && !success && (
          <p className="text-sm text-gray-500">No changes detected</p>
        )}
      </form>
    </>
  );
}
