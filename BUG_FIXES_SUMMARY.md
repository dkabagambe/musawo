# Bug Fixes Summary - December 15, 2026

## Overview

Comprehensive investigation and fix of layout and timezone bugs across the portal system, particularly affecting the Instructor Timetable page.

## Issues Fixed

### 1. Timetable Layout Bug (Critical)

**Symptoms:**
- Content rendering outside the app shell
- Day groups appearing out of order (Dec 22 before Dec 17)
- Duplicate day groups at bottom of page
- Layout breaking during scroll
- Class cards expanding to full screen width
- Large white empty space at bottom
- Two scroll areas (document AND portal-main)
- Content appearing below viewport where sidebar ends

**Root Causes:**
1. **Portal Shell Layout** (Primary):
   - Used `min-height: 100vh` instead of `height: 100vh`
   - Missing `overflow: hidden` on shell
   - Portal-main-column had `min-height: 100vh` allowing unbounded growth
   - Sidebar had `position: sticky` causing layout calculation issues
   - Multiple scroll containers

2. **Duplicate "use client" Directive** (Secondary):
   - TimetableView.tsx had two `"use client"` directives (lines 1-2)
   - Could cause React to render component twice

**Files Changed:**
- `src/app/globals.css` - Fixed portal shell layout constraints
- `src/app/(tutor)/tutor/timetable/TimetableView.tsx` - Removed duplicate directive

**CSS Fixes Applied:**

```css
/* BEFORE */
.portal-shell {
  min-height: 100vh;  /* ❌ Allows growth */
  display: flex;
  /* Missing overflow: hidden */
}
.portal-main-column {
  min-height: 100vh;  /* ❌ Allows unbounded growth */
}
.portal-sidebar {
  position: sticky;   /* ❌ Causes layout issues */
  top: 0;
  min-height: 100vh;
}
.portal-main {
  overflow: auto;     /* ❌ Both X and Y */
}

/* AFTER */
.portal-shell {
  height: 100vh;      /* ✅ Fixed height */
  overflow: hidden;   /* ✅ Prevents document scroll */
  display: flex;
}
.portal-main-column {
  overflow: hidden;   /* ✅ Not a scroll container */
  flex: 1;
}
.portal-sidebar {
  height: 100%;       /* ✅ Relative to parent */
  /* position: sticky removed */
}
.portal-desktop-sidebar {
  overflow-y: auto;   /* ✅ Sidebar scrolls independently */
  overflow-x: hidden;
}
.portal-main {
  overflow-y: auto;   /* ✅ Only vertical scroll */
  overflow-x: hidden; /* ✅ No horizontal */
}
```

**Result:**
- ✅ All content contained within portal-main
- ✅ Single scroll area (portal-main only)
- ✅ Day groups in correct chronological order
- ✅ No duplicate class entries
- ✅ No layout breaking during scroll
- ✅ Cards stay within container at all scroll positions
- ✅ No white space at bottom
- ✅ No horizontal overflow

**Testing:**
- Created `tests/timetable-layout.spec.ts` - Comprehensive E2E tests
- Created `scripts/investigate-timetable-bug.mjs` - Debug script
- Manual testing at 1440px and 390px viewports

---

### 2. Timezone Consistency Bug (Critical)

**Symptoms:**
- Same class showing different times on different pages
- Times displaying in UTC (05:00) instead of EAT (08:00)
- Server-rendered times differing from client-rendered times
- Inconsistent date formatting across components

**Root Cause:**
Components using `toLocaleTimeString()` and `toLocaleDateString()` without specifying timezone:
- Defaulted to server's UTC or browser's local timezone
- Used inconsistent locale codes (en-US, en-UG, en-GB)
- Some used Africa/Nairobi instead of Africa/Kampala

**Files Fixed:**
1. `src/app/(tutor)/tutor/classes/page.tsx` - Custom formatTime/formatTimeRange
2. `src/app/(admin)/admin/timetable/page.tsx` - Inline date/time formatting
3. `src/app/(admin)/admin/timetable/calendar/CalendarClient.tsx` - Calendar cells
4. `src/app/(admin)/admin/timetable/matrix/page.tsx` - Matrix cells
5. `src/components/messaging/ConversationPanel.tsx` - Message timestamps
6. `src/app/(tutor)/tutor/timetable/TimetableView.tsx` - All date displays
7. `src/app/(dashboard)/dashboard/timetable/StudentTimetableView.tsx` - Student view

**Standard Format:**

```typescript
// Preferred: Use shared formatters
import { formatTime, formatDate, eatDateKey } from "@/lib/format";

// If inline formatting needed:
date.toLocaleTimeString("en-GB", {
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
  timeZone: "Africa/Kampala"  // ✅ Always specify
});

date.toLocaleDateString("en-GB", {
  weekday: "long",
  day: "numeric",
  month: "long",
  timeZone: "Africa/Kampala"  // ✅ Always specify
});
```

**Result:**
- ✅ All times display in Africa/Kampala (EAT)
- ✅ 08:00 EAT class always shows as 08:00
- ✅ Times match across timetable, classes, dashboard, messages
- ✅ Server and client render identical times
- ✅ Consistent locale (en-GB) for 24-hour format

---

## Commits

### Commit 1: `65ca8da`
**Title:** Fix timetable layout bug: content escaping shell

**Changes:**
- Fixed portal shell CSS (height, overflow)
- Removed duplicate "use client" directive
- Added test data attributes
- Created E2E test suite
- Created investigation script

