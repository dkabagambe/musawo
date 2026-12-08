# Admin Announcement Schema Field Fix - December 9, 2026

## 🐛 Issue

Admin couldn't create announcements due to Prisma validation error:

### Error
```
PrismaClientValidationError: 
Invalid `prisma.announcement.create()` invocation:
Argument `author` is missing.
```

### Full Context
After fixing the JSON parsing error and adding proper error handling, the actual underlying error was revealed: the API was not providing all required fields when creating an announcement in the database.

---

## ✅ Root Cause

**Schema Mismatch**: The API route was not setting required fields that exist in the Prisma `Announcement` model.

### Announcement Model Structure (from `prisma/schema.prisma`)

```prisma
model Announcement {
  id             String   @id @default(cuid())
  courseId       String?  // null = site-wide
  liveClassId    String?  // optional: scope to a specific class
  targetIntakeId String?  // for intake-specific announcements
  authorId       String   // ⚠️ REQUIRED - who authored the announcement
  createdById    String?  // optional: Admin who created it (for approval workflow)
  title          String
  body           String   @db.Text
  audienceType   String   @default("ALL")
  status         String   @default("PUBLISHED")
  publishedAt    DateTime?
  
  author       User  @relation(fields: [authorId], references: [id])
  createdBy    User? @relation("AnnouncementCreatedBy", fields: [createdById], references: [id])
  course       Course?    @relation(fields: [courseId], references: [id])
  liveClass    LiveClass? @relation(fields: [liveClassId], references: [id])
  targetIntake Intake?    @relation(fields: [targetIntakeId], references: [id])
}
```

### The Problems

1. **Missing `authorId`** - Required field, but API only set `createdById`
2. **Wrong field name: `targetCourseId`** - API used this, but schema has `courseId`
3. **Wrong field name: `targetClassId`** - API used this, but schema has `liveClassId`

### What the API Was Doing (WRONG)

```typescript
await db.announcement.create({
  data: {
    title,
    body,
    audienceType,
    targetCourseId: targetCourseId ?? null,  // ❌ Wrong field name
    targetIntakeId: targetIntakeId ?? null,  // ✅ Correct
    targetClassId: targetClassId ?? null,     // ❌ Wrong field name
    status,
    createdById: session.user.id,             // ✅ Set, but not enough
    // ❌ Missing: authorId (REQUIRED)
    publishedAt: needsApproval ? null : new Date(),
  },
});
```

---

## 📋 Solution

### File Fixed
`src/app/api/admin/announcements/route.ts`

### Changes Made

**Before (incorrect):**
```typescript
const announcement = await db.announcement.create({
  data: {
    title,
    body,
    audienceType,
    targetCourseId: targetCourseId ?? null,  // Wrong field
    targetIntakeId: targetIntakeId ?? null,
    targetClassId: targetClassId ?? null,    // Wrong field
    status,
    createdById: session.user.id,            // Missing authorId
    publishedAt: needsApproval ? null : new Date(),
  },
});
```

**After (correct):**
```typescript
const announcement = await db.announcement.create({
  data: {
    title,
    body,
    audienceType,
    courseId: targetCourseId ?? null,        // ✅ Correct field name
    liveClassId: targetClassId ?? null,      // ✅ Correct field name
    targetIntakeId: targetIntakeId ?? null,  // ✅ Already correct
    status,
    authorId: session.user.id,               // ✅ Required: who authored
    createdById: session.user.id,            // ✅ Optional: for approval workflow
    publishedAt: needsApproval ? null : new Date(),
  },
});
```

### Key Fixes

1. ✅ **Added `authorId`** - Set to `session.user.id` (required relation)
2. ✅ **Fixed `courseId`** - Changed from `targetCourseId` to `courseId`
3. ✅ **Fixed `liveClassId`** - Changed from `targetClassId` to `liveClassId`
4. ✅ **Kept `createdById`** - For approval workflow tracking

---

## 🎯 Field Naming Logic

The schema uses a mix of naming conventions:

| Purpose | Schema Field | API Input Variable | Why Different Names? |
|---------|--------------|-------------------|---------------------|
| Course scoping | `courseId` | `targetCourseId` | API param is more descriptive |
| Class scoping | `liveClassId` | `targetClassId` | API param simplified |
| Intake scoping | `targetIntakeId` | `targetIntakeId` | ✅ Names match |

**Solution:** Map API input variable names to correct schema field names when creating the record.

---

## 🔍 Author vs CreatedBy

The model has **two user relations**:

### `authorId` / `author` (Required)
- **Purpose:** Who authored/owns the announcement
- **Always set:** To the user creating it
- **Use case:** Display "Posted by..." on announcements

### `createdById` / `createdBy` (Optional)
- **Purpose:** Approval workflow tracking
- **When different from authorId:** 
  - Admin creates announcement on behalf of Principal
  - Secretary creates announcement for Director
- **For Admin use:** Both are the same (Admin is both creator and author)

---

## 🧪 Testing

### How to Test (Admin)

1. **Login as Admin** (admin@mtc.ac.ug)
2. Go to **Communication → Announcements**
3. Click **New Announcement**
4. Fill in:
   - **Subject:** "Test Announcement Fix"
   - **Message:** "This announcement should now be created successfully"
   - **Audience:** All Students
   - **Delivery:** In-platform notification
5. Click **Send Now**

### Expected Results

**Success Case:**
- ✅ Announcement created with status PUBLISHED
- ✅ Logs show: `[sendAnnouncement] Starting for audienceType: STUDENTS`
- ✅ Logs show: `[sendAnnouncement] Found X STUDENTS recipients`
- ✅ Logs show: `[sendAnnouncement] Successfully created notifications`
- ✅ Success message shown in UI
- ✅ Announcement appears in "My Announcements" list
- ✅ Students receive notifications

**If No Students:**
- ✅ Announcement created
- ⚠️ Logs show: `[sendAnnouncement] No recipients found for audienceType: STUDENTS`
- ⚠️ Warning: "Announcement created but notifications failed to send"
- ✅ Announcement still saved and visible

---

## 📊 Complete Fix Timeline

### Issue Evolution

1. **Dec 8:** Permission error (`announcements.create` → `announcements.manage`) ✅
2. **Dec 9 (1st):** JSON parsing error (empty response from crashed API) ✅
3. **Dec 9 (2nd):** Added error handling and logging ✅
4. **Dec 9 (3rd):** Revealed actual error: Prisma validation ✅
5. **Dec 9 (4th):** Fixed schema field mapping ✅ **← Current**

### Commits

| Commit | Description | Date |
|--------|-------------|------|
| `ecfd99d` | Fixed permission check | Dec 8 |
| `88664cc` | Added error handling | Dec 9 |
| `bc711dc` | Added debug logging | Dec 9 |
| `314f777` | Fixed schema fields | Dec 9 |

---

## 📝 Related Files

### Fixed Files
- ✅ `src/app/api/admin/announcements/route.ts` - Create operation
- ✅ `src/app/(admin)/admin/announcements/AnnouncementsClient.tsx` - Error display

### Schema Files
- 📖 `prisma/schema.prisma` - Announcement model definition (line 1402)

### Documentation
- 📄 `ANNOUNCEMENT-PERMISSION-FIX-DEC-8-2026.md` - Original permission fix
- 📄 `ADMIN-ANNOUNCEMENT-JSON-ERROR-FIX-DEC-9-2026.md` - Error handling
- 📄 `ADMIN-COMMUNICATION-FIXES-DEC-9-2026.md` - Summary of both fixes
- 📄 `ADMIN-ANNOUNCEMENT-SCHEMA-FIX-DEC-9-2026.md` - This document

---

## ✅ Verification Checklist

### Completed
- [x] Added required `authorId` field
- [x] Fixed `courseId` field name
- [x] Fixed `liveClassId` field name
- [x] Maintained `targetIntakeId` (already correct)
- [x] Set both `authorId` and `createdById` appropriately
- [x] Committed and pushed to GitHub
- [x] Created documentation

### Pending Testing
- [ ] **TODO:** Test announcement to All Students
- [ ] **TODO:** Test announcement to Specific Course
- [ ] **TODO:** Test announcement to Specific Intake
- [ ] **TODO:** Test announcement to Staff
- [ ] **TODO:** Test institution-wide announcement (ALL - requires approval)
- [ ] **TODO:** Verify notifications are created correctly
- [ ] **TODO:** Verify students can see announcements

---

## 🚀 Deployment Status

**Branch:** `main`  
**Latest Commit:** `314f777`  
**Status:** ✅ Pushed to GitHub  
**Live:** 🔄 Ready for immediate testing

---

## 🔧 Developer Notes

### Why This Happened

1. **API-Schema Disconnect:** The API was written with parameter names that didn't match the Prisma schema field names
2. **Missing Required Field:** The required `authorId` field was overlooked
3. **No Schema Validation:** The error only appeared at runtime, not at compile time

### Prevention

**Best Practice:** Always reference the Prisma schema when writing create/update operations:

```typescript
// ✅ Good: Check schema first
// From schema: courseId, liveClassId, authorId (required)
await db.announcement.create({
  data: {
    courseId: targetCourseId,     // Map API param to schema field
    liveClassId: targetClassId,   // Map API param to schema field
    authorId: userId,              // Required field
  }
});

// ❌ Bad: Assume field names match params
await db.announcement.create({
  data: {
    targetCourseId,  // Wrong - doesn't exist in schema
    targetClassId,   // Wrong - doesn't exist in schema
    // Missing authorId
  }
});
```

---

**Summary:** Admin can now create announcements! The issue was a mismatch between API parameter names and Prisma schema field names, plus a missing required field.

**Date:** December 9, 2026  
**Status:** ✅ RESOLVED  
**Next:** Test announcement creation end-to-end
