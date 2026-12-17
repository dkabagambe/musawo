"use client";

import React, { useState, useEffect } from "react";
import { Calendar, Clock, Video, Users, MoreVertical, AlertTriangle, X, Plus, ChevronDown, ChevronUp, Link2 } from "lucide-react";
import LiveClassPanel from "@/components/live/LiveClassPanel";
import PresentationPanel from "@/components/live/PresentationPanel";
import GroupPanel from "@/components/live/GroupPanel";
import GroupWorkPanel from "@/components/live/GroupWorkPanel";
import PageHeader from "@/components/ui/PageHeader";
import Container from "@/components/ui/Container";
import Button from "@/components/ui/Button";
import Badge from "@/components/ui/Badge";
import EmptyState from "@/components/ui/EmptyState";
import Drawer from "@/components/ui/Drawer";
import Dialog from "@/components/ui/Dialog";
import DropdownMenu from "@/components/ui/DropdownMenu";

interface LiveClass {
  id: string;
  title: string;
  scheduledAt: string;
  durationMin: number;
  joinUrl: string;
  platform: string;
  status: string;
  recordingUrl: string | null;
  studentsMaySpeak?: boolean;
  recordingStatus?: string;
  course: { id: string; title: string };
}

interface Course {
  id: string;
  title: string;
  blocks: { id: string; title: string; order: number }[];
}

function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  const day = date.getDate();
  const month = date.toLocaleDateString("en-US", { month: "short" });
  const year = date.getFullYear();
  return `${day} ${month} ${year}`;
}

function formatTime(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleTimeString("en-GB", { 
    hour: "2-digit", 
    minute: "2-digit", 
    hour12: false,
    timeZone: "Africa/Kampala"
  });
}

function formatTimeRange(start: string, durationMin: number): string {
  const startDate = new Date(start);
  const endDate = new Date(startDate.getTime() + durationMin * 60000);
  const startTime = startDate.toLocaleTimeString("en-GB", { 
    hour: "2-digit", 
    minute: "2-digit", 
    hour12: false,
    timeZone: "Africa/Kampala"
  });
  const endTime = endDate.toLocaleTimeString("en-GB", { 
    hour: "2-digit", 
    minute: "2-digit", 
    hour12: false,
    timeZone: "Africa/Kampala"
  });
  return `${startTime} to ${endTime}`;
}

function formatDuration(minutes: number): string {
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return mins > 0 ? `${hours} h ${mins} min` : `${hours} h`;
}

function groupClassesByTime(classes: LiveClass[]): {
  today: LiveClass[];
  thisWeek: LiveClass[];
  later: LiveClass[];
} {
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startOfTomorrow = new Date(startOfToday.getTime() + 86400000);
  const endOfWeek = new Date(startOfToday.getTime() + 7 * 86400000);

  const today: LiveClass[] = [];
  const thisWeek: LiveClass[] = [];
  const later: LiveClass[] = [];

  classes.forEach((cls) => {
    const scheduledDate = new Date(cls.scheduledAt);
    if (scheduledDate >= startOfToday && scheduledDate < startOfTomorrow) {
      today.push(cls);
    } else if (scheduledDate >= startOfTomorrow && scheduledDate < endOfWeek) {
      thisWeek.push(cls);
    } else {
      later.push(cls);
    }
  });

  return { today, thisWeek, later };
}

function detectPlatformLabel(platform: string, joinUrl: string): string {
  if (platform === "zoom" || joinUrl?.includes("zoom.us")) return "Zoom";
  if (platform === "bbb") return "BigBlueButton";
  if (platform === "jitsi") return "Jitsi";
  return "Google Meet";
}

function isPlaceholderUrl(url: string) {
  return !url || url.includes("placeholder-") || url.includes("zoom.us/j/mtc-class") || url === "https://meet.google.com/";
}

