"use client";

import React, { useState, useCallback } from "react";
import {
  Calendar,
  List,
  ChevronLeft,
  ChevronRight,
  Download,
  Plus,
  X,
  Clock,
  MapPin,
  Users,
  Video,
  AlertTriangle,
  RefreshCw,
  Trash2,
} from "lucide-react";
import CreateClassModal from "./CreateClassModal";
import RescheduleModal from "./RescheduleModal";
import CancelModal from "./CancelModal";
import LiveClassPanel from "@/components/live/LiveClassPanel";
import { formatTime, formatDate, eatDateKey } from "@/lib/format";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface TimetableClass {
  id: string;
  title: string;
  scheduledAt: string;
  durationMin: number;
  joinUrl: string;
  platform: string;
  status: string;
  venue: string | null;
  recordingUrl: string | null;
  cancelReason: string | null;
  rescheduleReason: string | null;
  originalScheduledAt: string | null;
  studentCount: number;
  course: { id: string; title: string; courseCode: string | null };
  block: { id: string; title: string; order: number } | null;
}

interface CourseOption {
  id: string;
  title: string;
  courseCode: string | null;
}

interface Props {
  initialClasses: TimetableClass[];
  courses: CourseOption[];
  userId: string;
}

// ─── Colour palette per course (cycles through) ───────────────────────────────

const COURSE_COLOURS = [
  { bg: "bg-blue-100 dark:bg-blue-900/30", border: "border-blue-400", text: "text-blue-800 dark:text-blue-200", dot: "bg-blue-500" },
  { bg: "bg-emerald-100 dark:bg-emerald-900/30", border: "border-emerald-400", text: "text-emerald-800 dark:text-emerald-200", dot: "bg-emerald-500" },
  { bg: "bg-violet-100 dark:bg-violet-900/30", border: "border-violet-400", text: "text-violet-800 dark:text-violet-200", dot: "bg-violet-500" },
  { bg: "bg-orange-100 dark:bg-orange-900/30", border: "border-orange-400", text: "text-orange-800 dark:text-orange-200", dot: "bg-orange-500" },
  { bg: "bg-rose-100 dark:bg-rose-900/30", border: "border-rose-400", text: "text-rose-800 dark:text-rose-200", dot: "bg-rose-500" },
  { bg: "bg-teal-100 dark:bg-teal-900/30", border: "border-teal-400", text: "text-teal-800 dark:text-teal-200", dot: "bg-teal-500" },
  { bg: "bg-amber-100 dark:bg-amber-900/30", border: "border-amber-400", text: "text-amber-800 dark:text-amber-200", dot: "bg-amber-500" },
  { bg: "bg-sky-100 dark:bg-sky-900/30", border: "border-sky-400", text: "text-sky-800 dark:text-sky-200", dot: "bg-sky-500" },
];

// ─── Helpers ──────────────────────────────────────────────────────────────────

// fmtTime and fmtDate are imported from @/lib/format (Africa/Kampala, consistent on server + browser)
// Local aliases for brevity:
const fmtTime = formatTime;
const fmtDate = formatDate;

function startOfWeek(d: Date) {
  const copy = new Date(d);
  const day = copy.getDay(); // 0=Sun
  copy.setDate(copy.getDate() - day);
  copy.setHours(0, 0, 0, 0);
  return copy;
}

function addDays(d: Date, n: number) {
  const copy = new Date(d);
  copy.setDate(copy.getDate() + n);
  return copy;
}

function addWeeks(d: Date, n: number) {
  return addDays(d, n * 7);
}

function addMonths(d: Date, n: number) {
  const copy = new Date(d);
  copy.setMonth(copy.getMonth() + n);
  return copy;
}

function isSameDay(a: Date, b: Date) {
  return eatDateKey(a) === eatDateKey(b);
}

function isSameMonth(a: Date, b: Date) {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth();
}

function getEndTime(cls: TimetableClass) {
  return new Date(new Date(cls.scheduledAt).getTime() + cls.durationMin * 60_000);
}

function detectOverlaps(classes: TimetableClass[]): Set<string> {
  const overlapping = new Set<string>();
  for (let i = 0; i < classes.length; i++) {
    for (let j = i + 1; j < classes.length; j++) {
      const a = classes[i]!, b = classes[j]!;
      if (a.status === "CANCELLED" || b.status === "CANCELLED") continue;
      const aStart = new Date(a.scheduledAt).getTime();
      const aEnd = aStart + a.durationMin * 60_000;
      const bStart = new Date(b.scheduledAt).getTime();
      const bEnd = bStart + b.durationMin * 60_000;
      if (aStart < bEnd && aEnd > bStart) {
        overlapping.add(a.id);
        overlapping.add(b.id);
      }
    }
  }
  return overlapping;
}

const STATUS_LABEL: Record<string, { label: string; cls: string }> = {
  SCHEDULED: { label: "Scheduled", cls: "badge-info" },
  LIVE: { label: "Live now", cls: "badge-danger" },
  COMPLETED: { label: "Completed", cls: "badge-success" },
  CANCELLED: { label: "Cancelled", cls: "badge" },
  RESCHEDULED: { label: "Rescheduled", cls: "badge bg-amber-100 text-amber-800 border-amber-300" },
};

// ─── Detail Panel ─────────────────────────────────────────────────────────────

