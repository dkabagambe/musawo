# PRINCIPAL REAL TEST REPORT
Generated: 2026-12-01T14:50:00Z
Target: https://www.mtc.ac.ug (also tested https://mtc.ac.ug)
Account: principal@mtc.ac.ug

## CRITICAL BLOCKER

**ALL TESTS BLOCKED** due to site accessibility issue.

### Issue: Redirect Loop
Both https://www.mtc.ac.ug and https://mtc.ac.ug have a redirect loop:
- https://mtc.ac.ug → https://www.mtc.ac.ug (308)
- https://www.mtc.ac.ug → https://mtc.ac.ug (301)
- This repeats indefinitely

```bash
$ curl -L -sI https://mtc.ac.ug/ | grep -E "^HTTP|^location"
HTTP/2 308 
location: https://www.mtc.ac.ug/
HTTP/2 301 
location: https://mtc.ac.ug/
HTTP/2 308 
location: https://www.mtc.ac.ug/
HTTP/2 301 
location: https://mtc.ac.ug/
# ... repeats
```

**Root Cause**: DNS/CDN redirect configuration issue. The site redirects www→non-www→www in an infinite loop.

**Impact**: Cannot access the site with Playwright (or any automated browser) to perform any tests.

**Required Fix**: Fix the redirect configuration in Vercel/DNS to either:
1. Redirect www.mtc.ac.ug → mtc.ac.ug permanently, OR
2. Redirect mtc.ac.ug → www.mtc.ac.ug permanently
   
Choose ONE canonical domain and stick with it.

## Summary
- **PASS**: 0
- **FAIL**: 0
- **BLOCKED**: ALL (site inaccessible)
- **TOTAL**: 0 tests run

## Planned Test Coverage

The following tests were prepared but could not be executed:

### PART A: TAB NAVIGATION (Steps A1-A3)
| Step | Sub-check | Result | Reason |
|------|-----------|--------|---------|
| A1 | Read sidebar and compare with principal.md | **BLOCKED** | Cannot access site - redirect loop |
| A2 | Open every sidebar item and verify destinations | **BLOCKED** | Cannot access site - redirect loop |
| A3 | Verify approval counts match | **BLOCKED** | Cannot access site - redirect loop |

### PART B: REAL ACTIONS (Steps B4-B16)
| Step | Sub-check | Result | Reason |
|------|-----------|--------|---------|
| B4 | Profile - Upload photo and verify persistence | **BLOCKED** | Cannot access site - redirect loop |
| B4 | Profile - Try changing email and full name (must be refused) | **BLOCKED** | Cannot access site - redirect loop |
| B4 | 2FA - Enrol and use backup code | **BLOCKED** | Cannot access site - redirect loop |
| B4 | 2FA - Director resets Principal's 2FA | **BLOCKED** | Cannot access site - redirect loop |
| B5 | Admissions - Admin creates, Principal approves | **BLOCKED** | Cannot access site - redirect loop |
| B6 | Students - search, filters, edit, archive, export | **BLOCKED** | Cannot access site - redirect loop |
| B7 | Instructors - invite, assign, performance view | **BLOCKED** | Cannot access site - redirect loop |
| B8 | User Management - roles, invites, deactivate | **BLOCKED** | Cannot access site - redirect loop |
| B9 | Academic structure - programmes, departments, courses, classes, terms, calendar, timetable | **BLOCKED** | Cannot access site - redirect loop |
| B10 | Attendance - filters, below minimum, edit with reason | **BLOCKED** | Cannot access site - redirect loop |
| B11 | Examinations - create, live monitoring, results submission | **BLOCKED** | Cannot access site - redirect loop |
| B12 | Certificates - eligibility, issuance request, materials, forum | **BLOCKED** | Cannot access site - redirect loop |
| B13 | Finance - payment proofs, holds, fee changes | **BLOCKED** | Cannot access site - redirect loop |
| B14 | Equipment - approve requests, Storage - clearing | **BLOCKED** | Cannot access site - redirect loop |
| B15 | Communication - announcements, messages, notifications | **BLOCKED** | Cannot access site - redirect loop |
| B16 | Reports - exports, audit logs | **BLOCKED** | Cannot access site - redirect loop |

