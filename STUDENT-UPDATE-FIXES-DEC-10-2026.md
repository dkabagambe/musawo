# Student Update Fixes - December 10, 2026

## Issues Fixed

### 1. Unique Constraint Error on Student Number
**Problem:** When editing a student's information, if the student number was changed to one that already exists in the database, the system would throw a Prisma error `P2002: Unique constraint failed on the fields: (studentNumber)`. This error was not user-friendly and crashed on the backend.

**Root Cause:** The API endpoint didn't validate whether the new student number was already in use before attempting the database update.

**Solution Implemented:**
- Added validation in `/src/app/api/principal/students/[id]/route.ts` to check if the student number already exists before updating
- Added similar validation for email addresses (which also have a unique constraint)
- Returns a proper HTTP 409 (Conflict) response with a detailed error message like: "Student number 2026/MHC/005 is already assigned to John Doe"
- Updated the frontend form to display the detailed error message from the API

**Files Modified:**
- `src/app/api/principal/students/[id]/route.ts` - Added duplicate check logic
- `src/app/(principal)/principal/students/[id]/edit/StudentEditForm.tsx` - Improved error display

### 2. Gender Options Restricted to Male/Female Only
**Problem:** Per school policy, the gender field should only have "Male" and "Female" options, not "Other".

**Solution Implemented:**
Removed the "Other" gender option from all student and instructor forms:

**Files Modified:**
- `src/app/(principal)/principal/students/[id]/edit/StudentEditForm.tsx` - Removed "Other" option
- `src/app/(principal)/principal/instructors/[id]/edit/InstructorEditForm.tsx` - Removed "Other" option

**Forms Already Compliant:**
- `src/app/(public)/apply/ApplyForm.tsx` - Already only has Male/Female
- `src/app/(dashboard)/dashboard/profile/ProfileForm.tsx` - Already only has male/female (lowercase)

## Technical Details

### API Changes
The PATCH endpoint now:
1. Checks if the student exists
2. If student number is being changed, checks for duplicates
3. If email is being changed, checks for duplicates
4. Only then proceeds with the update
5. Creates an audit log of the changes

### Database Constraints
The User model has these unique constraints:
- `studentNumber` - Each student number must be unique across the system
- `email` - Each email must be unique across the system

## Testing Recommendations

1. **Test Duplicate Student Number:**
   - Edit a student and try to change their student number to one that belongs to another student
   - Should see: "Student number XXX is already assigned to [Student Name]"

2. **Test Valid Update:**
   - Edit a student with a new, unused student number
   - Should succeed without errors

3. **Test Gender Options:**
   - Visit student edit page at `/principal/students/{id}/edit`
   - Verify only "Male" and "Female" options are available in gender dropdown
   - Same for instructor edit page at `/principal/instructors/{id}/edit`

## Deployment Notes

- No database migrations required (constraints already exist)
- Changes are backward compatible
- Existing records with gender="Other" will still display but cannot be set going forward

## Related Files

### API Routes
- `/src/app/api/principal/students/[id]/route.ts`

### Frontend Components
- `/src/app/(principal)/principal/students/[id]/edit/StudentEditForm.tsx`
- `/src/app/(principal)/principal/instructors/[id]/edit/InstructorEditForm.tsx`

### Database Schema
- `/prisma/schema.prisma` (User model with unique constraints)
