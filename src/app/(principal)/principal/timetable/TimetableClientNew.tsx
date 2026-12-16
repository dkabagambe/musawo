"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { format, addDays, startOfWeek, endOfWeek, isSameDay, addWeeks, parseISO } from "date-fns";
import { ChevronLeft, ChevronRight, Calendar, MapPin, Video } from "lucide-react";
import PageHeader from "@/components/ui/PageHeader";
import Breadcrumb from "@/components/ui/Breadcrumb";
import SegmentedControl from "@/components/ui/SegmentedControl";
import Drawer from "@/components/ui/Drawer";
import EmptyState from "@/components/ui/EmptyState";
import Badge from "@/components/ui/Badge";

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

interface Props {
  classes: LiveClass[];
  courses: Course[];
  blocks: { [courseId: string]: Block[] };
  instructors: Instructor[];
  canEdit: boolean;
}

export default function TimetableClientNew({
  classes,
  courses,
  blocks,
  instructors,
  canEdit,
}: Props) {
  const router = useRouter();
  const [view, setView] = useState<"week" | "list" | "month">("week");
  const [selectedClass, setSelectedClass] = useState<LiveClass | null>(null);
  
  // Get current week
  const now = useMemo(() => new Date(), []);
  const [currentWeekStart, setCurrentWeekStart] = useState(() =>
    startOfWeek(now, { weekStartsOn: 1 })
  );

  const currentWeekEnd = endOfWeek(currentWeekStart, { weekStartsOn: 1 });

  // Filter classes for current week
  const weekClasses = useMemo(() => {
    return classes.filter((cls) => {
      const clsDate = new Date(cls.scheduledAt);
      return clsDate >= currentWeekStart && clsDate <= currentWeekEnd;
    });
  }, [classes, currentWeekStart, currentWeekEnd]);

  // Calculate end time for a class
  const getEndTime = (scheduledAt: Date, durationMin: number) => {
    return new Date(new Date(scheduledAt).getTime() + durationMin * 60000);
  };

  // Format time range
  const formatTimeRange = (scheduledAt: Date, durationMin: number) => {
    const start = new Date(scheduledAt);
    const end = getEndTime(scheduledAt, durationMin);
    return `${format(start, "HH:mm")} to ${format(end, "HH:mm")}`;
  };

  // Format duration as chip
  const formatDuration = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (hours > 0 && mins > 0) return `${hours}h ${mins}m`;
    if (hours > 0) return `${hours}h`;
    return `${mins}m`;
  };

  // Navigate week
  const goToToday = () => {
    setCurrentWeekStart(startOfWeek(now, { weekStartsOn: 1 }));
  };

  const goToPrevWeek = () => {
    setCurrentWeekStart(addWeeks(currentWeekStart, -1));
  };

  const goToNextWeek = () => {
    setCurrentWeekStart(addWeeks(currentWeekStart, 1));
  };

  // Get initials for avatar
  const getInitials = (name: string) => {
    const parts = name.trim().split(/\s+/);
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
    }
    return parts[0]?.[0]?.toUpperCase() || "?";
  };

  // Week view: Group by day
  const weekDays = useMemo(() => {
    const days = [];
    for (let i = 0; i < 7; i++) {
      const day = addDays(currentWeekStart, i);
      const dayClasses = weekClasses.filter((cls) =>
        isSameDay(new Date(cls.scheduledAt), day)
      );
      days.push({ date: day, classes: dayClasses });
    }
    return days;
  }, [currentWeekStart, weekClasses]);

  // List view: Group by date
  const listGroups = useMemo(() => {
    const groups = new Map<string, LiveClass[]>();
    weekClasses.forEach((cls) => {
      const date = format(new Date(cls.scheduledAt), "yyyy-MM-dd");
      if (!groups.has(date)) groups.set(date, []);
      groups.get(date)!.push(cls);
    });
    return Array.from(groups.entries()).sort(([a], [b]) => a.localeCompare(b));
  }, [weekClasses]);

  const isToday = (date: Date) => isSameDay(date, now);

  return (
    <div className="max-w-[1200px] mx-auto px-8 py-6">
      {/* Breadcrumb */}
      <Breadcrumb
        items={[
          { label: "Academics", href: "/principal" },
          { label: "Timetable" },
        ]}
        className="mb-4"
      />

      {/* Header */}
      <PageHeader
        title="Class Timetable"
        subtitle="Schedule and manage live classes for all courses"
        action={
          canEdit && (
            <button
              onClick={() => {/* TODO: Open schedule dialog */}}
              className="btn-primary"
            >
              Schedule class
            </button>
          )
        }
      />

      {/* Controls */}
      <div className="flex items-center justify-between gap-4 flex-wrap mb-6">
        <div className="flex items-center gap-3">
          <SegmentedControl
            options={[
              { value: "week", label: "Week" },
              { value: "list", label: "List" },
              { value: "month", label: "Month" },
            ]}
            value={view}
            onChange={(val) => setView(val as "week" | "list" | "month")}
          />
          <button
            onClick={goToToday}
            className="btn-secondary text-sm px-4 h-10"
          >
            Today
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={goToPrevWeek}
            className="btn-secondary p-2 h-10 w-10 flex items-center justify-center"
            aria-label="Previous week"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <span className="text-sm font-medium text-gray-700 dark:text-gray-300 min-w-[160px] text-center">
            {format(currentWeekStart, "d MMM")} to {format(currentWeekEnd, "d MMM yyyy")}
          </span>
          <button
            onClick={goToNextWeek}
            className="btn-secondary p-2 h-10 w-10 flex items-center justify-center"
            aria-label="Next week"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Views */}
      {weekClasses.length === 0 ? (
        <EmptyState
          icon={<Calendar className="w-16 h-16" />}
          title="No classes scheduled"
          description="There are no classes scheduled for this week."
          action={
            canEdit && (
              <button className="btn-primary">
                Schedule class
              </button>
            )
          }
        />
      ) : view === "list" ? (
        /* List View */
        <div className="space-y-6">
          {listGroups.map(([dateStr, dayClasses]) => {
            const date = parseISO(dateStr);
            const today = isToday(date);
            return (
              <div key={dateStr}>
                <div
                  className={`sticky top-0 z-10 bg-white dark:bg-gray-900 py-2 mb-3 border-b ${
                    today
                      ? "border-primary text-primary font-semibold"
                      : "border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300"
                  }`}
                >
                  {format(date, "EEE d MMM")}
                </div>
                <div className="space-y-3">
                  {dayClasses.map((cls) => {
                    const startTime = new Date(cls.scheduledAt);
                    return (
                      <div
                        key={cls.id}
                        className="card flex items-center gap-4 p-4 hover:shadow-md transition-shadow cursor-pointer"
                        onClick={() => setSelectedClass(cls)}
                      >
                        {/* Time */}
                        <div className="flex-shrink-0 text-center min-w-[140px]">
                          <div className="text-sm font-medium text-gray-900 dark:text-gray-100">
                            {formatTimeRange(cls.scheduledAt, cls.durationMin)}
                          </div>
                          <Badge variant="neutral" className="mt-1">
                            {formatDuration(cls.durationMin)}
                          </Badge>
                        </div>

                        {/* Content */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="font-bold text-gray-900 dark:text-gray-100">
                              {cls.title}
                            </h3>
                            {cls.status === "LIVE" && (
                              <Badge variant="danger" className="animate-pulse">
                                <span className="inline-block w-2 h-2 rounded-full bg-white mr-1" />
                                LIVE NOW
                              </Badge>
                            )}
                            {cls.status === "CANCELLED" && (
                              <Badge variant="danger">Cancelled</Badge>
                            )}
                            {cls.status === "COMPLETED" && (
                              <Badge variant="success">Completed</Badge>
                            )}
                          </div>
                          <p className="text-sm text-gray-600 dark:text-gray-400">
                            {cls.course.title}
                            {cls.block && ` • ${cls.block.title}`}
                          </p>
                          <div className="flex items-center gap-3 mt-2">
                            <div
                              className="w-6 h-6 rounded-full bg-primary text-white flex items-center justify-center text-xs font-semibold"
                              title={cls.tutor.name}
                            >
                              {getInitials(cls.tutor.name)}
                            </div>
                            <span className="text-sm text-gray-600 dark:text-gray-400">
                              {cls.tutor.name}
                            </span>
                            {cls.venue && (
                              <Badge variant="neutral">
                                {cls.venue === "Online" ? (
                                  <><Video className="w-3 h-3 mr-1 inline" /> Online</>
                                ) : (
                                  <><MapPin className="w-3 h-3 mr-1 inline" /> {cls.venue}</>
                                )}
                              </Badge>
                            )}
                          </div>
                        </div>

                        {/* Actions */}
                        {canEdit && (
                          <div className="flex gap-2">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                // TODO: Edit
                              }}
                              className="btn-secondary text-sm px-4 h-9"
                            >
                              Edit
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                // TODO: Cancel
                              }}
                              className="btn-danger-ghost text-sm px-4 h-9"
                            >
                              Cancel
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      ) : view === "week" ? (
        /* Week View - Simplified */
        <div className="card overflow-auto">
          <div className="grid grid-cols-7 gap-px bg-gray-200 dark:bg-gray-700">
            {weekDays.map(({ date, classes: dayClasses }) => {
              const today = isToday(date);
              return (
                <div
                  key={date.toISOString()}
                  className={`bg-white dark:bg-gray-800 p-3 min-h-[200px] ${
                    today ? "ring-2 ring-primary ring-inset" : ""
                  }`}
                >
                  <div
                    className={`text-center mb-3 ${
                      today
                        ? "text-primary font-bold"
                        : "text-gray-700 dark:text-gray-300"
                    }`}
                  >
                    <div className="text-xs uppercase tracking-wide">
                      {format(date, "EEE")}
                    </div>
                    <div className="text-lg font-semibold">{format(date, "d")}</div>
                  </div>
                  <div className="space-y-2">
                    {dayClasses.map((cls) => {
                      const startTime = new Date(cls.scheduledAt);
                      const isLive = cls.status === "LIVE";
                      const isCancelled = cls.status === "CANCELLED";
                      const isCompleted = cls.status === "COMPLETED";
                      
                      return (
                        <div
                          key={cls.id}
                          className={`border-l-4 p-2 rounded text-xs cursor-pointer transition-colors ${
                            isLive
                              ? "bg-red-50 dark:bg-red-900/20 border-red-500 hover:bg-red-100 dark:hover:bg-red-900/30"
                              : isCancelled
                              ? "bg-gray-100 dark:bg-gray-800 border-gray-400 opacity-60"
                              : "bg-primary/10 border-primary hover:bg-primary/20"
                          }`}
                          onClick={() => setSelectedClass(cls)}
                        >
                          <div className="flex items-center justify-between mb-1">
                            <div className="font-semibold text-gray-900 dark:text-gray-100">
                              {format(startTime, "HH:mm")}
                            </div>
                            {isLive && (
                              <span className="inline-flex items-center gap-1 text-red-600 dark:text-red-400 font-bold">
                                <span className="inline-block w-1.5 h-1.5 rounded-full bg-red-600 dark:bg-red-400 animate-pulse" />
                                LIVE
                              </span>
                            )}
                          </div>
                          <div className="text-gray-700 dark:text-gray-300 font-medium line-clamp-2">
                            {cls.title}
                          </div>
                          <div className="text-gray-600 dark:text-gray-400 mt-1 flex items-center gap-1">
                            {cls.venue === "Online" ? (
                              <Video className="w-3 h-3" />
                            ) : (
                              <MapPin className="w-3 h-3" />
                            )}
                            <span className="truncate">{cls.venue || "TBA"}</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        /* Month View - Placeholder */
        <div className="card p-12 text-center text-gray-500 dark:text-gray-400">
          Month view coming soon
        </div>
      )}

      {/* Class Details Drawer */}
      {selectedClass && (
        <Drawer
          open={!!selectedClass}
          onClose={() => setSelectedClass(null)}
          title="Class Details"
          footer={
            canEdit && (
              <div className="flex gap-3 justify-end">
                <button className="btn-secondary">Edit</button>
                <button className="btn-danger">Cancel Class</button>
              </div>
            )
          }
        >
          <div className="space-y-6">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <h3 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                  {selectedClass.title}
                </h3>
                {selectedClass.status === "LIVE" && (
                  <Badge variant="danger" className="animate-pulse">
                    <span className="inline-block w-2 h-2 rounded-full bg-white mr-1" />
                    LIVE NOW
                  </Badge>
                )}
                {selectedClass.status === "CANCELLED" && (
                  <Badge variant="danger">Cancelled</Badge>
                )}
                {selectedClass.status === "COMPLETED" && (
                  <Badge variant="success">Completed</Badge>
                )}
                {selectedClass.status === "SCHEDULED" && (
                  <Badge variant="neutral">Scheduled</Badge>
                )}
              </div>
              <p className="text-gray-600 dark:text-gray-400">
                {selectedClass.course.title}
                {selectedClass.block && ` • ${selectedClass.block.title}`}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">
                  Date
                </label>
                <p className="text-gray-900 dark:text-gray-100">
                  {format(new Date(selectedClass.scheduledAt), "EEE, d MMM yyyy")}
                </p>
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">
                  Time
                </label>
                <p className="text-gray-900 dark:text-gray-100">
                  {formatTimeRange(selectedClass.scheduledAt, selectedClass.durationMin)}
                </p>
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                Instructor
              </label>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-primary text-white flex items-center justify-center text-sm font-semibold">
                  {getInitials(selectedClass.tutor.name)}
                </div>
                <span className="text-gray-900 dark:text-gray-100 font-medium">
                  {selectedClass.tutor.name}
                </span>
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">
                Venue
              </label>
              <div className="flex items-center gap-2">
                {selectedClass.venue === "Online" ? (
                  <Video className="w-4 h-4 text-gray-600 dark:text-gray-400" />
                ) : (
                  <MapPin className="w-4 h-4 text-gray-600 dark:text-gray-400" />
                )}
                <span className="text-gray-900 dark:text-gray-100">
                  {selectedClass.venue || "To be announced"}
                </span>
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">
                Attendance
              </label>
              <p className="text-gray-900 dark:text-gray-100">
                {selectedClass._count.attendance} students recorded
              </p>
            </div>

            {selectedClass.joinUrl && (
              <div>
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                  Join Link
                </label>
                <a
                  href={selectedClass.joinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary hover:underline break-all"
                >
                  {selectedClass.joinUrl}
                </a>
              </div>
            )}

            {selectedClass.status === "LIVE" && (
              <div className="bg-red-50 dark:bg-red-900/20 border-2 border-red-500 rounded-lg p-4">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-2">
                    <span className="inline-block w-3 h-3 rounded-full bg-red-500 animate-pulse" />
                    <span className="font-semibold text-red-700 dark:text-red-300">
                      This class is currently live
                    </span>
                  </div>
                  <a
                    href={`/principal/classes/${selectedClass.id}`}
                    className="btn-primary whitespace-nowrap"
                  >
                    Monitor Class
                  </a>
                </div>
              </div>
            )}

            {selectedClass.cancelReason && (
              <div className="bg-gray-50 dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg p-4">
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">
                  Cancellation Reason
                </label>
                <p className="text-gray-900 dark:text-gray-100">{selectedClass.cancelReason}</p>
              </div>
            )}
          </div>
        </Drawer>
      )}
    </div>
  );
}
