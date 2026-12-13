# Course Code Fix - Student List Display

**Date:** December 13, 2026  
**Issue:** Student list showing "null" in Course column  
**Status:** ✅ Fixed

---

## Problem

The admin students list was displaying "null - November 2026" in the Course column instead of showing the actual course names like "Certificate in Basic Home Care - November 2026".

**Root Cause:** The `courseCode` field in the `courses` table was `null` for all courses in the database.

---

## What Was Fixed

### 1. **Database Data**
Updated all course records to have proper course codes:

| Course Title | Course Code |
|-------------|-------------|
| Certificate in Basic Home Care | BHC |
| Certificate in Medical Home Care | MHC |
| Certificate in Mental Health Support and Advocacy | MHSA |
| Basic Certificate in Care of Older Persons and Persons with Disability (Geriatric) | COPD |
| Basic Certificate in Babysitting, childcare, and Safety management | BCSM |
| Certificate in Advanced Life Support | ALS |
| Certificate in Basic Life Support | BLS |
| Certificate in First Aid | FA |

### 2. **Display Logic**
Modified `src/app/(admin)/admin/students/page.tsx` to show:
- **Full course title** instead of just the course code
- **"Not enrolled"** instead of "N/A" for students without enrolments

**Before:**
```typescript
course: enrolment
  ? `${enrolment.course.courseCode}${enrolment.intake ? ` - ${enrolment.intake.label}` : ''}`
  : "N/A",
```

**After:**
```typescript
course: enrolment
  ? `${enrolment.course.title}${enrolment.intake ? ` - ${enrolment.intake.label}` : ''}`
  : "Not enrolled",
```

### 3. **Fix Script**
Created `scripts/fix-course-codes.ts` to:
- Map course titles to their proper codes
- Update any null course codes in the database
- Provide detailed output of changes
- Can be run anytime to fix course codes

---

## Result

**Before Fix:**
```
Name                    Registration No.  Course                      Status
Nakitende Jovia        2026/BHC/005      null - November 2026        ACTIVE
Twinomugisha Macklean  2026/BHC/004      null - November 2026        ACTIVE
```

**After Fix:**
```
Name                    Registration No.  Course                                                   Status
Nakitende Jovia        2026/BHC/005      Certificate in Basic Home Care - November 2026          ACTIVE
Twinomugisha Macklean  2026/BHC/004      Certificate in Basic Home Care - November 2026          ACTIVE
```

---

## How to Use the Fix Script

If course codes become null again or new courses are added without codes:

```bash
npx tsx scripts/fix-course-codes.ts
```

**Output Example:**
```
🔧 Fixing course codes...

✅ Updated: null → BHC (Certificate in Basic Home Care)
✅ Updated: null → MHC (Certificate in Medical Home Care)
✓ Already correct: ALS - Certificate in Advanced Life Support

==================================================
📊 Summary:
   Updated: 2
   Skipped: 6
   Total: 8
==================================================

✅ Course codes have been fixed!
   The student list will now show course names instead of "null"
```

---

## For Future Courses

When adding new courses, ensure the `courseCode` field is set:

```typescript
await db.course.create({
  data: {
    title: "New Certificate Course",
    courseCode: "NCC",  // ← Make sure to set this!
    // ... other fields
  }
});
```

If you forget, run the fix script after adding the course code mapping to `COURSE_CODES` in `scripts/fix-course-codes.ts`.

---

## Files Modified

- `src/app/(admin)/admin/students/page.tsx` - Changed display from courseCode to full title
- `scripts/fix-course-codes.ts` - Created script to fix null course codes
- Database: Updated 8 course records with proper course codes

---

## Verification

After the fix:
1. ✅ All 6 BHC students show "Certificate in Basic Home Care - November 2026"
2. ✅ Course codes in database are properly set (BHC, MHC, etc.)
3. ✅ Student list displays course names clearly
4. ✅ No more "null" appearing in the Course column

---

**Status:** Complete and deployed ✅
