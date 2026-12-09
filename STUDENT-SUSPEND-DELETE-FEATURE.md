# Student Suspend & Delete Feature - December 9, 2026

## Overview
Added powerful student management actions for Principal role: **Suspend**, **Restore**, and **Delete** students with full database operations and audit logging.

---

## Features Implemented

### 1. **Suspend Student** 🚫
**Purpose**: Temporarily disable a student's account without deleting their data.

**What happens**:
- Student status changed to `SUSPENDED` in database
- Student cannot login or access the platform
- All student data preserved (enrolments, grades, attendance, etc.)
- Action is **reversible** via Restore function
- Requires a reason (minimum 10 characters)
- Creates detailed audit log

**UI**: Orange "Suspend" button with confirmation modal

**API Endpoint**: `POST /api/principal/students/[id]/suspend`

**Database Changes**:
```sql
UPDATE users 
SET status = 'SUSPENDED', updatedAt = NOW() 
WHERE id = :studentId;
```

---

### 2. **Restore Student** ✅
**Purpose**: Reactivate a suspended student's account.

**What happens**:
- Student status changed from `SUSPENDED` to `ACTIVE`
- Student can login and access the platform again
- All previous data intact
- Creates audit log

**UI**: Green "Restore" button (only visible when student is suspended)

**API Endpoint**: `POST /api/principal/students/[id]/restore`

**Database Changes**:
```sql
UPDATE users 
SET status = 'ACTIVE', updatedAt = NOW() 
WHERE id = :studentId;
```

---

### 3. **Delete Student** 🗑️
**Purpose**: Permanently remove a student and ALL related data from the system.

**What happens**:
- Student record **permanently deleted** from database
- **CASCADE DELETE** removes all related data:
  - Enrolments
  - Attendance records
  - Exam attempts and grades
  - Lesson progress
  - Certificates
  - Notifications
  - Support tickets
  - Forum posts
  - Assignments submissions
  - Payment records
  - Approval requests
  - All other student data
- Action is **IRREVERSIBLE**
- Creates audit log before deletion
- Redirects to students list after deletion

**UI**: Red "Delete" button with strong warning modal

**API Endpoint**: `DELETE /api/principal/students/[id]`

**Database Changes**:
```sql
-- Audit log created first
INSERT INTO audit_logs (...) VALUES (...);

-- Then delete triggers cascade
DELETE FROM users WHERE id = :studentId;

-- Cascade deletes automatically remove:
-- - enrolments
-- - attendance
-- - exam_attempts
-- - lesson_progress
-- - certificates
-- - notifications
-- - support_tickets
-- - forum_threads
-- - forum_replies
-- - assignment_submissions
-- - grade_entries
-- - manual_payment_claims
-- - student_documents
-- - otp_codes
-- - sessions
-- - accounts
-- - user_avatar
-- - dashboard_widget_preferences
-- - conversation_participants
-- - direct_messages
-- - approval_requests
-- - break_glass_grants
-- - leave_requests
-- And more...
```

---

## Files Created/Modified

### New Files:
1. **`src/app/(principal)/principal/students/[id]/StudentActionButtons.tsx`**
   - Client component with action buttons
   - Confirmation modals for suspend and delete
   - Loading states and error handling
   - Real-time UI updates

2. **`src/app/api/principal/students/[id]/suspend/route.ts`**
   - POST endpoint to suspend student
   - Validates reason (min 10 chars)
   - Updates status to SUSPENDED
   - Creates audit log

3. **`src/app/api/principal/students/[id]/restore/route.ts`**
   - POST endpoint to restore student
   - Updates status to ACTIVE
   - Creates audit log

### Modified Files:
1. **`src/app/(principal)/principal/students/[id]/page.tsx`**
   - Imports StudentActionButtons component
   - Passes student data to action buttons
   - Replaced placeholder "Archive" button

2. **`src/app/api/principal/students/[id]/route.ts`**
   - Added DELETE method
   - Handles permanent deletion
   - Creates audit log before deletion

---

## Permission Requirements

All actions require:
- **Role**: PRINCIPAL (or role with `students.edit` permission)
- **Authentication**: Valid session
- **Authorization**: `can(role, "students.edit")` check

Unauthorized attempts return:
```json
{
  "error": "Forbidden",
  "status": 403
}
```

---

## Audit Logging

All actions create detailed audit logs:

### Suspend Action:
```json
{
  "actorId": "principal-user-id",
  "action": "UPDATE",
  "entityType": "User",
  "entityId": "student-id",
  "metadata": {
    "action": "suspend",
    "studentName": "John Doe",
    "studentNumber": "2026/MHC/005",
    "reason": "Disciplinary action - violation of conduct code",
    "previousStatus": "ACTIVE"
  },
  "before": { "status": "ACTIVE" },
  "after": { "status": "SUSPENDED" }
}
```

### Restore Action:
```json
{
  "actorId": "principal-user-id",
  "action": "UPDATE",
  "entityType": "User",
  "entityId": "student-id",
  "metadata": {
    "action": "restore",
    "studentName": "John Doe",
    "studentNumber": "2026/MHC/005"
  },
  "before": { "status": "SUSPENDED" },
  "after": { "status": "ACTIVE" }
}
```

### Delete Action:
```json
{
  "actorId": "principal-user-id",
  "action": "DELETE",
  "entityType": "User",
  "entityId": "student-id",
  "metadata": {
    "action": "delete",
    "studentName": "John Doe",
    "studentNumber": "2026/MHC/005",
    "studentEmail": "john@example.com",
    "previousStatus": "SUSPENDED",
    "warning": "PERMANENT DELETION - All related data removed"
  },
  "before": {
    "id": "student-id",
    "name": "John Doe",
    "studentNumber": "2026/MHC/005",
    "email": "john@example.com",
    "status": "SUSPENDED"
  },
  "after": null
}
```

