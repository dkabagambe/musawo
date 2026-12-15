"use client";

import React, { useState, useEffect } from "react";
import { Calendar, Clock, Video, Users, MoreVertical, AlertTriangle, X, Plus, ChevronDown, ChevronUp } from "lucide-react";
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
  return date.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: false });
}

function formatTimeRange(start: string, durationMin: number): string {
  const startDate = new Date(start);
  const endDate = new Date(startDate.getTime() + durationMin * 60000);
  const startTime = startDate.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: false });
  const endTime = endDate.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: false });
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

function ClassCard({
  cls,
  canManage,
  onStart,
  onDelete,
}: {
  cls: LiveClass;
  canManage: boolean;
  onStart: () => void;
  onDelete: () => void;
}) {
  const scheduledDate = new Date(cls.scheduledAt);
  const day = scheduledDate.getDate();
  const month = scheduledDate.toLocaleDateString("en-US", { month: "short" });

  return (
    <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-5 hover:border-primary/40 transition-colors">
      <div className="flex items-start gap-4">
        {/* Date block */}
        <div className="flex-shrink-0 w-16 h-16 rounded-lg bg-primary/10 flex flex-col items-center justify-center">
          <div className="text-2xl font-bold text-primary leading-none">{day}</div>
          <div className="text-xs font-semibold text-primary/70 uppercase mt-1">{month}</div>
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-3 mb-2">
            <h3 className="font-bold text-gray-900 dark:text-gray-100 text-lg leading-tight">{cls.title}</h3>
          </div>
          
          <div className="space-y-1 text-sm text-gray-600 dark:text-gray-400">
            <p className="font-medium text-primary">{cls.course.title}</p>
            <div className="flex items-center gap-4 flex-wrap">
              <span className="flex items-center gap-1.5">
                <Clock className="w-4 h-4" />
                {formatTimeRange(cls.scheduledAt, cls.durationMin)}
              </span>
              <span className="flex items-center gap-1.5">
                <Calendar className="w-4 h-4" />
                {formatDuration(cls.durationMin)}
              </span>
              <Badge variant={cls.platform === "google_meet" ? "info" : "neutral"}>
                <Video className="w-3 h-3 mr-1 inline-block" />
                {cls.platform === "google_meet" ? "Google Meet" : "Zoom"}
              </Badge>
              {cls.status === "RESCHEDULED" && <Badge variant="warning">Rescheduled</Badge>}
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex-shrink-0 flex items-center gap-2">
          <a href={`/tutor/attendance?classId=${cls.id}`} className="no-underline">
            <Button variant="secondary" size="small">
              Roll call
            </Button>
          </a>
          {canManage && (
            <Button variant="primary" size="small" onClick={onStart}>
              Start class
            </Button>
          )}
          {canManage && (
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
    const response = await fetch("/api/tutor/classes", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ classId: cls.id, action }),
    });
    if (response.ok) {
      const result = await response.json();
      setClasses((rows) =>
        rows.map((row) =>
          row.id === cls.id
            ? { ...row, status: result.class?.status ?? (action === "start" ? "LIVE" : "COMPLETED"), joinUrl: result.joinUrl ?? row.joinUrl }
            : row
        )
      );
      if (result.externalRoomMustBeEnded)
        setClassMessage("Platform room still open. End the meeting in Google Meet or Zoom to disconnect existing guests.");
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
        <div role="status" className="mb-6 rounded-xl bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 px-4 py-3 text-sm text-amber-800 dark:text-amber-200">
          {classMessage}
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
              Join URL *
            </label>
            <input
              id="joinUrl"
              type="url"
              required
              value={form.joinUrl}
              onChange={(e) => setForm((f) => ({ ...f, joinUrl: e.target.value }))}
              className="w-full px-4 py-2.5 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-primary focus:border-transparent"
              placeholder="https://meet.google.com/..."
            />
            <p className="mt-1.5 text-xs text-gray-500">Provide the meeting link for students to join</p>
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
