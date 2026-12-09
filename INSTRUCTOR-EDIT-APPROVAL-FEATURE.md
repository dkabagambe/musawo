# Instructor Edit & Course Assignment with Approval Workflow

## Overview
Principal can edit instructor details and assign courses, but changes require Director approval before they are applied to the database.

---

## Workflow

### 1. **Principal** initiates changes
1. Principal goes to `/principal/instructors`
2. Clicks on an instructor card
3. Views instructor detail page
4. Clicks "Edit & Assign Courses"
5. Edits instructor information:
   - Name, email, phone
   - Professional title & registration number
   - Date of birth, gender
   - Status (Active/Suspended)
6. Assigns/removes courses (as lead tutor)
7. Submits for Director approval
8. Creates `ApprovalRequest` with type `STAFF_ACCOUNT_ROLE_CHANGE`
9. Status: `SUBMITTED`

### 2. **Director** reviews and approves
1. Director sees approval request in `/director/approvals`
2. Opens approval detail page
3. Reviews:
   - Instructor name
   - Requested changes (before/after comparison)
   - Courses being added/removed
   - Reason from Principal
4. Makes decision:
   - **Approve**: Changes will be applied
   - **Reject**: Changes discarded, reason required

### 3. **System** applies changes (if approved)
1. When Director clicks "Approve", changes status to `APPROVED`
2. System automatically calls apply endpoint
3. Updates instructor profile in database
4. Updates course assignments (mainTutorId)
5. Changes status to `APPLIED`
6. Creates audit logs

---

## Database Changes

### On Approval Submission (Principal):
```sql
-- No changes to instructor yet
-- Only creates ApprovalRequest record

INSERT INTO approval_requests (
  type, 
  status,
  initiatorId,
  staffUserId,
  reason,
  before,
  after,
  metadata,
  ...
) VALUES (
  'STAFF_ACCOUNT_ROLE_CHANGE',
  'SUBMITTED',
  :principalId,
  :instructorId,
  :reason,
  :beforeData,
  :afterData,
  :metadata,
  ...
);
```

### On Approval (Director):
```sql
-- 1. Update ApprovalRequest status
UPDATE approval_requests 
SET status = 'APPROVED', decidedById = :directorId, decidedAt = NOW()
WHERE id = :approvalId;

-- 2. Apply instructor profile changes
UPDATE users 
SET 
  name = :newName,
  email = :newEmail,
  phone = :newPhone,
  professionalTitle = :newTitle,
  registrationNumber = :newRegNumber,
  dateOfBirth = :newDOB,
  gender = :newGender,
  status = :newStatus,
  updatedAt = NOW()
WHERE id = :instructorId;

-- 3. Remove all current course assignments
UPDATE courses
SET mainTutorId = NULL
WHERE mainTutorId = :instructorId;

-- 4. Assign new courses
UPDATE courses
SET mainTutorId = :instructorId
WHERE id IN (:newCourseIds);

-- 5. Mark approval as applied
UPDATE approval_requests
SET status = 'APPLIED'
WHERE id = :approvalId;
```

### On Rejection (Director):
```sql
-- Only update ApprovalRequest status
UPDATE approval_requests 
SET 
  status = 'REJECTED', 
  decidedById = :directorId, 
  decidedAt = NOW(),
  decisionNote = :reason
WHERE id = :approvalId;

-- NO changes to instructor or courses
```

---

## Files Created/Modified

### New Files:

1. **`/principal/instructors/[id]/page.tsx`**
   - Instructor detail page
   - Shows courses, classes, stats
   - Edit button
   - Pending changes warning

2. **`/principal/instructors/[id]/edit/page.tsx`**
   - Server component that loads data
   - Fetches instructor info and all courses

3. **`/principal/instructors/[id]/edit/InstructorEditForm.tsx`**
   - Client component with form
   - Instructor details fields
   - Course selection checkboxes
   - Change summary
   - Approval notice

4. **`/api/principal/instructors/[id]/route.ts`**
   - PATCH endpoint
   - Creates ApprovalRequest
   - Validates data
   - Creates audit log

5. **`/api/director/approvals/[id]/apply-instructor-changes/route.ts`**
   - POST endpoint
   - Applies approved changes
   - Updates instructor profile
   - Reassigns courses
   - Marks approval as APPLIED

### Modified Files:

1. **`/principal/instructors/page.tsx`**
   - Made instructor cards clickable
   - Links to detail page

2. **`/director/approvals/[id]/page.tsx`**
   - Added STAFF_ACCOUNT_ROLE_CHANGE to DIRECTOR_TYPES
   - Added type label: "Instructor update"
   - Added type icon: 👩‍🏫

---

## Features

### ✅ Instructor Detail Page
- Shows all instructor information
- Lists assigned courses (lead tutor)
- Shows co-taught courses
- Displays upcoming & past classes
- Shows review statistics
- Pending changes warning (if any)
- Edit button

