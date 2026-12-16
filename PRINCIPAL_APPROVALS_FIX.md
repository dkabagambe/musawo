# Principal Approvals Permission Fix

## Issue
The Principal could not reject or accept approval requests in the approvals inbox. When attempting to reject an INSTITUTION_ANNOUNCEMENT approval, the system returned:
```
Permission denied: approvals.decide
```

## Root Cause

### RBAC Design
According to `/src/lib/rbac/index.ts`:
- **DIRECTOR**: Has `approvals.decide` permission (line 338) - can make **final decisions**
- **PRINCIPAL**: Has `approvals.review` permission (line 310) - can **review and forward**

The Principal's role in the approval workflow is to:
1. **Review** approval requests
2. **Forward** them to the Director for final decision
3. **Send back** to the initiator if changes are needed

### The Bug
In `/src/app/(principal)/principal/approvals-inbox/[id]/ApprovalDecisionForm.tsx`, the form handler was incorrectly mapping the "REJECT" action:

**Before (incorrect):**
```typescript
if (selectedAction === "SEND_BACK" || selectedAction === "RETURN" || selectedAction === "REQUEST_INFO") {
  return { action: "SEND_BACK", decisionNote: note.trim() };
}
// REJECT fell through to the final return, which sent decision: "REJECTED"
return {
  decision: selectedAction === "APPROVE" || selectedAction === "CONFIRM" ? "APPROVED" : "REJECTED",
  ...
};
```

This caused "REJECT" to send `{ decision: "REJECTED", ... }` which triggered the **DECIDE** action in the API route, requiring `approvals.decide` permission.

**After (correct):**
```typescript
if (selectedAction === "REJECT" || selectedAction === "SEND_BACK" || selectedAction === "RETURN" || selectedAction === "REQUEST_INFO") {
  return { action: "SEND_BACK", decisionNote: note.trim() };
}
```

Now "REJECT" correctly maps to `{ action: "SEND_BACK", ... }` which the Principal IS authorized to perform.

## Exception Cases
There are specific approval types where the Principal CAN make final decisions:
- **MARKS_CHANGE**: Principal or Director (API route line 219)
- **ADMISSION**: Principal can process (API route line 227)
- **EQUIPMENT_REQUEST**: Principal or Director (API route line 232)

For these types, the Principal would see "APPROVE" buttons instead of "FORWARD", and those work correctly.

## Fix Applied
Updated `/src/app/(principal)/principal/approvals-inbox/[id]/ApprovalDecisionForm.tsx` line 131:
- Added "REJECT" to the condition that maps to `action: "SEND_BACK"`
- Added clarifying comments explaining the Principal's role

## Testing
The Principal should now be able to:
✅ **Forward** approvals to the Director
✅ **Reject/Send back** approvals to the initiator with a reason
✅ **Approve** specific types where they have authority (MARKS_CHANGE, ADMISSION, EQUIPMENT_REQUEST)

The error "Permission denied: approvals.decide" should no longer occur for Principals.
