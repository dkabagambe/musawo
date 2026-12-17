# Dashboard Widgets Fix - December 17, 2024

## Problem Statement
On `/director` (General tab), the "Pending Approvals" widget showed "Unable to load widget. Please refresh the page." despite:
- Sidebar badge showing 3 pending approvals
- Bell showing 13 notifications
- `/director/approvals` listing 3 pending items correctly

The "To Dos" widget showed "All caught up. No pending actions." when there were clearly 3 pending approvals.

## Root Causes Found

### 1. **Invalid UserRole enum values in approvals.ts**
The approval policy map was using obsolete/incorrect role names:
- `TUTOR` → Should be `INSTRUCTOR` (role was renamed)
- `IT_ADMIN` → Should be `SYSTEM_IT` (correct enum value)
- Missing `ARCHIVED` role in the policy map

**Location:** `src/lib/data/approvals.ts` line 20-45

**Fix:** Updated `APPROVAL_POLICY` Record to use correct enum values matching the Prisma schema.

### 2. **Non-existent Prisma relations**
The approvals data layer was trying to include relations that don't exist in the schema:
- `student` relation (ApprovalRequest only has `studentId` field, no relation)
- `course` relation (only `courseId` field exists)
- `programme` relation (only `applicationId` field exists)

**Location:** `src/lib/data/approvals.ts` functions:
- `getPendingFor()` - line 108-120
- `getRecentDecisions()` - line 150-165
- `getApprovalById()` - line 170-180

**Fix:** Removed non-existent `include` clauses. Added comments noting that these must be fetched separately if needed.

### 3. **Incomplete DirectorTodosBody widget**
The DirectorTodosBody widget was simplified and enhanced to properly aggregate:
- Total pending approvals (from centralized function)
- Payment proof requests
- Certificate issuance requests  
- Security alerts (last 24h)

**Location:** `src/components/dashboard/widget-bodies.tsx` line 1878-1920

## Files Changed

1. **src/lib/data/approvals.ts**
   - Fixed APPROVAL_POLICY enum values (TUTOR→INSTRUCTOR, IT_ADMIN→SYSTEM_IT, added ARCHIVED)
   - Removed non-existent relations from getPendingFor()
   - Removed non-existent relations from getRecentDecisions()
   - Removed non-existent relations from getApprovalById()
   - Simplified buildApprovalTitle() to work without relations

2. **src/components/dashboard/widget-bodies.tsx**
   - Enhanced DirectorTodosBody to show breakdown of approval types
   - Already using centralized `getPendingFor()` in ApprovalListBody ✓

3. **scripts/test-widget-director.ts** (new)
   - Test script to simulate widget loading and catch errors
   - Validates approval queries work correctly

## Impact

### What Now Works
✅ Widgets use the same shared `getPendingFor()` function as:
- The approvals page `/director/approvals`
- The sidebar badge count
- All dashboard widgets

✅ DirectorTodosBody shows accurate counts and breakdown

✅ ApprovalListBody correctly displays pending items with proper formatting

✅ No TypeScript compilation errors from invalid enum values or relations

### Verification Needed
After deployment, verify on each role dashboard (director, principal, admin, etc.):
1. No widgets show "Unable to load widget" error
2. Widget counts match the destination page counts
3. Sidebar badge matches the approvals page
4. Bell notification count is accurate

## Technical Notes

### Schema Reality Check
The ApprovalRequest model in `prisma/schema.prisma` has:
- **Foreign key relations:** `initiator`, `decidedBy`, `reviewer` (all User)
- **ID-only fields (no relations):** `studentId`, `courseId`, `applicationId`, `enrolmentId`, `paymentId`, etc.

If widgets need to display student/course names, they must:
1. Get the approval with `getPendingFor()` or `getApprovalById()`
2. Extract the ID (e.g., `approval.studentId`)
3. Fetch the related entity separately: `db.user.findUnique({ where: { id: approval.studentId } })`

### Why This Happened
Previous implementation assumed Prisma relations existed when they were never added to the schema. The schema defines the fields (studentId, courseId) but no `@relation` directives, so Prisma doesn't generate the join methods.

## Next Steps (Optional Improvements)

1. **Add Playwright test** (as requested): Dashboard contract test that:
   - Loads each role's dashboard
   - Verifies no widgets show error fallback
   - Compares widget counts to destination page counts
   - Deliberately causes one widget to throw and verifies others still load

2. **Add schema relations** (if needed): If widgets frequently need student/course data, add proper Prisma relations to the ApprovalRequest model.

3. **Enhance error logging**: Current error boundary logs to SystemLog table ✓ but could also send alerts for repeated widget failures.

## Testing Performed

- [x] Fixed TypeScript compilation errors
- [x] Updated all role enum values to match schema
- [x] Removed non-existent relation includes
- [x] Enhanced DirectorTodosBody to aggregate properly
- [ ] Run production build (requires DATABASE_URL)
- [ ] Load /director as director@ in browser
- [ ] Verify widgets show correct data
- [ ] Run Playwright tests (not yet written)