function ClassCard({
  cls,
  canManage,
  onStart,
  onDelete,
  onLinkSaved,
}: {
  cls: LiveClass;
  canManage: boolean;
  onStart: () => void;
  onDelete: () => void;
  onLinkSaved: (classId: string, newUrl: string) => void;
}) {
  const scheduledDate = new Date(cls.scheduledAt);
  const day = scheduledDate.getDate();
  const month = scheduledDate.toLocaleDateString("en-US", { month: "short" });

  const needsLink = isPlaceholderUrl(cls.joinUrl);
  const [showLinkInput, setShowLinkInput] = useState(false);
  const [linkValue, setLinkValue] = useState(needsLink ? "" : cls.joinUrl);
  const [savingLink, setSavingLink] = useState(false);
  const [linkError, setLinkError] = useState("");

  async function handleStartClick() {
    if (needsLink || !cls.joinUrl) {
      setShowLinkInput(true);
    } else {
      onStart();
    }
  }

  async function handleSaveAndStart() {
    setLinkError("");
    if (!linkValue.trim()) {
      setLinkError("Paste the meeting link first.");
      return;
    }
    if (!linkValue.startsWith("https://")) {
      setLinkError("Link must start with https://");
      return;
    }
    setSavingLink(true);
    try {
      const res = await fetch("/api/tutor/classes", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "edit", classId: cls.id, joinUrl: linkValue.trim() }),
      });
      if (!res.ok) {
        const d = await res.json();
        setLinkError(d.error ?? "Could not save link.");
        return;
      }
      onLinkSaved(cls.id, linkValue.trim());
      setShowLinkInput(false);
      onStart();
    } catch {
      setLinkError("Network error. Please try again.");
    } finally {
      setSavingLink(false);
    }
  }

  return (
    <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-4 sm:p-5 hover:border-primary/40 transition-colors">
      {/* Mobile-first responsive layout */}
      <div className="flex flex-col sm:flex-row sm:items-start gap-4">
        {/* Date block - smaller on mobile, larger on desktop */}
        <div className="flex-shrink-0 w-14 h-14 sm:w-16 sm:h-16 rounded-lg bg-primary/10 flex flex-col items-center justify-center">
          <div className="text-xl sm:text-2xl font-bold text-primary leading-none">{day}</div>
          <div className="text-xs font-semibold text-primary/70 uppercase mt-0.5 sm:mt-1">{month}</div>
        </div>

        {/* Content - full width on mobile */}
        <div className="flex-1 min-w-0">
          {/* Title */}
          <div className="mb-3">
            <h3 className="card-title text-text-primary leading-tight break-words">{cls.title}</h3>
          </div>

          {/* Course and metadata */}
          <div className="space-y-2 small-text">
            <p className="font-medium text-primary break-words">{cls.course.title}</p>
            
            {/* Time and duration - stack on very small screens */}
            <div className="flex flex-col xs:flex-row xs:items-center gap-2 xs:gap-4 text-text-secondary">
              <span className="flex items-center gap-1.5 flex-shrink-0">
                <Clock className="w-4 h-4 flex-shrink-0" />
                <span className="whitespace-nowrap">{formatTimeRange(cls.scheduledAt, cls.durationMin)}</span>
              </span>
              <span className="flex items-center gap-1.5 flex-shrink-0">
                <Calendar className="w-4 h-4 flex-shrink-0" />
                <span className="whitespace-nowrap">{formatDuration(cls.durationMin)}</span>
              </span>
            </div>
            
            {/* Badges - wrap on mobile */}
            <div className="flex items-center gap-2 flex-wrap">
              <Badge variant="info">
                <Video className="w-3 h-3 mr-1 inline-block" />
                {detectPlatformLabel(cls.platform, cls.joinUrl)}
              </Badge>
              {cls.status === "RESCHEDULED" && <Badge variant="warning">Rescheduled</Badge>}
              {cls.status === "LIVE" && <Badge variant="success">Live now</Badge>}
            </div>
          </div>

          {/* Inline link input — full width on mobile */}
          {showLinkInput && (
            <div className="mt-4 p-3 rounded-lg bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800">
              <p className="caption font-semibold text-blue-800 dark:text-blue-200 mb-2 flex items-center gap-1.5">
                <Link2 className="w-4 h-4 flex-shrink-0" />
                <span>Paste your Google Meet or Zoom link to start</span>
              </p>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  autoFocus
                  type="url"
                  value={linkValue}
                  onChange={(e) => { setLinkValue(e.target.value); setLinkError(""); }}
                  onKeyDown={(e) => { if (e.key === "Enter") handleSaveAndStart(); if (e.key === "Escape") setShowLinkInput(false); }}
                  placeholder="https://meet.google.com/xxx-xxxx-xxx"
                  className="flex-1 px-3 py-2 text-sm rounded-lg border border-blue-300 dark:border-blue-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-primary focus:border-transparent"
                />
                <div className="flex gap-2">
                  <Button variant="primary" size="small" onClick={handleSaveAndStart} disabled={savingLink} className="flex-1 sm:flex-initial">
                    {savingLink ? "Starting…" : "Start class"}
                  </Button>
                  <button
                    onClick={() => { setShowLinkInput(false); setLinkError(""); }}
                    className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors flex-shrink-0"
                    aria-label="Cancel"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
              {linkError && <p className="mt-1.5 caption text-red-600 dark:text-red-400">{linkError}</p>}
            </div>
          )}
        </div>

        {/* Actions - full width on mobile, side-by-side on desktop */}
        <div className="flex sm:flex-col items-center gap-2 mt-2 sm:mt-0 w-full sm:w-auto sm:flex-shrink-0">
          <a href={`/tutor/attendance?classId=${cls.id}`} className="no-underline flex-1 sm:flex-initial w-full sm:w-auto">
            <Button variant="secondary" size="small" className="w-full">
              Roll call
            </Button>
          </a>
          {canManage && cls.status !== "LIVE" && (
            <Button variant="primary" size="small" onClick={handleStartClick} className="flex-1 sm:flex-initial w-full sm:w-auto">
              Start class
            </Button>
          )}
          {canManage && cls.status === "LIVE" && (
            <Button variant="danger" size="small" onClick={onStart} className="flex-1 sm:flex-initial w-full sm:w-auto">
              End class
            </Button>
          )}
          {canManage && (
            <div className="sm:w-full">
              <DropdownMenu
                items={[
                  {
                    label: "Reschedule",
                    onClick: () => {
                      // TODO: Implement reschedule
                    },
                  },
                  {
                    label: "Cancel class",
                    onClick: onDelete,
                    variant: "danger",
                  },
                ]}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function TutorClassesPage() {
  const [classes, setClasses] = useState<LiveClass[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [canManageClasses, setCanManageClasses] = useState(false);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    courseId: "", blockName: "", title: "", description: "",
    scheduledAt: "", durationMin: "60", joinUrl: "", platform: "google_meet", selfCheckIn: false,
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [classMessage, setClassMessage] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<LiveClass | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [showPastClasses, setShowPastClasses] = useState(false);

  useEffect(() => {
    Promise.all([
      fetch("/api/tutor/classes").then((r) => r.json()),
      fetch("/api/tutor/courses").then((r) => r.json()),
    ]).then(([classData, courseData]) => {
      setClasses(classData.classes ?? []);
      setCourses(courseData.courses ?? []);
      setCanManageClasses(Boolean(courseData.canManageClasses));
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  const selectedCourse = courses.find((c) => c.id === form.courseId);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const scheduledAtISO = form.scheduledAt
        ? new Date(form.scheduledAt).toISOString()
        : "";
      const res = await fetch("/api/tutor/classes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          scheduledAt: scheduledAtISO,
          joinUrl: form.joinUrl || undefined,
          durationMin: Number(form.durationMin),
          blockName: form.blockName || undefined,
        }),
      });
      if (!res.ok) {
        const d = await res.json();
        setError(d.error ?? "Failed to create class.");
        return;
      }
      const result = await res.json();
      const newClasses = result.created || [];
      setClasses((prev) => [...newClasses, ...prev]);
      setShowForm(false);
      setForm({ courseId: "", blockName: "", title: "", description: "", scheduledAt: "", durationMin: "60", joinUrl: "", platform: "google_meet", selfCheckIn: false });
      setClassMessage(`Successfully scheduled ${result.count} class${result.count > 1 ? 'es' : ''}!`);
    } catch {
      setError("Something went wrong.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleStartStop(cls: LiveClass) {
    const action = cls.status === "LIVE" ? "stop" : "start";
    setClassMessage("");
    const response = await fetch("/api/tutor/classes", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ classId: cls.id, action }),
    });
    const result = await response.json();
    if (response.ok) {
      const newStatus = result.status ?? (action === "start" ? "LIVE" : "COMPLETED");
      setClasses((rows) =>
        rows.map((row) =>
          row.id === cls.id
            ? { ...row, status: newStatus, joinUrl: result.joinUrl ?? row.joinUrl }
            : row
        )
      );
    } else {
      setClassMessage(result.error ?? "Could not update class status. Please try again.");
    }
  }

  async function handleRestart(cls: LiveClass) {
    setClassMessage("");
    const response = await fetch("/api/tutor/classes", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ classId: cls.id, action: "start" }),
    });
    const result = await response.json();
    if (response.ok) {
      const newStatus = result.status ?? "LIVE";
      setClasses((rows) =>
        rows.map((row) =>
          row.id === cls.id
            ? { ...row, status: newStatus, joinUrl: result.joinUrl ?? row.joinUrl }
            : row
        )
      );
    } else {
      setClassMessage(result.error ?? "Could not restart class. Please try again.");
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/tutor/classes/${deleteTarget.id}`, { method: "DELETE" });
      if (res.ok) setClasses((prev) => prev.filter((c) => c.id !== deleteTarget.id));
    } finally {
      setDeleting(false);
      setDeleteTarget(null);
    }
  }

  const scheduled = classes.filter((c) => 
    ["SCHEDULED", "RESCHEDULED", "LIVE"].includes(c.status)
  );
  
  const past = classes.filter((c) => 
    ["COMPLETED", "CANCELLED"].includes(c.status)
  );

  const { today, thisWeek, later } = groupClassesByTime(scheduled);

  return (
    <Container>
      <PageHeader
        title="My Classes"
        subtitle="Schedule and manage live classes with your students"
        count={scheduled.length}
        countLabel={`${scheduled.length} upcoming`}
        action={
          canManageClasses ? (
            <Button 
              variant="primary" 
              size="medium" 
              icon={<Plus className="w-4 h-4" />}
              onClick={() => setShowForm(true)}
            >
              New class
            </Button>
          ) : undefined
        }
      />

      {classMessage && (
        <div role="alert" className="mb-6 rounded-xl bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 px-4 py-3 text-sm text-red-800 dark:text-red-200 flex items-start justify-between gap-3">
          <span>{classMessage}</span>
          <button onClick={() => setClassMessage("")} className="flex-shrink-0 text-red-500 hover:text-red-700 font-bold leading-none" aria-label="Dismiss">✕</button>
        </div>
      )}

      {loading ? (
        <div className="py-16 text-center text-gray-400">Loading classes...</div>
      ) : (
        <div className="space-y-8">
          {/* Today */}
          {today.length > 0 && (
            <section>
              <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">Today</h2>
              <div className="space-y-3">
                {today.map((cls) => (
                  <React.Fragment key={cls.id}>
                    {cls.status === "LIVE" ? (
                      <>
                        <LiveClassPanel
                          classId={cls.id}
                          joinUrl={cls.joinUrl}
                          onStop={() => handleStartStop(cls)}
                        />
                        {canManageClasses && (
                          <div className="space-y-3">
                            <PresentationPanel classId={cls.id} />
                            <GroupPanel classId={cls.id} courseId={cls.course.id} />
                            <GroupWorkPanel classId={cls.id} isInstructor />
                          </div>
                        )}
                      </>
                    ) : (
                      <ClassCard
                        cls={cls}
                        canManage={canManageClasses}
                        onStart={() => handleStartStop(cls)}
                        onLinkSaved={(id, url) => setClasses(rows => rows.map(r => r.id === id ? { ...r, joinUrl: url } : r))}
                        onDelete={() => setDeleteTarget(cls)}
                      />
                    )}
                  </React.Fragment>
                ))}
              </div>
            </section>
          )}

          {/* This week */}
          {thisWeek.length > 0 && (
            <section>
              <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">This week</h2>
              <div className="space-y-3">
                {thisWeek.map((cls) => (
                  <ClassCard
                    key={cls.id}
                    cls={cls}
                    canManage={canManageClasses}
                    onStart={() => handleStartStop(cls)}
                    onLinkSaved={(id, url) => setClasses(rows => rows.map(r => r.id === id ? { ...r, joinUrl: url } : r))}
                    onDelete={() => setDeleteTarget(cls)}
                  />
                ))}
              </div>
            </section>
          )}

          {/* Later */}
          {later.length > 0 && (
            <section>
              <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">Later</h2>
              <div className="space-y-3">
                {later.map((cls) => (
                  <ClassCard
                    key={cls.id}
                    cls={cls}
                    canManage={canManageClasses}
                    onStart={() => handleStartStop(cls)}
                    onLinkSaved={(id, url) => setClasses(rows => rows.map(r => r.id === id ? { ...r, joinUrl: url } : r))}
                    onDelete={() => setDeleteTarget(cls)}
                  />
                ))}
              </div>
            </section>
          )}

          {/* Empty state */}
          {scheduled.length === 0 && (
            <EmptyState
              icon={<Calendar className="w-16 h-16" />}
              title="No upcoming classes"
              description={canManageClasses ? "Schedule your first class to get started." : "No classes scheduled yet."}
              action={
                canManageClasses ? (
                  <Button variant="primary" size="medium" onClick={() => setShowForm(true)}>
                    Schedule a class
                  </Button>
                ) : undefined
              }
            />
          )}

          {/* Past classes */}
          {past.length > 0 && (
            <section className="pt-4 border-t border-gray-200 dark:border-gray-800">
              <button
                onClick={() => setShowPastClasses(!showPastClasses)}
                className="flex items-center gap-2 text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4 hover:text-primary transition-colors"
              >
                <span>Past classes ({past.length})</span>
                {showPastClasses ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
              </button>
              
              {showPastClasses && (
                <div className="space-y-2">
                  {past.map((cls) => (
                    <div key={cls.id} className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-4 flex items-center gap-4">
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-gray-900 dark:text-gray-100">{cls.title}</h3>
                        <div className="flex items-center gap-3 text-sm text-gray-600 dark:text-gray-400 mt-1">
                          <span>{cls.course.title}</span>
                          <span>•</span>
                          <span>{formatDate(cls.scheduledAt)}</span>
                          <Badge variant={cls.status === "COMPLETED" ? "success" : "danger"}>
                            {cls.status === "COMPLETED" ? "Completed" : "Cancelled"}
                          </Badge>
                        </div>
                      </div>
                      {cls.status === "COMPLETED" && (
                        <div className="flex items-center gap-2">
                          <a href={`/tutor/attendance?classId=${cls.id}`} className="no-underline">
                            <Button variant="secondary" size="small">Attendance</Button>
                          </a>
                          {cls.recordingUrl && (
                            <a href={cls.recordingUrl} target="_blank" rel="noopener noreferrer" className="no-underline">
                              <Button variant="secondary" size="small">Recording</Button>
                            </a>
                          )}
                          {canManageClasses && (
                            <Button variant="primary" size="small" onClick={() => handleRestart(cls)}>
                              Restart
                            </Button>
                          )}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}
        </div>
      )}

      {/* New class drawer */}
      <Drawer
        open={showForm}
        onClose={() => setShowForm(false)}
        title="Schedule a new class"
        size="md"
        position="center"
      >
        <form onSubmit={handleSubmit} className="space-y-5">
          {error && (
            <div role="alert" className="bg-danger/10 border border-danger/20 text-danger text-sm rounded-xl px-4 py-3">
              {error}
            </div>
          )}

          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2" htmlFor="courseId">
              Course *
            </label>
            <select
              id="courseId"
              value={form.courseId}
              onChange={(e) => setForm((f) => ({ ...f, courseId: e.target.value, blockName: "" }))}
              className="w-full px-4 py-2.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-primary focus:border-transparent"
              required
            >
              <option value="">Select course</option>
              {courses.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
            </select>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2" htmlFor="blockName">
              Block/Topic (optional)
            </label>
            <input
              id="blockName"
              type="text"
              value={form.blockName}
              onChange={(e) => setForm((f) => ({ ...f, blockName: e.target.value }))}
              className="w-full px-4 py-2.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-primary focus:border-transparent"
              placeholder="e.g., Block 1, Module 2"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2" htmlFor="title">
              Title *
            </label>
            <input
              id="title"
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
              className="w-full px-4 py-2.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-primary focus:border-transparent"
              placeholder="Week 1 Introduction"
            />
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2" htmlFor="scheduledAt">
                Date and time *
              </label>
              <input
                id="scheduledAt"
                type="datetime-local"
                required
                value={form.scheduledAt}
                onChange={(e) => setForm((f) => ({ ...f, scheduledAt: e.target.value }))}
                className="w-full px-4 py-2.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-primary focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2" htmlFor="durationMin">
                Duration (minutes) *
              </label>
              <input
                id="durationMin"
                type="number"
                min="15"
                max="240"
                value={form.durationMin}
                onChange={(e) => setForm((f) => ({ ...f, durationMin: e.target.value }))}
                className="w-full px-4 py-2.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-primary focus:border-transparent"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2" htmlFor="platform">
              Platform *
            </label>
            <select
              id="platform"
              value={form.platform}
              onChange={(e) => setForm((f) => ({ ...f, platform: e.target.value }))}
              className="w-full px-4 py-2.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-primary focus:border-transparent"
            >
              <option value="google_meet">Google Meet</option>
              <option value="zoom">Zoom</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2" htmlFor="joinUrl">
              Meeting link <span className="font-normal text-gray-400">(optional — you can add it when starting)</span>
            </label>
            <input
              id="joinUrl"
              type="url"
              value={form.joinUrl}
              onChange={(e) => setForm((f) => ({ ...f, joinUrl: e.target.value }))}
              className="w-full px-4 py-2.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-primary focus:border-transparent"
              placeholder="https://meet.google.com/xxx-xxxx-xxx"
            />
            <p className="mt-1.5 text-xs text-gray-500">Leave blank and paste the link when you&apos;re ready to start the class</p>
          </div>

          <label className="flex items-center gap-2.5 text-sm text-gray-700 dark:text-gray-300 cursor-pointer">
            <input
              type="checkbox"
              checked={form.selfCheckIn}
              onChange={(e) => setForm((f) => ({ ...f, selfCheckIn: e.target.checked }))}
              className="w-4 h-4 rounded text-primary focus:ring-2 focus:ring-primary"
            />
            <span>Allow self check-in from 15 minutes before class until 30 minutes after start</span>
          </label>

          <div className="flex gap-3 pt-4">
            <Button
              type="button"
              variant="secondary"
              size="medium"
              onClick={() => setShowForm(false)}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="medium"
              loading={submitting}
              className="flex-1"
            >
              {submitting ? "Scheduling..." : "Schedule class"}
            </Button>
          </div>
        </form>
      </Drawer>

      {/* Delete confirmation dialog */}
      {deleteTarget && (
        <Dialog
          open={!!deleteTarget}
          onClose={() => setDeleteTarget(null)}
          title="Delete class?"
          size="sm"
          variant="danger"
          footer={
            <>
              <Button
                variant="secondary"
                size="medium"
                onClick={() => setDeleteTarget(null)}
                disabled={deleting}
              >
                Cancel
              </Button>
              <Button
                variant="danger"
                size="medium"
                onClick={confirmDelete}
                loading={deleting}
              >
                {deleting ? "Deleting..." : "Delete"}
              </Button>
            </>
          }
        >
          <div className="flex items-start gap-3">
            <div className="flex-shrink-0 w-10 h-10 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center">
              <AlertTriangle className="w-5 h-5 text-red-600" />
            </div>
            <div>
              <p className="font-semibold text-gray-900 dark:text-gray-100 mb-1">{deleteTarget.title}</p>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                This class will be permanently removed. This cannot be undone.
              </p>
            </div>
          </div>
        </Dialog>
      )}
    </Container>
  );
}
