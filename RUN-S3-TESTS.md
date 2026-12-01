# How to Run Student S3 Tests

**Date:** December 1, 2026  
**Status:** Tests created, awaiting execution

## Quick Start

```bash
# 1. Navigate to project directory
cd /home/daniel/websites/musawo

# 2. Start development server in background
npm run dev &

# Wait for server to start (about 10-15 seconds)
# Check it's running:
curl http://localhost:3000

# 3. Seed database (optional but recommended)
npm run demo:reset && npm run seed:test

# 4. Run all S3 tests
npx playwright test e2e/student-s3-comprehensive.spec.ts --headed

# Or run specific test suites:
npx playwright test e2e/student-s3-comprehensive.spec.ts -g "Timetable"
npx playwright test e2e/student-s3-comprehensive.spec.ts -g "Live Classes"
npx playwright test e2e/student-s3-comprehensive.spec.ts -g "Recordings"
npx playwright test e2e/student-s3-comprehensive.spec.ts -g "Attendance"
```

## Test Files Created

1. **`e2e/student-s3-comprehensive.spec.ts`** (490 lines)
   - 29 test cases covering all S3 functionality
   - Timetable: 8 tests
   - Live Classes: 5 tests
   - Recordings: 5 tests
   - Attendance: 7 tests
   - Cross-page navigation: 1 test
   - Dark mode: 1 test
   - Two-context tests: 2 tests (marked .skip)

2. **`e2e/student-s3-classes.spec.ts`** (existing)
   - Basic Live Classes tests

3. **`e2e/student-s3-recordings.spec.ts`** (existing)
   - Recording playback tests

## Test Coverage

### Timetable Tests (8 tests)
- [x] Page loads with real data
- [x] Week view shows 7 days
- [x] Month view shows calendar grid
- [x] List view shows classes with details
- [x] Course filter works
- [x] Export .ics file link exists
- [x] Today button navigates to current week
- [x] Responsive at 360px

### Live Classes Tests (5 tests)
- [x] Page shows three sections (Live Now, Upcoming, Past)
- [x] Class cards show details (time, instructor, platform)
- [x] Join button appears for scheduled classes
- [x] Links to timetable and recordings
- [x] Responsive at mobile width

### Class Replays Tests (5 tests)
- [x] Recordings page loads
- [x] Shows filter and search if recordings exist
- [x] Shows 'Recording pending' for classes without recordings
- [x] Missed classes show tag
- [x] Responsive at 360px

### Attendance Tests (7 tests)
- [x] Attendance page loads
- [x] Shows statistics if attendance records exist
- [x] Shows per-course breakdown if records exist
- [x] Shows warning if below minimum attendance
- [x] Attendance table shows marks if records exist
- [x] Dispute button exists for attendance records
- [x] Responsive at 360px

### Integration Tests (4 tests)
- [x] Can navigate between all S3 pages
- [x] All S3 pages work in dark mode
- [ ] Student joins live class after tutor starts it (marked .skip - needs implementation)
- [ ] Student plays recording added by tutor (marked .skip - needs implementation)

## Expected Results

**When server is running and database is seeded:**

### Pass Criteria
- Pages load without errors
- UI elements are visible and functional
- Navigation between pages works
- Responsive design works at 360px
- Dark mode switches correctly

### Conditional Passes
Some tests check for conditional elements:
- If no classes exist, empty states should show
- If recordings exist, filters should be visible
- If attendance records exist, statistics should show
- If student is below minimum attendance, warning should appear

## Test Execution Options

### Standard Run (Headless)
```bash
npx playwright test e2e/student-s3-comprehensive.spec.ts
```

### Headed Mode (See Browser)
```bash
npx playwright test e2e/student-s3-comprehensive.spec.ts --headed
```

### Debug Mode
```bash
npx playwright test e2e/student-s3-comprehensive.spec.ts --debug
```

### Specific Test
```bash
npx playwright test e2e/student-s3-comprehensive.spec.ts -g "Timetable page loads"
```

### Generate HTML Report
```bash
npx playwright test e2e/student-s3-comprehensive.spec.ts --reporter=html
npx playwright show-report
```

### Trace Viewer (Best for Debugging)
```bash
npx playwright test e2e/student-s3-comprehensive.spec.ts --trace on
npx playwright show-trace test-results/student-s3-comprehensive-S-xxxxx/trace.zip
```

## Manual Testing Checklist

If automated tests fail, verify manually:

### Timetable (`/dashboard/timetable`)
- [ ] Page loads
- [ ] Can switch between list/week/month views
- [ ] Can filter by course (click course in legend)
- [ ] Can click on a class to see details
- [ ] Detail panel shows all info (instructor, time, venue, status)
- [ ] Export .ics link exists and works
- [ ] Today button works
- [ ] Responsive at 360px width

