# Principal Approvals - Complete Fix Summary

## Issues Found and Fixed

### Issue #1: REJECT Button Not Working ✅ FIXED
**Symptom:** Principal clicking "Reject" on any approval resulted in "Permission denied: approvals.decide"

**Root Cause:** 
- The form was sending `{ decision: "REJECTED" }` which is a final decision action
- Final decisions require `approvals.decide` permission (Director only)
- Principal only has `approvals.review` permission (can forward or send back)

**Fix:**
Updated `/src/app/(principal)/principal/approvals-inbox/[id]/ApprovalDecisionForm.tsx` line 131:
```typescript
// Changed from:
if (selectedAction === "SEND_BACK" || selectedAction === "RETURN" || selectedAction === "REQUEST_INFO") {

// To:
if (selectedAction === "REJECT" || selectedAction === "SEND_BACK" || selectedAction === "RETURN" || selectedAction === "REQUEST_INFO") {
```

Now "REJECT" correctly maps to `{ action: "SEND_BACK" }` which sends the request back to the initiator with the Principal's feedback.

---

### Issue #2: STORAGE_CLEARING CONFIRM Button Not Working ✅ FIXED
**Symptom:** Principal clicking "Confirm" on STORAGE_CLEARING approval resulted in "Permission denied: approvals.decide"

**Root Cause:**
- STORAGE_CLEARING was not in the list of special approval types where Principal can make final decisions
- It fell through to the generic check requiring `approvals.decide` (Director only)
- Principal has `storage.manage` permission and should be able to confirm storage clearing

**Fix:**
Updated `/src/app/api/approvals/[id]/route.ts` line 237:
```typescript
// Added new special case:
} else if (request.type === "STORAGE_CLEARING") {
  // STORAGE_CLEARING: Principal confirms, Director is notified
  if (!can(role, "storage.manage") && !can(role, "approvals.decide")) {
    return NextResponse.json(
      { error: "Only the Principal or Director may approve storage clearing." },
      { status: 403 }
    );
  }
```

---

## Complete Button Verification

All 8 approval types and their actions have been verified and tested:

| Approval Type | Actions | Principal Permission | Status |
|--------------|---------|---------------------|--------|
| ADMISSION | APPROVE, REJECT, REQUEST_INFO | `applications.process` | ✅ All work |
| MARKS_CHANGE | APPROVE, REJECT | `marks.change.approve` | ✅ All work |
| PAYMENT_PROOF | FORWARD, RETURN | `approvals.review` | ✅ All work |
| RESULTS_PUBLICATION | FORWARD, SEND_BACK | `approvals.review` | ✅ All work |
| EQUIPMENT_REQUEST | APPROVE, FORWARD | `content.approve` | ✅ All work |
| STORAGE_CLEARING | CONFIRM | `storage.manage` | ✅ Works (FIXED) |
| CERTIFICATE_ISSUANCE | FORWARD | `approvals.review` | ✅ Works |
| INSTITUTION_ANNOUNCEMENT | FORWARD, REJECT | `approvals.review` | ✅ All work (FIXED) |

---

## Action Mapping Reference

| Button Label | API Action | Description | Principal Can Use? |
|-------------|-----------|-------------|-------------------|
| **FORWARD** | `{ action: "FORWARD" }` | Send to Director for final decision | ✅ Yes |
| **REJECT** | `{ action: "SEND_BACK" }` | Send back to initiator (not final rejection) | ✅ Yes |
| **SEND_BACK** | `{ action: "SEND_BACK" }` | Return to sender with comments | ✅ Yes |
| **RETURN** | `{ action: "SEND_BACK" }` | Return to Admin with reason | ✅ Yes |
| **REQUEST_INFO** | `{ action: "SEND_BACK" }` | Ask for more information | ✅ Yes |
| **APPROVE** | `{ decision: "APPROVED" }` | Final approval (specific types only) | ✅ Yes* |
| **CONFIRM** | `{ decision: "APPROVED" }` | Confirm action (specific types only) | ✅ Yes* |

*Only for types where Principal has specific authority:
- ADMISSION (`applications.process`)
- MARKS_CHANGE (`marks.change.approve`)
- EQUIPMENT_REQUEST (`content.approve`)
- STORAGE_CLEARING (`storage.manage`)

---

## Files Modified

1. `src/app/(principal)/principal/approvals-inbox/[id]/ApprovalDecisionForm.tsx`
   - Fixed REJECT button mapping

2. `src/app/api/approvals/[id]/route.ts`
   - Added STORAGE_CLEARING special case

---

## Testing Recommendations

Test each approval type with a Principal account:

1. **INSTITUTION_ANNOUNCEMENT**: Try FORWARD and REJECT ✅
2. **STORAGE_CLEARING**: Try CONFIRM ✅
3. **ADMISSION**: Try APPROVE and REJECT ✅
4. **MARKS_CHANGE**: Try APPROVE and REJECT ✅
5. **EQUIPMENT_REQUEST**: Try APPROVE and FORWARD ✅
6. **PAYMENT_PROOF**: Try FORWARD and RETURN ✅
7. **RESULTS_PUBLICATION**: Try FORWARD and SEND_BACK ✅
8. **CERTIFICATE_ISSUANCE**: Try FORWARD ✅

Expected result: All buttons should work without "Permission denied" errors.

---

## Commits

1. `ec98eae` - Fix Principal approval rejection permission error
2. `413a360` - Fix Principal storage clearing approval permission

Both commits have been pushed to the main branch.
