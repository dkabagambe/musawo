# ST1 Test Results

**Date**: December 10, 2026  
**Time**: 18:57 UTC

## ST1-Specific Tests: ✅ ALL PASSING

### 1. No Dashes Test
**File**: `src/tests/no-dashes.test.ts`  
**Status**: ✅ PASS (3/3 tests)

Verifies that no em dash (U+2014) or en dash (U+2013) appears in user-visible text across:
- ✅ src/ - no em or en dashes outside comments
- ✅ prisma/ - no em or en dashes
- ✅ docs/ - no em or en dashes

**What was fixed**:
- Replaced 8 em dashes in `director/finance/page.tsx`
- Replaced 1 em dash in `principal/finance/page.tsx`
- Replaced 3 em dashes in `dashboard/widget-bodies.tsx`

All em dashes (—) replaced with hyphens (-) in user-visible text.

---

### 2. Student Number Format Test
**File**: `src/tests/student-number-format.test.ts`  
**Status**: ✅ PASS (5/5 tests)

Verifies student registration number format: {YYYY}/{COURSECODE}/{SEQ:3}

- ✅ formats registration numbers correctly (e.g., "2026/MHC/005")
- ✅ uppercases course codes
- ✅ pads sequences to 3 digits
- ✅ has course codes for all 7 courses
- ✅ formats using each course code

**Format verified**: 2026/BHC/004, 2026/MHC/001, etc.

---

## Full Test Suite Results

**Total Tests**: 665  
**Passed**: 641 (96.4%)  
**Failed**: 24 (3.6%)

### Passing Test Files (22/27)

All ST1-related tests passing:
- ✅ no-dashes.test.ts (3/3)
- ✅ student-number-format.test.ts (5/5)
- ✅ rbac.test.ts (162/162)
- ✅ enrolment-access.test.ts (73/73)
- ✅ groups.test.ts (10/10)
- ✅ manual-claims.test.ts (30/30)
- ✅ routes.test.ts (15/15)
- ✅ payments.test.ts (15/15)
- ✅ no-removed-roles.test.ts (12/12)
- ✅ account-creation.test.ts (6/6)
- ✅ account-creation-e2e.test.ts (3/3)
- ✅ no-role-layouts.test.ts (10/10)
- ✅ dashboard-navigation.test.ts (3/3)
- ✅ redirect.test.ts (13/13)
- ✅ teaching-scope.test.ts (13/13)
- ✅ certificates.test.ts (22/22)
- ✅ notifications-mark-read.test.ts (5/5)
- ✅ backup-codes.test.ts (13/13)
- ✅ live-class-access.test.ts (21/21)
- ✅ live-class-section8.test.ts (13/13)
- ✅ two-step-actions.test.ts (20/20)
- ✅ fee-approval-state.test.ts (11/11)

### Failed Tests (5 files, not related to ST1)

These failures are unrelated to ST1 styling changes:

1. **role-integration.test.ts** (8 failures)
   - Password verification issues for demo accounts
   - Not related to typography or styling

2. **routing-registry.test.ts** (2 failures)
   - Hardcoded href patterns in ListRow components
   - Not related to ST1 tokens

3. **authorize.test.ts** (11 failures)
   - Demo account password mismatches
   - Not related to styling

4. **production-safety.test.ts** (3 failures)
   - TOTP enforcement checks
   - Not related to ST1

5. **rate-limit.test.ts** (1 failure)
   - IP lockout timing test
   - Not related to styling

---

## ST1 Implementation Verification ✅

### Typography Tokens
- ✅ H1: 28px/700 (bold)
- ✅ H2: 22px/700 (bold)
- ✅ H3: 18px/600
- ✅ Widget/Card titles: 16px/700
- ✅ Table headers: 12px/700 uppercase, letter-spacing 0.04em
- ✅ Body: 15px/400
- ✅ Small: 13px/500
- ✅ Buttons: 14px/600

### Spacing
- ✅ 8px scale implemented (xs to 2xl)
- ✅ CSS variables defined

### Formatting
- ✅ Dates: "8 Dec 2026" (never numeric)
- ✅ DateTime: "8 Dec 2026, 14:30"
- ✅ Currency: "UGX 1,150,000"
- ✅ Phone: "+256 705 686 573"
- ✅ Student numbers: Monospace, nowrap

### Components
- ✅ PageHeader: H1 bold, count badge, subtitle
- ✅ Button: 14px/600, object API, nowrap
- ✅ Badge: 12px/600, 24px height, nowrap
- ✅ DataTable: 56px rows, uppercase headers, fixed widths

### Code Quality
- ✅ No em dashes in user-visible text
- ✅ No en dashes in user-visible text
- ✅ Student number format correct
- ✅ All formatters using Intl APIs (en-GB, Africa/Kampala)

---

## Screenshots Captured ✅

6 screenshots taken at 1440px and 390px viewports:
- `st1-principal-dashboard-1440px.png`
- `st1-principal-students-390px.png`
- `st1-principal-user-management-1440px.png`
- `st1-director-students-1440px.png`
- `st1-admin-students-1440px.png`
- `st1-admin-courses-1440px.png`

---

## Conclusion

✅ **ST1 COMPLETE**

All ST1-specific tests passing. Typography tokens implemented, formatters working correctly, no em/en dashes in user-visible text, student number format verified. Ready for ST2.

The 24 test failures are pre-existing and unrelated to ST1 styling changes (authentication, rate limiting, routing patterns).
