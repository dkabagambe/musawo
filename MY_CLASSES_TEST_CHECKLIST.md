# MY CLASSES - LOCAL TEST CHECKLIST

## Before Pushing to Production

### 1. Timetable Page (Should be unchanged)
- [ ] Open `/tutor/timetable`
- [ ] Verify shows all 19 classes
- [ ] Verify "Upcoming this week" shows 5 classes
- [ ] Verify "Export .ics" button works
- [ ] Verify "New class" button visible
- [ ] Verify "Start" button on each class card

**Expected**: No changes - Timetable should work exactly as before.

---

### 2. My Classes Page - Header (Always visible)
- [ ] Open `/tutor/classes`
- [ ] Verify title "My Classes" shows
- [ ] Verify badge shows "X upcoming" (number, not hidden)
- [ ] Verify subtitle "Your scheduled classes" shows
- [ ] Verify "New class" button visible (green, top right)

**Expected**: All header elements visible even with 0 classes.

---

### 3. My Classes Page - Sections

#### If classes exist in next 7 days:
- [ ] "Today" section shows classes scheduled today (if any)
- [ ] "This week" section shows classes tomorrow to 7 days (if any)
- [ ] Each section has count badge: "Today (X)", "This week (X)"
- [ ] Class cards show: Date, Title, Course, Time, Platform, Start button

#### If classes exist beyond 7 days:
- [ ] "Later" section shows classes beyond 7 days (if any)
- [ ] Section has count badge: "Later (X)"

#### If no future classes:
- [ ] Empty state shows: "No upcoming classes"
- [ ] Empty state text: "Schedule your first class to get started"
- [ ] Empty state has "Schedule a class" button

#### Past classes:
- [ ] "Past classes (X)" toggle button at bottom
- [ ] Shows completed and cancelled classes
- [ ] Each past class card has: Title, Course, Date, Status badge, Attendance/Recording links
- [ ] Delete button (trash icon) on each past class
- [ ] "New class" button still visible at top even if 0 upcoming

**Expected**: Structure matches production (Today, This week, Later, Past).

---

### 4. Data Match Between Timetable and My Classes
- [ ] Count classes in Timetable "Upcoming this week" (e.g. 5 classes)
- [ ] Count classes in My Classes Today + This week sections
- [ ] Verify counts match (same classes shown)
- [ ] Verify class titles match between both pages
- [ ] Verify scheduled dates/times match

**Expected**: My Classes shows subset of Timetable (next 7 days only).

---

### 5. Badge Count Logic
- [ ] Note count in Timetable "Upcoming this week" (e.g. 5)
- [ ] Note badge count in My Classes header (e.g. "5 upcoming")
- [ ] Count Today section classes
- [ ] Count This week section classes
- [ ] Count Later section classes (if any)
- [ ] Verify: Badge = Today + This week + Later

**Expected**: Badge shows total of all future sections.

---

### 6. Create New Class Flow
- [ ] Click "New class" button
- [ ] Drawer opens with form
- [ ] Fill in: Course, Title, Scheduled date/time, Duration
- [ ] Submit form
- [ ] Verify success message
- [ ] Verify new class appears in correct section (Today/This week/Later)
- [ ] Verify badge count increased by 1

**Expected**: New class created and immediately visible.

---