### ✅ Edit Form
- All instructor fields editable
- Course assignment with checkboxes
- Shows courses already assigned to others (disabled)
- Real-time change summary
- Shows courses being added/removed
- Approval notice explaining workflow
- Validates before submission
- Success message after submission

### ✅ Approval Flow
- Creates ApprovalRequest with detailed metadata
- Stores before/after states
- Includes reason with change summary
- Director sees in approval inbox
- Director can approve/reject
- If approved, changes auto-apply
- If rejected, no changes made

### ✅ Audit Logging
- Logs approval request creation
- Logs approval decision
- Logs when changes are applied
- Full before/after tracking

### ✅ Permission Control
- Principal: `staff.edit` permission required
- Director: `approvals.decide` permission required

---

## User Interface

### Instructor List (Principal)
```
┌─────────────────────────────────────┐
│ Instructors                         │
│ 2 instructors                       │
│                                     │
│ [Search...] [+ Invite Instructor]  │
│                                     │
│ ┌─────────────────┐ ┌──────────────┐│
│ │ J               │ │ M            ││
│ │ Jimmy Ssebuufu  │ │ Mirembe Joel ││
│ │ tutor1@mtc...   │ │ tutor@mtc... ││
│ │ ACTIVE          │ │ ACTIVE       ││
│ │ Courses: 4      │ │ Courses: 4   ││
│ │ Classes: 1      │ │ Classes: 3   ││
│ └─────────────────┘ └──────────────┘│
└─────────────────────────────────────┘
```

### Instructor Detail Page
```
┌──────────────────────────────────────┐
│ ← Back to instructors                │
│                                      │
│ ┌────────────────────────────────────┐│
│ │ J  Jimmy Ssebuufu      [ACTIVE]   ││
│ │    tutor1@mtc.ac.ug               ││
│ │    RN • REG-12345                 ││
│ │                                   ││
│ │ Phone: +256...                    ││
│ │ DOB: 01/01/1990                   ││
│ │                                   ││
│ │ [Edit & Assign Courses]           ││
│ └────────────────────────────────────┘│
│                                      │
│ ┌──────┐ ┌──────┐ ┌──────┐          │
│ │  4   │ │  1   │ │ 15   │          │
│ │Courses│ │Classes│ │Reviews│         │
│ └──────┘ └──────┘ └──────┘          │
│                                      │
│ Main Courses (Lead Tutor)            │
│ • Mental Health Support (MHS101)     │
│   12 students enrolled               │
│ • Medical Home Care (MHC101)         │
│   8 students enrolled                │
│                                      │
│ Upcoming Classes                     │
│ • First lesson                       │
│   Mental Health • 09/12/2026 10:00  │
└──────────────────────────────────────┘
```

### Edit Form
```
┌──────────────────────────────────────┐
│ Edit Instructor                      │
│                                      │
│ ← Back to instructor details         │
│                                      │
│ ┌────────────────────────────────────┐│
│ │ Basic Information                  ││
│ │                                    ││
│ │ Full Name *                        ││
│ │ [Jimmy Ssebuufu            ]      ││
│ │                                    ││
│ │ Email                              ││
│ │ [tutor1@mtc.ac.ug          ]      ││
│ │                                    ││
│ │ Phone                              ││
│ │ [+256...                   ]      ││
│ │                                    ││
│ │ Professional Title | Registration  ││
│ │ [RN                ] [REG-12345   ]││
│ │                                    ││
│ │ Date of Birth   | Gender           ││
│ │ [1990-01-01    ] [Male ▼]         ││
│ │                                    ││
│ │ Status                             ││
│ │ [Active ▼]                         ││
│ └────────────────────────────────────┘│
│                                      │
│ ┌────────────────────────────────────┐│
│ │ Course Assignments (Lead Tutor)    ││
│ │                                    ││
│ │ [✓] Mental Health Support (MHS101) ││
│ │ [✓] Medical Home Care (MHC101)     ││
│ │ [ ] First Aid (FA101)              ││
│ │ [✓] Basic Life Support (BLS101)    ││
│ │                                    ││
│ │ Course Changes:                    ││
│ │ Adding (1): First Aid              ││
│ │ Removing (0):                      ││
│ └────────────────────────────────────┘│
│                                      │
│ ⚠️ Director Approval Required        │
│ Changes require Director approval... │
│                                      │
│ [Submit for Director Approval] [Cancel]│
└──────────────────────────────────────┘
```

### After Submission
```
┌──────────────────────────────────────┐
│ ✓ Changes submitted for Director approval│
│ Your changes have been sent to the   │
│ Director for approval. Redirecting...│
└──────────────────────────────────────┘
```

### Director Approval Page
```
┌──────────────────────────────────────┐
│ ← Back to inbox                      │
│                                      │
│ 👩‍🏫 Instructor update                 │
│    December 9, 2026 10:30 (1 day ago)│
│                                      │
│ Requested by: Nankya Shanita         │
│ Role: PRINCIPAL                      │
│ Status: Waiting                      │
│                                      │
│ Reason / details:                    │
│ Principal Nankya Shanita requests to │
│ update instructor Jimmy Ssebuufu.    │
│ Changes: phone, course assignments.  │
│ Adding 1 course(s): First Aid.       │
│                                      │
│ [Approve] [Reject]                   │
└──────────────────────────────────────┘
```

