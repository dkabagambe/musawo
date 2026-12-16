# Live Class Indicator Implementation - Principal & Admin Dashboards

## Issues Reported

### Issue 1: Attendance Data Mismatch
Student marked as present by tutor appears as absent in Principal's attendance view.
- **Status:** ✅ FIXED (see ATTENDANCE_PRINCIPAL_VIEW_FIX.md)

### Issue 2: Live Classes Not Shown as "LIVE"
Classes that are currently live show as "Recent" in Principal dashboard without any indication that they're currently running.
- **Status:** ✅ FIXED (this document)

## Problem Analysis

### Principal Dashboard
The Principal's timetable and dashboard widgets displayed all classes but **did not indicate which ones were currently LIVE**. Classes with `status = "LIVE"` appeared the same as scheduled or completed classes.

**Affected Areas:**
1. Principal Dashboard Widget - "Live now and today" 
2. Principal Timetable - Week View
3. Principal Timetable - List View  
4. Principal Timetable - Class Details Drawer

### Admin Dashboard
Similar issue - the "Today" widget showed classes but didn't indicate live status.

## Implementation

### 1. Principal Dashboard Widget (`principal-live-classes`)

**File:** `src/components/dashboard/widget-bodies.tsx`

**Before:**
```typescript
{classes.map((cls) => (
  <ListRow
    key={cls.id}
    href={`${href}`}
    icon={<Calendar size={16} />}
    date={fmtTime(cls.scheduledAt)}
  >
    {cls.course?.title ?? "Untitled"} - {cls.tutor?.name ?? "No instructor"}
  </ListRow>
))}
```

**After:**
```typescript
{classes.map((cls) => {
  const isLive = cls.status === "LIVE";
  const displayText = isLive 
    ? `🔴 ${cls.course?.title ?? "Untitled"} - ${cls.tutor?.name ?? "No instructor"}`
    : `${cls.course?.title ?? "Untitled"} - ${cls.tutor?.name ?? "No instructor"}`;
  
  return (
    <ListRow
      key={cls.id}
      href={isLive ? `/principal/classes/${cls.id}` : href}
      icon={<Calendar size={16} />}
      date={fmtTime(cls.scheduledAt)}
    >
      {displayText}
    </ListRow>
  );
})}
```

**Changes:**
- ✅ Live classes prefixed with 🔴 emoji
- ✅ Live classes link directly to class monitor page (`/principal/classes/{id}`)
- ✅ Other classes link to timetable

### 2. Principal Timetable - List View

**File:** `src/app/(principal)/principal/timetable/TimetableClientNew.tsx`

**Changes:**
- ✅ Added status badges: "LIVE NOW" (red, pulsing), "Cancelled", "Completed"
- ✅ Live classes show animated pulse badge

```typescript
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
```

### 3. Principal Timetable - Week View

**Changes:**
- ✅ Live classes have red background (`bg-red-50 dark:bg-red-900/20`)
- ✅ Red left border (`border-red-500`)
- ✅ Show "LIVE" text with pulsing red dot
- ✅ Cancelled classes greyed out

```typescript
const isLive = cls.status === "LIVE";
const isCancelled = cls.status === "CANCELLED";

<div
  className={`border-l-4 p-2 rounded text-xs cursor-pointer transition-colors ${
    isLive
      ? "bg-red-50 dark:bg-red-900/20 border-red-500 hover:bg-red-100"
      : isCancelled
      ? "bg-gray-100 dark:bg-gray-800 border-gray-400 opacity-60"
      : "bg-primary/10 border-primary hover:bg-primary/20"
  }`}
>
  <div className="flex items-center justify-between mb-1">
    <div className="font-semibold">{format(startTime, "HH:mm")}</div>
    {isLive && (
      <span className="inline-flex items-center gap-1 text-red-600 font-bold">
        <span className="inline-block w-1.5 h-1.5 rounded-full bg-red-600 animate-pulse" />
        LIVE
      </span>
    )}
  </div>
</div>
```

### 4. Principal Timetable - Class Details Drawer

**Changes:**
- ✅ Status badge in header (LIVE NOW, Cancelled, Completed, Scheduled)
- ✅ Live classes show prominent alert box with "Monitor Class" button
- ✅ Monitor button links to `/principal/classes/{id}` for live class monitoring

```typescript
{selectedClass.status === "LIVE" && (
  <div className="bg-red-50 dark:bg-red-900/20 border-2 border-red-500 rounded-lg p-4">
    <div className="flex items-center justify-between gap-4">
      <div className="flex items-center gap-2">
        <span className="inline-block w-3 h-3 rounded-full bg-red-500 animate-pulse" />
        <span className="font-semibold text-red-700 dark:text-red-300">
          This class is currently live
        </span>
      </div>
      <a href={`/principal/classes/${selectedClass.id}`} className="btn-primary">
        Monitor Class
      </a>
    </div>
  </div>
)}
```

### 5. Admin Dashboard Widget (`admin-today`)

**File:** `src/components/dashboard/widget-bodies.tsx`

**Already implemented** in previous fix - shows 🔴 for live classes

## Visual Design

### Live Class Indicators

