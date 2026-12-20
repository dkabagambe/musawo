"use client";

import React, { useState, useEffect } from "react";
import { Calendar, Clock, Video, Users, MoreVertical, AlertTriangle, X, Plus, ChevronDown, ChevronUp, Link2, CalendarClock, XCircle, Check, Trash2 } from "lucide-react";
import LiveClassPanel from "@/components/live/LiveClassPanel";
import PresentationPanel from "@/components/live/PresentationPanel";
import GroupPanel from "@/components/live/GroupPanel";
import GroupWorkPanel from "@/components/live/GroupWorkPanel";
import EmptyState from "@/components/ui/EmptyState";
import Drawer from "@/components/ui/Drawer";
import Dialog from "@/components/ui/Dialog";
import CustomSelect from "@/components/ui/CustomSelect";
import CustomDateTimePicker from "@/components/ui/CustomDateTimePicker";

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

  // Sort each group: LIVE classes first, then by scheduled time
  const sortByLiveThenTime = (a: LiveClass, b: LiveClass) => {
    // LIVE classes always come first
    if (a.status === "LIVE" && b.status !== "LIVE") return -1;
    if (a.status !== "LIVE" && b.status === "LIVE") return 1;
    // Within same status, sort by scheduled time
    return new Date(a.scheduledAt).getTime() - new Date(b.scheduledAt).getTime();
  };

  today.sort(sortByLiveThenTime);
  thisWeek.sort(sortByLiveThenTime);
  later.sort(sortByLiveThenTime);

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
  const month = scheduledDate.toLocaleDateString("en-US", { month: "short" }).toUpperCase();

  const needsLink = isPlaceholderUrl(cls.joinUrl);
  const [showLinkInput, setShowLinkInput] = useState(false);
  const [linkValue, setLinkValue] = useState("");
  const [savingLink, setSavingLink] = useState(false);
  const [linkError, setLinkError] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);

  // Reset link input when closing panel
  useEffect(() => {
    if (!showLinkInput) {
      setLinkValue("");
      setLinkError("");
    }
  }, [showLinkInput]);

  // Auto-focus input when panel opens
  useEffect(() => {
    if (showLinkInput) {
      const input = document.getElementById(`link-input-${cls.id}`);
      if (input) {
        setTimeout(() => input.focus(), 100);
      }
    }
  }, [showLinkInput, cls.id]);

  // Close menu on Escape key
  useEffect(() => {
    if (!menuOpen) return;
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, [menuOpen]);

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

  const platformLabel = detectPlatformLabel(cls.platform, cls.joinUrl);

  return (
    <div 
      id={`class-card-${cls.id}`} 
      className={`tutor-class-card ${cls.status === "LIVE" ? "tutor-class-card-live" : ""}`}
    >
      {/* Top row with date, content, and actions */}
      <div className="tutor-class-card-top">
        {/* Date box */}
        <div className="tutor-class-date">
          <div className="tutor-class-day">{day}</div>
          <div className="tutor-class-month">{month}</div>
        </div>

        {/* Content */}
        <div className="tutor-class-content">
          <h3 className="tutor-class-title">{cls.title}</h3>
          <p className="tutor-class-course">{cls.course.title}</p>
          
          <div className="tutor-class-meta">
            <span className="tutor-class-meta-item">
              <Clock className="w-4 h-4" />
              <span>{formatTimeRange(cls.scheduledAt, cls.durationMin)}</span>
            </span>
            <span className="tutor-class-meta-item">
              <Calendar className="w-4 h-4" />
              <span>{formatDuration(cls.durationMin)}</span>
            </span>
            <span className={`tutor-class-badge ${platformLabel === 'Google Meet' ? 'google-meet' : 'zoom'}`}>
              <Video className="w-3 h-3" />
              <span>{platformLabel}</span>
            </span>
          </div>
        </div>

        {/* Actions */}
        <div className="tutor-class-actions">
          <a href={`/tutor/attendance?classId=${cls.id}`} className="tutor-class-btn-roll-call">
            <Users className="w-4 h-4" />
            <span>Roll call</span>
          </a>
          {canManage && cls.status !== "LIVE" && !showLinkInput && (
            <button onClick={handleStartClick} className="tutor-class-btn-start">
              <span>Start class</span>
            </button>
          )}
          {canManage && cls.status !== "LIVE" && showLinkInput && (
            <button 
              onClick={() => setShowLinkInput(false)} 
              className="tutor-class-btn-cancel"
            >
              <span>Cancel</span>
            </button>
          )}
          {canManage && cls.status === "LIVE" && (
            <button onClick={onStart} className="tutor-class-btn-end">
              <span>End class</span>
            </button>
          )}
          {canManage && (
            <div className="tutor-class-menu-wrap">
              <button
                onClick={() => setMenuOpen(!menuOpen)}
                className="tutor-class-menu-btn"
                aria-label="Class actions"
                aria-expanded={menuOpen}
                aria-haspopup="menu"
              >
                <MoreVertical className="w-5 h-5" />
              </button>
              {menuOpen && (
                <>
                  <div className="tutor-class-menu-backdrop" onClick={() => setMenuOpen(false)} />
                  <div className="tutor-class-menu">
                    <button
                      onClick={() => {
                        setMenuOpen(false);
                        // TODO: Implement reschedule
                      }}
                      className="tutor-class-menu-item"
                    >
                      <CalendarClock />
                      <span>Reschedule</span>
                    </button>
                    <div className="tutor-class-menu-divider" />
                    <button
                      onClick={() => {
                        setMenuOpen(false);
                        onDelete();
                      }}
                      className="tutor-class-menu-item danger"
                    >
                      <XCircle />
                      <span>Cancel class</span>
                    </button>
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Panel - full width second row */}
      {showLinkInput && (
        <div className="tutor-class-link-input">
          <div className="tutor-class-link-header">
            <div className="tutor-class-link-title">
              <Link2 />
              <span>Paste your Google Meet link to start</span>
            </div>
            <button
              onClick={() => setShowLinkInput(false)}
              className="tutor-class-link-close"
              aria-label="Close"
            >
              <X />
            </button>
          </div>
          <p className="tutor-class-link-helper">
            Paste a new Google Meet link each time you start this class. Link is not saved.
          </p>
          <form 
            className="tutor-class-link-form"
            onSubmit={(e) => {
              e.preventDefault();
              handleSaveAndStart();
            }}
          >
            <div className="tutor-class-link-field-wrap">
              <label htmlFor={`link-input-${cls.id}`} className="tutor-class-link-label">
                Meeting link
              </label>
              <input
                id={`link-input-${cls.id}`}
                name={`meetingLink-${cls.id}`}
                type="url"
                value={linkValue}
                onChange={(e) => { setLinkValue(e.target.value); setLinkError(""); }}
                onKeyDown={(e) => { 
                  if (e.key === "Escape") setShowLinkInput(false); 
                }}
                placeholder="https://meet.google.com/xxx-xxxx-xxx"
                className={`tutor-class-link-field ${linkError ? 'error' : linkValue && linkValue.startsWith('https://') ? 'success' : ''}`}
                aria-invalid={linkError ? "true" : "false"}
                aria-describedby={linkError ? `link-error-${cls.id}` : undefined}
              />
              {linkValue && linkValue.startsWith('https://') && !linkError && (
                <span className="tutor-class-link-check" aria-hidden="true">
                  <Check />
                </span>
              )}
            </div>
            <button 
              type="submit"
              disabled={savingLink || !linkValue.trim()}
              className="tutor-class-link-submit"
            >
              {savingLink ? "Starting…" : "Start class"}
            </button>
          </form>
          {linkError && (
            <p id={`link-error-${cls.id}`} className="tutor-class-link-error-text" role="alert">
              {linkError}
            </p>
          )}
        </div>
      )}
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
  const [scrollToClassId, setScrollToClassId] = useState<string | null>(null);
  const [menuOpen, setMenuOpen] = useState<string | null>(null);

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

  // Auto-scroll to live class panel when a class is started
  useEffect(() => {
    if (scrollToClassId) {
      const timer = setTimeout(() => {
        const element = document.getElementById(`class-card-${scrollToClassId}`);
        if (element) {
          element.scrollIntoView({ behavior: "smooth", block: "start" });
        }
        setScrollToClassId(null);
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [scrollToClassId]);

  const selectedCourse = courses.find((c) => c.id === form.courseId);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    
    // Validate: don't allow creating classes in past days (before today)
    if (form.scheduledAt) {
      const scheduledDate = new Date(form.scheduledAt);
      const now = new Date();
      const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      
      if (scheduledDate < startOfToday) {
        setError("Cannot create a class in the past. Please choose today or a future date.");
        return;
      }
    }
    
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
    
    // Optimistic update - immediately change status before API call
    if (action === "stop") {
      setClasses((rows) =>
        rows.map((row) =>
          row.id === cls.id ? { ...row, status: "COMPLETED" } : row
        )
      );
    } else {
      // Optimistically set to LIVE for instant panel appearance
      setClasses((rows) =>
        rows.map((row) =>
          row.id === cls.id ? { ...row, status: "LIVE" } : row
        )
      );
      // Trigger scroll to the live panel after state update
      setScrollToClassId(cls.id);
    }
    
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
      // Revert optimistic update on error
      if (action === "stop") {
        setClasses((rows) =>
          rows.map((row) =>
            row.id === cls.id ? { ...row, status: "LIVE" } : row
          )
        );
      } else {
        // Revert start action on error
        setClasses((rows) =>
          rows.map((row) =>
            row.id === cls.id ? { ...row, status: "SCHEDULED" } : row
          )
        );
      }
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
    setClassMessage("");
    try {
      const res = await fetch(`/api/tutor/classes/${deleteTarget.id}`, { method: "DELETE" });
      if (res.ok) {
        setClasses((prev) => prev.filter((c) => c.id !== deleteTarget.id));
        setClassMessage("Class deleted. Attendance records have been kept.");
      } else {
        const data = await res.json();
        setClassMessage(data.error ?? "Could not delete class.");
      }
    } catch {
      setClassMessage("Network error. Please try again.");
    } finally {
      setDeleting(false);
      setDeleteTarget(null);
    }
  }

  // Filter classes: scheduled vs past
  // Show all SCHEDULED/RESCHEDULED/LIVE classes regardless of scheduled time
  // (tutors may need to start late classes, and newly created classes should always appear)
  // groupClassesByTime will bucket into Today/This week/Later based on scheduledAt
  const scheduled = classes.filter((c) => 
    ["SCHEDULED", "RESCHEDULED", "LIVE"].includes(c.status)
  );
  
  const past = classes.filter((c) => 
    ["COMPLETED", "CANCELLED"].includes(c.status)
  );

  const { today, thisWeek, later } = groupClassesByTime(scheduled);

  return (
    <div className="tutor-classes-page">
      {/* Page Header */}
      <div className="tutor-classes-header">
        <div className="tutor-classes-header-left">
          <h1 className="tutor-classes-title">My Classes</h1>
          {/* Badge shows total upcoming count (Today + This week + Later) */}
          <span className="tutor-classes-badge">
            {scheduled.length} upcoming
          </span>
        </div>
        <p className="tutor-classes-subtitle">
          Your scheduled classes
        </p>
        {canManageClasses && (
          <button 
            onClick={() => setShowForm(true)}
            className="tutor-classes-new-btn"
          >
            <Plus className="w-4 h-4" />
            <span>New class</span>
          </button>
        )}
      </div>

      {classMessage && (
        <div role="alert" className="tutor-classes-alert">
          <span>{classMessage}</span>
          <button onClick={() => setClassMessage("")} className="tutor-classes-alert-close" aria-label="Dismiss">✕</button>
        </div>
      )}

      {loading ? (
        <div className="tutor-classes-loading">Loading classes...</div>
      ) : (
        <div className="tutor-classes-sections">
          {/* Today */}
          {today.length > 0 && (
            <section className="tutor-classes-section">
              <h2 className="tutor-classes-section-title">
                Today
                <span className="tutor-classes-section-count">{today.length}</span>
              </h2>
              <div className="tutor-classes-list">
                {today.map((cls) => (
                  <React.Fragment key={cls.id}>
                    <ClassCard
                      cls={cls}
                      canManage={canManageClasses}
                      onStart={() => handleStartStop(cls)}
                      onLinkSaved={(id, url) => setClasses(rows => rows.map(r => r.id === id ? { ...r, joinUrl: url } : r))}
                      onDelete={() => setDeleteTarget(cls)}
                    />
                    {/* Live controls panel - shown for any LIVE class regardless of section */}
                    {cls.status === "LIVE" && (
                      <>
                        <LiveClassPanel
                          classId={cls.id}
                          joinUrl={cls.joinUrl}
                          onStop={() => handleStartStop(cls)}
                        />
                        {canManageClasses && (
                          <div className="tutor-classes-list">
                            <PresentationPanel classId={cls.id} />
                            <GroupPanel classId={cls.id} courseId={cls.course.id} />
                            <GroupWorkPanel classId={cls.id} isInstructor />
                          </div>
                        )}
                      </>
                    )}
                  </React.Fragment>
                ))}
              </div>
            </section>
          )}

          {/* This week */}
          {thisWeek.length > 0 && (
            <section className="tutor-classes-section">
              <h2 className="tutor-classes-section-title">
                This week
                <span className="tutor-classes-section-count">{thisWeek.length}</span>
              </h2>
              <div className="tutor-classes-list">
                {thisWeek.map((cls) => (
                  <React.Fragment key={cls.id}>
                    <ClassCard
                      cls={cls}
                      canManage={canManageClasses}
                      onStart={() => handleStartStop(cls)}
                      onLinkSaved={(id, url) => setClasses(rows => rows.map(r => r.id === id ? { ...r, joinUrl: url } : r))}
                      onDelete={() => setDeleteTarget(cls)}
                    />
                    {/* Live controls panel - shown for any LIVE class regardless of section */}
                    {cls.status === "LIVE" && (
                      <>
                        <LiveClassPanel
                          classId={cls.id}
                          joinUrl={cls.joinUrl}
                          onStop={() => handleStartStop(cls)}
                        />
                        {canManageClasses && (
                          <div className="tutor-classes-list">
                            <PresentationPanel classId={cls.id} />
                            <GroupPanel classId={cls.id} courseId={cls.course.id} />
                            <GroupWorkPanel classId={cls.id} isInstructor />
                          </div>
                        )}
                      </>
                    )}
                  </React.Fragment>
                ))}
              </div>
            </section>
          )}

          {/* Later */}
          {later.length > 0 && (
            <section className="tutor-classes-section">
              <h2 className="tutor-classes-section-title">
                Later
                <span className="tutor-classes-section-count">{later.length}</span>
              </h2>
              <div className="tutor-classes-list">
                {later.map((cls) => (
                  <React.Fragment key={cls.id}>
                    <ClassCard
                      cls={cls}
                      canManage={canManageClasses}
                      onStart={() => handleStartStop(cls)}
                      onLinkSaved={(id, url) => setClasses(rows => rows.map(r => r.id === id ? { ...r, joinUrl: url } : r))}
                      onDelete={() => setDeleteTarget(cls)}
                    />
                    {/* Live controls panel - shown for any LIVE class regardless of section */}
                    {cls.status === "LIVE" && (
                      <>
                        <LiveClassPanel
                          classId={cls.id}
                          joinUrl={cls.joinUrl}
                          onStop={() => handleStartStop(cls)}
                        />
                        {canManageClasses && (
                          <div className="tutor-classes-list">
                            <PresentationPanel classId={cls.id} />
                            <GroupPanel classId={cls.id} courseId={cls.course.id} />
                            <GroupWorkPanel classId={cls.id} isInstructor />
                          </div>
                        )}
                      </>
                    )}
                  </React.Fragment>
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
                  <button onClick={() => setShowForm(true)} className="tutor-classes-empty-btn">
                    Schedule a class
                  </button>
                ) : undefined
              }
            />
          )}

          {/* Past classes */}
          {past.length > 0 && (
            <section className="tutor-classes-past">
              <button
                onClick={() => setShowPastClasses(!showPastClasses)}
                className="tutor-classes-past-toggle"
              >
                <span>Past classes ({past.length})</span>
                {showPastClasses ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
              </button>
              
              {showPastClasses && (
                <div className="tutor-classes-past-list">
                  {past.map((cls) => (
                    <div key={cls.id} className="tutor-class-past-card">
                      <div className="tutor-class-past-content">
                        <h3 className="tutor-class-past-title">{cls.title}</h3>
                        <div className="tutor-class-past-meta">
                          <span>{cls.course.title}</span>
                          <span>•</span>
                          <span>{formatDate(cls.scheduledAt)}</span>
                          <span className={`tutor-class-past-badge ${cls.status === 'COMPLETED' ? 'completed' : 'cancelled'}`}>
                            {cls.status === "COMPLETED" ? "Completed" : "Cancelled"}
                          </span>
                        </div>
                      </div>
                      <div className="tutor-class-past-actions">
                        {cls.status === "COMPLETED" && (
                          <>
                            <a href={`/tutor/attendance?classId=${cls.id}`} className="tutor-class-past-btn">Attendance</a>
                            {cls.recordingUrl && (
                              <a href={cls.recordingUrl} target="_blank" rel="noopener noreferrer" className="tutor-class-past-btn">Recording</a>
                            )}
                            {canManageClasses && (
                              <button onClick={() => handleRestart(cls)} className="tutor-class-past-btn-primary">
                                Restart
                              </button>
                            )}
                          </>
                        )}
                        {canManageClasses && (
                          <div className="tutor-class-menu-wrap">
                            <button
                              onClick={() => setMenuOpen(cls.id)}
                              className="tutor-class-menu-btn"
                              aria-label="Past class actions"
                              aria-expanded={menuOpen === cls.id}
                              aria-haspopup="menu"
                            >
                              <MoreVertical className="w-5 h-5" />
                            </button>
                            {menuOpen === cls.id && (
                              <>
                                <div className="tutor-class-menu-backdrop" onClick={() => setMenuOpen(null)} />
                                <div className="tutor-class-menu">
                                  <button
                                    onClick={() => {
                                      setMenuOpen(null);
                                      setDeleteTarget(cls);
                                    }}
                                    className="tutor-class-menu-item danger"
                                  >
                                    <Trash2 />
                                    <span>Delete class</span>
                                  </button>
                                </div>
                              </>
                            )}
                          </div>
                        )}
                      </div>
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
        <form onSubmit={handleSubmit} className="tutor-class-form">
          {error && (
            <div role="alert" className="tutor-class-form-error">
              {error}
            </div>
          )}

          <div className="tutor-class-form-field">
            <label className="tutor-class-form-label" id="new-class-courseId-label" htmlFor="new-class-courseId">
              Course *
            </label>
            <CustomSelect
              id="new-class-courseId"
              name="courseId"
              value={form.courseId}
              onChange={(value) => setForm((f) => ({ ...f, courseId: value, blockName: "" }))}
              required
              options={[
                { value: "", label: "Select a course" },
                ...courses.map((c) => ({ value: c.id, label: c.title })),
              ]}
            />
          </div>

          <div className="tutor-class-form-field">
            <label className="tutor-class-form-label" htmlFor="new-class-blockName">
              Block/Topic (optional)
            </label>
            <input
              id="new-class-blockName"
              name="blockName"
              type="text"
              value={form.blockName}
              onChange={(e) => setForm((f) => ({ ...f, blockName: e.target.value }))}
              className="tutor-class-form-input"
              placeholder="e.g., Block 1, Module 2"
            />
          </div>

          <div className="tutor-class-form-field">
            <label className="tutor-class-form-label" htmlFor="new-class-title">
              Title *
            </label>
            <input
              id="new-class-title"
              name="title"
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
              className="tutor-class-form-input"
              placeholder="Week 1 Introduction"
            />
          </div>

          <div className="tutor-class-form-row">
            <div className="tutor-class-form-field">
              <label className="tutor-class-form-label" id="new-class-scheduledAt-label" htmlFor="new-class-scheduledAt">
                Date & time *
              </label>
              <CustomDateTimePicker
                id="new-class-scheduledAt"
                name="scheduledAt"
                value={form.scheduledAt}
                onChange={(value) => setForm((f) => ({ ...f, scheduledAt: value }))}
                required
              />
            </div>

            <div className="tutor-class-form-field">
              <label className="tutor-class-form-label" htmlFor="new-class-durationMin">
                Duration (minutes) *
              </label>
              <input
                id="new-class-durationMin"
                name="durationMin"
                type="number"
                min="15"
                max="240"
                value={form.durationMin}
                onChange={(e) => setForm((f) => ({ ...f, durationMin: e.target.value }))}
                className="tutor-class-form-input"
              />
            </div>
          </div>

          <div className="tutor-class-form-field">
            <label className="tutor-class-form-label" id="new-class-platform-label" htmlFor="new-class-platform">
              Platform *
            </label>
            <CustomSelect
              id="new-class-platform"
              name="platform"
              value={form.platform}
              onChange={(value) => setForm((f) => ({ ...f, platform: value }))}
              options={[
                { value: "google_meet", label: "Google Meet" },
                { value: "zoom", label: "Zoom" },
              ]}
              renderOptionIcon={(value) =>
                value === "google_meet" ? <Video className="w-4 h-4" aria-hidden="true" /> : null
              }
            />
          </div>

          <div className="tutor-class-form-field">
            <label className="tutor-class-form-label" htmlFor="new-class-joinUrl">
              Meeting link <span className="tutor-class-form-optional">(optional — you can add it when starting)</span>
            </label>
            <input
              id="new-class-joinUrl"
              name="joinUrl"
              type="url"
              value={form.joinUrl}
              onChange={(e) => setForm((f) => ({ ...f, joinUrl: e.target.value }))}
              className="tutor-class-form-input"
              placeholder="https://meet.google.com/xxx-xxxx-xxx"
            />
            <p className="tutor-class-form-hint">Leave blank and paste the link when you&apos;re ready to start the class</p>
          </div>

          <label className="tutor-class-form-checkbox">
            <input
              type="checkbox"
              checked={form.selfCheckIn}
              onChange={(e) => setForm((f) => ({ ...f, selfCheckIn: e.target.checked }))}
              className="tutor-class-form-checkbox-input"
            />
            <span>Allow students to self-check in</span>
          </label>

          <div className="tutor-class-form-actions">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="tutor-class-form-btn-cancel"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="tutor-class-form-btn-submit"
            >
              {submitting ? "Scheduling…" : "Schedule class"}
            </button>
          </div>
        </form>
      </Drawer>

      {/* Delete/Cancel confirmation */}
      <Dialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title={deleteTarget && ["COMPLETED", "CANCELLED"].includes(deleteTarget.status) ? "Delete class" : "Cancel this class"}
        size="sm"
      >
        <div className="tutor-class-delete-dialog">
          {deleteTarget && ["COMPLETED", "CANCELLED"].includes(deleteTarget.status) ? (
            <>
              <p className="tutor-class-delete-text">
                Delete this past class? Attendance records will be kept.
              </p>
              <div className="tutor-class-delete-actions">
                <button
                  onClick={() => setDeleteTarget(null)}
                  disabled={deleting}
                  className="tutor-class-delete-btn-cancel"
                >
                  Cancel
                </button>
                <button
                  onClick={confirmDelete}
                  disabled={deleting}
                  className="tutor-class-delete-btn-confirm"
                >
                  {deleting ? "Deleting…" : "Delete class"}
                </button>
              </div>
            </>
          ) : (
            <>
              <div className="tutor-class-delete-icon">
                <AlertTriangle />
              </div>
              <p className="tutor-class-delete-text">
                Are you sure you want to cancel <strong>{deleteTarget?.title}</strong>?
                {deleteTarget && (
                  <span className="tutor-class-delete-date">
                    {" "}Scheduled for {formatDate(deleteTarget.scheduledAt)} at {formatTime(deleteTarget.scheduledAt)}
                  </span>
                )}
              </p>
              <p className="tutor-class-delete-subtext">
                Students will be notified about the cancellation.
              </p>
              <div className="tutor-class-delete-actions">
                <button
                  onClick={() => setDeleteTarget(null)}
                  disabled={deleting}
                  className="tutor-class-delete-btn-cancel"
                >
                  Keep class
                </button>
                <button
                  onClick={confirmDelete}
                  disabled={deleting}
                  className="tutor-class-delete-btn-confirm"
                >
                  {deleting ? "Cancelling…" : "Yes, cancel class"}
                </button>
              </div>
            </>
          )}
        </div>
      </Dialog>
    </div>
  );
}
