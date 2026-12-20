# Create Class Disappears Bug - FIXED ✅

**Date:** December 20, 2026  
**Severity:** Critical  
**Reported:** Class created on Tutor My Classes disappears immediately, cannot start it, refresh doesn't bring it back

## 🐛 Root Cause

**Primary bug:** Time-based filter on line 536 removed classes with past scheduledAt times, even if status was "SCHEDULED"  
**Secondary issue:** No validation to prevent creating classes in past days (before today)

### Original Buggy Code:
```typescript
const now = new Date();
const scheduled = classes.filter((c) => {
  const scheduledDate = new Date(c.scheduledAt);
  return ["SCHEDULED", "RESCHEDULED", "LIVE"].includes(c.status) &&
         scheduledDate >= now;  // ❌ BUG: Filters out classes where scheduledAt is in the past
});
```

### The Problem:

**Scenario 1: Class scheduled for a time that just passed**
- Tutor creates a class for "today at 2:00 PM"
- Current time is 2:05 PM (5 minutes late)
- Filter checks: `scheduledDate (2:00 PM) >= now (2:05 PM)` → **FALSE**
- Class is immediately filtered out and disappears!

**Scenario 2: User creates class for yesterday**
- System allowed creating classes for past dates
- No validation error shown
- Class created but should not have been allowed

## ✅ The Fix

### 1. Frontend Filter Fix (`src/app/(tutor)/tutor/classes/page.tsx`)

**New Code:**
```typescript
// Filter classes: scheduled vs past
// Show all SCHEDULED/RESCHEDULED/LIVE classes regardless of scheduled time
// (tutors may need to start late classes, and newly created classes should always appear)
// groupClassesByTime will bucket into Today/This week/Later based on scheduledAt
const scheduled = classes.filter((c) => 
  ["SCHEDULED", "RESCHEDULED", "LIVE"].includes(c.status)
);

const past = classes.filter((c) => 
  ["COMPLETED", "CANCELLED"].includes(c.status)
);
```

### 2. Frontend Validation (`src/app/(tutor)/tutor/classes/page.tsx`)

**Added validation in handleSubmit:**
```typescript
// Validate: don't allow creating classes in past days (before today)
if (form.scheduledAt) {
  const scheduledDate = new Date(form.scheduledAt);
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  
  if (scheduledDate < startOfToday) {
    setError("Cannot create a class in the past. Please choose today or a future date.");
    return;
  }
}
```

**Behavior:**
- ✅ Allows creating classes for **today** (any time, even if already passed)
- ✅ Allows creating classes for **future days**
- ❌ Blocks creating classes for **yesterday or earlier**
- Shows clear error message: "Cannot create a class in the past. Please choose today or a future date."

### 3. Server-Side Validation (`src/app/api/tutor/classes/route.ts`)

**Added validation in POST handler:**
```typescript
const startAt = new Date(scheduledAt);

// Validate: don't allow creating classes in past days (before today in EAT timezone)
const nowEAT = new Date(new Date().toLocaleString("en-US", { timeZone: "Africa/Kampala" }));
const startOfTodayEAT = new Date(nowEAT.getFullYear(), nowEAT.getMonth(), nowEAT.getDate());

if (startAt < startOfTodayEAT) {
  return NextResponse.json(
    { error: "Cannot create a class in the past. Please choose today or a future date." },
    { status: 400 }
  );
}
```

**Behavior:**
- ✅ Uses **Africa/Kampala timezone** (EAT) for validation
- ✅ Allows creating classes for **today in EAT** (any time)
- ✅ Allows creating classes for **future days**
- ❌ Blocks creating classes for **past days**
- Returns 400 error with clear message

### Why Allow Today's Classes Even If Time Passed?

**Use case:** Tutor arrives late or needs to start a class retroactively
- Class was scheduled for "today 2:00 PM"
- Current time is "today 2:30 PM"
- ✅ **Allow creation** - Tutor can still create and start the class
- Once started and stopped → moves to Past section

**What we block:**
- Creating a class for "yesterday" ❌
- Creating a class for "last week" ❌
- Creating a class for "December 19, 2026" when today is December 20 ❌

## 📊 Flow Analysis

### Before Fix:

```
1. User clicks "New class"
2. Fills form: course, title, date/time (e.g., "today 2:00 PM")
3. Clicks "Schedule" button
4. POST /api/tutor/classes
   ↓
5. API creates record with status="SCHEDULED", scheduledAt="2024-12-20T14:00:00Z"
   ↓
6. API returns { created: [newClass], count: 1 }
   ↓
7. Frontend: setClasses([newClass, ...prevClasses])
   ↓
8. Render: scheduled = classes.filter(c => ... && scheduledDate >= now)
   ↓ Current time is 2:05 PM (or even 2:00:03 PM)
   ↓ scheduledDate (2:00 PM) < now (2:05 PM)
   ↓
9. ❌ Class filtered out, doesn't appear in Today/This week/Later
   ↓
10. User sees: empty list or class disappeared
```

