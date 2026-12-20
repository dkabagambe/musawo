# MY CLASSES BUG ANALYSIS - Data Flow Trace

## ISSUE SUMMARY
**Local Bug**: My Classes shows "0 upcoming, No classes scheduled yet, New class button missing"  
**Expected**: Show classes from Timetable within next 7 days + manually created classes

---

## 1. DATA SOURCES

### Timetable Data Source (`/tutor/timetable`)
**File**: `src/app/(tutor)/tutor/timetable/page.tsx` (Lines 15-27)

**Query**:
```typescript
const classes = await db.liveClass.findMany({
  where: { 
    course: teachingCourseWhere(session.user.id)  // ← Co-tutor OR main tutor
  },
  orderBy: { scheduledAt: "asc" },
  include: { course, block, _count: { attendance } }
});
```

**Characteristics**:
- ✅ Uses `teachingCourseWhere()` - includes courses where user is main tutor OR co-tutor
- ✅ NO date filtering - shows ALL classes (past, present, future)
- ✅ NO status filtering - shows ALL statuses (SCHEDULED, LIVE, COMPLETED, CANCELLED)
- ✅ NO deletedAt filter (but should have one)
- 📊 Returns 19 classes total

### My Classes Data Source (`/tutor/classes`)
**File**: `src/app/api/tutor/classes/route.ts` (Lines 185-220)

**Query**:
```typescript
const classes = await db.liveClass.findMany({
  where: { 
    tutorId: session.user.id,  // ← ONLY main tutor, NOT co-tutor
    scheduledAt: { 
      gte: termStart,  // Dec 7, 2026
      lte: termEnd     // Jan 24, 2027
    },
    status: { in: ["SCHEDULED", "RESCHEDULED", "LIVE", "COMPLETED"] },
    deletedAt: null,
  },
  orderBy: { scheduledAt: "asc" },
  include: { course, block, _count: { attendance } }
});
```

**Characteristics**:
- ❌ Uses `tutorId: session.user.id` - ONLY main tutor (excludes co-tutor classes)
- ❌ Filters by term dates (Dec 7, 2026 - Jan 24, 2027)
- ✅ Filters by status (excludes CANCELLED from scheduled, includes COMPLETED for past)
- ✅ Filters deletedAt IS NULL
- 📊 May return 0 classes if user is co-tutor only OR classes outside term

---

## 2. ROOT CAUSE: DATA SOURCE MISMATCH

### **KEY DIFFERENCE**:
| Aspect | Timetable | My Classes | Impact |
|--------|-----------|------------|--------|
| **Scope** | `teachingCourseWhere()` | `tutorId` | Co-tutor classes missing |
| **Date Filter** | None (all time) | Term dates only | Future classes outside term missing |
| **Status Filter** | All statuses | Excludes CANCELLED from list | CANCELLED not shown |
| **deletedAt** | Not filtered | Filtered | Soft-deleted hidden (correct) |

### **Why "0 upcoming" but "Later/Past" show**:
1. **API returns classes within term** (Dec 7, 2026 - Jan 24, 2027)
2. **Client groups scheduled classes**:
   - `scheduled` = SCHEDULED, RESCHEDULED, LIVE
   - `past` = COMPLETED, CANCELLED
3. **`groupClassesByTime(scheduled)` buckets**:
   - Today: scheduledAt in [startOfToday, startOfTomorrow)
   - This week: scheduledAt in [startOfTomorrow, startOfToday + 7 days)
   - Later: scheduledAt >= startOfToday + 7 days (future beyond 7 days)
4. **If all scheduled classes are >7 days away**:
   - Today: 0 classes
   - This week: 0 classes
   - Later: 5 classes ← **Shows in "Later" section**
5. **Past classes still show** because they're in separate `past` array

### **Why "New class button missing"**:
Looking at Lines 530-547:
```tsx
<div className="tutor-classes-header-left">
  <h1>My Classes</h1>
  {scheduled.length > 0 && (  // ← Conditional rendering
    <span className="tutor-classes-badge">{scheduled.length} upcoming</span>
  )}
</div>
{scheduled.length > 0 && (  // ← Conditional rendering
  <p className="tutor-classes-subtitle">Your scheduled classes</p>
)}
{canManageClasses && (  // ← NOT conditional on scheduled.length!
  <button onClick={() => setShowForm(true)}>
    <Plus />
    <span>New class</span>
  </button>
)}
```

