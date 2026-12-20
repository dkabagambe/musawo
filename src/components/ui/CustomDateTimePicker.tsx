"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import { createPortal } from "react-dom";
import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";

interface CustomDateTimePickerProps {
  id: string;
  name: string;
  value: string; // datetime-local format: "YYYY-MM-DDTHH:mm" or ""
  onChange: (value: string) => void;
  required?: boolean;
  className?: string;
}

const WEEKDAYS = ["S", "M", "T", "W", "T", "F", "S"];
const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

function pad(n: number) {
  return String(n).padStart(2, "0");
}

/** Parse the existing datetime-local value ("YYYY-MM-DDTHH:mm"). */
function parseValue(value: string) {
  if (!value || !value.includes("T")) return null;
  const [datePart, timePart] = value.split("T");
  const [y, m, d] = datePart.split("-").map(Number);
  const hh = Number(timePart.slice(0, 2));
  const mm = Number(timePart.slice(3, 5));
  if (!y || !m || !d || Number.isNaN(hh) || Number.isNaN(mm)) return null;
  return { year: y, month: m - 1, day: d, hour24: hh, minute: mm };
}

function composeValue(
  year: number,
  month: number,
  day: number,
  hour24: number,
  minute: number,
) {
  // Same format a native datetime-local input produces and the same string
  // the page already converts with new Date(value).toISOString().
  return `${year}-${pad(month + 1)}-${pad(day)}T${pad(hour24)}:${pad(minute)}`;
}

function to12h(hour24: number) {
  const ampm = hour24 >= 12 ? "PM" : "AM";
  const hour12 = hour24 % 12 || 12;
  return { ampm, hour12 };
}

function to24h(hour12: number, ampm: "AM" | "PM") {
  if (ampm === "AM") return hour12 % 12;
  return (hour12 % 12) + 12;
}

/**
 * Styled replacement for a native <input type="datetime-local">.
 *
 * Contract preserved:
 * - same id / name (label association keeps working)
 * - same value format ("YYYY-MM-DDTHH:mm"), same onChange payload
 * - same required behaviour (visually hidden native input keeps validation)
 * - no model / API / validation changes.
 *
 * Only visuals differ: custom trigger + custom popover calendar and time
 * pills. No native blue calendar popup anywhere.
 */
