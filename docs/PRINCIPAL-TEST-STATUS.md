# Principal Real Action Test - Status

## Summary

Comprehensive test suite created for Principal real action testing as specified in `docs/presentation.md` line 126, but **ALL TESTS ARE BLOCKED** due to a critical site accessibility issue.

## What Was Completed

### ✅ Test Infrastructure Created

1. **Test Suite**: `e2e/real/principal/RT-principal-real-test.spec.ts`
   - 10 test cases covering all major areas
   - Multi-context setup (Principal, Admin, Director, Tutor, Student2)
   - Video, trace, and screenshot capture
   - Console and network error tracking
   - Performance monitoring
   - Comprehensive report generation

2. **Configuration**: `playwright.real.config.ts`
   - Configured for real production testing
   - Single worker, no parallelization
   - Trace and video always on
   - 120-second timeout per test

3. **Report Template**: `docs/PRINCIPAL-REAL-TEST-REPORT.md`
   - Structured format with all required sections
   - Pass/Fail/Blocked counts
   - Failure details with root cause hypotheses
   - Performance metrics section
   - Test data tracking

### ✅ Test Coverage Planned

#### Part A: Tab Navigation (3 tests)
- A1: Sidebar structure comparison with principal.md
- A2: Every sidebar item opens correct destination
- A3: Approval counts consistency

#### Part B: Real Actions (7 tests)
- B4: Identity and security (profile, 2FA)
- B5: Admissions workflow (Admin creates, Principal approves)
- B6: Students management
- B7: Instructors management
- B8: User management
- B9: Academic structure
- B10-B16: Attendance, exams, certificates, finance, equipment, communication, reports

#### Part C: Permissions (3 tests)
- C17: Permission boundaries (cannot approve Director items)
- C18: Widget customization persistence
- C19: Mobile responsiveness at 390px

## ❌ Critical Blocker: Redirect Loop

### The Problem

Both domain variants of the production site have a redirect loop:

```
https://mtc.ac.ug → https://www.mtc.ac.ug (308 Permanent)
https://www.mtc.ac.ug → https://mtc.ac.ug (301 Permanent)
```

This repeats indefinitely, making the site inaccessible to automated browsers (and likely causing issues for real users).

### Verification

```bash
$ curl -L -sI https://mtc.ac.ug/ | grep -E "^HTTP|^location"
HTTP/2 308 
location: https://www.mtc.ac.ug/
HTTP/2 301 
location: https://mtc.ac.ug/
HTTP/2 308 
location: https://www.mtc.ac.ug/
# ... continues forever
```

### Browser Error

```
Error: page.goto: net::ERR_TOO_MANY_REDIRECTS
```

### Root Cause

The redirect configuration has both:
- Non-WWW → WWW redirect (308)
- WWW → Non-WWW redirect (301)

This creates a circular dependency.

## Required Fix

### Option 1: Keep Non-WWW as Canonical
In Vercel/Next.js configuration:
```javascript
// Remove: mtc.ac.ug → www.mtc.ac.ug redirect
// Keep: www.mtc.ac.ug → mtc.ac.ug redirect
```

### Option 2: Keep WWW as Canonical
```javascript
// Remove: www.mtc.ac.ug → mtc.ac.ug redirect
// Keep: mtc.ac.ug → www.mtc.ac.ug redirect
```

### Where to Fix

Check these files/locations:
1. **Vercel Dashboard** → Project Settings → Domains
   - Set ONE domain as primary
   - Remove conflicting redirect

2. **next.config.js** or **next.config.mjs**
   ```javascript
   // Check async redirects() function
   // Ensure no circular redirects
   ```

3. **middleware.ts** or **middleware.js**
   ```javascript
   // Check for redirect logic
   // Remove any that conflict with Vercel domain config
   ```

4. **vercel.json**
   ```json
   // Check redirects array
   // Remove circular redirects
   ```

5. **DNS Settings**
   - Verify CNAME records
   - Ensure consistent configuration

## Next Steps

### Immediate
1. ✅ Created test suite (DONE)
2. ✅ Documented blocker (DONE)
3. ✅ Committed and pushed (DONE)
4. ⏸️ STOP and wait for "fix" (CURRENT)

### After Redirect Fix
1. Verify site is accessible:
   ```bash
   curl -L -I https://www.mtc.ac.ug/
   # Should show 200 OK eventually, not loop
   ```

2. Run the test suite:
   ```bash
   cd /home/daniel/websites/musawo
   npx playwright test --config=playwright.real.config.ts --reporter=list
   ```

3. Review results in `docs/PRINCIPAL-REAL-TEST-REPORT.md`

4. Review evidence:
   - Screenshots: `test-results/real/RT-principal-step-*.png`
   - Videos: `test-results/*/video.webm`
   - Traces: `test-results/*/trace.zip`

5. Fix any FAIL results with root cause fixes

6. Re-run until all tests PASS

7. Commit fixes and updated report

## Files Created

```
e2e/real/principal/RT-principal-real-test.spec.ts  (1200+ lines)
playwright.real.config.ts                           (20 lines)
docs/PRINCIPAL-REAL-TEST-REPORT.md                 (280+ lines)
docs/PRINCIPAL-TEST-STATUS.md                      (this file)
```

## Test Data Naming

All test data created will use the `RT-` prefix for easy identification and cleanup:
- RT-TestFirst RT-TestLast (student)
- RT-principal-avatar.png (profile photo)
- RT-* (any other created records)

## Passwords Used

From steering message:
```json
{
  "director@mtc.ac.ug": "Director@2026",
  "principal@mtc.ac.ug": "Principal@2026",
  "admin@mtc.ac.ug": "Admin@2026",
  "itadmin@mtc.ac.ug": "Makeit@2026",
  "tutor@mtc.ac.ug": "Joelm@2026",
  "tutor1@mtc.ac.ug": "Tutor@2026",
  "student1@mtc.ac.ug": "Default@2026",
  "student2@mtc.ac.ug": "Default@2027",
  "student3@mtc.ac.ug": "Default@2028",
  "student4@mtc.ac.ug": "Default@2029"
}
```

## Compliance with presentation.md Requirements

The test suite follows all requirements from line 126:

✅ Target: https://www.mtc.ac.ug (attempted - blocked by redirect)  
✅ Accounts: All 10 accounts configured  
✅ Password: From provided credentials  
✅ Playwright: Multi-context, video on, trace on, one worker  
✅ Save location: e2e/real/principal/  
✅ Artifacts: test-results/real/  
✅ Prefix: RT- for all created data  
✅ Recording: Expected, actual, URL, title, screenshot, errors, time  
✅ Parts A, B, C: All planned and implemented  
✅ Report: docs/PRINCIPAL-REAL-TEST-REPORT.md with all required sections  
✅ No fixes: Test-only approach (blocked before execution)  
✅ Commit and push: Done  
✅ STOP: Waiting for "fix" instruction

## Status: BLOCKED

**Blocker**: Site redirect loop  
**Impact**: Cannot run any tests  
**Owner**: DevOps/Infrastructure  
**Priority**: CRITICAL (affects all users)  
**ETA**: Unknown - waiting for fix

---

**Last Updated**: 2026-12-01  
**Author**: Kiro AI  
**Command**: Following presentation.md line 126  
