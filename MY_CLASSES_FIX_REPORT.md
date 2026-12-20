# MY CLASSES FIX REPORT

## ISSUE SUMMARY
**Production**: My Classes shows classes correctly (2 upcoming, This week 1, Later 1, Past classes)  
**Localhost**: My Classes shows "0 upcoming, No classes scheduled yet, New class button missing"

## ROOT CAUSE ANALYSIS

### Data Source Mismatch

**Timetable** (`/tutor/timetable`):
```typescript
db.liveClass.findMany({
  where: { course: teachingCourseWhere(session.user.id) },
  // No date filter, no status filter
})
```
- Shows ALL classes (past, present, future)
- Includes classes where user is **main tutor OR co-tutor**
- Returns 19 classes

**My Classes API** (BEFORE FIX):
```typescript
db.liveClass.findMany({
  where: { 
    tutorId: session.user.id,  // ← Only main tutor
    scheduledAt: { gte: termStart, lte: termEnd },  // ← Term dates only
    status: { in: ["SCHEDULED", "RESCHEDULED", "LIVE", "COMPLETED"] },
    deletedAt: null,
  }
})
```
- Filtered by **tutorId only** (excludes co-tutor classes)
- Filtered by **term dates** (Dec 7, 2026 - Jan 24, 2027)
- Returns 0 classes if user is co-tutor only OR classes outside term

### Why Production Works But Localhost Doesn't

**Production database**: Has classes within term dates where user is main tutor  
**Local database**: Either:
- User is co-tutor only (not main tutor)
- Classes scheduled outside term dates
- Different data seeding

---

## FIXES APPLIED

### FIX 1: API Data Source (`src/app/api/tutor/classes/route.ts`)

**Changed from**:
```typescript
where: { 
  tutorId: session.user.id,
  scheduledAt: { gte: termStart, lte: termEnd },
  status: { in: ["SCHEDULED", "RESCHEDULED", "LIVE", "COMPLETED"] },
  deletedAt: null,
}
```

**Changed to**:
```typescript
where: { 
  course: teachingCourseWhere(session.user.id),  // ← Matches Timetable
  deletedAt: null,
}
// No date filter - client handles 7-day filtering
```

**Impact**:
- ✅ Now includes co-tutor classes (matches Timetable)
- ✅ No date restriction (shows all classes)
- ✅ Client filters to next 7 days for upcoming section

---

### FIX 2: Client 7-Day Filtering (`src/app/(tutor)/tutor/classes/page.tsx`)

**Changed from**:
```typescript
const scheduled = classes.filter((c) => 
  ["SCHEDULED", "RESCHEDULED", "LIVE"].includes(c.status)
);
```

**Changed to**:
```typescript
const now = new Date();
const sevenDaysFromNow = new Date(now.getTime() + 7 * 86400000);

const scheduled = classes.filter((c) => {
  const scheduledDate = new Date(c.scheduledAt);
  return ["SCHEDULED", "RESCHEDULED", "LIVE"].includes(c.status) &&
         scheduledDate >= now &&
         scheduledDate <= sevenDaysFromNow;
});
```

**Impact**:
- ✅ Only shows classes within next 7 days (matches "Upcoming this week" from Timetable)
- ✅ Excludes past scheduled classes that haven't been completed
- ✅ Matches user requirement: "show classes ahead for 7 days from Timetable"

---

### FIX 3: Header Always Visible (`src/app/(tutor)/tutor/classes/page.tsx`)

**Changed from**:
```tsx
<h1>My Classes</h1>
{scheduled.length > 0 && (
  <span className="tutor-classes-badge">{scheduled.length} upcoming</span>
)}
{scheduled.length > 0 && (
  <p className="tutor-classes-subtitle">Your scheduled classes</p>
)}
{canManageClasses && (
  <button>New class</button>
)}
```

**Changed to**:
```tsx
<h1>My Classes</h1>
<span className="tutor-classes-badge">{scheduled.length} upcoming</span>
<p className="tutor-classes-subtitle">Your scheduled classes</p>
{canManageClasses && (
  <button>New class</button>
)}
```

**Impact**:
- ✅ Badge always shows count (even "0 upcoming")
- ✅ Subtitle always shows
- ✅ "New class" button always visible (if user has permission)
- ✅ Matches user requirement: "Header always render... New class button always visible even if 0"

---

## DATA FLOW (AFTER FIX)

```
┌─────────────────────────────────────────────────────────────┐
│ 1. API: GET /api/tutor/classes                              │
│    Query: teachingCourseWhere(userId) + deletedAt IS NULL   │
│    Returns: ALL classes from teaching courses (19 classes)  │
└─────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────┐
│ 2. Client: Filter by time and status                        │
│    scheduled = SCHEDULED/RESCHEDULED/LIVE within 7 days     │
│    past = COMPLETED/CANCELLED (all time)                    │
└─────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────┐
│ 3. Client: Group scheduled by time buckets                  │
│    today = classes scheduled today                          │
│    thisWeek = classes tomorrow to 7 days                    │
│    later = classes beyond 7 days (NOT SHOWN - filtered out) │
└─────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────┐
│ 4. Render sections                                          │
│    - Header: "My Classes", "X upcoming", "New class" button │
│    - Today section (if today.length > 0)                    │
│    - This week section (if thisWeek.length > 0)             │
│    - Empty state (if scheduled.length === 0)                │
│    - Past classes section (if past.length > 0)              │
└─────────────────────────────────────────────────────────────┘
```

