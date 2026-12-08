"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, ChevronLeft, ChevronRight } from "lucide-react";

type LiveClass = {
  id: string;
  title: string;
  scheduledAt: Date;
  durationMinutes: number;
  venue: string | null;
  status: string;
  course: {
    title: string;
    courseCode: string;
  };
  block: {
    title: string;
    order: number;
  } | null;
  tutor: {
    id: string;
    name: string;
  };
};

interface Props {
  classes: LiveClass[];
}

export default function CalendarClient({ classes }: Props) {
  const [currentDate, setCurrentDate] = useState(new Date());

  // Get month details
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const daysInMonth = lastDay.getDate();
  const startingDayOfWeek = firstDay.getDay(); // 0 = Sunday

  // Create calendar grid
  const calendarDays: Array<{ date: number | null; isCurrentMonth: boolean }> = [];

  // Add empty cells for days before the first of the month
  for (let i = 0; i < startingDayOfWeek; i++) {
    calendarDays.push({ date: null, isCurrentMonth: false });
  }

  // Add all days of the current month
  for (let day = 1; day <= daysInMonth; day++) {
    calendarDays.push({ date: day, isCurrentMonth: true });
  }

  // Group classes by date
  const classesByDate: Record<string, LiveClass[]> = {};
  classes.forEach((cls) => {
    const date = new Date(cls.scheduledAt);
    const dateKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
    if (!classesByDate[dateKey]) {
      classesByDate[dateKey] = [];
    }
    classesByDate[dateKey].push(cls);
  });

  // Navigation
  const goToPreviousMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const goToNextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  const goToToday = () => {
    setCurrentDate(new Date());
  };

  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  const today = new Date();
  const isToday = (day: number) => {
    return (
      day === today.getDate() &&
      month === today.getMonth() &&
      year === today.getFullYear()
    );
  };

  return (
    <div>
      {/* Header */}
      <div className="mb-6 flex items-center justify-between">
        <div>
          <Link
            href="/admin/timetable"
            className="inline-flex items-center gap-2 text-sm text-gray-600 hover:text-primary mb-2"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Timetable
          </Link>
          <h1 className="text-2xl font-bold">Timetable Calendar</h1>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={goToToday}
            className="btn-secondary text-sm"
          >
            Today
          </button>
          <div className="flex items-center gap-2">
            <button
              onClick={goToPreviousMonth}
              className="btn-secondary p-2"
              aria-label="Previous month"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <span className="font-semibold text-lg min-w-[180px] text-center">
              {monthNames[month]} {year}
            </span>
            <button
              onClick={goToNextMonth}
              className="btn-secondary p-2"
              aria-label="Next month"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      {/* Calendar */}
      <div className="card overflow-hidden">
        {/* Day headers */}
        <div className="grid grid-cols-7 gap-px bg-border">
          {dayNames.map((day) => (
            <div
              key={day}
              className="bg-gray-50 dark:bg-gray-800 p-3 text-center text-sm font-semibold text-gray-600 dark:text-gray-400"
            >
              {day}
            </div>
          ))}
        </div>

        {/* Calendar grid */}
        <div className="grid grid-cols-7 gap-px bg-border">
          {calendarDays.map((day, index) => {
            if (!day.date) {
              return (
                <div
                  key={`empty-${index}`}
                  className="bg-gray-50 dark:bg-gray-900 min-h-[120px] p-2"
                />
              );
            }

            const dateKey = `${year}-${String(month + 1).padStart(2, "0")}-${String(day.date).padStart(2, "0")}`;
            const dayClasses = classesByDate[dateKey] || [];
            const hasClasses = dayClasses.length > 0;

            return (
              <div
                key={`day-${day.date}`}
                className={`bg-white dark:bg-gray-800 min-h-[120px] p-2 relative ${
                  isToday(day.date)
                    ? "ring-2 ring-primary ring-inset"
                    : ""
                }`}
              >
                {/* Date number */}
                <div
                  className={`text-sm font-semibold mb-1 ${
                    isToday(day.date)
                      ? "bg-primary text-white w-7 h-7 rounded-full flex items-center justify-center"
                      : "text-gray-700 dark:text-gray-300"
                  }`}
                >
                  {day.date}
                </div>

                {/* Classes */}
                {hasClasses && (
                  <div className="space-y-1">
                    {dayClasses.slice(0, 3).map((cls) => {
                      const time = new Date(cls.scheduledAt).toLocaleTimeString(
                        "en-UG",
                        { hour: "2-digit", minute: "2-digit" }
                      );

                      const statusColors: Record<string, string> = {
                        SCHEDULED: "bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300",
                        LIVE: "bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300",
                        COMPLETED: "bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400",
                      };

                      return (
                        <Link
                          key={cls.id}
                          href={`/admin/timetable/${cls.id}/edit`}
                          className={`block text-xs p-1.5 rounded ${
                            statusColors[cls.status] || statusColors.SCHEDULED
                          } hover:opacity-80 transition-opacity`}
                        >
                          <div className="font-medium truncate">
                            {time} - {cls.course.courseCode}
                          </div>
                          <div className="truncate opacity-90">
                            {cls.title}
                          </div>
                        </Link>
                      );
                    })}
                    {dayClasses.length > 3 && (
                      <div className="text-xs text-gray-500 dark:text-gray-400 pl-1.5">
                        +{dayClasses.length - 3} more
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Legend */}
      <div className="mt-6 card">
        <h3 className="font-semibold mb-3">Legend</h3>
        <div className="flex flex-wrap gap-4 text-sm">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded bg-blue-100 dark:bg-blue-900/30 border border-blue-300" />
            <span>Scheduled</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded bg-green-100 dark:bg-green-900/30 border border-green-300" />
            <span>Live</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded bg-gray-100 dark:bg-gray-700 border border-gray-300" />
            <span>Completed</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-full bg-primary flex items-center justify-center text-white text-xs font-bold">
              {today.getDate()}
            </div>
            <span>Today</span>
          </div>
        </div>
      </div>
    </div>
  );
}