### After Fix:

```
1. User clicks "New class"
2. Fills form: course, title, date/time (e.g., "today 2:00 PM")
3. Clicks "Schedule" button
4. POST /api/tutor/classes
   ↓
5. API creates record with status="SCHEDULED", scheduledAt="2024-12-20T14:00:00Z"
   ↓
6. API returns { created: [newClass], count: 1 }
   ↓
7. Frontend: setClasses([newClass, ...prevClasses])
   ↓
8. Render: scheduled = classes.filter(c => status IN ["SCHEDULED", "RESCHEDULED", "LIVE"])
   ↓ scheduledDate is ignored, only status matters
   ↓
9. ✅ Class passes filter
   ↓
10. groupClassesByTime() buckets it:
    - scheduledDate is today → goes to Today section
    - scheduledDate is this week → goes to This week section
    - scheduledDate is later → goes to Later section
   ↓
11. ✅ Class appears immediately in correct section
   ↓
12. Refresh: class still visible (fetched from API, same filter logic)
   ↓
13. ✅ Tutor can click "Start class" button
```

## 🔍 Verification Checks

### Database Record (confirmed correct):
```sql
-- After POST /api/tutor/classes
INSERT INTO live_classes (
  courseId, tutorId, title, scheduledAt, durationMin, 
  joinUrl, platform, status
) VALUES (
  '<courseId>', '<tutorId>', 'New Class', '2024-12-20T14:00:00Z', 60,
  'https://meet.google.com/placeholder-...', 'link', 'SCHEDULED'
);
-- ✅ status is "SCHEDULED" (correct)
-- ✅ tutorId matches session user (correct)
-- ✅ deletedAt is NULL (not soft-deleted)
```

### API GET /api/tutor/classes (confirmed correct):
```typescript
const classes = await db.liveClass.findMany({
  where: { 
    course: teachingCourseWhere(session.user.id), // Includes main tutor OR co-tutor
    deletedAt: null, // Exclude soft-deleted
  },
  orderBy: { scheduledAt: "asc" },
  // No date filter here - client does the filtering
});
```
✅ **API query is correct** - Returns ALL classes for the tutor's courses, regardless of date

### Frontend Filter (FIXED):
- ✅ **Before:** Filtered by status AND time (bug)
- ✅ **After:** Filters by status only (correct)

### Grouping Logic (unchanged, works correctly):
```typescript
function groupClassesByTime(classes: LiveClass[]) {
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startOfTomorrow = new Date(startOfToday.getTime() + 86400000);
  const endOfWeek = new Date(startOfToday.getTime() + 7 * 86400000);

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
}
```
✅ All three sections are always rendered if they have items

### Header Count (confirmed correct):
```tsx
<span className="tutor-classes-badge">
  {scheduled.length} upcoming
</span>
```
✅ Shows total of Today + This week + Later

## 🧪 Test Cases

### Test 1: Try to create class for yesterday (blocked)
**Expected:**
1. Open "New class" modal
2. Select course, title, etc.
3. Choose date: **yesterday** (e.g., December 19, 2026)
4. Click "Schedule"
5. ❌ Error shown: "Cannot create a class in the past. Please choose today or a future date."
6. ✅ Modal stays open with values
7. ✅ No class created in database

### Test 2: Create class for today (past time) - allowed
**Expected:**
1. Open "New class" modal
2. Select course, title, etc.
3. Choose date: **today 2:00 PM** (current time is 2:30 PM)
4. Click "Schedule"
5. ✅ Class created successfully
6. ✅ Class appears in "Today" section
7. ✅ Refresh: class still visible
8. ✅ "Start class" button works

### Test 3: Create class for today (future time) - allowed
**Expected:**
1. Open "New class" modal
2. Select course, title, etc.
3. Choose date: **today 5:00 PM** (current time is 2:30 PM)
4. Click "Schedule"
5. ✅ Class created successfully
6. ✅ Class appears in "Today" section
7. ✅ Refresh: class still visible

### Test 4: Create class for tomorrow
**Expected:**
1. Create class for "tomorrow 10:00 AM"
2. ✅ Class appears in "This week" section
3. ✅ Refresh: class still visible

### Test 5: Create class for next month
**Expected:**
1. Create class for "January 15, 2027"
2. ✅ Class appears in "Later" section
3. ✅ Refresh: class still visible

### Test 6: Create class, then start it
**Expected:**
1. Create class for "today 2:00 PM" (current time 2:30 PM)
2. ✅ Class appears in "Today" section
3. Click "Start class"
4. Status changes to "LIVE"
5. ✅ LiveClassPanel appears
6. Click "Stop class"
7. Status changes to "COMPLETED"
8. ✅ Class moves to "Past classes" section

### Test 7: Student view after class creation
1. Tutor creates class for today or future
2. ✅ Student gets notification: "New class scheduled: [title]"
3. ✅ Class appears on student's timetable
4. ✅ After tutor starts class: student sees "Join" and "Mark attendance" buttons