---

## Testing Checklist

### As Principal:
- [ ] Go to `/principal/instructors`
- [ ] Click on an instructor
- [ ] See instructor detail page with all info
- [ ] Click "Edit & Assign Courses"
- [ ] Try editing name → form updates
- [ ] Try changing status → form updates
- [ ] Try selecting/deselecting courses
- [ ] See change summary update
- [ ] Submit form
- [ ] See success message
- [ ] Redirected to instructor detail page
- [ ] See "Pending Changes" warning banner

### As Director:
- [ ] Go to `/director/approvals`
- [ ] See instructor update request
- [ ] Open detail page
- [ ] See "Instructor update" type
- [ ] Review changes in reason
- [ ] Click "Approve"
- [ ] Approval processed
- [ ] Check instructor profile → changes applied
- [ ] Check course assignments → updated
- [ ] Check approval status → APPLIED

### Edge Cases:
- [ ] Try assigning course already assigned to another instructor → disabled
- [ ] Try submitting without changes → button disabled
- [ ] Try accessing as non-Principal → 403
- [ ] Try approving as non-Director → 403
- [ ] Check audit logs created correctly

---

## API Endpoints

### Create Approval Request
```http
PATCH /api/principal/instructors/:id
Authorization: Principal

Body:
{
  "name": "string",
  "email": "string",
  "phone": "string",
  "professionalTitle": "string",
  "registrationNumber": "string",
  "dateOfBirth": "2000-01-01",
  "gender": "Male|Female|Other",
  "status": "ACTIVE|SUSPENDED|PENDING_VERIFICATION",
  "courseIds": ["id1", "id2", ...]
}

Response (200):
{
  "success": true,
  "message": "Changes submitted for Director approval",
  "approvalRequestId": "..."
}
```

### Apply Approved Changes
```http
POST /api/director/approvals/:id/apply-instructor-changes
Authorization: Director

Response (200):
{
  "success": true,
  "message": "Instructor changes applied successfully"
}
```

---

## Approval Request Structure

```json
{
  "id": "approval-id",
  "type": "STAFF_ACCOUNT_ROLE_CHANGE",
  "status": "SUBMITTED | APPROVED | APPLIED | REJECTED",
  "initiatorId": "principal-id",
  "staffUserId": "instructor-id",
  "reason": "Principal ... requests to update instructor ... Changes: ...",
  "before": {
    "name": "Jimmy Ssebuufu",
    "email": "tutor1@mtc.ac.ug",
    "phone": "+256700...",
    "professionalTitle": "RN",
    "registrationNumber": "REG-12345",
    "dateOfBirth": "1990-01-01",
    "gender": "Male",
    "status": "ACTIVE",
    "courseIds": ["course1", "course2"],
    "courses": ["Mental Health", "Medical Care"]
  },
  "after": {
    "name": "Jimmy Ssebuufu",
    "email": "tutor1@mtc.ac.ug",
    "phone": "+256701...",
    "professionalTitle": "RN",
    "registrationNumber": "REG-12345",
    "dateOfBirth": "1990-01-01",
    "gender": "Male",
    "status": "ACTIVE",
    "courseIds": ["course1", "course2", "course3"],
    "courses": ["Mental Health", "Medical Care", "First Aid"]
  },
  "metadata": {
    "instructorName": "Jimmy Ssebuufu",
    "changes": ["phone", "course assignments"],
    "coursesAdded": ["course3"],
    "coursesRemoved": [],
    "proposedData": { ... }
  }
}
```

---

## Security

- **Principal** can only create approval requests (cannot apply changes directly)
- **Director** must approve before changes are applied
- All actions create audit logs
- Permission checks on all endpoints
- Validates instructor exists
- Validates courses exist
- Prevents duplicate course assignments

---

## Commit Message
```
feat: add instructor editing with director approval workflow

- Principal can edit instructor details and assign courses
- Changes create ApprovalRequest (STAFF_ACCOUNT_ROLE_CHANGE)
- Director reviews and approves in approval inbox
- Changes auto-apply after approval
- Full before/after state tracking
- Audit logging for all actions

New pages:
- /principal/instructors/[id] - instructor detail
- /principal/instructors/[id]/edit - edit form

New API endpoints:
- PATCH /api/principal/instructors/[id] - create approval request
- POST /api/director/approvals/[id]/apply-instructor-changes - apply changes

Features:
- Edit instructor profile (name, email, phone, title, etc.)
- Assign/remove courses (as lead tutor)
- Change summary shows what's being added/removed
- Approval workflow with Director decision
- Automatic application after approval
- Full audit trail
```

---

## ✅ Ready for Testing

All features implemented and ready to test after deployment!
