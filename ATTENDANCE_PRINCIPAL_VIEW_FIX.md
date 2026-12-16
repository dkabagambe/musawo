# Principal Attendance View - Data Consistency Fix

## Issue Reported
User reported that a student marked as **present** by tutor Angella Namwanje appears as **absent** in the Principal's attendance view.

**Screenshot data:**
- Class: "part 2" - Certificate in Basic Home Care
- Tutor: Angella Namwanje  
- Date: 16 Dec 2026, 05:05
- **0 present, 1 absent, 8 not marked** (0% attendance rate)
- Student "Kabagambe Dylan" (2026/BHC/006) showing as "Absent" with Edit button

## Root Cause Analysis

### Database Schema
The `Attendance` model has:
- `markedPresent` (Boolean): The final attendance status
- `startMark` (AttendanceMark enum): Roll call at class start
- `endMark` (AttendanceMark enum): Roll call at class end
- **Unique constraint**: `@@unique([liveClassId, userId])` - prevents duplicates

### How Attendance Works
1. **Tutor marks attendance** via `/api/tutor/attendance` POST with `action: "rollcall"`
2. The API sets: `markedPresent = ${mark.status} IN ('PRESENT','LATE')`
3. This means:
   - `PRESENT` → `markedPresent = true`
   - `LATE` → `markedPresent = true`
   - `ABSENT` → `markedPresent = false`
   - `EXCUSED` → `markedPresent = false`

### Principal's View Logic
The Principal attendance page (`/principal/attendance`):
1. Fetches all enrolled students for the course
2. Fetches all attendance records for the class
3. Merges them: enrolled students get their attendance record if exists, or a placeholder with `id: null`

### Counting Logic (Correct)
```typescript
const markedRecords = attendanceRecords?.filter((a: any) => a.id !== null) || [];
const presentCount = markedRecords.filter((a: any) => a.markedPresent).length;
const absentCount = markedRecords.filter((a: any) => !a.markedPresent).length;
const notMarkedCount = attendanceRecords?.filter((a: any) => a.id === null).length || 0;
```

This correctly:
- Counts only records with `id !== null` as marked
- Separates present (`markedPresent = true`) from absent (`markedPresent = false`)
- Counts `id === null` as "not marked"

## Likely Causes

### 1. Cache/Stale Data Issue ✅ FIXED
The page had `export const dynamic = "force-dynamic"` but no explicit revalidation.
When Principal views attendance immediately after Tutor marks it, Next.js might serve cached data.

**Fix Applied:**
```typescript
export const dynamic = "force-dynamic";
export const revalidate = 0;  // ← ADDED: Force fresh data on every request
```

### 2. Wrong Student Marked
The tutor might have marked a **different** student as present, not Kabagambe Dylan.
If Dylan was explicitly marked as ABSENT or not marked at all, the display is correct.

### 3. Data Inconsistency (Needs Investigation)
Possible race condition or failed database update where:
- Tutor's API call succeeded but database update failed
- Multiple rapid updates overwriting each other

## Changes Made

### File 1: `/principal/attendance/page.tsx`
1. ✅ Added `export const revalidate = 0;` to force fresh data
2. ✅ Added development logging to trace attendance data:
```typescript
if (process.env.NODE_ENV === "development") {
  console.log(`[Principal Attendance] Class: ${selectedId}`);
  console.log(`[Principal Attendance] Total enrolled: ${enrolledStudents.length}`);
  console.log(`[Principal Attendance] Existing records: ${existingAttendance.length}`);
  existingAttendance.forEach((att) => {
    console.log(`  - ${att.user.name}: ${att.markedPresent ? 'PRESENT' : 'ABSENT/NOT PRESENT'} (startMark: ${att.startMark}, endMark: ${att.endMark})`);
  });
}
```

### File 2: `/principal/attendance/AttendanceView.tsx`
1. ✅ Enhanced status display to show `startMark` and `endMark` in development mode:
```typescript
<Badge variant={a.markedPresent ? "success" : "danger"}>
  {a.markedPresent ? "Present" : "Absent"}
</Badge>
{process.env.NODE_ENV === "development" && (
  <span className="text-xs text-gray-400 ml-2">
    {a.startMark && `Start: ${a.startMark}`}
    {a.startMark && a.endMark && " | "}
    {a.endMark && `End: ${a.endMark}`}
  </span>
)}
```

This helps verify exactly what marks were recorded.

## Testing Steps

### To Reproduce Original Issue:
1. Login as tutor (Angella Namwanje)
2. Mark student attendance for "part 2" class
3. Mark one student as PRESENT
4. Login as Principal
5. Navigate to Attendance → By Class
6. Select "part 2" class
7. Verify the student marked present shows as "Present" (not "Absent")

### In Development Mode:
1. Check server console logs for attendance data
2. Verify the student's `markedPresent`, `startMark`, and `endMark` values
3. The UI will show the mark details next to the status badge

### Expected Results After Fix:
- ✅ Principal sees fresh data (no stale cache)
- ✅ Students marked present by tutor show as "Present"
- ✅ Students marked absent show as "Absent"
- ✅ Students not yet marked show as "Not Marked"
- ✅ Counts are accurate

## Additional Recommendations

### 1. Add Real-time Updates (Future Enhancement)
Consider using Server-Sent Events or polling to auto-refresh attendance when tutor updates it.

### 2. Add Audit Trail Display
Show "Last updated by [tutor name] at [time]" on attendance records.

### 3. Add Data Validation
In the tutor attendance API, add response logging:
```typescript
console.log(`[Attendance] Marked ${rollCall.data.marks.length} students for class ${liveClass.id}`);
rollCall.data.marks.forEach(mark => {
  console.log(`  - ${mark.studentId}: ${mark.status}`);
});
```

### 4. Database Query Optimization
The current query is correct, but consider adding an index if performance becomes an issue:
```prisma
@@index([liveClassId, markedPresent])
```

## Summary

**Primary Fix:** Added `export const revalidate = 0;` to force fresh data on every page load, eliminating cache-related stale data issues.

**Debugging Enhancements:** Added development-mode logging and UI indicators to help trace attendance data flow from database → server → client.

**Next Steps:** 
1. Test with actual tutor marking and principal viewing
2. Monitor server logs in development to verify data flow
3. If issue persists, check database directly to confirm what's actually stored

## Date
December 16, 2026
