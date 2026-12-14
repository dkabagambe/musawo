"use client";

import { useState } from "react";
import { PlusCircle, Clock, CheckCircle2, BookOpen, X } from "lucide-react";
import Link from "next/link";
import FreeSubmitForm from "./FreeSubmitForm";

interface Course { id: string; title: string; }

interface FreeSubmission {
  id: string;
  title: string;
  description: string | null;
  submittedAt: string;
  status: string;
  grade: number | null;
  course: { title: string };
}

interface Props {
  courses: Course[];
  freeSubmissions: FreeSubmission[];
  children: React.ReactNode; // the server-rendered formal assignments list
}

export default function AssignmentsClient({ courses, freeSubmissions, children }: Props) {
  const [showForm, setShowForm] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  return (
    <div className="max-w-2xl mx-auto space-y-8">

      {/* Header with Submit work button */}
      <div className="flex items-start justify-between gap-3 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold text-primary mb-1">Assignments</h1>
          <p className="text-gray-500 text-sm">Written tasks and reflections set by your tutor.</p>
        </div>
        {courses.length > 0 && (
          <button
            onClick={() => setShowForm(true)}
            className="btn-primary text-sm flex items-center gap-2 flex-shrink-0"
          >
            <PlusCircle className="w-4 h-4" />
            Submit work
          </button>
        )}
      </div>

      {/* Inline submit form panel */}
      {showForm && (
        <div className="card border-2 border-primary/20 bg-primary/5">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-bold text-primary text-lg">Submit your work</h2>
            <button
              onClick={() => setShowForm(false)}
              className="text-gray-400 hover:text-gray-600"
              aria-label="Close"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          <p className="text-sm text-gray-500 mb-5">
            Use this when your tutor gave you an assignment verbally (e.g. on Google Meet)
            and it hasn&apos;t been posted here yet. Pick the course, give it a title, then
            write your answer and/or attach a file.
          </p>
          <FreeSubmitForm
            courses={courses}
            onClose={() => setShowForm(false)}
            onSubmitted={() => {
              setShowForm(false);
              setSubmitted(true);
              window.location.reload();
            }}
          />
        </div>
      )}

      {/* Success banner after submission */}
      {submitted && !showForm && (
        <div className="card bg-success/10 border-success/30 flex items-center gap-3">
          <CheckCircle2 className="w-5 h-5 text-success shrink-0" />
          <p className="text-sm text-green-800">Work submitted successfully. Your tutor will grade it.</p>
        </div>
      )}

      {/* Formal assignments from tutors */}
      {children}

      {/* Free submissions the student has already made */}
      {freeSubmissions.length > 0 && (
        <section>
          <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3 flex items-center gap-2">
            <Clock className="w-4 h-4" />
            Your submitted work ({freeSubmissions.length})
          </h2>
          <div className="space-y-3">
            {freeSubmissions.map((s) => (
              <div key={s.id} className="card p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs text-gray-400 flex items-center gap-1 mb-1">
                      <BookOpen className="w-3 h-3" />
                      {s.course.title}
                    </p>
                    <p className="font-semibold text-primary truncate">{s.title}</p>
                    {s.description && (
                      <p className="text-xs text-gray-500 mt-0.5 line-clamp-1">{s.description}</p>
                    )}
                    <p className="text-xs text-gray-400 mt-1">
                      Submitted {new Date(s.submittedAt).toLocaleDateString("en-UG", { day: "numeric", month: "short", year: "numeric" })}
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    {s.grade !== null ? (
                      <span className="badge badge-success">{s.grade}/100</span>
                    ) : (
                      <span className="badge badge-info">Submitted</span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

    </div>
  );
}
