# UI and Data Issues

## Critical Issues

### 1. Dual Role Accounts - Self-Approval Risk
**Issue**: Principal Nankya Shanita holds two accounts:
- `principal@musawo.ug` with PRINCIPAL role
- `shanitah.tutor@` with INSTRUCTOR/TUTOR role

**Risk**: The principal can:
- Submit approval requests as an instructor
- Approve their own requests as principal
- Violates separation of duties

**Example**: "Principal Nankya Shanita requests to update instructor Nankya Shanita"

**Recommendation**:
1. Merge accounts OR archive one
2. Add validation: Block approval submission if initiator is also an approver for that type
3. Add validation: Block decision if deciderId == initiatorId
4. UI: Show warning "You cannot approve your own requests"

**Data Fix**:
```sql
-- Find all users with multiple active accounts
SELECT email, COUNT(*) as account_count
FROM users
WHERE status = 'ACTIVE'
GROUP BY email
HAVING COUNT(*) > 1;

-- Find all dual-role users (same person, different roles)
SELECT u1.id, u1.email, u1.role, u2.id, u2.email, u2.role
FROM users u1
JOIN users u2 ON (u1.email = u2.email OR u1.phone = u2.phone)
WHERE u1.id != u2.id
  AND u1.status = 'ACTIVE'
  AND u2.status = 'ACTIVE';
```

### 2. Duplicate Pending Approval Requests
**Issue**: Two "Instructor update" requests exist for the same subject while both are pending

**Expected**: While a request is pending, a new request for the same subject should:
- Replace the old one (soft delete, create new)
- OR be rejected with clear message

**Recommendation**:
1. Add unique constraint (database level):
```sql
CREATE UNIQUE INDEX approval_requests_pending_unique 
ON approval_requests (type, studentId, courseId, staffUserId, status) 
WHERE status IN ('SUBMITTED', 'IN_REVIEW');
```

2. Add application-level check before creating:
```typescript
const existing = await db.approvalRequest.findFirst({
  where: {
    type: input.type,
    studentId: input.studentId,
    courseId: input.courseId,
    status: { in: ['SUBMITTED', 'IN_REVIEW'] },
  },
});

if (existing) {
  throw new Error(
    `A ${TYPE_LABELS[input.type]} request is already pending approval. ` +
    `Please wait for the current request to be decided before submitting a new one.`
  );
}
```

3. OR implement replacement flow:
```typescript
if (existing) {
  // Soft delete old request
  await db.approvalRequest.update({
    where: { id: existing.id },
    data: { 
      status: 'SUPERSEDED',
      decisionNote: 'Replaced by newer request',
    },
  });
  // Resolve its notifications
  await db.notification.updateMany({
    where: {
      entityType: 'APPROVAL_REQUEST',
      entityId: existing.id,
    },
    data: {
      status: 'RESOLVED',
      resolvedAt: new Date(),
    },
  });
}
// Then create new request
```

### 3. Raw Field Names in Change Display
**Issue**: Approval change details show raw field names:
- "Changes: dateOfBirth, course assignments"
- Not user-friendly for non-technical approvers

**Expected**: Show readable labels:
- "Changes: Date of Birth, Course Assignments"

**Current State**: Partial fix in src/lib/data/approvals.ts (formatChanges function)

**Recommendation**:
1. ✅ Already implemented field label mapping in src/lib/data/approvals.ts
2. Update approval detail pages to use formatChanges()
3. Show before/after table for each field:

```
Field: Date of Birth
Before: 1985-03-15
After: 1985-03-14

Field: Course Assignments
Before: Mathematics 101, Physics 201
After: Mathematics 101, Physics 201, Chemistry 301
```

## Moderate Issues

### 4. Ambiguous Approval Titles
**Issue**: List shows "Instructor update" but doesn't indicate:
- Which instructor
- What is being updated
- How old the request is (at a glance)

**Recommendation**: Use buildApprovalTitle() from approvals data layer:
- Format: "Type: Requester → Subject (Amount) (Age)"
- Example: "Instructor update: Principal Nankya → Nankya Shanita (3 days ago)"

### 5. No "Seen By" Indicator
**Issue**: Requester doesn't know if their request has been viewed

**Recommendation**: ✅ Implemented in mark-read API
- Creates ApprovalView record when notification is opened
- Shows "Seen by Dr. Mathias Senyondo, 9:42" to requester
- TODO: Update approval detail page to display this

### 6. Missing Recent Decisions Widget
**Status**: ✅ Implemented
- Shows last 7 days of decisions
- Visible for Director, Principal, Admin
- Uses getRecentDecisions() from approvals data layer

## Minor Issues

### 7. Age Color Coding Not Visible Enough
**Issue**: Urgent requests (>7 days old) need more prominence

**Recommendation**: Current color coding:
- 0-2 days: gray (normal)
- 3-6 days: amber (warning)
- 7+ days: red (urgent)

Consider adding:
- Icon indicator (⚠️ for 7+ days)
- Background tint for entire card
- Sort by urgency in addition to age

### 8. No Filtering/Search in Approvals List
**Issue**: Director has 100+ approval types over time, hard to find specific ones

**Recommendation**:
- Add type filter dropdown
- Add search by requester name
- Add date range filter
- Add status tabs (already implemented ✅)

## Data Quality Issues

### 9. Missing Approval Metadata
**Issue**: Some approvals lack contextual data (studentId, courseId empty)

**Recommendation**:
- Validate required fields at submission
- Reject requests missing critical context
- Add data validation migration

### 10. Orphaned Approvals
**Issue**: Approvals referencing deleted students/courses/users

**Recommendation**:
- Add CASCADE deletes or SET NULL appropriately
- Add "Subject deleted" display for orphaned approvals
- Periodic cleanup script

## Status Summary
- **Critical**: 3 issues (dual roles, duplicates, raw field names)
- **Moderate**: 6 issues
- **Minor**: 2 issues
- **Data Quality**: 2 issues

**Priority**:
1. Fix dual-role self-approval (security)
2. Prevent duplicate pending requests (UX)
3. Improve change display (usability)
4. Add "seen by" display
5. Everything else

**Last Updated**: 2026-12-16