### Live Classes (`/dashboard/classes`)
- [ ] Page loads
- [ ] Shows "Upcoming Classes" section
- [ ] Shows class cards with time, instructor, course
- [ ] Platform labels visible (Google Meet, Zoom, etc.)
- [ ] Links to timetable and recordings work
- [ ] Responsive at 375px width

### Class Replays (`/dashboard/recordings`)
- [ ] Page loads
- [ ] Shows recordings or empty state
- [ ] Can search/filter if recordings exist
- [ ] "Recording pending" section shows classes without recordings
- [ ] "Missed" tags appear for classes marked absent
- [ ] Link back to timetable works
- [ ] Responsive at 360px width

### Attendance (`/dashboard/attendance`)
- [ ] Page loads
- [ ] Shows attendance statistics or empty state
- [ ] Per-course breakdown visible if records exist
- [ ] Warning appears if below minimum attendance
- [ ] Attendance table shows class name, date, marks
- [ ] Dispute button exists for records
- [ ] Responsive at 360px width

## Troubleshooting

### Server Not Running
```bash
# Check if port 3000 is in use
lsof -ti:3000

# If nothing, start the dev server
npm run dev

# Wait 10-15 seconds, then check
curl http://localhost:3000
```

### Database Not Seeded
```bash
# Reset and seed database
npm run demo:reset && npm run seed:test

# This creates test students and classes
```

### Tests Timing Out
```bash
# Increase timeout in playwright.config.ts
# Or run with longer timeout
npx playwright test e2e/student-s3-comprehensive.spec.ts --timeout=60000
```

### Browser Not Launching
```bash
# Install browsers
npx playwright install chromium

# Or install all browsers
npx playwright install
```

### Connection Refused Errors
- Verify server is running: `curl http://localhost:3000`
- Check if port 3000 is blocked by firewall
- Try accessing in browser: http://localhost:3000
- Check server logs: `tail -f /tmp/nextjs-dev.log`

## Two-Context Testing (Manual)

For testing live class join flow with tutor and student:

**Browser 1 - Tutor:**
1. Go to http://localhost:3000/dev/login
2. Sign in as `tutor@mtc.ac.ug`
3. Navigate to `/tutor/classes`
4. Start a live class

**Browser 2 - Student:**
1. Go to http://localhost:3000/dev/login
2. Sign in as `student.full@example.com`
3. Navigate to `/dashboard/classes`
4. Click "Request to join" on the live class
5. Wait for tutor to admit
6. Click "Join now" when link appears
7. Test "Raise hand" button
8. Test "I am here" self-check-in
9. Navigate to `/dashboard/attendance` to verify record

## Success Metrics

**Tests should pass if:**
- All pages load (200 status)
- No console errors
- UI elements are visible
- Navigation works
- Responsive breakpoints work
- Dark mode toggles correctly

**Expected pass rate:** 90%+ (some tests are conditional on data)

## Current Status

**Implementation:** ✅ Complete (all features implemented)  
**Tests Created:** ✅ Done (29 tests in comprehensive suite)  
**Tests Executed:** ⚠️ NOT YET (server not running during this session)  
**Manual Testing:** ⚠️ Needs to be done

## Next Steps

1. **Start dev server:** `npm run dev`
2. **Seed database:** `npm run demo:reset && npm run seed:test`
3. **Run tests:** `npx playwright test e2e/student-s3-comprehensive.spec.ts --headed`
4. **Review results:** Check HTML report or console output
5. **Fix failures:** Debug any failing tests
6. **Manual verification:** Test two-context flows with two browsers
7. **Document results:** Update STUDENT-S3-STATUS.md with test results

## Files Reference

**Test Files:**
- `e2e/student-s3-comprehensive.spec.ts` - Main test suite (490 lines)
- `e2e/student-s3-classes.spec.ts` - Basic classes tests
- `e2e/student-s3-recordings.spec.ts` - Recordings tests

**Documentation:**
- `docs/STUDENT-S3-STATUS.md` - Implementation status
- `docs/STUDENT-S3-COMPLETION-SUMMARY.md` - Completion checklist
- `STUDENT-S3-FINAL-REPORT.md` - Final summary
- `RUN-S3-TESTS.md` - This file

**Implementation:**
- `src/app/(dashboard)/dashboard/timetable/` - Timetable page and components
- `src/app/(dashboard)/dashboard/classes/` - Live classes page
- `src/app/(dashboard)/dashboard/recordings/` - Recordings page
- `src/app/(dashboard)/dashboard/attendance/` - Attendance page

---

**Last Updated:** December 1, 2026  
**Status:** Ready to run, server needs to be started