**Analysis**: The "New class" button is NOT missing! It's conditional only on `canManageClasses`, not `scheduled.length`. 

**Actual bug**: User says button is missing, so either:
1. `canManageClasses` is false (data loading issue)
2. Button CSS is hiding it
3. User is looking at wrong section

---

## 3. RENDERING LOGIC ANALYSIS

### Current Logic (`src/app/(tutor)/tutor/classes/page.tsx`)

**Lines 517-520: Filter scheduled vs past**
```typescript
const scheduled = classes.filter((c) => 
  ["SCHEDULED", "RESCHEDULED", "LIVE"].includes(c.status)
);

const past = classes.filter((c) => 
  ["COMPLETED", "CANCELLED"].includes(c.status)
);
```

**Lines 522: Group scheduled by time**
```typescript
const { today, thisWeek, later } = groupClassesByTime(scheduled);
```

**Lines 85-108: `groupClassesByTime` function**
```typescript
function groupClassesByTime(classes: LiveClass[]): {
  today: LiveClass[];
  thisWeek: LiveClass[];
  later: LiveClass[];
} {
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startOfTomorrow = new Date(startOfToday.getTime() + 86400000);
  const endOfWeek = new Date(startOfToday.getTime() + 7 * 86400000);  // ← 7 days

  const today: LiveClass[] = [];
  const thisWeek: LiveClass[] = [];
  const later: LiveClass[] = [];

  classes.forEach((cls) => {
    const scheduledDate = new Date(cls.scheduledAt);
    if (scheduledDate >= startOfToday && scheduledDate < startOfTomorrow) {
      today.push(cls);
    } else if (scheduledDate >= startOfTomorrow && scheduledDate < endOfWeek) {
      thisWeek.push(cls);  // ← Tomorrow to 7 days from today
    } else {
      later.push(cls);  // ← Everything else (>7 days OR past)
    }
  });

  return { today, thisWeek, later };
}
```

**Problem**: "later" includes classes scheduled BOTH:
- Future beyond 7 days
- Past (before today) ← **This is wrong!**

But wait - `scheduled` already filters out COMPLETED and CANCELLED, so `later` should only have future classes. Let me re-check...

Actually, the logic is correct:
1. `scheduled` = SCHEDULED, RESCHEDULED, LIVE (no past classes)
2. `groupClassesByTime(scheduled)` groups only these statuses
3. "later" = future classes beyond 7 days

So the grouping is correct. The issue is the **API date filter** limiting results.

---

## 4. HEADER RENDERING LOGIC

**Lines 528-547: Header section**
```tsx
<div className="tutor-classes-header">
  <div className="tutor-classes-header-left">
    <h1 className="tutor-classes-title">My Classes</h1>
    {scheduled.length > 0 && (  // ← ISSUE 1: Badge hidden when 0
      <span className="tutor-classes-badge">{scheduled.length} upcoming</span>
    )}
  </div>
  {scheduled.length > 0 && (  // ← ISSUE 2: Subtitle hidden when 0
    <p className="tutor-classes-subtitle">Your scheduled classes</p>
  )}
  {canManageClasses && (  // ← Button NOT conditional on scheduled.length ✅
    <button onClick={() => setShowForm(true)}>
      <Plus />
      <span>New class</span>
    </button>
  )}
</div>
```

**Issue**: Badge and subtitle are conditional on `scheduled.length > 0`, but button is NOT.

**Expected behavior** (per requirements):
- ✅ Title "My Classes" always shown
- ❌ Badge should show "0 upcoming" when scheduled.length === 0 (currently hidden)
- ❌ Subtitle should always show (currently hidden when 0)
- ✅ "New class" button always shown (correct)

---

## 5. SECTION RENDERING LOGIC

