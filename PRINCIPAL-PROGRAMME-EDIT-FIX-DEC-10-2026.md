# Principal Programme Edit & Results Publication Permission Fixes - December 10, 2026

## Issues Found

### Issue 1: Programme Edit Permission
Principals were unable to edit academic programmes due to incorrect permission check. When attempting to edit a programme, they received the error:
```
Permission denied: courses.publish
```

### Issue 2: Results Publication Permission
Principals would be unable to initiate results publication requests due to incorrect permission check. The same type of error would occur:
```
Permission denied: exams.release
```

## Root Cause
In `/src/app/api/approvals/route.ts`, the `initiationPermMap` was incorrectly configured for approval request types, requiring **approval** permissions instead of **initiation** permissions.

**Before (incorrect):**
```typescript
ACADEMIC_PROGRAMME_CHANGE: "courses.publish",  // Wrong: this is for approval, not initiation
RESULTS_PUBLICATION:       "exams.release",    // Wrong: this is for approval, not initiation
```

This required the initiator (Principal) to have approval permissions, which are only granted to Directors.

## RBAC Design (Correct Behavior)
According to the role-based access control design:

### Programme Changes
1. **PRINCIPAL role** has `courses.edit` permission
   - Can create and edit programmes
   - Can **initiate** approval requests for programme changes
   
2. **DIRECTOR role** has `courses.publish` permission
   - Can **approve** programme change requests submitted by Principal

### Results Publication
1. **PRINCIPAL role** has `grades.edit` permission
   - Can manage grades and prepare results
   - Can **initiate** approval requests for results publication
   
2. **DIRECTOR role** has `exams.release` permission
   - Can **approve** results publication requests submitted by Principal

## Fixes Applied
Changed the initiation permission requirements:

**After (correct):**
```typescript
ACADEMIC_PROGRAMME_CHANGE: "courses.edit",   // Principal initiates; Director approves with courses.publish
RESULTS_PUBLICATION:       "grades.edit",    // Principal initiates; Director approves with exams.release
```

## Files Changed
- `/src/app/api/approvals/route.ts` (lines 83 and 85)

## Impact
✅ Principals can now edit programmes and submit them for Director approval
✅ Principals can now initiate results publication and submit for Director approval
✅ Permission separation maintained: Principals initiate, Directors approve
✅ No changes to UI components needed - forms already had correct logic

## Testing

### Programme Edit Test
1. Log in as Principal
2. Navigate to Academic Programmes
3. Click "Edit" on any programme
4. Modify programme details
5. Click "Submit for Approval"
6. Should succeed without "Permission denied" error
7. Director should receive approval request

### Results Publication Test
1. Log in as Principal
2. Navigate to Exams/Results section
3. Initiate results publication
4. Click "Submit for Approval"
5. Should succeed without "Permission denied" error
6. Director should receive approval request

## Related Permissions Flow

### Programme Changes
```
Principal (courses.edit)
  → Creates/edits programme 
  → Submits ACADEMIC_PROGRAMME_CHANGE approval request
  → ✅ Permission check: courses.edit

Director (courses.publish)
  → Receives approval request
  → Reviews and approves/rejects
  → ✅ Permission check: courses.publish
```

### Results Publication
```
Principal (grades.edit)
  → Prepares and reviews results
  → Submits RESULTS_PUBLICATION approval request
  → ✅ Permission check: grades.edit

Director (exams.release)
  → Receives approval request
  → Reviews and approves/rejects
  → ✅ Permission check: exams.release
```

## Status
✅ **FIXED** - Ready for deployment