### 7. Start Class Flow (Matches Timetable)
- [ ] Find a scheduled class with placeholder URL or no URL
- [ ] Click "Start class" button
- [ ] Link input panel appears
- [ ] Paste Google Meet link (https://meet.google.com/xxx-xxxx-xxx)
- [ ] Link validates (green border or checkmark)
- [ ] Click "Start class" (or auto-starts)
- [ ] Verify class status changes to LIVE
- [ ] Verify LiveClassPanel appears below class card
- [ ] Verify "Roll call" and "Open room" buttons visible
- [ ] Verify "Stop class" button visible (red)

**Expected**: Same flow as Timetable start button.

---

### 8. Live Class Panel (After starting)
- [ ] Verify red header: "CLASS IS LIVE" with pulse dot
- [ ] Verify "X admitted" count (initially 0)
- [ ] Verify "Roll call" button (primary color, not purple)
- [ ] Verify "Open room" button (white with red text)
- [ ] Verify "Stop class" button (solid red)
- [ ] Verify "Students waiting to join" section
- [ ] Verify purple tip banner at bottom
- [ ] Verify no red border on panel (gray border only)
- [ ] Verify white background (not pink/red)

**Expected**: Clean styling, no red border except Stop button.

---

### 9. Student Sees Live Class (Cross-verify)
- [ ] Keep tutor class LIVE (don't stop it)
- [ ] Open `/dashboard/classes` as student
- [ ] Refresh page (force reload)
- [ ] Verify "Live Now" section shows the class
- [ ] Verify class has "LIVE" badge with pulse
- [ ] Verify "Join class" button visible
- [ ] Click "Join class" button
- [ ] Verify waiting state: "Waiting for instructor to admit you"

**Expected**: Student sees LIVE class after tutor starts it.

---

### 10. Admit Student Flow (Tutor side)
- [ ] In tutor My Classes, verify LiveClassPanel shows
- [ ] Wait for student to request entry (or manually test)
- [ ] Verify student appears in "Students waiting to join" list
- [ ] Click "Admit" button for student
- [ ] Verify student removed from waiting list
- [ ] Verify "X admitted" count increased

**Expected**: Waiting/admit flow works.

---

### 11. Stop Class Flow
- [ ] Click "Stop class" button (red)
- [ ] Verify class status changes to COMPLETED
- [ ] Verify LiveClassPanel disappears
- [ ] Verify class moves to "Past classes" section
- [ ] Verify "Past classes (X)" count increased

**Expected**: Class stops and moves to past.

---

### 12. Delete Past Class Flow (Soft Delete)
- [ ] Expand "Past classes" section
- [ ] Find a completed class
- [ ] Click three-dots menu (or trash icon)
- [ ] Click "Delete class"
- [ ] Verify confirmation modal appears
- [ ] Modal title: "Delete class"
- [ ] Modal text: "Delete this past class? Attendance records will be kept."
- [ ] Click "Delete class" button (red)
- [ ] Verify success message
- [ ] Verify class removed from list
- [ ] Verify "Past classes (X)" count decreased

**Expected**: Soft delete, class hidden, attendance preserved.

---

### 13. Attendance Preserved After Delete
- [ ] Note a deleted class ID (from previous test)
- [ ] Query database or attendance report
- [ ] Verify attendance records still exist for that class
- [ ] Verify tutor can still access attendance report via direct URL

**Expected**: Attendance data not deleted, only class hidden.

---

### 14. Co-Tutor Classes (If applicable)
- [ ] Check if user is co-tutor on any course
- [ ] Open Timetable → Verify shows co-tutor classes
- [ ] Open My Classes → Verify shows same co-tutor classes
- [ ] Verify badge count includes co-tutor classes

**Expected**: Co-tutor classes visible in both Timetable and My Classes.

---

### 15. Mobile Responsive (375px) - Quick Check
- [ ] Resize browser to 375px width
- [ ] Verify "My Classes" header stacks properly
- [ ] Verify badge and buttons readable
- [ ] Verify class cards don't overflow
- [ ] Verify no horizontal scroll

**Expected**: No layout breaks on mobile.

---

## Production Comparison

### Before Pushing:

**Take screenshots**:
1. Local: Timetable page (full page)
2. Local: My Classes header (top section)
3. Local: My Classes sections (Today/This week/Later/Past)

**Compare with production**:
- Same number of classes in sections?
- Same badge count?
- Same structure (Today, This week, Later, Past)?
- Header elements all visible?

**If mismatch**: Debug locally before pushing.

---

## Git Status

**Current commit**: `b5b2f74` (fix: My Classes data source to match Timetable scope)

**Files changed**:
1. `src/app/api/tutor/classes/route.ts` - API query (teachingCourseWhere)
2. `src/app/(tutor)/tutor/classes/page.tsx` - Client filtering + header
3. Documentation files (3 MD files)

**Ready to push**: NO - Wait for local verification first!

---

## If Tests Pass

```bash
# Push to origin
git push origin main

# Monitor production after deploy
# Verify My Classes works on live site
# Check error logs for any issues
```

---

## If Tests Fail

**Common issues**:
1. Badge still shows "0 upcoming" but classes visible → Check scheduled filter logic
2. "New class" button missing → Check canManageClasses state
3. Classes not showing → Check API response in Network tab
4. Co-tutor classes missing → Check teachingCourseWhere import
5. Later section not showing → Check groupClassesByTime logic

**Debug steps**:
```javascript
// In browser console on /tutor/classes page
// Check API response
fetch('/api/tutor/classes').then(r => r.json()).then(console.log)

// Check filtered arrays
// Add console.log in page component:
console.log('scheduled:', scheduled.length)
console.log('today:', today.length)
console.log('thisWeek:', thisWeek.length)
console.log('later:', later.length)
console.log('past:', past.length)
```