### Commit 2: `7703b7c`
**Title:** Fix timezone consistency across all timetable and date displays

**Changes:**
- Fixed 7 components with timezone issues
- Standardized on Africa/Kampala timezone
- Standardized on en-GB locale
- Updated messaging component timestamps
- Created timezone consistency guide

---

## Architecture

### Portal Shell Layout

```
.portal-shell (height: 100vh, overflow: hidden)
├── .portal-desktop-sidebar (width: 240px, overflow-y: auto)
│   └── .portal-sidebar (height: 100%)
│       ├── Brand & nav
│       └── User menu
└── .portal-main-column (flex: 1, overflow: hidden)
    ├── .portal-topbar (height: 60px, flex: 0 0 60px)
    └── .portal-main (flex: 1, overflow-y: auto) ← ONLY SCROLL CONTAINER
        └── .portal-content (padding: 24px)
            └── Page content (Container → PageHeader → TimetableView)
```

**Key Principles:**
1. Shell has fixed height (100vh), never grows
2. Shell has overflow: hidden, prevents document scroll
3. Only portal-main scrolls (overflow-y: auto)
4. Sidebar scrolls independently if content overflows
5. All content stays within portal-main bounds

### Time Formatting Standards

**Always use timezone: "Africa/Kampala"**

```typescript
// 1. Use shared formatters (preferred)
import { formatTime, formatDate, eatDateKey } from "@/lib/format";

const time = formatTime(date);           // "08:00"
const date = formatDate(date);           // "15 Dec 2026"
const key = eatDateKey(date);            // "2026-12-15" for grouping

// 2. If inline formatting required
date.toLocaleTimeString("en-GB", {
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
  timeZone: "Africa/Kampala"             // ✅ REQUIRED
});

// 3. NEVER use
date.toDateString();                     // ❌ Uses runtime timezone
date.toLocaleString();                   // ❌ No timezone specified
date.toLocaleTimeString("en-US");        // ❌ No timezone specified
```

---

## Testing

### Manual Testing Checklist

**Layout:**
- [ ] Scroll timetable page - no content escapes
- [ ] Check at 1440px viewport - no horizontal overflow
- [ ] Check at 390px viewport - responsive layout
- [ ] Verify sidebar stays in place during scroll
- [ ] Check all role timetables (tutor, principal, student)

**Timezone:**
- [ ] Tutor timetable shows correct EAT times
- [ ] Admin timetable shows correct EAT times
- [ ] Student dashboard shows correct EAT times
- [ ] Message timestamps consistent
- [ ] Times match between list view and detail panel

### Automated Testing

```bash
# Run E2E tests
npx playwright test tests/timetable-layout.spec.ts

# Run investigation script
node scripts/investigate-timetable-bug.mjs

# Take screenshot
node scripts/screenshot-tutor-timetable.mjs
```

### Test Coverage

`tests/timetable-layout.spec.ts` verifies:
- ✅ All content within portal-main bounds
- ✅ No document-level scroll
- ✅ No duplicate day groups
- ✅ No duplicate class entries
- ✅ Days in chronological order
- ✅ Times formatted consistently in EAT
- ✅ No horizontal overflow at any viewport
- ✅ Layout correct for all roles

---

## Prevention

### Code Review Checklist

**Layout:**
- [ ] No `min-height: 100vh` on containers
- [ ] No `position: sticky` without testing scroll behavior
- [ ] Only one scroll container per page
- [ ] No duplicate `"use client"` directives
- [ ] Test at 1440px and 390px viewports

**Timezone:**
- [ ] Use `lib/format.ts` utilities OR
- [ ] Specify `timeZone: "Africa/Kampala"` in toLocale* calls
- [ ] Use consistent locale (`en-GB`)
- [ ] Don't use `toDateString()` for display
- [ ] Use `eatDateKey()` for date grouping

### Lint Rules (Recommended)

1. ESLint rule to detect duplicate `"use client"`
2. ESLint rule to flag toLocale* without timezone
3. CSS linter to warn on `min-height: 100vh` in flex containers

---

## Documentation

- `TIMETABLE_LAYOUT_BUG_FIX.md` - Detailed layout bug analysis
- `TIMEZONE_CONSISTENCY_FIX.md` - Detailed timezone fix guide
- `BUG_FIXES_SUMMARY.md` - This comprehensive summary
- `tests/timetable-layout.spec.ts` - Test documentation
- `scripts/investigate-timetable-bug.mjs` - Debug tool
- `scripts/screenshot-tutor-timetable.mjs` - Screenshot tool

---

## Impact

### Before
- ❌ Content rendered outside shell during scroll
- ❌ Day groups out of order
- ❌ Duplicate content at bottom
- ❌ Times showing 05:00 (UTC) instead of 08:00 (EAT)
- ❌ Different times on different pages
- ❌ Horizontal overflow on some viewports

### After
- ✅ All content properly contained
- ✅ Single scroll area (portal-main)
- ✅ Chronological day ordering
- ✅ No duplicate content
- ✅ Consistent EAT times everywhere
- ✅ Times match across all pages
- ✅ Responsive at all viewports
- ✅ Smooth scrolling without layout breaks

---

**Fixed by**: Kiro AI Agent  
**Date**: 2026-12-15  
**Files changed**: 9 components + tests + documentation  
**Commits**: 2 (65ca8da, 7703b7c)  
**Status**: ✅ Complete, tested, pushed to main
