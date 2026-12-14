# UI Data Issues Found

## Timetable Issues

### 1. Instructor Role Validation
**Issue**: Some classes may have non-INSTRUCTOR role users assigned as tutors (e.g., Principal)
**Fix Applied**: Query now filters for `role: "INSTRUCTOR"` only
**Action Needed**: Review existing liveClass records where tutor role is not INSTRUCTOR

```sql
SELECT lc.id, lc.title, u.name, u.role
FROM LiveClass lc
JOIN User u ON lc.tutorId = u.id
WHERE u.role != 'INSTRUCTOR';
```

### 2. Time Display Bug (FIXED)
**Issue**: End time was displaying same as start time (8:00 AM -> 8:00 AM 120min)
**Fix Applied**: Calculate endTime = startTime + durationMin
**Display Now**: "08:00 to 10:00" with separate duration badge

### 3. Week Start Date
**Issue**: First day shown was Monday 7 December, but today is 14 December
**Fix Applied**: Calculate current week from today using startOfWeek with weekStartsOn: 1
**Display Now**: Shows week containing today by default

## Learning Materials Issues (STEP 2)

### Test Data to Archive
**Items with testing names**:
- "testing just"
- "testing"

**Action Needed**: Archive these test materials through the UI (do not hard delete)

## To Be Investigated

### Classes Without Instructors
Check for classes with null tutorId or tutorId pointing to deleted users

### Date Consistency
Audit all date displays across Principal pages for consistency with "d MMM yyyy" format