export default function CustomDateTimePicker({
  id,
  name,
  value,
  onChange,
  required = false,
  className = "",
}: CustomDateTimePickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);

  const parsed = parseValue(value);
  const now = new Date();
  const todayRef = useRef(now);

  // Pending time state (used when a time pill is chosen before a date).
  const pendingTimeRef = useRef<{ hour12: number; minute: number; ampm: "AM" | "PM" } | null>(null);

  const initial = parsed ?? {
    year: todayRef.current.getFullYear(),
    month: todayRef.current.getMonth(),
    day: todayRef.current.getDate(),
    hour24: todayRef.current.getHours(),
    minute: todayRef.current.getMinutes(),
  };

  const [viewYear, setViewYear] = useState(initial.year);
  const [viewMonth, setViewMonth] = useState(initial.month);
  const [pos, setPos] = useState<{ top: number; left: number; width: number } | null>(null);
  const [isMobile, setIsMobile] = useState(false);
  const [isTablet, setIsTablet] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    const mqMobile = window.matchMedia("(max-width: 639px)");
    const mqTablet = window.matchMedia("(min-width: 640px) and (max-width: 1023px)");
    const sync = () => {
      setIsMobile(mqMobile.matches);
      setIsTablet(mqTablet.matches);
    };
    sync();
    mqMobile.addEventListener("change", sync);
    mqTablet.addEventListener("change", sync);
    return () => {
      mqMobile.removeEventListener("change", sync);
      mqTablet.removeEventListener("change", sync);
    };
  }, []);

  // Reset calendar view to the selected month (or current month) on open.
  useEffect(() => {
    if (!isOpen) return;
    setViewYear(initial.year);
    setViewMonth(initial.month);
    pendingTimeRef.current = null;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  const updatePosition = useCallback(() => {
    const trigger = triggerRef.current;
    if (!trigger) return;
    const rect = trigger.getBoundingClientRect();
    const width = isMobile ? 0 : isTablet ? 340 : 320;
    const margin = 8;
    let left: number;
    if (isMobile) {
      left = 0;
    } else if (isTablet) {
      // Centered on the modal content area (approximated by centering on the
      // trigger's container center, clamped inside the viewport).
      left = rect.left + rect.width / 2 - width / 2;
    } else {
      // Desktop: below the field, aligned with its left edge.
      left = rect.left;
    }
    const maxLeft = window.innerWidth - width - margin;
    if (left > maxLeft) left = Math.max(margin, maxLeft);
    if (left < margin) left = margin;

    const popoverHeight = isMobile ? 0 : 440; // approximate sheet/popover height
    let top = rect.bottom + 6;
    if (!isMobile && top + popoverHeight > window.innerHeight - margin) {
      // Not enough room below: open above the field instead.
      top = Math.max(margin, rect.top - popoverHeight - 6);
    }
    setPos({ top, left, width: isMobile ? window.innerWidth : width });
  }, [isMobile, isTablet]);

  useEffect(() => {
    if (!isOpen) {
      setPos(null);
      return;
    }
    updatePosition();

    const handlePointerDown = (e: MouseEvent | TouchEvent) => {
      const target = e.target as Node;
      if (
        triggerRef.current?.contains(target) ||
        popoverRef.current?.contains(target)
      ) {
        return;
      }
      setIsOpen(false);
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsOpen(false);
        triggerRef.current?.focus();
      }
    };
    const handleReposition = () => updatePosition();
    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("touchstart", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    window.addEventListener("resize", handleReposition);
    window.addEventListener("scroll", handleReposition, true);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("touchstart", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("resize", handleReposition);
      window.removeEventListener("scroll", handleReposition, true);
    };
  }, [isOpen, updatePosition]);

  const display = (() => {
    if (!parsed) return "";
    const { year, month, day, hour24, minute } = parsed;
    const { ampm, hour12 } = to12h(hour24);
    return `${day} ${MONTHS[month].slice(0, 3)} ${year}, ${hour12}:${pad(minute)} ${ampm}`;
  })();

  const selectedYMD = parsed ? `${parsed.year}-${parsed.month}-${parsed.day}` : "";
  const todayYMD = `${todayRef.current.getFullYear()}-${todayRef.current.getMonth()}-${todayRef.current.getDate()}`;

  type TimeState = { hour12: number; minute: number; ampm: "AM" | "PM" };
  const currentTime: TimeState = (() => {
    const t = pendingTimeRef.current;
    if (t) return t;
    if (parsed) {
      const { ampm, hour12 } = to12h(parsed.hour24);
      return { hour12, minute: parsed.minute, ampm };
    }
    const { ampm, hour12 } = to12h(todayRef.current.getHours());
    return { hour12, minute: todayRef.current.getMinutes(), ampm };
  })();

  const firstWeekday = new Date(viewYear, viewMonth, 1).getDay();
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const cells: (number | null)[] = [
    ...Array.from({ length: firstWeekday }, () => null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];

  const applyDate = (day: number) => {
    onChange(composeValue(viewYear, viewMonth, day, to24h(currentTime.hour12, currentTime.ampm), currentTime.minute));
    pendingTimeRef.current = null;
  };

  const applyTime = (t: TimeState) => {
    pendingTimeRef.current = t;
    if (parsed) {
      onChange(
        composeValue(
          parsed.year,
          parsed.month,
          parsed.day,
          to24h(t.hour12, t.ampm),
          t.minute,
        ),
      );
      pendingTimeRef.current = null;
    }
  };

  const handleClear = () => {
    onChange("");
    setIsOpen(false);
  };

  const handleToday = () => {
    const y = todayRef.current.getFullYear();
    const m = todayRef.current.getMonth();
    const d = todayRef.current.getDate();
    setViewYear(y);
    setViewMonth(m);
    onChange(composeValue(y, m, d, to24h(currentTime.hour12, currentTime.ampm), currentTime.minute));
    pendingTimeRef.current = null;
  };

  const monthLabel = `${MONTHS[viewMonth]} ${viewYear}`;

  const timeSelector = (
    <div className="dtp-time">
      <div className="dtp-time-col dtp-time-hours" role="group" aria-label="Hour">
        {Array.from({ length: 12 }, (_, i) => i + 1).map((h) => (
          <button
            key={h}
            type="button"
            className={`dtp-pill${currentTime.hour12 === h ? " selected" : ""}`}
            onClick={() => applyTime({ ...currentTime, hour12: h })}
          >
            {h}
          </button>
        ))}
      </div>
      <div className="dtp-time-col dtp-time-minutes" role="group" aria-label="Minute">
        {Array.from({ length: 60 }, (_, i) => i).map((m) => (
          <button
            key={m}
            type="button"
            className={`dtp-pill${currentTime.minute === m ? " selected" : ""}`}
            onClick={() => applyTime({ ...currentTime, minute: m })}
          >
            {pad(m)}
          </button>
        ))}
      </div>
      <div className="dtp-time-col dtp-time-ampm" role="group" aria-label="AM or PM">
        {(["AM", "PM"] as const).map((a) => (
          <button
            key={a}
            type="button"
            className={`dtp-pill dtp-pill-wide${currentTime.ampm === a ? " selected" : ""}`}
            onClick={() => applyTime({ ...currentTime, ampm: a })}
          >
            {a}
          </button>
        ))}
      </div>
    </div>
  );

  const body = (
    <div
      ref={popoverRef}
      className={`dtp-popover${isMobile ? " dtp-sheet" : ""}`}
      style={
        isMobile
          ? undefined
          : pos
            ? { top: pos.top, left: pos.left, width: pos.width }
            : undefined
      }
      role="dialog"
      aria-label="Date and time picker"
    >
      <div className="dtp-header">
        <span className="dtp-month-label">{monthLabel}</span>
        <span className="dtp-header-nav">
          <button
            type="button"
            className="dtp-nav-btn"
            aria-label="Previous month"
            onClick={() => {
              setViewMonth((m) => {
                if (m === 0) {
                  setViewYear((y) => y - 1);
                  return 11;
                }
                return m - 1;
              });
            }}
          >
            <ChevronLeft className="w-4 h-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            className="dtp-nav-btn"
            aria-label="Next month"
            onClick={() => {
              setViewMonth((m) => {
                if (m === 11) {
                  setViewYear((y) => y + 1);
                  return 0;
                }
                return m + 1;
              });
            }}
          >
            <ChevronRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </span>
      </div>

      <div className="dtp-weekdays">
        {WEEKDAYS.map((w, i) => (
          <span key={`${w}-${i}`} className="dtp-weekday">{w}</span>
        ))}
      </div>

      <div className="dtp-days">
        {cells.map((day, i) =>
          day === null ? (
            <span key={`blank-${i}`} className="dtp-day dtp-day-blank" />
          ) : (
            <button
              key={day}
              type="button"
              className={`dtp-day${selectedYMD === `${viewYear}-${viewMonth}-${day}` ? " selected" : ""}${
                todayYMD === `${viewYear}-${viewMonth}-${day}` ? " today" : ""
              }`}
              onClick={() => applyDate(day)}
            >
              {day}
            </button>
          ),
        )}
      </div>

      <div className="dtp-divider" />
      {timeSelector}

      <div className="dtp-footer">
        <button type="button" className="dtp-footer-btn outline" onClick={handleClear}>
          Clear
        </button>
        <button type="button" className="dtp-footer-btn outline" onClick={handleToday}>
          Today
        </button>
        <button
          type="button"
          className="dtp-footer-btn solid"
          onClick={() => {
            setIsOpen(false);
            triggerRef.current?.focus();
          }}
        >
          Done
        </button>
      </div>
    </div>
  );

  const overlay = isMobile ? (
    <div className="dtp-sheet-overlay" onClick={() => setIsOpen(false)} aria-hidden="true" />
  ) : null;

  return (
    <div className={`dtp-container ${className}`.trim()}>
      {/* Visually hidden native datetime-local input: keeps id/name/label
          association and native required validation. Never display:none. */}
      <input
        id={id}
        name={name}
        type="datetime-local"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        required={required}
        className="dtp-native"
        tabIndex={-1}
        aria-hidden="true"
        onFocus={() => triggerRef.current?.focus()}
      />

      {/* Custom styled trigger */}
      <button
        ref={triggerRef}
        type="button"
        className={`dtp-trigger${!display ? " placeholder" : ""}`}
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-haspopup="dialog"
        aria-labelledby={`${id}-label`}
      >
        <span className="dtp-trigger-value">
          {display || "Select date and time"}
        </span>
        <CalendarDays className="dtp-trigger-icon" aria-hidden="true" />
      </button>

      {isOpen && mounted
        ? createPortal(
            <>
              {overlay}
              {body}
            </>,
            document.body,
          )
        : null}
    </div>
  );
}
