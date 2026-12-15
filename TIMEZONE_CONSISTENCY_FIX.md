# Timezone Consistency Fix

## Issue Summary

Multiple components across the codebase were formatting dates and times without specifying the timezone, leading to inconsistent displays depending on the server/browser timezone. Times should always be displayed in Africa/Kampala (EAT) timezone.

## Root Cause

Components were using:
- `toLocaleTimeString("en-US")` or `toLocaleTimeString("en-UG")` without `timeZone` parameter
- `toLocaleDateString("en-UG")` without `timeZone` parameter
- Inconsistent locale codes (en-US, en-UG instead of standardized en-GB)

This caused:
1. Times displaying in UTC or browser's local timezone instead of EAT
2. Server-rendered times differing from client-rendered times
3. Same class showing different times on different pages

## Standard Format

All date/time formatting should use Africa/Kampala timezone:

```typescript
// Use shared formatters from lib/format.ts
import { formatTime, formatDate, eatDateKey } from "@/lib/format";

// Or if inline formatting is needed:
date.toLocaleTimeString("en-GB", {
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
  timeZone: "Africa/Kampala"
});

date.toLocaleDateString("en-GB", {
  weekday: "long",
  day: "numeric",
  month: "long",
  timeZone: "Africa/Kampala"
});
```

## Files Fixed

### 1. Tutor Classes Page
**File**: `src/app/(tutor)/tutor/classes/page.tsx`

Fixed custom `formatTime()` and `formatTimeRange()` functions:
- Changed locale from `en-US` to `en-GB`
- Added `timeZone: "Africa/Kampala"`

### 2. Admin Timetable
**File**: `src/app/(admin)/admin/timetable/page.tsx`

Fixed inline date/time formatting:
- Changed locale from `en-UG` to `en-GB`
- Changed timezone from `Africa/Nairobi` to `Africa/Kampala`
- Added timezone to all date formatting calls

### 3. Admin Timetable Calendar
**File**: `src/app/(admin)/admin/timetable/calendar/CalendarClient.tsx`

Fixed time formatting in day cells:
- Changed locale from `en-UG` to `en-GB`
- Added `timeZone: "Africa/Kampala"`

### 4. Admin Timetable Matrix
**File**: `src/app/(admin)/admin/timetable/matrix/page.tsx`

Fixed time display in matrix cells:
- Changed locale from `en-UG` to `en-GB`
- Added `timeZone: "Africa/Kampala"`

### 5. Messaging Component
**File**: `src/components/messaging/ConversationPanel.tsx`

Fixed timestamp formatting:
- Changed locale from `en-UG` to `en-GB`
- Added `timeZone: "Africa/Kampala"` to all date/time operations
- Fixed `formatConversationTime()` and `formatMessageTime()`

### 6. Tutor Timetable View
**File**: `src/app/(tutor)/tutor/timetable/TimetableView.tsx`

Fixed all inline date formatting:
- Week view day headers
- Month view navigation label
- List view day labels
- ThisWeekPanel day labels
- Changed locale from `en-UG` to `en-GB`
- Added `timeZone: "Africa/Kampala"` to all calls

### 7. Student Timetable View
**File**: `src/app/(dashboard)/dashboard/timetable/StudentTimetableView.tsx`

Fixed all inline date formatting:
- Week view day headers
- Month/week navigation labels
- List view day labels
- Changed locale from `en-UG` to `en-GB`
- Added `timeZone: "Africa/Kampala"` to all calls

## Components Already Correct

The following components already use the shared formatters from `lib/format.ts`:
- `lib/format.ts` - All formatters use Africa/Kampala timezone
- Tutor timetable detail panel (uses formatTime/formatDate)
- Student dashboard class cards (uses formatTime/formatDate)

## Testing

### Manual Verification

1. Check times match across pages:
   - Tutor timetable list view
   - Tutor timetable detail panel
   - Tutor classes page
   - Admin timetable
   - Student dashboard
   - Student timetable

2. Verify times are in EAT:
   - 08:00 should display as 08:00 (not 05:00 UTC)
   - Times should be consistent on server and client

3. Check message timestamps:
   - Messages sent today show time only
   - Messages from yesterday show "Yesterday"
   - Older messages show weekday or date

### Automated Testing

The existing test suite in `tests/timetable-layout.spec.ts` includes a test for timezone consistency that will verify times are formatted correctly.

## Standards Going Forward

### Guidelines

1. **Always use `lib/format.ts` utilities when possible**:
   - `formatTime(date)` - for time display
   - `formatDate(date)` - for date display
   - `formatDateTime(date)` - for combined date and time
   - `eatDateKey(date)` - for date grouping/sorting

2. **If inline formatting is required**:
   ```typescript
   date.toLocaleTimeString("en-GB", {
     hour: "2-digit",
     minute: "2-digit",
     hour12: false,
     timeZone: "Africa/Kampala"
   });
   ```

3. **Never use**:
   - `toDateString()` - uses runtime timezone
   - `toLocaleString()` without timezone parameter
   - `toLocaleTimeString()` without timezone parameter
   - `toLocaleDateString()` without timezone parameter

4. **Locale code**:
   - Use `en-GB` for consistency (24-hour time, day/month/year format)
   - Avoid `en-US` (12-hour time) or `en-UG` (not standard)

### Code Review Checklist

When reviewing date/time formatting code:
- [ ] Uses `lib/format.ts` utilities OR
- [ ] Specifies `timeZone: "Africa/Kampala"` in toLocale* calls
- [ ] Uses consistent locale code (`en-GB`)
- [ ] Doesn't use `toDateString()` for display
- [ ] Doesn't use `toLocale*` without timezone for user-facing dates

## Impact

**Before**: Times could show incorrectly depending on server/browser timezone
- Server in UTC: 08:00 EAT class displayed as 05:00
- Browser in different timezone: inconsistent displays

**After**: All times consistently display in Africa/Kampala (EAT)
- 08:00 EAT class always displays as 08:00
- Server and client show identical times
- Times match across all pages and components

## Related Issues

This fix complements the timetable layout bug fix from TIMETABLE_LAYOUT_BUG_FIX.md by ensuring times are not only contained properly but also displayed consistently.

---

**Fixed by**: Kiro AI Agent  
**Date**: 2026-12-15  
**Files changed**: 7 components + documentation
