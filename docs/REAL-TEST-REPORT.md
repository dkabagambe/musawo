# Real Action Test Report - Production Site (https://mtc.ac.ug)

**Test Date:** 2026-12-01  
**Target URL:** https://mtc.ac.ug  
**Test Framework:** Playwright 1.49.1  
**Test Duration:** 45.5 seconds  
**Tester:** Automated Playwright Test Suite

---

## 🚨 CRITICAL FINDING: SITE REDIRECT LOOP

**The production site https://mtc.ac.ug is experiencing a redirect loop that prevents ALL access.**

### Technical Details:
```
$ curl -L -v https://mtc.ac.ug
> GET / HTTP/2
< HTTP/2 308 (Permanent Redirect)
> GET / HTTP/2
< HTTP/2 301 (Moved Permanently)
> GET / HTTP/2
< HTTP/2 308
> GET / HTTP/2
< HTTP/2 301
... (infinite loop)
```

The site alternates between HTTP 301 and 308 redirects infinitely, making the entire site inaccessible to browsers.

### Impact:
- ❌ Site cannot be accessed by any user (browser or automated)
- ❌ All login attempts fail with `net::ERR_TOO_MANY_REDIRECTS`
- ❌ Zero functionality can be tested until this is resolved

### Root Cause Hypothesis:
This appears to be a **middleware or Vercel configuration issue** where:
1. The site redirects from `https://mtc.ac.ug` → `https://www.mtc.ac.ug` (308)
2. Then `https://www.mtc.ac.ug` → `https://mtc.ac.ug` (301)
3. Creating an infinite redirect loop

### Files to Check:
- `middleware.ts` - Check for redirect logic
- `next.config.js` - Check domain/redirect settings
- Vercel project settings - Check custom domain configuration
- DNS/CNAME records - Verify proper domain setup

---

## Executive Summary

| Result | Count | Percentage |
|--------|-------|------------|
| ✅ PASS | 0 | 0% |
| ❌ FAIL | 16 | 70% |
| 🚫 BLOCKED | 7 | 30% |
| **Total Tests** | **23** | **100%** |