| Location | Indicator | Behavior |
|----------|-----------|----------|
| Dashboard Widget | 🔴 emoji prefix | Static, links to monitor page |
| Timetable List | Red "LIVE NOW" badge | Pulsing animation |
| Timetable Week | Red background + "LIVE" label | Pulsing dot, red styling |
| Class Details | Red alert box + badge | Prominent, with Monitor button |

### Status Colors

- **LIVE**: Red (`red-500`, `danger` variant) with pulse animation
- **COMPLETED**: Green (`success` variant)
- **CANCELLED**: Grey/Red (`danger` variant), reduced opacity
- **SCHEDULED**: Neutral grey (`neutral` variant)

## Testing Checklist

### For Principal:
1. ✅ Dashboard shows 🔴 for live classes in "Live now and today" widget
2. ✅ Clicking live class goes to monitor page
3. ✅ Timetable list view shows "LIVE NOW" badge (pulsing)
4. ✅ Timetable week view shows red styling + "LIVE" indicator
5. ✅ Class details drawer shows status badge
6. ✅ Live class drawer shows "Monitor Class" button
7. ✅ All indicators update when class status changes

### For Admin:
1. ✅ Dashboard "Today" widget shows 🔴 for live classes
2. ✅ Time is displayed correctly
3. ✅ Course and instructor names shown

### Status Transitions to Test:
1. SCHEDULED → LIVE (should show all live indicators)
2. LIVE → COMPLETED (indicators disappear, show "Completed")
3. Any → CANCELLED (show greyed out styling)

## User Flow: Monitoring a Live Class

1. **Principal logs in** → Dashboard loads
2. **Sees "Live now and today" widget** → 🔴 indicator shows class is live
3. **Clicks live class** → Goes to `/principal/classes/{id}` monitor page
4. **Can view**:
   - Student roster
   - Attendance being taken
   - Class activity
   - Join as observer option

**OR:**

1. **Principal goes to Timetable**
2. **Sees red-highlighted class** with "LIVE NOW" badge
3. **Clicks class** → Opens details drawer
4. **Sees alert**: "This class is currently live"
5. **Clicks "Monitor Class"** → Goes to monitor page

## Technical Details

### Database Query
No changes to queries - classes already include `status` field:

```typescript
const classes = await db.liveClass.findMany({
  where: {
    scheduledAt: { gte: todayStart, lte: todayEnd },
    status: { in: ["SCHEDULED", "LIVE"] },  // ← Already filtering for live classes
  },
  // ...
});
```

### Live Status Management
Classes are marked as LIVE when:
- Tutor clicks "Start Class"
- API updates: `status = "LIVE"` in database
- All views immediately see the live status (with `revalidate = 0`)

Classes transition to COMPLETED when:
- Tutor clicks "End Class"
- Or automatic transition after scheduled end time + grace period

### Performance
- No additional database queries
- Status checking is simple string comparison
- Animations use CSS only (no JavaScript overhead)
- Pulsing animation: `animate-pulse` (Tailwind built-in)

## Browser Compatibility

- ✅ Red dot animation: CSS `@keyframes` - all modern browsers
- ✅ Emoji 🔴: Unicode character - universal support
- ✅ Tailwind animations: PostCSS - transpiled for compatibility

## Future Enhancements

### 1. Auto-refresh Live Classes
Add polling or Server-Sent Events to auto-update live status without page refresh:

```typescript
useEffect(() => {
  if (hasLiveClasses) {
    const interval = setInterval(() => {
      router.refresh();
    }, 30000); // Refresh every 30 seconds
    return () => clearInterval(interval);
  }
}, [hasLiveClasses]);
```

### 2. Sound/Desktop Notification
When a class goes live, play a sound or show desktop notification:

```typescript
if (Notification.permission === "granted") {
  new Notification("Class is now live", {
    body: `${cls.title} has started`,
    icon: "/icon-192.png"
  });
}
```

### 3. Live Class Duration Timer
Show "Live for 23 minutes" instead of just "LIVE":

```typescript
const liveMinutes = Math.floor((Date.now() - cls.startedAt) / 60000);
<Badge>LIVE for {liveMinutes}m</Badge>
```

### 4. Student Count in Real-time
Show "12 students online" in live indicator:

```typescript
const onlineCount = await db.attendance.count({
  where: { liveClassId: cls.id, admittedAt: { not: null } }
});
```

## Files Modified

1. ✅ `src/components/dashboard/widget-bodies.tsx`
   - Updated `PrincipalLiveClassesBody` function
   - Added 🔴 indicator for live classes
   - Direct link to monitor page for live classes

2. ✅ `src/app/(principal)/principal/timetable/TimetableClientNew.tsx`
   - Added status badges to list view
   - Added red styling and LIVE indicator to week view
   - Added status badge to class details header
   - Added live class alert box with Monitor button
   - Added cancellation reason display

## Summary

**Problem:** Live classes looked the same as scheduled classes in Principal and Admin dashboards.

**Solution:** Added visual indicators (🔴 emoji, red badges, pulsing animations, red backgrounds) to clearly show when a class is currently live, with direct links to monitor the live class.

**Result:** 
- ✅ Principal can immediately see which classes are live
- ✅ One-click access to class monitor for live classes
- ✅ Clear visual hierarchy (live > scheduled > completed > cancelled)
- ✅ Consistent design across dashboard and timetable views

## Date
December 16, 2026
