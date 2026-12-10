# Instructor Edit Page Crash Fix - December 10, 2026

## Issue Description

**Problem:** When trying to edit an instructor at `/principal/instructors/{id}/edit`, the page crashes with a Prisma validation error.

**Error Message:**
```
PrismaClientValidationError: 
Unknown field `mainTutorId` for select statement on model `Course`. 
Available options are marked with ?.
```

**User Impact:** 
- Cannot edit instructor details
- Cannot assign courses to instructors
- System completely crashes on the edit page

## Root Cause

The code was using an **incorrect field name** `mainTutorId` when querying the Course model, but the actual field in the database schema is `tutorId`.

This was a naming inconsistency - the relation is called `CourseMainTutor` but the foreign key field is `tutorId`.

### Database Schema (Correct):
```prisma
model Course {
  tutorId   String
  tutor     User @relation("CourseMainTutor", fields: [tutorId], references: [id])
  // ...
}
```

### Code (Incorrect - Before Fix):
```typescript
db.course.findMany({
  select: {
    mainTutorId: true,  // ❌ WRONG - this field doesn't exist
  }
})
```

## Fix Applied

Changed all references from `mainTutorId` to `tutorId` across:

### 1. Instructor Edit Page
**File:** `src/app/(principal)/principal/instructors/[id]/edit/page.tsx`

**Before:**
```typescript
db.course.findMany({
  select: {
    mainTutorId: true,  // ❌
  }
})
```

**After:**
```typescript
db.course.findMany({
  select: {
    tutorId: true,  // ✅
  }
})
```

### 2. Instructor Edit Form Component
**File:** `src/app/(principal)/principal/instructors/[id]/edit/InstructorEditForm.tsx`

**Before:**
```typescript
interface CourseOption {
  mainTutorId: string | null;  // ❌
}

const isAssignedToOther = 
  course.mainTutorId &&         // ❌
  course.mainTutorId !== instructor.id;  // ❌
```

**After:**
```typescript
interface CourseOption {
  tutorId: string | null;  // ✅
}

const isAssignedToOther = 
  course.tutorId &&         // ✅
  course.tutorId !== instructor.id;  // ✅
```

### 3. Director Approval Apply Endpoint
**File:** `src/app/api/director/approvals/[id]/apply-instructor-changes/route.ts`

**Before:**
```typescript
await db.course.updateMany({
  where: { mainTutorId: approval.staffUserId },  // ❌
  data: { mainTutorId: null },                   // ❌
});

await db.course.updateMany({
  where: { id: { in: changes.courseIds } },
  data: { mainTutorId: approval.staffUserId },   // ❌
});
```

**After:**
```typescript
await db.course.updateMany({
  where: { tutorId: approval.staffUserId },  // ✅
  data: { tutorId: null },                   // ✅
});

await db.course.updateMany({
  where: { id: { in: changes.courseIds } },
  data: { tutorId: approval.staffUserId },   // ✅
});
```

## Impact of This Bug

This bug affected:
1. ✅ **Instructor editing** - Page crashed completely
2. ✅ **Course assignment** - Could not assign courses to instructors
3. ✅ **Approval workflow** - Director's approval of instructor changes would fail

## Testing Checklist

After deployment, verify:

### Test 1: View Instructor Edit Page
- [ ] Go to `/principal/instructors/{id}/edit`
- [ ] Page should load without errors
- [ ] Instructor details should be visible
- [ ] Course assignment checkboxes should be visible

### Test 2: Edit Instructor Details
- [ ] Change instructor's name or other field
- [ ] Click "Save Changes"
- [ ] Should save successfully
- [ ] Should redirect to instructor detail page

### Test 3: Assign Courses
- [ ] Go to instructor edit page
- [ ] Check/uncheck course assignments
- [ ] Click "Save Changes"
- [ ] Verify courses are assigned correctly

### Test 4: Course Already Assigned Warning
- [ ] Find a course already assigned to another instructor
- [ ] Try to assign it to a different instructor
- [ ] Should show warning: "Already assigned to [Name]"
- [ ] Should allow reassignment if intended

### Test 5: Director Approval Flow
- [ ] Create an instructor change approval request
- [ ] Have Director approve it
- [ ] System should apply changes without errors
- [ ] Course assignments should update correctly

## Files Modified

1. `src/app/(principal)/principal/instructors/[id]/edit/page.tsx`
2. `src/app/(principal)/principal/instructors/[id]/edit/InstructorEditForm.tsx`
3. `src/app/api/director/approvals/[id]/apply-instructor-changes/route.ts`

## Why This Happened

This appears to be a **naming inconsistency** that crept in during development:
- The Prisma relation is named `CourseMainTutor` (using "MainTutor" terminology)
- But the actual foreign key field is `tutorId` (using "Tutor" terminology)
- Some code incorrectly assumed the field name would be `mainTutorId` to match the relation name

## Prevention

To prevent similar issues:
1. Always reference the actual Prisma schema when writing queries
2. Use Prisma's generated types (TypeScript will catch these errors)
3. Test all CRUD operations on each model
4. Run build/type-check before deploying

## Related Schema Info

```prisma
model Course {
  tutorId   String  // ✅ This is the correct field name
  
  // The relation name can be different from the field name
  tutor     User @relation("CourseMainTutor", fields: [tutorId], references: [id])
  coTutors  CoTutor[]  // Additional tutors
}

model User {
  taughtCourses Course[]  @relation("CourseMainTutor")
  coTaughtCourses CoTutor[]
}
```

## Deployment Notes

- No database migration required (schema was correct)
- Fix is entirely in application code
- Changes are backward compatible
- Should take effect immediately on deployment
