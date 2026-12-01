# Admin Dashboard Testing Instructions

## Overview
This document provides instructions for testing the ADMIN role dashboard with all tabs.

## Pre-requisites
1. Database must be seeded with test data
2. Dev server must be running

## Admin Dashboard Structure

### Tabs (4 total):
1. **General** - Default tab with operational overview
2. **Students** - Student management widgets
3. **Timetable** - Schedule and venue management
4. **Finance** - Payment and fee tracking

### Widgets per Tab:

#### General Tab (5 widgets):
- Needs My Attention
- Today
- Admissions Awaiting Principal
- Payment Proofs in Progress
- Practical Sessions Needing Equipment

#### Students Tab (5 widgets):
- Recent Students
- Pending Invitations
- Missing Documents
- Students on Payment Hold
- Attendance Below Minimum

#### Timetable Tab (4 widgets):
- Today (full-width)
- This Week by Instructor
- Conflicts
- Rescheduled Classes

#### Finance Tab (4 widgets):
- Collections This Month
- Fee Statuses by Phase
- Proofs Waiting at Each Step
- Outstanding Balances

**Total: 18 widgets, all implemented ✅**

---

## Testing Method 1: Automated E2E Tests (Recommended)

### Step 1: Start the development server

Open a terminal and run:
```bash
cd /home/daniel/websites/musawo
npm run dev
```