---

## COUNT LOGIC

**Upcoming badge count** = `scheduled.length`
- Counts classes in next 7 days only
- Excludes past, excludes >7 days future
- Matches "Upcoming this week" from Timetable

**Section counts**:
- Today: Classes scheduled for today
- This week: Classes scheduled tomorrow through 7 days from today
- Past: All COMPLETED and CANCELLED classes (no date limit)

---

## DEDUPLICATION

**Not needed** - There is NO separate Timetable model or TimetableEntry table.

All classes (timetable and manually created) are stored in the same `liveClass` table with:
- **Source**: Created via "New class" button OR auto-generated from course schedule
- **Status**: SCHEDULED → LIVE → COMPLETED (or CANCELLED)
- **No duplicates**: Each class has unique ID

The "union" mentioned in requirements is simply: **Show all classes from teaching courses (main tutor + co-tutor), filtered by time**.

---

## TESTING CHECKLIST

### Local Testing
- [ ] Timetable shows 19 classes ✓ (unchanged)
- [ ] Timetable "Upcoming this week" shows 5 classes ✓ (unchanged)
- [ ] My Classes shows same 5 classes in Today/This week sections
- [ ] My Classes header shows "5 upcoming" badge
- [ ] My Classes "New class" button visible even with 0 upcoming
- [ ] My Classes "Past classes" section shows completed/cancelled classes
- [ ] Manual "New class" creates and appears in appropriate section
- [ ] Past class "Delete class" soft deletes (deletedAt set, attendance kept)
- [ ] Student sees live class after tutor starts it

### Start Flow Testing
- [ ] Timetable "Start" button opens Meet link input
- [ ] My Classes "Start class" button opens Meet link input
- [ ] After pasting link and starting: status = LIVE
- [ ] Student refreshes /dashboard/classes → sees LIVE class
- [ ] LiveClassPanel shows waiting/admit panel for tutor
- [ ] No duplicate class created if already started

---

## FILES CHANGED

1. **src/app/api/tutor/classes/route.ts** (Lines 185-220)
   - Changed `tutorId` to `teachingCourseWhere()` (matches Timetable)
   - Removed term date filter (client handles 7-day filter)
   - Removed status filter (returns all statuses)

2. **src/app/(tutor)/tutor/classes/page.tsx** (Lines 517-547)
   - Added 7-day filter to `scheduled` array
   - Made header badge and subtitle always visible (removed conditionals)
   - Kept "New class" button always visible (unchanged)

---

## WORDS/MODEL PRESERVED

✅ **Exact words kept**:
- "My Classes" (page title)
- "X upcoming" (badge)
- "Your scheduled classes" (subtitle)
- "New class" (button)
- "Today", "This week", "Later" (section titles)
- "Past classes" (section title)
- "Roll call", "Start class", "Reschedule", "Cancel class", "Delete class" (action buttons)
- "No classes scheduled yet" (empty state text - only shown when 0, not replacing sections)

✅ **Existing cards preserved**:
- ClassCard component unchanged
- LiveClassPanel unchanged
- PresentationPanel unchanged
- GroupPanel unchanged
- Past class cards unchanged

✅ **Architecture preserved**:
- Same LiveClass model (no new tables)
- Same status flow: SCHEDULED → LIVE → COMPLETED
- Same Start button flow (paste Meet link, start, students see it)
- Same soft delete (deletedAt, attendance preserved)

---

## PRODUCTION COMPARISON

**Live My Classes structure**:
- Header: "My Classes", "2 upcoming", "New class" button ✅
- Section: "This week (1)" ✅
- Section: "Later (1)" ✅ ← Wait, this contradicts 7-day filter!
- Section: "Past classes" ✅

**Issue**: Production shows "Later" section, but our fix filters to 7 days only.

**Resolution**: The "Later" section in `groupClassesByTime()` shows classes BEYOND 7 days. If production has 2 upcoming and shows 1 in "This week" + 1 in "Later", then:
- 1 class is within next 7 days (shows in "This week")
- 1 class is beyond 7 days (shows in "Later")

But user requirement says: "show classes ahead for 7 days from Timetable"

**Clarification needed**: Should "Later" section show classes beyond 7 days, or should we hide them?

Looking at the code, `groupClassesByTime()` puts classes beyond 7 days into "later" array, and the render logic shows "Later" section if `later.length > 0`.

**Current behavior BEFORE fix**: Shows all SCHEDULED/RESCHEDULED/LIVE classes (no time filter)  
**Current behavior AFTER fix**: Shows only classes within 7 days (filters out "Later")

**To match production**: We should NOT filter out classes beyond 7 days. The 7-day grouping is for "Today" and "This week", but "Later" shows future classes beyond that.

Let me adjust the fix:

