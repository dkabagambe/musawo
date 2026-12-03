# Admin Access Control Fix

**Date**: December 3, 2026  
**Issue**: Admin users getting "Access denied" on Announcements and Messages pages

## Problems Found

### 1. Announcements Page Access Issue
- **Location**: `src/app/(admin)/admin/announcements/page.tsx`
- **Problem**: Checked for non-existent permission `"announcements.create"`
- **Fix**: Changed to `"announcements.manage"` (which Admin role has)

### 2. Messages Page Access Issue
- **Location**: `src/app/(admin)/admin/messages/page.tsx`
- **Problem**: Checked for `"messages.send"` which Admin doesn't have
- **Fix**: Changed to `"messaging.students.own"` and added this permission to Admin role in RBAC

## Changes Made

### 1. Fixed Announcements Permission Check
**File**: `src/app/(admin)/admin/announcements/page.tsx`
```typescript
// Before
if (!session?.user || !can(session.user.role, "announcements.create"))

// After
if (!session?.user || !can(session.user.role, "announcements.manage"))
```

### 2. Fixed Messages Permission Check
**File**: `src/app/(admin)/admin/messages/page.tsx`
```typescript
// Before
if (!session?.user || !can(session.user.role, "messages.send"))

// After
if (!session?.user || !can(session.user.role, "messaging.students.own"))
```

### 3. Added Messaging Permission to Admin Role
**File**: `src/lib/rbac/index.ts`
- Added `"messaging.students.own"` to the ADMIN role permissions list
- This allows Admin to message instructors and students (day-to-day administration)

## Testing Required

1. ✅ Login as Admin
2. ✅ Navigate to `/admin/announcements` - should load successfully
3. ✅ Navigate to `/admin/messages` - should load successfully
4. ✅ Verify Admin can create announcements
5. ✅ Verify Admin can send messages to instructors and students

## Root Cause

The pages were checking for permissions that either:
1. Don't exist in the RBAC permission system (`"announcements.create"`, `"messages.send"`)
2. Weren't granted to the Admin role

## Prevention

- Always verify permission names against `src/lib/rbac/index.ts` Permission type
- Ensure the role has the required permission in ROLE_PERMISSIONS map
- Test all role-based access after adding new protected pages