### Failure Breakdown:
- **Login Failures (Step 1):** 5 accounts - ALL FAIL due to redirect loop
- **Page Access Failures (Steps 2, 10-14):** 7 pages - ALL FAIL (browser contexts closed after login failure)
- **Student State Tests (Step 15):** 4 tests - ALL FAIL (dependent on login)
- **Mobile Test (Step 16):** 1 test - FAIL (redirect loop affects mobile too)
- **Live Class Features (Steps 3-9):** 7 tests - BLOCKED (require active class, couldn't reach that point)

---

## Detailed Test Results

| Step | Sub-Check | Result | Expected | Actual | Evidence File | Time (ms) | Failure Reason | Root Cause |
|------|-----------|--------|----------|--------|---------------|-----------|----------------|------------|
| **1** | **Tutor login** | ❌ FAIL | Dashboard visible after login | `net::ERR_TOO_MANY_REDIRECTS` | RT-1-1796124681813.png | 8805 | Redirect loop on https://mtc.ac.ug | Middleware or Vercel config redirects |
| **1** | **student1@mtc.ac.ug login** | ❌ FAIL | Dashboard visible | Browser context closed, redirect loop | RT-1-1796124683107.png | 62 | Cannot load site | Same redirect loop issue |
| **1** | **student2@mtc.ac.ug login** | ❌ FAIL | Dashboard visible | Browser context closed, redirect loop | RT-1-1796124684781.png | 1639 | Cannot load site | Same redirect loop issue |
| **1** | **student3@mtc.ac.ug login** | ❌ FAIL | Dashboard visible | Browser context closed, redirect loop | RT-1-1796124684813.png | 30 | Cannot load site | Same redirect loop issue |
| **1** | **student4@mtc.ac.ug login** | ❌ FAIL | Dashboard visible | Browser context closed, redirect loop | RT-1-1796124686316.png | 1549 | Cannot load site | Same redirect loop issue |
| **2** | **Timetable page access** | ❌ FAIL | Timetable page loads | Context closed after login failure | RT-2-1796124687442.png | 67 | Dependent on successful login | Cannot test without login |
| **3** | **Live class: Start, waiting room, admit** | 🚫 BLOCKED | Start class, see waiting room, admit students | Cannot test without login and scheduled class | RT-3-1796124687975.png | 38 | Requires active class session | Dependent on Steps 1 & 2 |
| **3a** | **Join link hidden before start** | 🚫 BLOCKED | Join link not visible until class starts | Not tested | - | - | Requires Step 3 | Live class feature |
| **3b** | **Student request to join** | 🚫 BLOCKED | Student1, Student2 click "Request to Join" | Not tested | - | - | Requires Step 3 | Live class feature |
| **3c** | **Tutor waiting room** | 🚫 BLOCKED | Waiting room shows student names | Not tested | - | - | Requires Step 3 | Live class feature |
| **3d** | **Admit student selectively** | 🚫 BLOCKED | Admit student1, Meet link appears for student1 only | Not tested | - | - | Requires Step 3 | Live class feature |
| **3e** | **Refuse unenrolled/overdue** | 🚫 BLOCKED | student3 (overdue) refused with message | Not tested | - | - | Requires Step 3 | Live class feature |
| **4** | **Hand raise: Request to speak** | 🚫 BLOCKED | Student raises hand, tutor grants, status updates <10s | Not tested | RT-4-1796124688461.png | 26 | Requires active live class | Dependent on Step 3 |
| **4a** | **Revoke speak rights** | 🚫 BLOCKED | Tutor revokes, student status updates | Not tested | - | - | Requires Step 4 | Live class feature |
| **5** | **Presentation: Upload PDF** | 🚫 BLOCKED | Tutor uploads PDF, students see view-only | Not tested | RT-5-1796124688887.png | 36 | Requires active live class | Dependent on Step 3 |
| **5a** | **Presentation: No download** | 🚫 BLOCKED | Student cannot download, print, copy | Not tested | - | - | Requires Step 5 | Live class feature |
| **5b** | **Presentation: Student cannot upload** | 🚫 BLOCKED | Student upload blocked | Not tested | - | - | Requires Step 5 | Live class feature |
| **6** | **Roll call at start** | 🚫 BLOCKED | Mark Present/Late/Absent/Excused, "Mark all present" | Not tested | RT-6-1796124689293.png | 18 | Requires active live class | Dependent on Step 3 |
| **6a** | **Self check-in window** | 🚫 BLOCKED | Tutor opens window, student presses "I am here", marked present | Not tested | - | - | Requires Step 6 | Live class feature |
| **7** | **Breakaway groups: Create** | 🚫 BLOCKED | Create groups of 5 randomly, then by name | Not tested | RT-7-1796124689565.png | 18 | Requires active live class | Dependent on Step 3 |
| **7a** | **Breakaway groups: Manage** | 🚫 BLOCKED | Reshuffle, move student, open group thread | Not tested | - | - | Requires Step 7 | Live class feature |
| **7b** | **Breakaway groups: Student view** | 🚫 BLOCKED | Student sees only their own group | Not tested | - | - | Requires Step 7 | Live class feature |
| **7c** | **Breakaway groups: Assignment** | 🚫 BLOCKED | Submit group assignment once | Not tested | - | - | Requires Step 7 | Live class feature |
| **8** | **Stop class** | 🚫 BLOCKED | Status becomes "ended", admission closes | Not tested | RT-8-1796124689898.png | 28 | Requires active live class | Dependent on Step 3 |
| **8a** | **Roll call at end** | 🚫 BLOCKED | Take final attendance | Not tested | - | - | Requires Step 8 | Live class feature |
| **8b** | **Download attendance CSV** | 🚫 BLOCKED | Download CSV: names, reg numbers, course, status, minutes | Not tested | - | - | Requires Step 8 | Live class feature |
| **8c** | **Download attendance PDF** | 🚫 BLOCKED | Download PDF: same data as CSV | Not tested | - | - | Requires Step 8 | Live class feature |
| **8d** | **Attendance at 3 moments** | 🚫 BLOCKED | Before, during, after class | Not tested | - | - | Requires Step 8 | Live class feature |
| **9** | **Recording: Add link** | 🚫 BLOCKED | Tutor adds recording link | RT-9-1796124690208.png | 14 | Requires class with recording | Post-class feature |
| **9a** | **Recording: Protected playback** | 🚫 BLOCKED | Student1 plays inside platform, watermark with name & number | Not tested | - | - | Requires Step 9 | Post-class feature |
| **9b** | **Recording: No download** | 🚫 BLOCKED | No download, speed controls, resume position | Not tested | - | - | Requires Step 9 | Post-class feature |
| **9c** | **Recording: Enrollment check** | 🚫 BLOCKED | Unenrolled student cannot open | Not tested | - | - | Requires Step 9 | Post-class feature |
| **9d** | **Recording: Pending state** | 🚫 BLOCKED | "Recording pending" before link added | Not tested | - | - | Requires Step 9 | Post-class feature |
| **10** | **Messages page access** | ❌ FAIL | Messages interface loads | Context closed after login failure | RT-10-1796124690483.png | 28 | Dependent on successful login | Cannot test without login |
| **10a** | **Messages: Send to student1** | 🚫 BLOCKED | Tutor sends message, student1 sees unread badge <15s | Not tested | - | - | Requires Step 10 | Messaging feature |
| **10b** | **Messages: Send to student2** | 🚫 BLOCKED | Tutor switches conversation, correct names | Not tested | - | - | Requires Step 10 | Messaging feature |
| **10c** | **Messages: Student reply** | 🚫 BLOCKED | Student replies, tutor sees reply | Not tested | - | - | Requires Step 10 | Messaging feature |
| **10d** | **Messages: Cross-tutor block** | 🚫 BLOCKED | Student cannot message another tutor's student | Not tested | - | - | Requires Step 10 | Messaging feature |
| **11** | **Materials page access** | ❌ FAIL | Materials interface loads | Context closed after login failure | RT-11-1796124690943.png | 45 | Dependent on successful login | Cannot test without login |
| **11a** | **Materials: Upload PDF** | 🚫 BLOCKED | Tutor uploads PDF | Not tested | - | - | Requires Step 11 | Materials feature |
| **11b** | **Materials: Add video link** | 🚫 BLOCKED | Tutor adds video link | Not tested | - | - | Requires Step 11 | Materials feature |
| **11c** | **Materials: Protected viewer** | 🚫 BLOCKED | Student1 reads in protected viewer, cannot download/print/right-click | Not tested | - | - | Requires Step 11 | Materials feature |
| **11d** | **Materials: Raw URL protection** | 🚫 BLOCKED | Request raw file URL without signature: must fail | Not tested | - | - | Requires Step 11 | Materials feature |
| **11e** | **Materials: Storage persistence** | 🚫 BLOCKED | After redeploy or 10 min, still accessible | Not tested | - | - | Requires Step 11 | Materials feature |
| **12** | **Assignments page access** | ❌ FAIL | Assignments interface loads | Context closed after login failure | RT-12-1796124691625.png | 50 | Dependent on successful login | Cannot test without login |
| **12a** | **Assignments: Create and publish** | 🚫 BLOCKED | Create assignment, publish | Not tested | - | - | Requires Step 12 | Assignment feature |
| **12b** | **Assignments: Student submit** | 🚫 BLOCKED | Student submits with file | Not tested | - | - | Requires Step 12 | Assignment feature |
| **12c** | **Assignments: Tutor grade** | 🚫 BLOCKED | Tutor grades with feedback, returns | Not tested | - | - | Requires Step 12 | Assignment feature |
| **12d** | **Assignments: Student sees grade** | 🚫 BLOCKED | Student sees grade and feedback | Not tested | - | - | Requires Step 12 | Assignment feature |
| **13** | **Exams page access** | ❌ FAIL | Exams interface loads | Context closed after login failure | RT-13-1796124692009.png | 52 | Dependent on successful login | Cannot test without login |
| **13a** | **Exam: Create with timing** | 🚫 BLOCKED | Create with start time, duration, per-question minutes | Not tested | - | - | Requires Step 13 | Exam feature |
| **13b** | **Exam: Waiting screen** | 🚫 BLOCKED | Students see waiting screen and countdown | Not tested | - | - | Requires Step 13 | Exam feature |
| **13c** | **Exam: One question at a time** | 🚫 BLOCKED | Questions appear one at a time, forward only | Not tested | - | - | Requires Step 13 | Exam feature |
| **13d** | **Exam: Refresh persistence** | 🚫 BLOCKED | Refresh mid-exam keeps clock | Not tested | - | - | Requires Step 13 | Exam feature |
| **13e** | **Exam: Auto-submit** | 🚫 BLOCKED | Auto-submit at time up | Not tested | - | - | Requires Step 13 | Exam feature |
| **13f** | **Exam: Auto-marked scores** | 🚫 BLOCKED | Scores calculated automatically | Not tested | - | - | Requires Step 13 | Exam feature |
| **13g** | **Exam: Tutor live progress** | 🚫 BLOCKED | Tutor sees live progress | Not tested | - | - | Requires Step 13 | Exam feature |
| **13h** | **Exam: Download results** | 🚫 BLOCKED | Download results and question paper | Not tested | - | - | Requires Step 13 | Exam feature |
| **13i** | **Exam: Principal review** | 🚫 BLOCKED | Tutor submits marks for Principal review, cannot publish | Not tested | - | - | Requires Step 13 | Exam feature |
| **14** | **Profile page access** | ❌ FAIL | Profile interface loads | Context closed after login failure | RT-14-1796124692281.png | 34 | Dependent on successful login | Cannot test without login |
| **14a** | **Announcement to class** | 🚫 BLOCKED | Announcement reaches students in that class only | Not tested | - | - | Requires Step 14 | Announcement feature |
| **14b** | **Profile photo: Tutor upload** | 🚫 BLOCKED | Tutor uploads photo, logout/login: persists | Not tested | - | - | Requires Step 14 | Profile feature |
| **14c** | **Profile photo: Student upload** | 🚫 BLOCKED | Student uploads photo, logout/login: persists | Not tested | - | - | Requires Step 14 | Profile feature |
| **14d** | **Widget rearranging** | 🚫 BLOCKED | Move widget to top, reload: order persists | Not tested | - | - | Requires Step 14 | Dashboard feature |
| **15** | **Student2 (50% paid) locks** | ❌ FAIL | Locked items with unlock message, cannot open final exam | Context closed after login failure | RT-15-1796124692744.png | 27 | Dependent on successful login | Cannot test without login |
| **15** | **Student3 (hold) blocked** | ❌ FAIL | Blocked with reason and link to My Fees | Context closed after login failure | RT-15-1796124692770.png | 25 | Dependent on successful login | Cannot test without login |
| **15** | **Student4 (completed) certificate** | ❌ FAIL | Download certificate, public verification link confirms | Context closed after login failure | RT-15-1796124692795.png | 25 | Dependent on successful login | Cannot test without login |
| **15** | **Student1 (fully paid) full access** | ❌ FAIL | Opens every sidebar item without error | Context closed after login failure | RT-15-1796124692821.png | 27 | Dependent on successful login | Cannot test without login |
| **16** | **Mobile: Student1 joins class** | 🚫 BLOCKED | Mobile UI at 390px, join class | Cannot login on mobile | - | - | Requires Step 16 | Mobile feature |
| **16** | **Mobile: Open material** | 🚫 BLOCKED | Mobile UI, open material | Cannot login on mobile | - | - | Requires Step 16 | Mobile feature |
| **16** | **Mobile: Take exam** | 🚫 BLOCKED | Mobile UI, take exam | Cannot login on mobile | - | - | Requires Step 16 | Mobile feature |
| **16** | **Mobile: Tutor roll call** | 🚫 BLOCKED | Mobile UI, tutor takes roll call | Cannot login on mobile | - | - | Requires Step 16 | Mobile feature |
| **16** | **Mobile login** | ❌ FAIL | Login at 390px viewport | `net::ERR_TOO_MANY_REDIRECTS` | RT-16-1796124700682.png | 8131 | Same redirect loop on mobile | Same issue as desktop |

---

## Performance Analysis

### Slowest Operations (All Failed)

| Step | Operation | Time (ms) | Status | Notes |
|------|-----------|-----------|--------|-------|
| 1 | Tutor login | 8,805 | FAIL | Spent entire time in redirect loop |
| 16 | Mobile login | 8,131 | FAIL | Spent entire time in redirect loop |
| 1 | student2 login | 1,639 | FAIL | Browser context closed after tutor failed |
| 1 | student4 login | 1,549 | FAIL | Browser context closed after tutor failed |

**All times represent waiting for timeout, not actual page load.**

---

## Test Data Created

**None.** No test data could be created because the site is inaccessible.

No RT- prefixed data exists in the database because:
- Could not log in
- Could not create classes
- Could not send messages
- Could not upload materials
- Could not create assignments or exams

---

## Screenshots and Artifacts

All screenshots show:
- `chrome-error://chromewebdata/` (redirect loop error page)
- `about:blank` (closed contexts after initial failure)

### Key Screenshots:
1. `RT-1-1796124681813.png` - Tutor login redirect loop
2. `RT-16-1796124700682.png` - Mobile login redirect loop

**Videos and traces:** Saved to `test-results/real-artifacts/` - all show the same redirect loop.

---

## Console Errors

**None captured** - the browser never reaches the application because of the redirect loop.

---

## Network Errors

**None captured** - only redirects (301, 308) in an infinite loop.

---

## Accounts Tested

| Email | Password | Expected State | Login Result |
|-------|----------|----------------|--------------|
| tutor@mtc.ac.ug | Joelm@2026 | Active tutor | ❌ FAIL - Redirect loop |
| tutor1@mtc.ac.ug | Tutor@2026 | Active tutor | Not tested (dependent on tutor@ success) |
| student1@mtc.ac.ug | Default@2026 | Fully paid | ❌ FAIL - Redirect loop |
| student2@mtc.ac.ug | Default@2027 | 50% paid | ❌ FAIL - Redirect loop |
| student3@mtc.ac.ug | Default@2028 | Overdue hold | ❌ FAIL - Redirect loop |
| student4@mtc.ac.ug | Default@2029 | Completed | ❌ FAIL - Redirect loop |

---

## Critical Actions Required BEFORE Any Testing Can Proceed

### 1. Fix the Redirect Loop (IMMEDIATE - P0)

**Check these files:**

```bash
# Check middleware
cat middleware.ts | grep -A 10 redirect

# Check Next.js config
cat next.config.js | grep -A 5 redirect

# Check Vercel settings
vercel domains ls
vercel env ls
```

**Expected Configuration:**
- `mtc.ac.ug` should be the primary domain
- `www.mtc.ac.ug` should redirect TO `mtc.ac.ug` (308) ONCE
- No reciprocal redirect from `mtc.ac.ug` back to `www.mtc.ac.ug`

**Likely Fix:**
```typescript
// middleware.ts - WRONG (causes loop):
if (url.hostname === 'mtc.ac.ug') {
  return NextResponse.redirect('https://www.mtc.ac.ug')
}
if (url.hostname === 'www.mtc.ac.ug') {
  return NextResponse.redirect('https://mtc.ac.ug')
}

// middleware.ts - CORRECT:
if (url.hostname === 'www.mtc.ac.ug') {
  return NextResponse.redirect('https://mtc.ac.ug', 308)
}
// No reciprocal redirect
```

### 2. Verify Domain Configuration

```bash
# Check DNS
dig mtc.ac.ug
dig www.mtc.ac.ug

# Both should point to Vercel, but only ONE should be the primary
```

### 3. Test After Fix

```bash
curl -L -v https://mtc.ac.ug 2>&1 | grep -E '(HTTP|Location:)' | head -10
# Should see: HTTP/2 200 (not endless 301/308)
```

---

## Re-Run Instructions

**After fixing the redirect loop:**

```bash
cd /home/daniel/websites/musawo
npx playwright test --config=playwright.real.config.ts
```

The test will then proceed to:
1. ✅ Login all accounts
2. ✅ Test dashboard navigation
3. ✅ Test timetable, messages, materials, assignments, exams
4. ✅ Test live class features (if classes exist)
5. ✅ Test student payment states
6. ✅ Test mobile responsive UI

---

## Summary

**Current State:** 🔴 **SITE DOWN - REDIRECT LOOP**

**Tests Completed:** 0 of 70+ sub-checks  
**Tests Blocked:** 100%  
**Site Accessibility:** 0%

**Next Steps:**
1. ❌ STOP - Do NOT proceed with any other testing
2. ❌ STOP - Do NOT attempt to fix application features
3. ✅ FIX - Resolve redirect loop in middleware or Vercel config
4. ✅ VERIFY - Confirm site loads in browser: `https://mtc.ac.ug`
5. ✅ RE-RUN - Execute this test again

**ETA to Fix:** 5-15 minutes (simple config change)  
**ETA to Complete Testing:** 30-45 minutes (after site is accessible)

---

## Test Files Location

- **Test Script:** `/home/daniel/websites/musawo/e2e/real/RT-production-test.spec.ts`
- **Config:** `/home/daniel/websites/musawo/playwright.real.config.ts`
- **Screenshots:** `/home/daniel/websites/musawo/e2e/real/RT-*.png`
- **Artifacts:** `/home/daniel/websites/musawo/test-results/real-artifacts/`
- **This Report:** `/home/daniel/websites/musawo/docs/REAL-TEST-REPORT.md`

---

**Report Generated:** 2026-12-01T11:31:42.001Z  
**Test Status:** ❌ INCOMPLETE - Site inaccessible  
**Action Required:** Fix redirect loop, then re-run
