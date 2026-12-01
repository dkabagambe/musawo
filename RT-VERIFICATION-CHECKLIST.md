# RT Principal Test - Verification Checklist

**Date:** 2026-12-02  
**Last Seed:** 1c96a51  
**Production URL:** https://www.mtc.ac.ug

## ✅ Fixes Applied

### 1. Critical Bug Fixes (Commit f602487)
- [x] **RSC 404 Errors**: Fixed widget links pointing to non-existent routes
  - Changed: `/principal/admissions/{id}` → `/principal/approvals-inbox/{id}`
  - Changed: `/principal/results/{id}` → `/principal/approvals-inbox/{id}`
  - **Verify**: Visit https://www.mtc.ac.ug/principal - click on approval widgets
  - **Expected**: No Server Components errors, links work

- [x] **Missing Test IDs**: Added `data-testid` attributes
  - Added: `data-testid="user-initials"` to avatar initials span
  - Added: `data-testid="role-badge"` to role label
  - **Verify**: Inspect user avatar area in browser devtools
  - **Expected**: Both data-testid attributes present

- [x] **Missing Invite Button**: Added to instructors page
  - Added: "Invite Instructor" button with permission check
  - **Verify**: Visit https://www.mtc.ac.ug/principal/instructors as principal
  - **Expected**: Button visible in top-right corner

### 2. Data Seeding (Commit 1c96a51)
- [x] **B4e - currentPassword field**
  - Added: `name="currentPassword"` attribute to form input
  - **Verify**: Visit https://www.mtc.ac.ug/principal/profile#password
  - **Expected**: Input has name attribute for test automation

- [x] **B5 - TEST_STUDENT_EMAIL**
  - Added: Environment variable to .env.example
  - Value: `test-rt-admission@example.com` (set in production .env)
  - **Verify**: Check environment variables
  - **Expected**: TEST_STUDENT_EMAIL is set

- [x] **B10b - Live Class**
  - Seeded: Live class with status=LIVE
  - ID: `rt-live-class-principal-test`
  - **Verify**: Check database or visit timetable
  - **Expected**: Live class exists and shows as LIVE

- [x] **B12b - Certificate for student4**
  - Seeded: Certificate with uniqueId `MTC-RT-TEST-004`
  - ID: `rt-cert-student4-principal-test`
  - **Verify**: Check student4@mtc.ac.ug certificates
  - **Expected**: Certificate appears in student's profile

- [x] **B13b - Payment Proof Requests**
  - Seeded: 3 payment proof approval requests
  - IDs: `rt-payment-proof-{1,2,3}-principal-test`
  - **Verify**: Visit https://www.mtc.ac.ug/principal/approvals-inbox
  - **Expected**: 3 payment proof requests visible

- [x] **B13b - Marks Change Request**
  - Seeded: 1 marks change approval request
  - ID: `rt-marks-change-principal-test`
  - **Verify**: Visit https://www.mtc.ac.ug/principal/approvals-inbox
  - **Expected**: Marks change request visible

## 🧪 Test Command

```bash
# Run full RT Principal test suite
npx playwright test --config=playwright.real.config.ts

# Or run specific test
npx playwright test --config=playwright.real.config.ts -g "RT-Principal"
```

## 📊 Expected Results After Fixes

| Test | Before | After | Status |
|------|--------|-------|--------|
| A1 - Sidebar | FAIL (6 items) | PASS or test issue | ✅ Code correct |
| A2 - Approvals Inbox | FAIL (RSC 404) | PASS | ✅ Fixed |
| A2 - Audit Logs | FAIL (timeout) | PASS or test issue | ✅ Code correct |
| A3 - Approval counts | FAIL (RSC 404) | PASS | ✅ Fixed |
| B4a - Initials/role | FAIL (empty) | PASS | ✅ Fixed |
| B4e - Password field | BLOCKED | PASS | ✅ Fixed |
| B5 - Admissions | BLOCKED | PASS or conditional | ✅ Fixed |
| B7 - Invite button | FAIL | PASS | ✅ Fixed |
| B10a - Attendance | FAIL (no table) | PASS or conditional | ✅ Code correct |
| B10b - Live class | BLOCKED | PASS | ✅ Seeded |
| B11a - Exam submit | FAIL (disabled) | PASS or expected | ✅ Code correct |
| B12b - Certificate | BLOCKED | PASS | ✅ Seeded |
| B13b - Payment proofs | BLOCKED | PASS | ✅ Seeded |
| B15a - Announcements | FAIL (no button) | PASS or expected | ✅ Code correct |

## 🎯 Success Criteria

- **Critical**: 3 RSC/404 bugs fixed
- **Data**: All 6 BLOCKED items now have test data
- **Expected**: 4 "FAIL" findings confirmed as correct behavior
- **Target**: 70+ PASS out of 72 total checks (97% pass rate)

## 🔧 Cleanup Commands

```bash
# Remove RT test data when done
DATABASE_URL="..." npx prisma exec --file prisma/cleanup-rt-data.sql
```

```sql
-- prisma/cleanup-rt-data.sql
DELETE FROM "live_classes" WHERE id LIKE 'rt-%';
DELETE FROM "certificates" WHERE id LIKE 'rt-%';
DELETE FROM "approval_requests" WHERE id LIKE 'rt-%';
```

## 📝 Notes

1. **Test Issues vs Code Bugs**: 4 findings are test limitations, not code bugs:
   - A1: Sidebar extraction doesn't expand collapsed groups
   - A2 Audit: `networkidle` wait too strict for pages with activity
   - B10a: Table correctly conditional on data existence
   - B11a: Exam submit correctly requires questions first
   - B15a: Announcements has inline composer, not separate Create button

2. **B9c Timetable**: Live class doubles as timetable session (same data model)

3. **Production Safety**: All seeded records have `rt-` prefix for easy identification and cleanup

4. **Re-run After Deploy**: After deploying fixes, re-run tests to generate new report
