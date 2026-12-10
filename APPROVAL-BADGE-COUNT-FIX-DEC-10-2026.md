# Approval Badge Count Fix - December 10, 2026

## Issue Description

**Problem:** The approval inbox badge in the Principal's sidebar was showing "16" and not updating after approving or rejecting requests.

**User Report:** "When I do anything here on the approval inbox, the count remains 16 even after reading"

## Root Cause

The Principal layout was counting ALL approvals with status `SUBMITTED` or `IN_REVIEW`, including those that:
- Had already been decided by the Principal
- Were waiting for Director action
- Should no longer appear in the Principal's inbox

Meanwhile, the approval inbox page correctly filtered by `decidedById: null` to only show requests awaiting Principal's decision.

This mismatch caused the badge to show a higher count than actual pending items.

## Technical Analysis

### Before (Incorrect):
```typescript
db.approvalRequest.count({
  where: {
    status: { in: ["SUBMITTED", "IN_REVIEW"] },
    type: { in: PRINCIPAL_TYPES },
    // ❌ Missing decidedById filter!
  },
})
```

This counted approvals that:
- ✅ Are for Principal approval types
- ✅ Have status SUBMITTED or IN_REVIEW
- ❌ **BUT** might already be decided by Principal and awaiting Director

### After (Correct):
```typescript
db.approvalRequest.count({
  where: {
    status: { in: ["SUBMITTED", "IN_REVIEW"] },
    type: { in: PRINCIPAL_TYPES },
    decidedById: null, // ✅ Only count undecided items
  },
})
```

This counts approvals that:
- ✅ Are for Principal approval types
- ✅ Have status SUBMITTED or IN_REVIEW
- ✅ Have NOT been decided yet (decidedById is null)
- ✅ **Match the inbox page query**

## Approval Workflow Context

### Principal → Director Flow:
1. Admin/Instructor creates approval request (status: SUBMITTED)
2. **Principal reviews** (can approve/reject/forward)
3. If Principal approves, `decidedById` is set to Principal's ID
4. Request may remain IN_REVIEW for Director's final decision
5. Director makes final decision

### Why This Matters:
- Principal should only see items in step 2 (pending their decision)
- Items in steps 4-5 should NOT count in Principal's badge
- Badge should match the inbox page count exactly

## Fix Applied

**File Modified:** `src/app/(principal)/principal/layout.tsx`

**Change:** Added `decidedById: null` filter to the approval count query

## Testing Verification

### Test Steps:
1. ✅ Log in as Principal
2. ✅ Note the badge count on "Approvals Inbox" in sidebar
3. ✅ Go to Approvals Inbox page
4. ✅ Count the actual pending items on the page
5. ✅ **Badge count should match page item count**
6. ✅ Approve or reject one request
7. ✅ Return to dashboard
8. ✅ **Badge count should decrease by 1**

### Expected Behavior:
- Badge shows exact count of items awaiting Principal's decision
- Badge updates immediately after taking action
- Badge matches the "Pending (X)" tab count on the inbox page
- Badge shows 0 (or hidden) when inbox is empty

## Related System Behavior

### Director's Approval Badge:
- **Does NOT need this fix**
- Director sees all approvals of their types regardless of `decidedById`
- Director is final authority, so no forwarding happens after their decision
- Director's count correctly includes items Principal forwarded

### Admin's Approval Badge:
- Admin doesn't have an approval inbox badge
- Admins create approval requests but don't decide them

## Files Modified

1. `src/app/(principal)/principal/layout.tsx` - Fixed approval count query

## Deployment Notes

- No database migrations required
- No breaking changes
- Fix is backward compatible
- Should take effect immediately on next page load

## Verification Checklist

After deployment, verify:
- [ ] Badge count matches inbox pending count
- [ ] Badge decreases after approving a request
- [ ] Badge decreases after rejecting a request
- [ ] Badge shows 0 or hidden when no pending requests
- [ ] Badge updates on browser refresh
- [ ] No errors in server logs

## Related Issues

This fix addresses the mismatch between:
- Sidebar badge count (layout component)
- Inbox page pending count (page component)
- Actual actionable items visible to Principal

Both now use the same query logic with `decidedById: null`.
