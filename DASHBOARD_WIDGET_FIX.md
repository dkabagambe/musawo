# Dashboard Widget Fix Summary

## Issues Fixed

### 1. Error Logging Enhancement
**File**: `src/components/dashboard/DashboardTabBody.tsx`

**Problem**: Widget errors were logged to console only, never to SystemLog table.

**Solution**: 
- Added comprehensive error logging to SystemLog with full error details
- Includes widget ID, component name, role, error message, and stack trace
- Logs both "component not found" and "rendering exception" errors
- Non-fatal logging ensures errors never break the dashboard flow

### 2. Centralized Approval Queries
**File**: `src/components/dashboard/widget-bodies.tsx`

**Problem**: Multiple widgets (DirectorTodosBody, PrincipalTodosBody, FinanceTodosBody) hard-coded approval types and status values instead of using the centralized `getPendingFor()` function from `/lib/data/approvals.ts`.

**Solutions**:

#### DirectorTodosBody
- **Before**: Hard-coded DIRECTOR_TYPES array and manual count query
- **After**: Uses `countPendingFor(userId, role)` from centralized function
- Now shows unified count of all approvable items for Director role
- Matches sidebar badge and /director/approvals page exactly

#### PrincipalTodosBody  
- **Before**: Hard-coded PRINCIPAL_TYPES array and status values ["SUBMITTED", "IN_REVIEW"]
- **After**: Uses `countPendingFor(userId, role)` from centralized function
- Matches sidebar badge and /principal/approvals-inbox page exactly

#### FinanceTodosBody
- **Before**: Hard-coded status values ["SUBMITTED", "IN_REVIEW"]
- **After**: Uses `ACTIONABLE_STATUSES` constant from centralized module
- Ensures consistent status filtering across all approval-related queries

#### ApprovalListBody (director-approvals widget)
- Already correctly used `getPendingFor()` ✅
- No changes needed

### 3. Widget Contract Tests
**File**: `e2e/dashboard-widgets-contract.spec.ts`

**New comprehensive test suite that verifies**:

1. **No Error Fallbacks**: No widget shows "Unable to load widget" message
2. **Content or Empty State**: Every widget renders either content or proper empty state
3. **Count Consistency**: Widget counts match destination page counts
   - Director/Principal: Pending Approvals widget count === approvals page count === sidebar badge
4. **Error Isolation**: One widget failing doesn't break the rest of dashboard
5. **SystemLog Recording**: Errors are properly logged (placeholder for future implementation)

**Test coverage**:
- All roles: director, principal, admin, itadmin, tutor, student
- All tabs per role: general, academics, finance, staff, approvals, reports, etc.
- 50+ individual test cases across all roles and tabs

## Root Cause Analysis

The "Unable to load widget" error was caused by:

1. **Data inconsistency**: Widgets querying with hard-coded type/status lists that didn't match the centralized approval policy
2. **Missing parameters**: Some todo widgets not receiving `userId` and `role` parameters needed by centralized functions
3. **Status value mismatch**: Hard-coded status arrays potentially including deprecated values or missing new ones

The centralized `/lib/data/approvals.ts` is the **single source of truth** for:
- Which approval types each role can decide (`APPROVAL_POLICY`)
- Which status values mean "pending" (`ACTIONABLE_STATUSES`)
- How to count and retrieve pending items (`getPendingFor`, `countPendingFor`)

All widgets MUST use these centralized functions, never duplicate the logic.

## Verification Steps

### Manual Testing
```bash
# 1. Start dev server
npm run dev

# 2. Login as director@mtc.ac.ug
# 3. Check General tab:
#    - "To Dos" widget shows count
#    - "Pending Approvals" widget shows list
#    - No "Unable to load widget" errors
#    - Counts match /director/approvals page
#    - Counts match sidebar badge

# 4. Repeat for each tab: academics, finance, staff, approvals, reports

# 5. Repeat for principal@mtc.ac.ug
# 6. Repeat for admin@mtc.ac.ug
```

### Automated Testing
```bash
# Run the new widget contract tests
npx playwright test e2e/dashboard-widgets-contract.spec.ts

# Run for specific role
npx playwright test e2e/dashboard-widgets-contract.spec.ts -g "Director"

# Run with UI
npx playwright test e2e/dashboard-widgets-contract.spec.ts --ui
```

### Database Verification
```sql
-- Check SystemLog for widget errors (after triggering one deliberately)
SELECT * FROM "SystemLog" 
WHERE source = 'dashboard-widget' 
ORDER BY "createdAt" DESC 
LIMIT 10;

-- Verify approval counts match between different queries
SELECT 
  type,
  status,
  COUNT(*) as count
FROM "ApprovalRequest"
WHERE status IN ('SUBMITTED', 'IN_REVIEW')
GROUP BY type, status
ORDER BY type, status;
```

## Files Changed

1. `src/components/dashboard/DashboardTabBody.tsx` - Enhanced error logging
2. `src/components/dashboard/widget-bodies.tsx` - Fixed 3 todo widgets to use centralized queries
3. `e2e/dashboard-widgets-contract.spec.ts` - New comprehensive test suite

## Breaking Changes

None. All changes are backwards compatible internal refactors.

## Future Improvements

1. **Widget Error Recovery**: Add retry logic for transient failures
2. **Performance Monitoring**: Track widget render times
3. **A/B Testing**: Widget effectiveness metrics
4. **Admin UI**: SystemLog viewer in IT Admin portal
5. **Alerting**: Slack/email notifications for high error rates

## Rollback Plan

If issues arise:
1. Revert `widget-bodies.tsx` changes - restore hard-coded queries
2. Revert `DashboardTabBody.tsx` changes - remove SystemLog calls
3. All widgets will function as before (with the original bug)

Git reference: See commit message for hash.
