# Attendance Fix: Show All Enrolled Students

## Problem
When viewing attendance by class in the Principal dashboard:
- Only students with existing attendance records were shown
- If a student was enrolled but hadn't been marked (present/absent), they didn't appear at all
- This caused confusion: "only 1 person showing when entire class is enrolled"

## Root Cause
The query in `/principal/attendance/page.tsx` only fetched existing attendance records:

```tsx
// BEFORE (only fetched students with attendance records):
const attendanceRecords = selectedId
  ? await db.attendance.findMany({
      where: { liveClassId: selectedId },
      // ...
    })
  : [];
```

This missed students who were enrolled but hadn't been marked yet.

## Solution
Modified the query to:
1. Get all students enrolled in the course (via `enrolment` table)
2. Get existing attendance records
3. Merge them: show all enrolled students with their status
4. Create placeholder records for students without attendance marks

```tsx
// AFTER (shows all enrolled students):
// 1. Get all enrolled students in the course
const enrolledStudents = await db.enrolment.findMany({
  where: {
    courseId: selectedClass.courseId,
    status: "ACTIVE",
  },
  // ...
});

// 2. Get existing attendance records
const existingAttendance = await db.attendance.findMany({
  where: { liveClassId: selectedId },
  // ...
});

// 3. Merge: create complete list showing all enrolled students
attendanceRecords = enrolledStudents.map((enrolment) => {
  const existing = attendanceMap.get(enrolment.userId);
  if (existing) {
    return existing; // Student has been marked
  } else {
    return {
      id: null, // Placeholder: no record exists
      userId: enrolment.userId,
      liveClassId: selectedId,
      markedPresent: false,
      markedAt: null,
      user: enrolment.user,
    };
  }
});
```

## UI Changes
Updated `AttendanceView.tsx` to handle three states:
1. ✅ **Present** - Green badge
2. ❌ **Absent** - Red badge  
3. ⚪ **Not Marked** - Gray badge (new)

Updated statistics display:
- Shows count of present students
- Shows count of absent students
- Shows count of not-marked students (if any)
- Attendance rate calculated only from marked students

## Files Modified
1. `src/app/(principal)/principal/attendance/page.tsx`
   - Modified "by-class" view query to fetch all enrolled students
   - Merge enrollment data with attendance records

2. `src/app/(principal)/principal/attendance/AttendanceView.tsx`
   - Handle records with `id === null` (not marked yet)
   - Show "Not Marked" badge for students without attendance records
   - Updated key generation for React (use userId fallback)
   - Only show "Edit" button for records that exist (id !== null)
   - Updated statistics to separate present/absent/not-marked counts

## Testing
To verify the fix:
1. Login as Principal
2. Navigate to Attendance > By Class
3. Select a live or completed class
4. **Expected**: See ALL students enrolled in that course
   - Students who joined/checked-in: marked as Present
   - Students who didn't join: marked as Absent
   - Students without any attendance record: marked as "Not Marked"

## Impact
✅ **Fixed**: All enrolled students now appear in attendance list
✅ **Improved**: Clear distinction between absent vs not-marked
✅ **Accurate**: Attendance rate calculated only from marked students
✅ **Transparent**: Tutors and admins can see complete enrollment picture

## Status
🔧 **READY FOR TESTING** - Changes complete, awaiting verification