Wait for the server to start (you'll see "Ready on http://localhost:3000")

### Step 2: Run the automated tests

In a **different terminal**, run:
```bash
cd /home/daniel/websites/musawo
./test-admin-dashboard.sh
```

Or run the playwright tests directly:
```bash
npx playwright test e2e/admin-a2-dashboard.spec.ts --reporter=list
```

### Expected Results:
All 14 tests should pass:
- ✅ A2.1: Banner text is correct without em dash
- ✅ A2.2: Sidebar has correct groups and labels
- ✅ A2.2: Short labels used (Terms not Academic Years and Semesters)
- ✅ A2.3: Dashboard has correct tabs (General, Students, Timetable, Finance)
- ✅ A2.3: General tab has widgets
- ✅ A2.3: Students tab has widgets
- ✅ A2.3: Timetable tab has widgets
- ✅ A2.3: Finance tab has widgets
- ✅ A2.4: Edit My Widgets button exists
- ✅ A2.6: Dark theme works
- ✅ A2.7: Sidebar visible at 1280x720
- ✅ A2.7: Dashboard responsive at 390px
- ✅ A2.7: Certificate Lists page exists
- ✅ A2.7: Payment Proofs page exists

---

## Testing Method 2: Manual Browser Testing

### Step 1: Start the development server
```bash
cd /home/daniel/websites/musawo
npm run dev
```

### Step 2: Login as Admin

1. Open http://localhost:3000/dev/login in your browser
2. Click on "Rahiima Nakiyimba" (Admin account)
3. You should be redirected to /admin

### Step 3: Test Each Tab

#### Test General Tab:
1. URL: http://localhost:3000/admin or http://localhost:3000/admin?tab=general
2. Verify you see these 5 widgets:
   - [ ] Needs My Attention
   - [ ] Today
   - [ ] Admissions Awaiting Principal
   - [ ] Payment Proofs in Progress
   - [ ] Practical Sessions Needing Equipment
3. Click each widget title - should navigate to correct page
4. No errors in browser console (F12)

#### Test Students Tab:
1. Click "Students" tab or go to http://localhost:3000/admin?tab=students
2. Verify you see these 5 widgets:
   - [ ] Recent Students
   - [ ] Pending Invitations
   - [ ] Missing Documents
   - [ ] Students on Payment Hold
   - [ ] Attendance Below Minimum
3. Click each widget title - should navigate to correct page
4. No errors in browser console

#### Test Timetable Tab:
1. Click "Timetable" tab or go to http://localhost:3000/admin?tab=timetable
2. Verify you see these 4 widgets:
   - [ ] Today (should span full width)
   - [ ] This Week by Instructor
   - [ ] Conflicts
   - [ ] Rescheduled Classes
3. Click each widget title - should navigate to correct page
4. No errors in browser console

#### Test Finance Tab:
1. Click "Finance" tab or go to http://localhost:3000/admin?tab=finance
2. Verify you see these 4 widgets:
   - [ ] Collections This Month
   - [ ] Fee Statuses by Phase
   - [ ] Proofs Waiting at Each Step
   - [ ] Outstanding Balances
3. Click each widget title - should navigate to correct page
4. No errors in browser console

### Step 4: Test Responsiveness

1. Open Developer Tools (F12)
2. Click the device toolbar icon (mobile view)
3. Test at 390px width:
   - [ ] All tabs accessible
   - [ ] No horizontal scroll
   - [ ] Widgets stack vertically
   - [ ] All content readable
4. Test at 1280x720:
   - [ ] Sidebar visible
   - [ ] Widgets in columns
   - [ ] No overflow

### Step 5: Test Dark Mode

1. Go to /admin/profile
2. Click "Dark" theme button
3. Navigate back to /admin
4. Verify:
   - [ ] Dark theme applied
   - [ ] All text readable
   - [ ] Widgets properly styled

---

## Troubleshooting

### "No widgets visible" or "Nothing on this tab yet"
**Problem:** Widget components may not be registered or permissions missing.

**Solution:**
1. Check browser console for errors
2. Verify user has ADMIN role in database
3. Check that all widget components are in widget-bodies.tsx

### "Page not found" when clicking widget link
**Problem:** Target page may not exist or route is incorrect.

**Solution:**
1. Check the fullPageHref in widgets.ts
2. Verify the target page exists in src/app/(admin)/admin/

### Tests fail with "Connection refused"
**Problem:** Dev server not running.

**Solution:**
Start the dev server in a separate terminal:
```bash
npm run dev
```

---

## Success Criteria

✅ **Admin dashboard is working correctly when:**

1. All 4 tabs are visible and clickable
2. Each tab displays the correct number of widgets
3. All 18 widgets show content (not empty/error)
4. All widget title links work and go to correct pages
5. No console errors
6. Responsive at 390px and 1280x720
7. Dark mode works
8. All 14 E2E tests pass

---

## Quick Commands Reference

```bash
# Start dev server
npm run dev

# Run admin tests (in another terminal, while dev server is running)
npx playwright test e2e/admin-a2-dashboard.spec.ts

# Or use the script
./test-admin-dashboard.sh

# View test report
npx playwright show-report

# Run all admin-related tests
npx playwright test e2e/admin- --reporter=list
```

---

## Next Steps After Testing

Once all admin tests pass:

1. Document results in TEST-ADMIN-TABS.md
2. Commit changes:
   ```bash
   git add -A
   git commit -m "Admin dashboard: all 4 tabs with 18 widgets working"
   ```
3. Push to repository
4. Move to testing next role (Principal, Director, Tutor, Student, or IT Admin)

---

## Component Verification Status

All widget components verified as implemented:

### ✅ General Tab Components (5/5):
- admin-needs-attention
- admin-today
- admin-admissions-pending
- admin-payment-proofs
- admin-practical-sessions

### ✅ Students Tab Components (5/5):
- admin-recent-students
- admin-pending-invitations
- admin-missing-documents
- admin-payment-holds
- admin-attendance-below-min

### ✅ Timetable Tab Components (4/4):
- admin-timetable-today
- admin-timetable-week
- admin-timetable-conflicts
- admin-rescheduled-classes

### ✅ Finance Tab Components (4/4):
- admin-collections-month
- admin-fee-statuses
- admin-proofs-waiting
- admin-outstanding-balances

**All 18 widget components are registered in WIDGET_COMPONENTS map!**