function DetailPanel({
  cls,
  onClose,
  colour,
  isOverlap,
  onReschedule,
  onCancel,
  onStartStop,
  onDelete,
}: {
  cls: TimetableClass;
  onClose: () => void;
  colour: (typeof COURSE_COLOURS)[0];
  isOverlap: boolean;
  onReschedule: (cls: TimetableClass) => void;
  onCancel: (cls: TimetableClass) => void;
  onStartStop: (cls: TimetableClass) => void;
  onDelete: (cls: TimetableClass) => void;
}) {
  const start = new Date(cls.scheduledAt);
  const end = getEndTime(cls);
  const statusInfo = STATUS_LABEL[cls.status] ?? { label: cls.status, cls: "badge" };
  const canAct = cls.status === "SCHEDULED" || cls.status === "RESCHEDULED";
  const canStart = canAct;
  const canStop = cls.status === "LIVE";
  const canDelete = cls.status !== "LIVE";

  return (
    <div
      role="dialog"
      aria-label="Class details"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4 bg-black/40"
      onClick={onClose}
    >
      <div
        className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className={`${colour.bg} border-b ${colour.border} px-6 py-5 rounded-t-2xl`}>
          <div className="flex items-start justify-between gap-3">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap mb-1">
                <span className={`badge text-xs ${statusInfo.cls}`}>{statusInfo.label}</span>
                {isOverlap && (
                  <span className="badge bg-yellow-100 text-yellow-800 border-yellow-300 text-xs flex items-center gap-1">
                    <AlertTriangle className="w-3 h-3" /> Overlap
                  </span>
                )}
              </div>
              <h2 className={`font-bold text-lg leading-tight ${colour.text}`}>{cls.title}</h2>
              <p className={`text-sm mt-0.5 ${colour.text} opacity-80`}>{cls.course.title}</p>
            </div>
            <button
              onClick={onClose}
              aria-label="Close"
              className="flex-shrink-0 p-1.5 rounded-lg hover:bg-black/10 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="px-6 py-5 space-y-4">
          {/* Date and time */}
          <div className="flex items-start gap-3">
            <Calendar className="w-4 h-4 text-gray-400 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-primary">{fmtDate(start)}</p>
              <p className="text-xs text-gray-500">
                {fmtTime(start)} to {fmtTime(end)} EAT ({cls.durationMin} min)
              </p>
              {cls.originalScheduledAt && (
                <p className="text-xs text-amber-600 mt-0.5">
                  Originally: {fmtDate(new Date(cls.originalScheduledAt))} {fmtTime(new Date(cls.originalScheduledAt))}
                </p>
              )}
            </div>
          </div>

          {/* Block */}
          {cls.block && (
            <div className="flex items-start gap-3">
              <List className="w-4 h-4 text-gray-400 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-gray-600 dark:text-gray-300">
                Block {cls.block.order}: {cls.block.title}
              </p>
            </div>
          )}

          {/* Venue */}
          {cls.venue && (
            <div className="flex items-start gap-3">
              <MapPin className="w-4 h-4 text-gray-400 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-gray-600 dark:text-gray-300">{cls.venue}</p>
            </div>
          )}

          {/* Students count */}
          <div className="flex items-start gap-3">
            <Users className="w-4 h-4 text-gray-400 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-gray-600 dark:text-gray-300">
              {cls.studentCount} student{cls.studentCount !== 1 ? "s" : ""} in attendance records
            </p>
          </div>

          {/* Join link */}
          {cls.joinUrl && cls.status !== "CANCELLED" && (
            <div className="flex items-start gap-3">
              <Video className="w-4 h-4 text-gray-400 flex-shrink-0 mt-0.5" />
              <a
                href={cls.joinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm text-primary hover:underline truncate"
              >
                {cls.joinUrl}
              </a>
            </div>
          )}

          {/* Reschedule reason */}
          {cls.rescheduleReason && (
            <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-700 rounded-xl px-4 py-3">
              <p className="text-xs font-semibold text-amber-700 dark:text-amber-400 mb-0.5">Reschedule reason</p>
              <p className="text-sm text-amber-800 dark:text-amber-300">{cls.rescheduleReason}</p>
            </div>
          )}

          {/* Cancel reason */}
          {cls.cancelReason && (
            <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-700 rounded-xl px-4 py-3">
              <p className="text-xs font-semibold text-red-700 dark:text-red-400 mb-0.5">Cancellation reason</p>
              <p className="text-sm text-red-800 dark:text-red-300">{cls.cancelReason}</p>
            </div>
          )}

          {/* Recording */}
          {cls.recordingUrl && (
            <div className="flex items-center gap-3 bg-surface rounded-xl px-4 py-3">
              <span className="text-xs font-semibold text-success">Recording available</span>
              <a
                href={cls.recordingUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-primary hover:underline truncate"
              >
                Watch replay
              </a>
            </div>
          )}

          {/* Actions */}
          <div className="flex flex-wrap gap-2 pt-2 border-t border-border">
            <a
              href={`/tutor/attendance?classId=${cls.id}`}
              className="btn-outline text-xs no-underline"
            >
              Roll call
            </a>
            {canStop && (
              <a
                href={cls.joinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary text-xs no-underline flex items-center gap-1"
              >
                <Video className="w-3 h-3" /> Open room
              </a>
            )}
            {canStart && (
              <button
                onClick={() => { onStartStop(cls); onClose(); }}
                className="btn-primary text-xs flex items-center gap-1.5"
              >
                Start class
              </button>
            )}
            {canStop && (
              <button
                onClick={() => { onStartStop(cls); onClose(); }}
                className="btn-outline text-xs text-danger border-danger/40 hover:bg-danger/5 flex items-center gap-1.5"
              >
                Stop class
              </button>
            )}
            {canAct && (
              <>
                <button
                  onClick={() => onReschedule(cls)}
                  className="btn-outline text-xs flex items-center gap-1.5"
                >
                  <RefreshCw className="w-3 h-3" /> Reschedule
                </button>
                <button
                  onClick={() => onCancel(cls)}
                  className="btn-outline text-xs text-danger border-danger/40 hover:bg-danger/5 flex items-center gap-1.5"
                >
                  <X className="w-3 h-3" /> Cancel class
                </button>
              </>
            )}
            {canDelete && (
              <button
                onClick={() => { onDelete(cls); onClose(); }}
                className="btn-outline text-xs text-danger border-danger/40 hover:bg-danger/5 flex items-center gap-1.5 ml-auto"
              >
                <Trash2 className="w-3 h-3" /> Delete
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Week View ────────────────────────────────────────────────────────────────

function WeekView({
  weekStart,
  classes,
  courseColourMap,
  overlapIds,
  onSelectClass,
}: {
  weekStart: Date;
  classes: TimetableClass[];
  courseColourMap: Map<string, number>;
  overlapIds: Set<string>;
  onSelectClass: (cls: TimetableClass) => void;
}) {
  const days = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));
  const today = new Date();

  return (
    <div className="overflow-x-auto w-full">
      <div className="min-w-[700px]">
        {/* Day headers */}
        <div className="grid grid-cols-7 gap-1 mb-1">
          {days.map((day) => {
            const isToday = isSameDay(day, today);
            return (
              <div key={day.toISOString()} className="text-center py-2">
                <p className="text-xs text-gray-400 uppercase tracking-wider">
                  {day.toLocaleDateString("en-GB", { weekday: "short", timeZone: "Africa/Kampala" })}
                </p>
                <p
                  className={`text-sm font-bold mt-0.5 w-8 h-8 rounded-full flex items-center justify-center mx-auto ${
                    isToday
                      ? "bg-primary text-white"
                      : "text-primary dark:text-gray-200"
                  }`}
                >
                  {day.getDate()}
                </p>
              </div>
            );
          })}
        </div>

        {/* Grid cells */}
        <div className="grid grid-cols-7 gap-1 min-h-[200px]">
          {days.map((day) => {
            const dayClasses = classes.filter((c) =>
              isSameDay(new Date(c.scheduledAt), day)
            );
            const isToday = isSameDay(day, today);
            return (
              <div
                key={day.toISOString()}
                className={`min-h-[160px] rounded-xl p-1.5 space-y-1 border ${
                  isToday
                    ? "bg-primary/5 border-primary/20"
                    : "bg-surface/40 border-border"
                }`}
              >
                {dayClasses.map((cls) => {
                  const colIdx = courseColourMap.get(cls.course.id) ?? 0;
                  const colour = COURSE_COLOURS[colIdx % COURSE_COLOURS.length]!;
                  const isOverlap = overlapIds.has(cls.id);
                  const isCancelled = cls.status === "CANCELLED";
                  return (
                    <button
                      key={cls.id}
                      onClick={() => onSelectClass(cls)}
                      title={`${cls.title} - ${fmtTime(new Date(cls.scheduledAt))}`}
                      className={`w-full text-left rounded-lg border-l-4 px-2 py-1.5 text-xs cursor-pointer transition-all hover:opacity-80 hover:shadow-sm ${colour.bg} ${colour.border} ${
                        isCancelled ? "opacity-50 line-through" : ""
                      } ${isOverlap ? "ring-2 ring-yellow-400 ring-offset-1" : ""}`}
                    >
                      <p className={`font-semibold truncate leading-tight ${colour.text}`}>
                        {cls.title}
                      </p>
                      <p className={`opacity-70 leading-tight mt-0.5 ${colour.text}`}>
                        {fmtTime(new Date(cls.scheduledAt))}
                      </p>
                      {cls.status === "LIVE" && (
                        <span className="inline-block w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
                      )}
                    </button>
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ─── Month View ───────────────────────────────────────────────────────────────

function MonthView({
  monthStart,
  classes,
  courseColourMap,
  overlapIds,
  onSelectClass,
}: {
  monthStart: Date;
  classes: TimetableClass[];
  courseColourMap: Map<string, number>;
  overlapIds: Set<string>;
  onSelectClass: (cls: TimetableClass) => void;
}) {
  const today = new Date();
  // Build weeks array
  const firstDay = new Date(monthStart.getFullYear(), monthStart.getMonth(), 1);
  const gridStart = startOfWeek(firstDay);
  const days: Date[] = [];
  let cursor = new Date(gridStart);
  while (days.length < 42) {
    days.push(new Date(cursor));
    cursor.setDate(cursor.getDate() + 1);
  }

  return (
    <div className="overflow-x-auto w-full">
      <div className="min-w-[700px]">
        {/* Day of week headers */}
        <div className="grid grid-cols-7 gap-1 mb-1">
          {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
            <div key={d} className="text-center text-xs text-gray-400 uppercase tracking-wider py-2 font-medium">
              {d}
            </div>
          ))}
        </div>
        {/* Calendar grid */}
        <div className="grid grid-cols-7 gap-1">
          {days.map((day) => {
            const isCurrentMonth = isSameMonth(day, monthStart);
            const isToday = isSameDay(day, today);
            const dayClasses = classes.filter((c) =>
              isSameDay(new Date(c.scheduledAt), day)
            );
            return (
              <div
                key={day.toISOString()}
                className={`min-h-[80px] rounded-lg p-1.5 border ${
                  isToday
                    ? "bg-primary/5 border-primary/30"
                    : isCurrentMonth
                    ? "bg-white dark:bg-gray-800/50 border-border"
                    : "bg-gray-50 dark:bg-gray-900/30 border-border opacity-50"
                }`}
              >
                <p
                  className={`text-xs font-semibold w-6 h-6 flex items-center justify-center rounded-full mb-1 ${
                    isToday
                      ? "bg-primary text-white"
                      : "text-gray-500 dark:text-gray-400"
                  }`}
                >
                  {day.getDate()}
                </p>
                <div className="space-y-0.5">
                  {dayClasses.slice(0, 3).map((cls) => {
                    const colIdx = courseColourMap.get(cls.course.id) ?? 0;
                    const colour = COURSE_COLOURS[colIdx % COURSE_COLOURS.length]!;
                    const isOverlap = overlapIds.has(cls.id);
                    return (
                      <button
                        key={cls.id}
                        onClick={() => onSelectClass(cls)}
                        title={cls.title}
                        className={`w-full text-left rounded px-1 py-0.5 text-[10px] font-medium truncate leading-tight ${colour.bg} ${colour.text} ${
                          cls.status === "CANCELLED" ? "opacity-40 line-through" : ""
                        } ${isOverlap ? "ring-1 ring-yellow-400" : ""}`}
                      >
                        {fmtTime(new Date(cls.scheduledAt))} {cls.title}
                      </button>
                    );
                  })}
                  {dayClasses.length > 3 && (
                    <p className="text-[10px] text-gray-400 pl-1">
                      +{dayClasses.length - 3} more
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ─── List View ────────────────────────────────────────────────────────────────

function ListView({
  classes,
  courseColourMap,
  overlapIds,
  onSelectClass,
  onDelete,
}: {
  classes: TimetableClass[];
  courseColourMap: Map<string, number>;
  overlapIds: Set<string>;
  onSelectClass: (cls: TimetableClass) => void;
  onDelete: (cls: TimetableClass) => void;
}) {
  const today = new Date();

  // Group by EAT calendar date (never use toDateString — it uses runtime local timezone)
  const groups = new Map<string, TimetableClass[]>();
  for (const cls of classes) {
    const key = eatDateKey(cls.scheduledAt);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key)!.push(cls);
  }
  // Sort groups by date ascending, and classes within each group by start time
  const sortedGroups = Array.from(groups.entries()).sort(([a], [b]) => a.localeCompare(b));
  for (const [, dayClasses] of sortedGroups) {
    dayClasses.sort((a, b) => new Date(a.scheduledAt).getTime() - new Date(b.scheduledAt).getTime());
  }

  if (classes.length === 0) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-2xl border border-border p-10 text-center">
        <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center mx-auto mb-3">
          <Calendar className="w-6 h-6 text-primary/40" />
        </div>
        <p className="text-gray-500 text-sm">No classes in this range.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6" data-testid="list-view">
      {sortedGroups.map(([dateKey, dayClasses]) => {
        const date = new Date(dayClasses[0]!.scheduledAt);
        const isToday = isSameDay(date, today);
        const isPast = date < today && !isToday;
        return (
          <div key={dateKey}>
            <div className={`flex items-center gap-3 mb-3 ${isPast ? "opacity-70" : ""}`}>
              <div
                className={`w-12 h-12 flex-shrink-0 rounded-xl flex flex-col items-center justify-center text-center ${
                  isToday ? "bg-primary text-white" : "bg-surface border border-border"
                }`}
              >
                <span className={`text-[10px] font-bold uppercase leading-none ${isToday ? "text-white/80" : "text-gray-400"}`}>
                  {date.toLocaleDateString("en-GB", { month: "short", timeZone: "Africa/Kampala" })}
                </span>
                <span className={`text-xl font-extrabold leading-tight ${isToday ? "text-white" : "text-primary"}`}>
                  {date.getDate()}
                </span>
                <span className={`text-[9px] leading-none ${isToday ? "text-white/70" : "text-gray-400"}`}>
                  {date.toLocaleDateString("en-GB", { weekday: "short", timeZone: "Africa/Kampala" })}
                </span>
              </div>
              <div>
                <p className={`text-sm font-bold ${isToday ? "text-primary" : "text-gray-700 dark:text-gray-200"}`}>
                  {isToday ? "Today" : date.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", timeZone: "Africa/Kampala" })}
                </p>
                <p className="text-xs text-gray-400">{dayClasses.length} class{dayClasses.length !== 1 ? "es" : ""}</p>
              </div>
            </div>
            <div className="space-y-2 pl-16">
              {dayClasses.map((cls) => {
                const colIdx = courseColourMap.get(cls.course.id) ?? 0;
                const colour = COURSE_COLOURS[colIdx % COURSE_COLOURS.length]!;
                const isOverlap = overlapIds.has(cls.id);
                const statusInfo = STATUS_LABEL[cls.status] ?? { label: cls.status, cls: "badge" };
                const start = new Date(cls.scheduledAt);
                const end = getEndTime(cls);
                return (
                  <button
                    key={cls.id}
                    onClick={() => onSelectClass(cls)}
                    data-testid="timetable-entry"
                    data-class-id={cls.id}
                    data-scheduled-at={cls.scheduledAt}
                    className={`w-full text-left bg-white dark:bg-gray-800 rounded-xl border ${
                      isOverlap ? "border-yellow-300 ring-2 ring-yellow-200" : "border-border"
                    } p-4 flex items-start gap-4 shadow-sm hover:shadow-md transition-shadow cursor-pointer group`}
                  >
                    {/* Colour stripe */}
                    <div className={`w-1 self-stretch rounded-full flex-shrink-0 ${colour.dot}`} />
                    {/* Main content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <h3 className={`font-bold text-sm ${cls.status === "CANCELLED" ? "line-through text-gray-400" : "text-primary"}`}>
                          {cls.title}
                        </h3>
                        <span className={`badge text-xs ${statusInfo.cls}`}>{statusInfo.label}</span>
                        {isOverlap && (
                          <span className="badge bg-yellow-100 text-yellow-800 border-yellow-300 text-xs flex items-center gap-1">
                            <AlertTriangle className="w-3 h-3" /> Overlap
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-gray-500 mb-1">{cls.course.title}</p>
                      <div className="flex items-center gap-4 flex-wrap text-xs text-gray-400">
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {fmtTime(start)} to {fmtTime(end)}
                        </span>
                        {cls.venue && (
                          <span className="flex items-center gap-1">
                            <MapPin className="w-3 h-3" />
                            {cls.venue}
                          </span>
                        )}
                        {cls.block && (
                          <span>Block {cls.block.order}: {cls.block.title}</span>
                        )}
                        <span className="flex items-center gap-1">
                          <Users className="w-3 h-3" />
                          {cls.studentCount}
                        </span>
                      </div>
                    </div>
                    {/* Action buttons */}
                    <div className="flex-shrink-0 flex items-center gap-2">
                      {/* Delete button - visible when not LIVE */}
                      {cls.status !== "LIVE" && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onDelete(cls);
                          }}
                          className="p-2 rounded-lg text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors opacity-0 group-hover:opacity-100"
                          aria-label="Delete class"
                          title="Delete class"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                      {/* Join link */}
                      {cls.status === "LIVE" && (
                        <span className="flex-shrink-0 badge badge-danger text-xs animate-pulse">LIVE</span>
                      )}
                      {cls.joinUrl && cls.status === "SCHEDULED" && (
                        <span className="flex-shrink-0 text-xs text-primary opacity-0 group-hover:opacity-100 transition-opacity">
                          <Video className="w-4 h-4" />
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ─── Delete Confirm Modal ─────────────────────────────────────────────────────

function DeleteConfirmModal({
  cls,
  onConfirm,
  onCancel,
  deleting,
}: {
  cls: TimetableClass;
  onConfirm: () => void;
  onCancel: () => void;
  deleting: boolean;
}) {
  return (
    <div
      role="dialog"
      aria-label="Confirm delete"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50"
      onClick={onCancel}
    >
      <div
        className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl w-full max-w-sm p-6 space-y-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start gap-3">
          <div className="flex-shrink-0 w-10 h-10 rounded-full bg-danger/10 flex items-center justify-center">
            <AlertTriangle className="w-5 h-5 text-danger" />
          </div>
          <div className="flex-1 min-w-0">
            <h2 className="font-bold text-gray-900 dark:text-gray-100">Delete class?</h2>
            <p className="text-sm text-gray-500 mt-1">
              <span className="font-medium text-gray-700 dark:text-gray-300">{cls.title}</span> will be permanently removed. This cannot be undone.
            </p>
          </div>
          <button onClick={onCancel} className="flex-shrink-0 p-1 rounded-lg hover:bg-surface transition-colors">
            <X className="w-4 h-4 text-gray-400" />
          </button>
        </div>
        <div className="flex gap-3 pt-2">
          <button onClick={onCancel} disabled={deleting} className="btn-outline flex-1">
            Cancel
          </button>
          <button
            onClick={onConfirm}
            disabled={deleting}
            className="flex-1 bg-danger text-white rounded-xl px-4 py-2 text-sm font-semibold hover:bg-red-600 transition-colors disabled:opacity-50"
          >
            {deleting ? "Deleting…" : "Delete"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── This Week Panel ─────────────────────────────────────────────────────────

function ThisWeekPanel({
  classes,
  courseColourMap,
  onSelectClass,
  onStartStop,
}: {
  classes: TimetableClass[];
  courseColourMap: Map<string, number>;
  onSelectClass: (cls: TimetableClass) => void;
  onStartStop: (cls: TimetableClass) => void;
}) {
  const now = new Date();
  const weekEnd = addDays(now, 7);

  const upcoming = classes
    .filter((c) => {
      if (c.status === "CANCELLED") return false;
      const d = new Date(c.scheduledAt);
      return d >= now && d < weekEnd;
    })
    .sort((a, b) => new Date(a.scheduledAt).getTime() - new Date(b.scheduledAt).getTime());

  return (
    <div className="bg-primary/5 border border-primary/20 rounded-2xl p-4 space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-bold text-primary flex items-center gap-2">
          <Calendar className="w-4 h-4" />
          Upcoming this week
        </h2>
        <span className="text-xs text-gray-400">
          {upcoming.length === 0
            ? "No classes in the next 7 days"
            : `${upcoming.length} class${upcoming.length !== 1 ? "es" : ""}`}
        </span>
      </div>

      {upcoming.length === 0 ? (
        <p className="text-xs text-gray-400 py-2 text-center">
          Schedule a class using the &quot;New class&quot; button above.
        </p>
      ) : (
        <div className="space-y-2">
          {upcoming.map((cls) => {
            const colIdx = courseColourMap.get(cls.course.id) ?? 0;
            const colour = COURSE_COLOURS[colIdx % COURSE_COLOURS.length]!;
            const start = new Date(cls.scheduledAt);
            const end = getEndTime(cls);
            const statusInfo = STATUS_LABEL[cls.status] ?? { label: cls.status, cls: "badge" };
            const isToday = isSameDay(start, now);
            const isLive = cls.status === "LIVE";

            if (isLive) {
              return (
                <div key={cls.id} className="space-y-2">
                  <div className="flex items-center gap-2 px-1">
                    <span className="text-sm font-semibold text-gray-700 dark:text-gray-200">{cls.title}</span>
                    <span className="text-xs text-gray-400">{cls.course.title}</span>
                  </div>
                  <LiveClassPanel
                    classId={cls.id}
                    joinUrl={cls.joinUrl}
                    onStop={() => onStartStop(cls)}
                  />
                </div>
              );
            }

            return (
              <button
                key={cls.id}
                onClick={() => onSelectClass(cls)}
                className={`w-full text-left bg-white dark:bg-gray-800 rounded-xl border ${colour.border} border-l-4 p-3 flex items-center gap-3 hover:shadow-sm transition-shadow`}
              >
                {/* Date block */}
                <div className={`flex-shrink-0 w-10 h-10 rounded-lg flex flex-col items-center justify-center text-center ${isToday ? "bg-primary text-white" : `${colour.bg}`}`}>
                  <span className={`text-[9px] font-bold uppercase leading-none ${isToday ? "text-white/80" : colour.text}`}>
                    {start.toLocaleDateString("en-GB", { weekday: "short", timeZone: "Africa/Kampala" })}
                  </span>
                  <span className={`text-sm font-extrabold leading-tight ${isToday ? "text-white" : colour.text}`}>
                    {start.getDate()}
                  </span>
                </div>
                {/* Details */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-semibold text-sm text-primary truncate">{cls.title}</span>
                    <span className={`badge text-xs ${statusInfo.cls}`}>{statusInfo.label}</span>
                    {isLive && <span className="inline-block w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />}
                  </div>
                  <p className="text-xs text-gray-500 truncate">{cls.course.title}</p>
                  <p className="text-xs text-gray-400 flex items-center gap-1 mt-0.5">
                    <Clock className="w-3 h-3" />
                    {fmtTime(start)} – {fmtTime(end)}
                    {cls.venue && <><MapPin className="w-3 h-3 ml-2" />{cls.venue}</>}
                  </p>
                </div>
                {/* Join link badge */}
                {isLive && cls.joinUrl && (
                  <a
                    href={cls.joinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="flex-shrink-0 btn-primary text-xs flex items-center gap-1 no-underline"
                  >
                    <Video className="w-3 h-3" /> Open room
                  </a>
                )}
                {/* Start / Stop button */}
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); onStartStop(cls); }}
                  className={`flex-shrink-0 text-xs px-3 py-1.5 rounded-lg font-medium transition-colors ${
                    isLive
                      ? "bg-danger/10 text-danger hover:bg-danger/20 border border-danger/30"
                      : "bg-primary/10 text-primary hover:bg-primary/20 border border-primary/30"
                  }`}
                >
                  {isLive ? "Stop" : "Start"}
                </button>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ─── Main TimetableView ───────────────────────────────────────────────────────

export default function TimetableView({ initialClasses, courses, userId }: Props) {
  const [classes, setClasses] = useState<TimetableClass[]>(initialClasses);
  const [viewMode, setViewMode] = useState<"week" | "month" | "list">("list");
  const [currentDate, setCurrentDate] = useState(() => new Date());
  const [filterCourse, setFilterCourse] = useState<string>("all");
  const [selectedClass, setSelectedClass] = useState<TimetableClass | null>(null);
  const [showCreate, setShowCreate] = useState(false);
  const [rescheduleTarget, setRescheduleTarget] = useState<TimetableClass | null>(null);
  const [cancelTarget, setCancelTarget] = useState<TimetableClass | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<TimetableClass | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Build stable course-to-colour map
  const courseColourMap = React.useMemo(() => {
    const map = new Map<string, number>();
    courses.forEach((c, i) => map.set(c.id, i));
    return map;
  }, [courses]);

  // Filtered classes
  const filteredClasses = React.useMemo(() => {
    let arr = classes;
    if (filterCourse !== "all") arr = arr.filter((c) => c.course.id === filterCourse);
    return arr;
  }, [classes, filterCourse]);

  // Classes for current view window
  const windowClasses = React.useMemo(() => {
    if (viewMode === "list") {
      // Show all classes (sorted) for list mode
      return [...filteredClasses].sort(
        (a, b) => new Date(a.scheduledAt).getTime() - new Date(b.scheduledAt).getTime()
      );
    }
    if (viewMode === "week") {
      const ws = startOfWeek(currentDate);
      const we = addDays(ws, 7);
      return filteredClasses.filter((c) => {
        const d = new Date(c.scheduledAt);
        return d >= ws && d < we;
      });
    }
    // month
    const ms = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
    const me = addMonths(ms, 1);
    return filteredClasses.filter((c) => {
      const d = new Date(c.scheduledAt);
      return d >= ms && d < me;
    });
  }, [filteredClasses, viewMode, currentDate]);

  const overlapIds = React.useMemo(
    () => detectOverlaps(filteredClasses),
    [filteredClasses]
  );

  // Navigation label
  const navLabel = React.useMemo(() => {
    if (viewMode === "week") {
      const ws = startOfWeek(currentDate);
      const we = addDays(ws, 6);
      const opts: Intl.DateTimeFormatOptions = { day: "numeric", month: "short", timeZone: "Africa/Kampala" };
      return `${ws.toLocaleDateString("en-GB", opts)} - ${we.toLocaleDateString("en-GB", opts)}, ${we.getFullYear()}`;
    }
    if (viewMode === "month") {
      return currentDate.toLocaleDateString("en-GB", { month: "long", year: "numeric", timeZone: "Africa/Kampala" });
    }
    return "All classes";
  }, [viewMode, currentDate]);

  function goBack() {
    if (viewMode === "week") setCurrentDate((d) => addWeeks(d, -1));
    else if (viewMode === "month") setCurrentDate((d) => addMonths(d, -1));
  }

  function goForward() {
    if (viewMode === "week") setCurrentDate((d) => addWeeks(d, 1));
    else if (viewMode === "month") setCurrentDate((d) => addMonths(d, 1));
  }

  function goToday() {
    setCurrentDate(new Date());
  }

  const handleClassCreated = useCallback((created: TimetableClass[]) => {
    setClasses((prev) => [...prev, ...created]);
    setShowCreate(false);
  }, []);

  const handleRescheduled = useCallback((updated: TimetableClass) => {
    setClasses((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
    setRescheduleTarget(null);
    setSelectedClass(null);
  }, []);

  const handleCancelled = useCallback((id: string, reason: string) => {
    setClasses((prev) =>
      prev.map((c) => (c.id === id ? { ...c, status: "CANCELLED", cancelReason: reason } : c))
    );
    setCancelTarget(null);
    setSelectedClass(null);
  }, []);

  const handleStartStop = useCallback(async (cls: TimetableClass) => {
    const action = cls.status === "LIVE" ? "stop" : "start";
    
    // Optimistic update - immediately change status before API call
    if (action === "stop") {
      setClasses((prev) =>
        prev.map((c) =>
          c.id === cls.id ? { ...c, status: "COMPLETED" } : c
        )
      );
    }
    
    try {
      const res = await fetch("/api/tutor/classes", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ classId: cls.id, action }),
      });
      if (res.ok) {
        const data = await res.json();
        const newStatus = action === "start" ? "LIVE" : "COMPLETED";
        setClasses((prev) =>
          prev.map((c) =>
            c.id === cls.id
              ? { ...c, status: data.class?.status ?? newStatus, joinUrl: data.joinUrl ?? c.joinUrl }
              : c
          )
        );
      } else {
        // Revert optimistic update on error
        if (action === "stop") {
          setClasses((prev) =>
            prev.map((c) =>
              c.id === cls.id ? { ...c, status: "LIVE" } : c
            )
          );
        }
      }
    } catch {
      // Revert optimistic update on error
      if (action === "stop") {
        setClasses((prev) =>
          prev.map((c) =>
            c.id === cls.id ? { ...c, status: "LIVE" } : c
          )
        );
      }
    }
  }, []);

  const handleDelete = useCallback((cls: TimetableClass) => {
    setDeleteTarget(cls);
    setSelectedClass(null);
  }, []);

  const confirmDelete = useCallback(async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/tutor/classes/${deleteTarget.id}`, { method: "DELETE" });
      if (res.ok) {
        setClasses((prev) => prev.filter((c) => c.id !== deleteTarget.id));
        setDeleteTarget(null);
      }
    } catch {
      // silent
    } finally {
      setDeleting(false);
    }
  }, [deleteTarget]);

  const colourForClass = (cls: TimetableClass) =>
    COURSE_COLOURS[(courseColourMap.get(cls.course.id) ?? 0) % COURSE_COLOURS.length]!;

  return (
    <div className="space-y-6">
      {/* ── Header ──────────────────────────────────────────────── */}
      <div className="flex items-start justify-between flex-wrap gap-3">
        <div className="flex items-center gap-2 flex-wrap">
          <a
            href="/api/tutor/classes?format=ics"
            download="timetable.ics"
            className="btn-outline text-xs flex items-center gap-1.5 no-underline"
            aria-label="Download timetable as ICS calendar file"
          >
            <Download className="w-3.5 h-3.5" />
            Export .ics
          </a>
          <button
            onClick={() => setShowCreate(true)}
            className="btn-primary text-sm flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" /> New class
          </button>
        </div>
      </div>

      {/* ── This week panel ─────────────────────────────────────── */}
      <ThisWeekPanel
        classes={classes}
        courseColourMap={courseColourMap}
        onSelectClass={setSelectedClass}
        onStartStop={handleStartStop}
      />

      {/* ── Course legend ────────────────────────────────────────── */}
      {courses.length > 0 && (
        <div className="flex flex-wrap gap-2" aria-label="Course colour legend">
          {courses.map((c, i) => {
            const colour = COURSE_COLOURS[i % COURSE_COLOURS.length]!;
            return (
              <button
                key={c.id}
                onClick={() => setFilterCourse(filterCourse === c.id ? "all" : c.id)}
                className={`flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full border transition-all ${
                  filterCourse === c.id
                    ? `${colour.bg} ${colour.border} ${colour.text} font-semibold`
                    : "bg-surface border-border text-gray-500 hover:border-gray-400"
                }`}
              >
                <span className={`w-2 h-2 rounded-full flex-shrink-0 ${colour.dot}`} />
                {c.courseCode ?? c.title.slice(0, 20)}
              </button>
            );
          })}
          {filterCourse !== "all" && (
            <button
              onClick={() => setFilterCourse("all")}
              className="text-xs text-gray-400 hover:text-primary px-2 py-1"
            >
              Clear filter
            </button>
          )}
        </div>
      )}

      {/* ── View controls ────────────────────────────────────────── */}
      <div className="flex items-center gap-3 flex-wrap">
        {/* View mode tabs */}
        <div className="flex rounded-xl border border-border overflow-hidden">
          {(["list", "week", "month"] as const).map((mode) => (
            <button
              key={mode}
              onClick={() => setViewMode(mode)}
              aria-pressed={viewMode === mode}
              className={`px-3 py-1.5 text-xs font-medium capitalize transition-colors ${
                viewMode === mode
                  ? "bg-primary text-white"
                  : "bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-surface"
              }`}
            >
              {mode === "list" ? <span className="flex items-center gap-1"><List className="w-3.5 h-3.5" />List</span>
               : mode === "week" ? <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5" />Week</span>
               : <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5" />Month</span>}
            </button>
          ))}
        </div>

        {viewMode !== "list" && (
          <>
            <button
              onClick={goBack}
              aria-label="Previous"
              className="p-1.5 rounded-lg border border-border bg-white dark:bg-gray-800 hover:bg-surface transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="text-sm font-medium text-primary min-w-[200px] text-center">
              {navLabel}
            </span>
            <button
              onClick={goForward}
              aria-label="Next"
              className="p-1.5 rounded-lg border border-border bg-white dark:bg-gray-800 hover:bg-surface transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
            <button
              onClick={goToday}
              className="btn-outline text-xs"
            >
              Today
            </button>
          </>
        )}

        <span className="text-xs text-gray-400 ml-auto">
          {windowClasses.length} class{windowClasses.length !== 1 ? "es" : ""}
          {filterCourse !== "all" ? " (filtered)" : ""}
        </span>
      </div>

      {/* ── Overlap warning ──────────────────────────────────────── */}
      {overlapIds.size > 0 && (
        <div className="flex items-center gap-2 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-700 rounded-xl px-4 py-3 text-sm text-yellow-800 dark:text-yellow-300">
          <AlertTriangle className="w-4 h-4 flex-shrink-0" />
          {overlapIds.size} class{overlapIds.size !== 1 ? "es" : ""}{" "}
          {overlapIds.size !== 1 ? "have" : "has"} overlapping times. Check highlighted entries.
        </div>
      )}

      {/* ── Calendar / List area ─────────────────────────────────── */}
      {viewMode === "week" && (
        <WeekView
          weekStart={startOfWeek(currentDate)}
          classes={windowClasses}
          courseColourMap={courseColourMap}
          overlapIds={overlapIds}
          onSelectClass={setSelectedClass}
        />
      )}
      {viewMode === "month" && (
        <MonthView
          monthStart={new Date(currentDate.getFullYear(), currentDate.getMonth(), 1)}
          classes={windowClasses}
          courseColourMap={courseColourMap}
          overlapIds={overlapIds}
          onSelectClass={setSelectedClass}
        />
      )}
      {viewMode === "list" && (
        <ListView
          classes={windowClasses}
          courseColourMap={courseColourMap}
          overlapIds={overlapIds}
          onSelectClass={setSelectedClass}
          onDelete={handleDelete}
        />
      )}

      {/* ── Detail panel ────────────────────────────────────────── */}
      {selectedClass && (
        <DetailPanel
          cls={selectedClass}
          colour={colourForClass(selectedClass)}
          isOverlap={overlapIds.has(selectedClass.id)}
          onClose={() => setSelectedClass(null)}
          onReschedule={(cls) => {
            setRescheduleTarget(cls);
            setSelectedClass(null);
          }}
          onCancel={(cls) => {
            setCancelTarget(cls);
            setSelectedClass(null);
          }}
          onStartStop={handleStartStop}
          onDelete={handleDelete}
        />
      )}

      {/* ── Modals ─────────────────────────────────────────────── */}
      {showCreate && (
        <CreateClassModal
          courses={courses}
          onClose={() => setShowCreate(false)}
          onCreated={handleClassCreated}
        />
      )}
      {rescheduleTarget && (
        <RescheduleModal
          cls={rescheduleTarget}
          onClose={() => setRescheduleTarget(null)}
          onRescheduled={handleRescheduled}
        />
      )}
      {cancelTarget && (
        <CancelModal
          cls={cancelTarget}
          onClose={() => setCancelTarget(null)}
          onCancelled={handleCancelled}
        />
      )}
      {deleteTarget && (
        <DeleteConfirmModal
          cls={deleteTarget}
          onConfirm={confirmDelete}
          onCancel={() => setDeleteTarget(null)}
          deleting={deleting}
        />
      )}
    </div>
  );
}
