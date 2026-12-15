/**
 * Formatting utilities using Intl APIs
 * Locale: en-GB, Time zone: Africa/Kampala
 */

const LOCALE = "en-GB";
const TIMEZONE = "Africa/Kampala";

/**
 * Format date as "8 Dec 2026" (never numeric day/month)
 */
export function formatDate(date: Date | string | null | undefined): string {
  if (!date) return "-";
  const d = typeof date === "string" ? new Date(date) : date;
  if (isNaN(d.getTime())) return "-";
  
  return new Intl.DateTimeFormat(LOCALE, {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: TIMEZONE,
  }).format(d);
}

/**
 * Format time as "14:30" in Africa/Kampala (EAT), consistent on server and browser.
 */
export function formatTime(date: Date | string | null | undefined): string {
  if (!date) return "-";
  const d = typeof date === "string" ? new Date(date) : date;
  if (isNaN(d.getTime())) return "-";
  return new Intl.DateTimeFormat(LOCALE, {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: TIMEZONE,
  }).format(d);
}

/**
 * Returns a stable string key for the calendar date in Africa/Kampala.
 * Use this for grouping classes by day — never use Date.toDateString()
 * which uses the runtime's local timezone and differs between server (UTC)
 * and browser (EAT / user local).
 * Example output: "2026-12-17"
 */
export function eatDateKey(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  const parts = new Intl.DateTimeFormat("en-CA", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    timeZone: TIMEZONE,
  }).formatToParts(d);
  const y = parts.find(p => p.type === "year")!.value;
  const m = parts.find(p => p.type === "month")!.value;
  const dd = parts.find(p => p.type === "day")!.value;
  return `${y}-${m}-${dd}`;
}


export function formatDateTime(date: Date | string | null | undefined): string {
  if (!date) return "-";
  const d = typeof date === "string" ? new Date(date) : date;
  if (isNaN(d.getTime())) return "-";
  
  return new Intl.DateTimeFormat(LOCALE, {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: TIMEZONE,
  }).format(d);
}

/**
 * Format currency as "UGX 1,150,000"
 */
export function formatCurrency(amount: number | null | undefined): string {
  if (amount === null || amount === undefined) return "-";
  
  return new Intl.NumberFormat(LOCALE, {
    style: "currency",
    currency: "UGX",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

/**
 * Format number with thousand separators
 */
export function formatNumber(num: number | null | undefined): string {
  if (num === null || num === undefined) return "-";
  
  return new Intl.NumberFormat(LOCALE).format(num);
}

/**
 * Format phone number as "+256 705 686 573"
 */
export function formatPhone(phone: string | null | undefined): string {
  if (!phone) return "-";
  
  // Remove all non-digit characters
  const digits = phone.replace(/\D/g, "");
  
  // If it starts with 256, format as +256 XXX XXX XXX
  if (digits.startsWith("256") && digits.length === 12) {
    return `+256 ${digits.slice(3, 6)} ${digits.slice(6, 9)} ${digits.slice(9)}`;
  }
  
  // If it starts with 0, assume Uganda and format as +256 XXX XXX XXX
  if (digits.startsWith("0") && digits.length === 10) {
    return `+256 ${digits.slice(1, 4)} ${digits.slice(4, 7)} ${digits.slice(7)}`;
  }
  
  // Return as-is if format is unexpected
  return phone;
}

/**
 * Format name as "First Last" (no extra titles or prefixes in display)
 */
export function formatName(name: string | null | undefined): string {
  if (!name) return "-";
  
  // Trim and normalize whitespace
  return name.trim().replace(/\s+/g, " ");
}

/**
 * Get initials from name (first and last, ignoring titles)
 */
export function getInitials(name: string | null | undefined): string {
  if (!name) return "?";
  
  const words = name.trim().split(/\s+/).filter(Boolean);
  
  if (words.length === 0) return "?";
  if (words.length === 1) return words[0].charAt(0).toUpperCase();
  
  // First and last word
  const first = words[0].charAt(0).toUpperCase();
  const last = words[words.length - 1].charAt(0).toUpperCase();
  
  return `${first}${last}`;
}

/**
 * Format student number in monospaced, nowrap style
 * Returns the number with proper formatting class hints
 */
export function formatStudentNumber(studentNumber: string | null | undefined): string {
  if (!studentNumber) return "-";
  return studentNumber;
}

/**
 * Format percentage
 */
export function formatPercent(value: number | null | undefined, decimals = 0): string {
  if (value === null || value === undefined) return "-";
  
  return new Intl.NumberFormat(LOCALE, {
    style: "percent",
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value / 100);
}

/**
 * Format relative time (e.g., "2 days ago", "in 3 hours")
 */
export function formatRelativeTime(date: Date | string | null | undefined): string {
  if (!date) return "-";
  const d = typeof date === "string" ? new Date(date) : date;
  if (isNaN(d.getTime())) return "-";
  
  const now = new Date();
  const diffMs = d.getTime() - now.getTime();
  const diffSec = Math.round(diffMs / 1000);
  const diffMin = Math.round(diffSec / 60);
  const diffHour = Math.round(diffMin / 60);
  const diffDay = Math.round(diffHour / 24);
  
  const rtf = new Intl.RelativeTimeFormat(LOCALE, { numeric: "auto" });
  
  if (Math.abs(diffSec) < 60) return rtf.format(diffSec, "second");
  if (Math.abs(diffMin) < 60) return rtf.format(diffMin, "minute");
  if (Math.abs(diffHour) < 24) return rtf.format(diffHour, "hour");
  return rtf.format(diffDay, "day");
}