**Lines 561-666: Section rendering**
```tsx
{loading ? (
  <div>Loading classes...</div>
) : (
  <div className="tutor-classes-sections">
    {/* Today */}
    {today.length > 0 && (
      <section>
        <h2>Today <span>{today.length}</span></h2>
        {/* cards */}
      </section>
    )}

    {/* This week */}
    {thisWeek.length > 0 && (
      <section>
        <h2>This week <span>{thisWeek.length}</span></h2>
        {/* cards */}
      </section>
    )}

    {/* Later */}
    {later.length > 0 && (
      <section>
        <h2>Later <span>{later.length}</span></h2>
        {/* cards */}
      </section>
    )}

    {/* Empty state */}
    {scheduled.length === 0 && (  // ← ISSUE: Replaces ALL sections
      <EmptyState
        title="No upcoming classes"
        description={canManageClasses ? "Schedule your first class..." : "No classes scheduled yet."}
        action={canManageClasses ? <button>Schedule a class</button> : undefined}
      />
    )}

    {/* Past classes */}
    {past.length > 0 && (
      <section>
        <button onClick={() => setShowPastClasses(!showPastClasses)}>
          Past classes ({past.length})
        </button>
        {/* past class cards */}
      </section>
    )}
  </div>
)}
```

**Issue**: Empty state is rendered INSTEAD of sections when `scheduled.length === 0`, which:
- ❌ Hides "Later" section even if it has classes (wrong)
- ❌ Hides "Past classes" section (wrong)
- ❌ Shows empty state at top level (wrong placement)

**Wait - this doesn't match the user's report!**

User says: "Local bug: My Classes shows 0 upcoming, No classes scheduled yet, New class button missing, but... bottom shows Later/Past."

This means the Later and Past sections ARE showing, so `scheduled.length` must be > 0.

Let me re-read the user's message...

"My Classes shows 0 upcoming, No classes scheduled yet, New class button missing, but Timetable data exists and bottom shows Later/Past."

**Interpretation**:
- "0 upcoming" = Badge shows "0 upcoming" OR no upcoming in Today/This week
- "No classes scheduled yet" = Subtitle text OR empty state text
- "New class button missing" = Button not visible
- "bottom shows Later/Past" = Later and Past sections are visible

This contradicts the conditional logic! If Later/Past show, then scheduled.length > 0.

**Unless...**
- Later shows classes beyond 7 days (scheduled.length > 0)
- Today and This week are empty
- User expects classes within 7 days to show, but they're not there

---

## 6. DEDUPLICATION LOGIC

**Current**: None. The page shows whatever the API returns.

**Required** (per user):
"Dedupe by timetable class id / live class id if timetable class already converted to live class, show once with correct Start class / Roll call state."

**Interpretation**:
- If a class exists in both Timetable (from course blocks) and LiveClass table, show once
- This suggests there's a Timetable model separate from LiveClass
- Need to investigate if there's a TimetableEntry or similar model

Actually, looking at the Timetable page, it queries `db.liveClass` directly. There's NO separate Timetable model. All classes are in `liveClass` table.

So the "deduplication" requirement doesn't make sense unless:
1. There's a separate timetable system (recurring schedule templates)
2. OR the user is confused about the architecture

Let me check if there's a separate timetable model:

---

## 7. HYPOTHESIS

**Scenario A: Co-tutor classes missing**
- User is a co-tutor on some courses
- Timetable shows 19 classes (uses `teachingCourseWhere`)
- My Classes shows 0 (uses `tutorId` only)
- Fix: Change My Classes API to use `teachingCourseWhere`

**Scenario B: Classes outside term**
- User has classes scheduled before Dec 7, 2026 or after Jan 24, 2027
- Timetable shows all classes (no date filter)
- My Classes shows 0 (term filter)
- Fix: Remove term filter OR expand term range

**Scenario C: Classes beyond 7 days**
- User has classes scheduled 8+ days from today
- They show in "Later" section
- User expects them in "This week" or top sections
- Fix: Unclear - Later section is working as designed

**Scenario D: Rendering bug**
- API returns classes correctly
- Client state bug prevents rendering
- Badge/subtitle/button hidden by CSS or conditional logic
- Fix: Fix conditional rendering

---

## NEXT STEPS

1. ✅ Check production /tutor/classes API response
2. ✅ Check local /tutor/classes API response
3. ✅ Compare API response counts
4. ✅ Check if user is co-tutor only
5. ✅ Check date range of classes
6. ✅ Fix API query to match Timetable logic
7. ✅ Fix header rendering to always show badge/subtitle/button
8. ✅ Fix section rendering to not hide Later/Past when Today/This week empty