## 📝 Error Handling Verification

### Modal behavior on error:
```typescript
if (!res.ok) {
  const d = await res.json();
  setError(d.error ?? "Failed to create class.");
  return; // ✅ Early return, modal stays open
}
// Modal only closes on success:
setShowForm(false);
```

✅ **Error handling is correct:**
- API error → error message shown, modal stays open with values
- Network error → "Something went wrong" shown, modal stays open
- Success → modal closes, form resets, success message shown

## 🔧 Files Changed

### 1. `/src/app/(tutor)/tutor/classes/page.tsx`

#### Change 1: Removed time-based filter (lines 531-543)
**Before:**
```typescript
const now = new Date();
const scheduled = classes.filter((c) => {
  const scheduledDate = new Date(c.scheduledAt);
  return ["SCHEDULED", "RESCHEDULED", "LIVE"].includes(c.status) &&
         scheduledDate >= now;
});
```

**After:**
```typescript
const scheduled = classes.filter((c) => 
  ["SCHEDULED", "RESCHEDULED", "LIVE"].includes(c.status)
);
```

#### Change 2: Added past date validation (lines 413-425)
**New code:**
```typescript
// Validate: don't allow creating classes in past days (before today)
if (form.scheduledAt) {
  const scheduledDate = new Date(form.scheduledAt);
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  
  if (scheduledDate < startOfToday) {
    setError("Cannot create a class in the past. Please choose today or a future date.");
    return;
  }
}
```

**Impact:**
- ✅ Created classes always appear immediately (any status, any time)
- ✅ Prevents creating classes for past days (yesterday or earlier)
- ✅ Allows creating classes for today (any time, even if already passed)
- ✅ Clear error message shown if validation fails
- ✅ Modal stays open on error, user can fix the date

### 2. `/src/app/api/tutor/classes/route.ts`

#### Added server-side validation (after line 295)
**New code:**
```typescript
const startAt = new Date(scheduledAt);

// Validate: don't allow creating classes in past days (before today in EAT timezone)
const nowEAT = new Date(new Date().toLocaleString("en-US", { timeZone: "Africa/Kampala" }));
const startOfTodayEAT = new Date(nowEAT.getFullYear(), nowEAT.getMonth(), nowEAT.getDate());

if (startAt < startOfTodayEAT) {
  return NextResponse.json(
    { error: "Cannot create a class in the past. Please choose today or a future date." },
    { status: 400 }
  );
}
```

**Impact:**
- ✅ Prevents creating classes for past days (server-side protection)
- ✅ Uses Africa/Kampala (EAT) timezone for consistency
- ✅ Returns 400 error with clear message
- ✅ Protects against direct API calls bypassing frontend validation

## 📊 Summary

### Root Causes:
1. **Time-based filter** (`scheduledDate >= now`) removed classes with past times, even if newly created
2. **No validation** to prevent creating classes for past days

### Fixes Applied:
1. ✅ **Removed time-based filter** - only filter by status, not time
2. ✅ **Added frontend validation** - blocks past days, allows today and future
3. ✅ **Added server-side validation** - same logic, uses EAT timezone
4. ✅ **Clear error messages** - user knows why validation failed

### Behavior After Fix:

| Scenario | Old Behavior | New Behavior |
|----------|-------------|--------------|
| Create for yesterday | ✅ Created, ❌ disappeared | ❌ Blocked with error message |
| Create for today (past time) | ✅ Created, ❌ disappeared | ✅ Created, ✅ appears in Today |
| Create for today (future time) | ✅ Created, ✅ appears | ✅ Created, ✅ appears |
| Create for tomorrow | ✅ Created, ✅ appears | ✅ Created, ✅ appears |
| Create for next month | ✅ Created, ✅ appears | ✅ Created, ✅ appears in Later |

### Result:
- ✅ Classes for **today** always appear (any time)
- ✅ Classes for **future** always appear
- ❌ Classes for **past days** are blocked with clear error
- ✅ No silent failures or disappearing classes
- ✅ Both frontend and backend validation
- ✅ No model/API structure changes needed

### Testing Status:
- ⚠️ **Manual testing required**:
  1. Try creating class for **yesterday** → should show error, block creation
  2. Create class for **today** (past time) → should create and appear in Today section
  3. Create class for **today** (future time) → should create and appear in Today section
  4. Create class for **tomorrow** → should create and appear in This week section
  5. Create class for **next month** → should create and appear in Later section
  6. Verify refresh preserves all classes
  7. Verify Start button works for all created classes
  8. Verify students see classes on their timetable after creation

---

**Status:** ✅ **FIXED - Ready for testing**  
**Files changed:** 2 files
- `src/app/(tutor)/tutor/classes/page.tsx` (~25 lines modified)
- `src/app/api/tutor/classes/route.ts` (~10 lines added)

**Deployment:** No migration needed, code-only changes
