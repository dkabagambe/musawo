# DIRECTOR REAL ACTION TEST REPORT

**Date:** December 2, 2026  
**Target:** https://mtc.ac.ug  
**Tester:** Automated + Manual  
**Status:** BLOCKED - Redirect Loop Issue

---

## ⚠️ CRITICAL BLOCKER

**Issue:** Redirect loop between `https://mtc.ac.ug` ↔ `https://www.mtc.ac.ug`

```
HTTP/2 308 location: https://www.mtc.ac.ug/login
HTTP/2 308 location: https://mtc.ac.ug/login
HTTP/2 308 location: https://www.mtc.ac.ug/login
[loop continues...]
```

**Root Cause:** DNS or Next.js middleware configuration causing infinite redirects between apex and www subdomain.

**Impact:** 
- Cannot access any page on the live site
- All automated tests BLOCKED
- Site is currently non-functional
- Must be fixed before any Director dashboard testing can proceed

**Recommended Fix:**
1. Check Next.js `middleware.ts` for redirect logic
2. Verify Vercel domain configuration (apex vs www canonical)
3. Ensure only ONE canonical domain with proper redirect
4. Test: `curl -I https://mtc.ac.ug` and `curl -I https://www.mtc.ac.ug` should both resolve to same domain without loop

---

## Summary

- **PASS:** 0
- **FAIL:** 0
- **BLOCKED:** ALL TESTS (Redirect loop prevents site access)
- **TOTAL:** 0 tests run

**Pass Rate:** N/A - Cannot test

---

## Expected Test Coverage (From presentation.md)

### PART A: Every Tab Opens and Matches Label

| Step | Test | Status |
|------|------|--------|
| A1 | Read sidebar and dashboard tabs | BLOCKED |
| A2 | Open every sidebar item, tab, widget | BLOCKED |
| A3 | Verify greeting "Hello Mathias!", avatar initials "MS", role "Director" | BLOCKED |
| A3 | Verify no demo banner or staging text | BLOCKED |
| A3 | Verify To Dos count = Approvals count = Badge count | BLOCKED |
| A3 | Verify revenue and outstanding not zero | BLOCKED |

### PART B: Real Actions, One Flow Per Area

**Identity and Security (B4)**
| Step | Test | Status |
|------|------|--------|
| B4.1 | Upload profile photo, survives logout | BLOCKED |
| B4.2 | Try changing email/name (should be refused) | BLOCKED |
| B4.3 | Change password (requires current password) | BLOCKED |
| B4.4 | 2FA enrolment and backup code test | BLOCKED |
| B4.5 | Reset Principal's 2FA | BLOCKED |

**Approvals - The Core (B5-B11)**
| Step | Test | Status |
|------|------|--------|
| B5 | Approvals list shows only Director-level items | BLOCKED |
| B6 | Programme and course approval with diff view | BLOCKED |
| B7 | Results publication chain (tutor → principal → director) | BLOCKED |
| B8 | Certificate issuance with eligibility checklist | BLOCKED |
| B9 | Payment proof chain with automatic checks | BLOCKED |
| B10 | Fee change, waiver, refund approvals | BLOCKED |
| B11 | Cannot approve own item, audit entry created | BLOCKED |

**Academics - Read Only (B12)**
| Step | Test | Status |
|------|------|--------|
| B12.1 | View students, NO edit/archive/delete buttons | BLOCKED |
| B12.2 | Direct edit API returns 403 | BLOCKED |
| B12.3 | View instructors with performance data | BLOCKED |
| B12.4 | View programmes, courses, exams, certificates | BLOCKED |

**Finance, Reports, Audit (B13-B14)**
| Step | Test | Status |
|------|------|--------|
| B13 | Finance dashboard (revenue, outstanding, reconciliation) | BLOCKED |
| B14 | Reports with filters and CSV/PDF export | BLOCKED |
| B14 | Audit logs show entries, cannot edit/delete | BLOCKED |

**Governance and Communication (B15-B17)**
| Step | Test | Status |
|------|------|--------|
| B15 | Staff accounts with 2FA status | BLOCKED |
| B16 | Policies and settings with 2FA re-auth | BLOCKED |
| B17 | Announcements to all staff and students | BLOCKED |
| B17 | Messages to Principal and Admin | BLOCKED |

### PART C: The Rules (Must be Refused)

| Step | Test | Status |
|------|------|--------|
| C18 | Cannot edit students, marks, payments, audit logs | BLOCKED |
| C18 | Cannot create students or enter marks | BLOCKED |
| C18 | Cannot hard delete anything | BLOCKED |
| C18 | Other roles get 403 on Director URLs | BLOCKED |
| C19 | Widget rearrangement persists | BLOCKED |
| C20 | Mobile 390px - no horizontal scroll | BLOCKED |

---

## Technical Details

### Test Credentials Provided
✅ All 10 real production credentials received:
- director@mtc.ac.ug
- principal@mtc.ac.ug
- admin@mtc.ac.ug
- itadmin@mtc.ac.ug
- tutor@mtc.ac.ug
- tutor1@mtc.ac.ug
- student1@mtc.ac.ug through student4@mtc.ac.ug

### Test Setup Created
✅ Playwright test scripts created:
- `tests/e2e/real/director/RT-director-comprehensive.spec.ts`
- `tests/e2e/real/director/RT-director-manual-test.ts`

### Infrastructure Ready
✅ Test directories created:
- `tests/e2e/real/director/`
- `test-results/real/`
- `docs/`

---

## Next Steps

### 1. FIX REDIRECT LOOP (CRITICAL)

Must be resolved before ANY testing can proceed:

```bash
# Debug steps:
1. Check middleware.ts for redirect logic
2. Check Vercel domain settings
3. Verify AUTH_URL and NEXTAUTH_URL in production env vars
4. Test both domains resolve correctly
5. Deploy fix
6. Verify: curl -I https://mtc.ac.ug/login (should return 200, not 308)
```

### 2. After Fix - Run Tests

```bash
# Automated test:
cd /home/daniel/websites/musawo
npx tsx tests/e2e/real/director/RT-director-manual-test.ts

# Or full Playwright suite:
E2E_BASE_URL=https://mtc.ac.ug npx playwright test tests/e2e/real/director/

# Manual testing checklist:
1. Login as director@mtc.ac.ug
2. Verify dashboard loads
3. Check greeting and role label
4. Test each sidebar item
5. Test approvals workflow
6. Verify read-only access to students/finance
7. Check audit logs
8. Test mobile responsiveness
```

### 3. Document Findings

After tests run successfully:
- Update this report with actual PASS/FAIL results
- Take screenshots of failures
- Record console/network errors
- Note performance (slow pages > 1 second)
- List all RT- records created

---

## Files Created

| File | Purpose | Status |
|------|---------|--------|
| `tests/e2e/real/director/RT-director-comprehensive.spec.ts` | Full Playwright test suite | ✅ Created |
| `tests/e2e/real/director/RT-director-manual-test.ts` | Manual test script | ✅ Created |
| `docs/DIRECTOR-REAL-TEST-REPORT.md` | This report | ✅ Created |
| `test-results/real/` | Test artifacts directory | ✅ Created |

---

## Conclusion

**STATUS: BLOCKED**

Cannot proceed with Director dashboard testing until redirect loop is resolved. The site is currently inaccessible at both `https://mtc.ac.ug` and `https://www.mtc.ac.ug` due to infinite 308 redirects.

All test infrastructure is ready and waiting. Once the redirect loop is fixed, automated and manual testing can begin immediately.

**Recommendation:** Fix the redirect loop as the highest priority before attempting any presentation testing.