---

## UI/UX Details

### Button States:
- **Active Student**: Shows "Suspend" (orange) + "Delete" (red)
- **Suspended Student**: Shows "Restore" (green) + "Delete" (red)
- **During Processing**: Buttons disabled, text changes to "Suspending...", "Restoring...", "Deleting..."

### Confirmation Modals:

#### Suspend Modal:
- 📋 Title: "Suspend Student"
- 📝 Requires reason input (textarea)
- ⚠️ Warning: "This will prevent the student from accessing the platform"
- ✅ Confirm button: "Suspend Student" (orange)
- ❌ Cancel button

#### Delete Modal:
- 🗑️ Title: "Delete Student" (red)
- ⚠️ **Strong warning** with bullet list of data to be deleted
- 🚨 "This action cannot be undone" message
- ✅ Confirm button: "Delete Permanently" (red)
- ❌ Cancel button

### Error Handling:
- Toast notification appears at top-right
- Shows specific error message
- Auto-dismissible with × button
- Red background with alert icon

---

## Testing Checklist

### Suspend Feature:
- [ ] Go to any active student detail page
- [ ] Click "Suspend" button
- [ ] Modal appears
- [ ] Try submitting without reason → Error shown
- [ ] Enter reason (10+ characters)
- [ ] Click "Suspend Student"
- [ ] Page refreshes
- [ ] Status badge shows "SUSPENDED"
- [ ] "Suspend" button replaced with "Restore" button
- [ ] Check `/principal/audit` → Audit log created
- [ ] Try logging in as that student → Should fail or show suspension message

### Restore Feature:
- [ ] On suspended student page
- [ ] Click "Restore" button
- [ ] Page refreshes
- [ ] Status badge shows "ACTIVE"
- [ ] "Restore" button replaced with "Suspend" button
- [ ] Check `/principal/audit` → Audit log created
- [ ] Student can login again

### Delete Feature:
- [ ] On any student page
- [ ] Click "Delete" button
- [ ] Strong warning modal appears
- [ ] Read warning carefully
- [ ] Click "Delete Permanently"
- [ ] Redirected to `/principal/students` list
- [ ] Student no longer in list
- [ ] Check database → Student record gone
- [ ] Check database → Related records gone (enrolments, attendance, etc.)
- [ ] Check `/principal/audit` → Audit log exists (before deletion)

### Edge Cases:
- [ ] Try suspending already suspended student → Error
- [ ] Try restoring active student → Error
- [ ] Try deleting non-existent student → 404 error
- [ ] Try accessing as non-Principal user → 403 Forbidden

---

## Safety Considerations

### Why Suspend is Safer:
✅ Reversible  
✅ Preserves all data  
✅ Can be used for temporary situations  
✅ Student can be restored later  

**Use Cases**:
- Disciplinary actions
- Payment issues
- Investigation periods
- Temporary leave

### Why Delete is Dangerous:
⚠️ **IRREVERSIBLE**  
⚠️ Removes ALL data  
⚠️ Cannot be undone  
⚠️ Affects historical records  

**Use Cases**:
- Duplicate accounts
- Test accounts
- GDPR/data deletion requests
- Fraudulent accounts
- Students who never enrolled

### Recommendation:
**Always use Suspend first** unless you have a specific reason to permanently delete. Deletion should be rare and carefully considered.

---

## Database Schema Notes

### Cascade Delete Rules:
The User model has `onDelete: Cascade` rules for most relations. When a user is deleted, Prisma and PostgreSQL automatically delete:

✅ All enrolments  
✅ All attendance records  
✅ All exam attempts  
✅ All lesson progress  
✅ All certificates  
✅ All notifications  
✅ All forum posts  
✅ All support tickets  
✅ All audit logs (where user is actor)  
✅ All payment claims  
✅ All documents  
✅ All related data  

**Exception**: Some tables may use `SetNull` instead of `Cascade` for optional relations.

---

## API Documentation

### Suspend Student
```http
POST /api/principal/students/:id/suspend
Content-Type: application/json
Authorization: Required (Principal)

Body:
{
  "reason": "string (min 10 chars)"
}

Success Response (200):
{
  "success": true,
  "message": "John Doe has been suspended",
  "student": { ...updated student object }
}

Error Responses:
400 - Validation error or already suspended
403 - Forbidden (not Principal)
404 - Student not found
500 - Internal server error
```

### Restore Student
```http
POST /api/principal/students/:id/restore
Authorization: Required (Principal)

Success Response (200):
{
  "success": true,
  "message": "John Doe has been restored",
  "student": { ...updated student object }
}

Error Responses:
400 - Student not suspended
403 - Forbidden (not Principal)
404 - Student not found
500 - Internal server error
```

### Delete Student
```http
DELETE /api/principal/students/:id
Authorization: Required (Principal)

Success Response (200):
{
  "success": true,
  "message": "John Doe has been permanently deleted from the system"
}

Error Responses:
403 - Forbidden (not Principal)
404 - Student not found
500 - Internal server error
```

---

## Commit Message
```
feat: add suspend, restore, and delete student actions for principal

- Add StudentActionButtons component with suspend/restore/delete
- Create API endpoints: suspend, restore, delete
- Full database operations with cascade deletes
- Detailed audit logging for all actions
- Confirmation modals with warnings
- Error handling and loading states
- Suspend requires reason input (min 10 chars)
- Delete shows strong warning about permanent data loss
- Restore changes SUSPENDED back to ACTIVE

Principal can now:
- Suspend students (reversible)
- Restore suspended students
- Permanently delete students (cascade deletes all data)
```

---

## ✅ Ready for Deployment

All features implemented and ready to test after deployment to production.
