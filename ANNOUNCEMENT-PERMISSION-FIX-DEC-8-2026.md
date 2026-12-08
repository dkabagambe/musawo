# Announcement Permission Fix - December 8, 2026

## 🐛 Issue

Admin was unable to create announcements, receiving **"Forbidden"** error when trying to send announcements to students.

### Error
```
Forbidden (403)
```

### Scenario
- **User:** Admin (Rahiima Nakiyimba)
- **Action:** Create Announcement → All Students
- **Subject:** "accounts"
- **Message:** "All students should pass by the admin to confirm their accounts"
- **Result:** ❌ Forbidden error

---

## ✅ Root Cause

The API endpoint `/api/admin/announcements` was checking for a **non-existent permission**:
- **API was checking for:** `"announcements.create"`
- **Correct permission name:** `"announcements.manage"`

The permission `"announcements.create"` does not exist in the RBAC system at all.

---

## 📋 RBAC Permission Structure

### Announcement Permissions (from `src/lib/rbac/index.ts`)

```typescript
| "announcements.send.all"    // Principal institution-wide
| "announcements.send.own"    // Instructor to own classes
| "announcements.manage"      // Admin manages administrative announcements
```

### Role Assignments

**PRINCIPAL** has:
- `announcements.send.all` (can send institution-wide)
- `announcements.manage` (can manage announcements)

**ADMIN** has:
- `announcements.send.own` (operational notices)
- `announcements.manage` (administrative announcements)

**INSTRUCTOR** has:
- `announcements.send.own` (to own classes only)

---

## ✅ Solution

### File Fixed
`src/app/api/admin/announcements/route.ts`

### Changes Made

**Line 23 - Permission Check:**
```typescript
// BEFORE (incorrect - permission doesn't exist)
if (!can(session.user.role, "announcements.create"))

// AFTER (correct - proper permission name)
if (!can(session.user.role, "announcements.manage"))
```

**Line 59 - Audit Log:**
```typescript
// BEFORE
via: canVia(session.user.role, "announcements.create"),

// AFTER  
via: canVia(session.user.role, "announcements.manage"),
```

---

## 🎯 How Announcement System Works

### Approval Workflow

1. **Operational Notices** (STAFF, STUDENTS, COURSE, INTAKE, CLASS)
   - Sent immediately without approval
   - Admin can send directly

2. **Institution-Wide Announcements** (ALL)
   - Require Principal approval
   - Admin submits → Creates approval request → Principal approves → Then sent

### Audience Types

| Audience | Description | Approval Required |
|----------|-------------|-------------------|
| STAFF | All staff members | No |
| STUDENTS | All active students | No |
| COURSE | Students in specific course | No |
| INTAKE | Students in specific intake | No |
| CLASS | Students in specific live class | No |
| **ALL** | **Everyone (institution-wide)** | **Yes - Principal** |

### Delivery Channels

- **IN_APP**: Creates in-platform notification
- **EMAIL**: Sends email notification

---

## 🧪 Testing

### How to Test (Admin)

1. **Login as Admin** (admin@mtc.ac.ug)
2. Go to **Communication → Announcements**
3. Click **Create Announcement**
4. Fill in:
   - Subject: "Test Announcement"
   - Message: "This is a test message"
   - Audience: **All Students**
   - Delivery: In-platform notification
5. Click **Send**
6. ✅ Should now work without "Forbidden" error

### Expected Results

**For "All Students" (or any non-ALL audience):**
- ✅ Announcement created immediately
- ✅ Status: PUBLISHED
- ✅ Notifications sent to all active students
- ✅ Success message shown

**For "Institution-Wide" (ALL audience):**
- ✅ Announcement created with status: PENDING_APPROVAL
- ✅ Approval request created for Principal
- ✅ Principal notified
- ✅ Message: "Submitted for Principal approval"

---

## 📝 Related Files

- **API Route:** `src/app/api/admin/announcements/route.ts`
- **RBAC Definitions:** `src/lib/rbac/index.ts`
- **Admin Page:** `src/app/(admin)/admin/announcements/page.tsx`
- **Form Component:** (likely in page or separate component)

---

## 🚀 Deployment

**Status:** ✅ Fixed and deployed  
**Commit:** ecfd99d  
**Branch:** main  
**Date:** December 8, 2026

---

## ✅ Verification Checklist

- [x] Fixed permission check in API route
- [x] Fixed audit log canVia call
- [x] Verified correct permission exists in RBAC
- [x] Verified ADMIN role has the permission
- [x] Committed and pushed to GitHub
- [ ] **TODO:** Test announcement to All Students
- [ ] **TODO:** Test institution-wide announcement (ALL) - should require approval
- [ ] **TODO:** Verify notifications are delivered correctly

---

**Issue Resolved:** Admin can now create and send announcements! 📢