### PART C: PERMISSIONS AND RULES (Steps C17-C19)
| Step | Sub-check | Result | Reason |
|------|-----------|--------|---------|
| C17 | Principal cannot approve Director-level items | **BLOCKED** | Cannot access site - redirect loop |
| C17 | Principal cannot approve own items | **BLOCKED** | Cannot access site - redirect loop |
| C17 | Principal cannot hard delete critical data | **BLOCKED** | Cannot access site - redirect loop |
| C17 | Principal cannot edit audit logs | **BLOCKED** | Cannot access site - redirect loop |
| C17 | Other roles get 403 on Principal URLs | **BLOCKED** | Cannot access site - redirect loop |
| C18 | Widget customization persists after reload | **BLOCKED** | Cannot access site - redirect loop |
| C19 | Mobile responsiveness at 390px | **BLOCKED** | Cannot access site - redirect loop |

## Test Infrastructure Created

Despite the blocker, the following test infrastructure was successfully created:

### Files Created
1. `/home/daniel/websites/musawo/e2e/real/principal/RT-principal-real-test.spec.ts` - Comprehensive test suite
2. `/home/daniel/websites/musawo/playwright.real.config.ts` - Playwright configuration for real tests
3. `/home/daniel/websites/musawo/docs/PRINCIPAL-REAL-TEST-REPORT.md` - This report

### Test Structure
- Multi-context setup (Principal, Admin, Director, Tutor, Student2)
- Video and trace recording enabled
- Screenshot capture for every test step
- Error tracking (console and network)
- Performance monitoring (slowest pages)
- Comprehensive report generation

### Accounts Configured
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

## Performance
Cannot measure - site inaccessible

## Created Test Data (RT- prefix)
None - tests did not run

## Sidebar Structure
Cannot extract - site inaccessible

## Label vs Destination Mismatches
Cannot verify - site inaccessible

## Next Steps

1. **URGENT**: Fix the redirect loop on mtc.ac.ug/www.mtc.ac.ug
   - File: Likely Vercel configuration or Next.js middleware
   - Check: `next.config.js`, `middleware.ts`, Vercel project settings
   - Verify DNS CNAME records

2. Once site is accessible, run:
   ```bash
   cd /home/daniel/websites/musawo
   npx playwright test --config=playwright.real.config.ts --reporter=list
   ```

3. Review generated screenshots, videos, and traces in `test-results/real/`

4. Address any FAIL results with root cause fixes

5. Re-run until all tests PASS

## Evidence
- Test file: `e2e/real/principal/RT-principal-real-test.spec.ts`
- Config: `playwright.real.config.ts`
- Redirect loop verification: See curl output above

## Technical Details

### Redirect Loop Diagnosis
```
Server: Vercel
DNS: Both mtc.ac.ug and www.mtc.ac.ug resolve
Problem: Circular redirects between the two domains
Error: ERR_TOO_MANY_REDIRECTS
```

### Browser Error
```
Error: page.goto: net::ERR_TOO_MANY_REDIRECTS at https://mtc.ac.ug/
Error: page.goto: net::ERR_TOO_MANY_REDIRECTS at https://www.mtc.ac.ug/
```

### Suggested Fix Locations
1. `vercel.json` - Check redirects configuration
2. `next.config.js` - Check async redirects()
3. `middleware.ts` - Check for redirect logic
4. Vercel Dashboard → Project Settings → Domains → ensure only ONE is primary

## Conclusion

The Principal real action test suite is fully implemented and ready to run, but **all tests are BLOCKED** due to a site accessibility issue (redirect loop). Once the redirect configuration is fixed, the tests can be executed to verify all Principal functionality according to presentation.md line 126 requirements.

**STATUS**: BLOCKED - Waiting for site accessibility fix
**NEXT ACTION**: Fix redirect loop, then run tests
