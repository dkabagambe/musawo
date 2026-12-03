# Admin Dashboard Prisma Query Fixes - December 3, 2026

## Summary
Fixed multiple Prisma database query errors in the admin role dashboard that were causing the Announcements, Messages, and Students tabs to crash.

## Issues Fixed

### 1. Announcements Tab (`/admin/announcements`)
**Error**: `Unknown field 'targetCourse' for include statement on model Announcement`

**Root Cause**: The Prisma query was using incorrect field names that don't exist in the Announcement model.

**Files Fixed**:
- `src/app/(admin)/admin/announcements/page.tsx`
- `src/app/(admin)/admin/announcements/AnnouncementsClient.tsx`

**Changes**:
- Changed `targetCourse` → `course` (correct relation field name)
- Updated TypeScript types to match the corrected field names

### 2. Messages Tab (`/admin/messages`)
**Error**: `Cannot read properties of undefined (reading 'findMany')`

**Root Cause**: The code was trying to query `db.student.findMany()` but there is no separate `Student` model in Prisma. Students are just users with `role: "STUDENT"`.

**Files Fixed**:
- `src/app/(admin)/admin/messages/page.tsx`

**Changes**:
- Changed `db.student.findMany()` → `db.user.findMany({ where: { role: "STUDENT", status: "ACTIVE" } })`
- Removed the unnecessary `.map()` transformation since we're querying users directly now

### 3. Students Tab - Create Page (`/admin/students/create`)
**Error**: Would have failed with `db.district.findMany()` - District model doesn't exist

**Root Cause**: 
1. The code was querying `db.district.findMany()` but there's no District model
2. The code was filtering intakes by `status: "ACTIVE"` but Intake model has `isOpen` boolean, not a status field

**Files Fixed**:
- `src/app/(admin)/admin/students/create/page.tsx`
- `src/app/(admin)/admin/students/create/StudentCreateForm.tsx`

**Changes**:
- Removed `db.district.findMany()` query (districts are stored as text in User model)
- Changed district field from dropdown to text input
- Fixed intake query: `where: { status: "ACTIVE" }` → `where: { isOpen: true }`
- Removed unused District TypeScript interface

## Schema Reference

### Announcement Model (Correct Structure)
```prisma
model Announcement {
  id             String   @id @default(cuid())
  courseId       String?
  liveClassId    String?
  targetIntakeId String?
  authorId       String
  createdById    String?
  
  course       Course?    @relation(fields: [courseId], references: [id])
  liveClass    LiveClass? @relation(fields: [liveClassId], references: [id])
  targetIntake Intake?    @relation(fields: [targetIntakeId], references: [id])
  author       User       @relation(fields: [authorId], references: [id])
  createdBy    User?      @relation("AnnouncementCreatedBy", fields: [createdById], references: [id])
}
```

### User Model (Students are users with role: "STUDENT")
```prisma
model User {
  id      String   @id @default(cuid())
  role    UserRole @default(STUDENT)
  status  UserStatus
  district String? // Stored as text, not a foreign key
  // ... other fields
}
```

### Intake Model
```prisma
model Intake {
  id        String   @id @default(cuid())
  isOpen    Boolean  @default(true) // Not "status"
  // ... other fields
}
```

## Testing Required
1. ✅ Admin should be able to view the Announcements tab without errors
2. ✅ Admin should be able to create announcements with course/intake targeting
3. ✅ Admin should be able to view the Messages tab without errors
4. ✅ Admin should be able to view the Students tab without errors
5. ✅ Admin should be able to access the student creation form without errors

## Status
All fixes completed and ready for testing.
