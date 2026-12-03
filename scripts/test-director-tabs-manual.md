# Manual Testing Guide for Director Dashboard

## Prerequisites
1. Dev server running: `npm run dev`
2. Browser open to: http://localhost:3000
3. User logged in as DIRECTOR

## Login Steps
1. Go to: http://localhost:3000/dev/login
2. Select role: **DIRECTOR**
3. Click "Sign in as Director"
4. You should be redirected to: http://localhost:3000/director

## Testing Each Tab

### Tab 1: General (Default Tab)
**URL:** http://localhost:3000/director?tab=general

**Expected Widgets:**
1. ✓ To Dos
2. ✓ Pending Approvals
3. ✓ Key Numbers
4. ✓ Alerts
5. ✓ Today
6. ✓ Recent Decisions
7. ✓ Revenue Summary

**Check for:**
- [ ] All widgets load without errors
- [ ] No "Error { kind: Closed }" messages in console
- [ ] Numbers display correctly
- [ ] No null/undefined errors
- [ ] Loading states work properly

**Browser Console Check:**
Press F12 and check for any red errors.

---

### Tab 2: Academics
**URL:** http://localhost:3000/director?tab=academics

**Expected Widgets:**
1. ✓ Enrolment by Programme
2. ✓ Students
3. ✓ Results Awaiting Approval
4. ✓ Certificates
5. ✓ Instructor Activity
6. ✓ Graduands

**Check for:**
- [ ] Course enrolment data loads
- [ ] Student list displays
- [ ] No database errors
- [ ] Charts/graphs render properly

**Browser Console Check:**
Look for any failed API calls or React errors.

---

### Tab 3: Finance
**URL:** http://localhost:3000/director?tab=finance

**Expected Widgets:**
1. ✓ Recent Payments
2. ✓ Revenue (30 days)
3. ✓ Payment Proofs Awaiting Review
4. ✓ Collections by Phase
5. ✓ Fee Changes and Waivers
6. ✓ Financial Summary

**Check for:**
- [ ] Payment amounts display correctly
- [ ] UGX currency formatting works
- [ ] No calculation errors
- [ ] All financial data loads

**Browser Console Check:**
Verify no failed database queries.

---

### Tab 4: Staff
**URL:** http://localhost:3000/director?tab=staff

**Expected Widgets:**
1. ✓ Staff Directory
2. ✓ Audit Log

**Check for:**
- [ ] Staff list loads all roles
- [ ] Audit log shows recent actions
- [ ] User names display correctly
- [ ] Timestamps are accurate

**Browser Console Check:**
No permission errors should appear.

---

### Tab 5: Approvals
**URL:** http://localhost:3000/director?tab=approvals

**Expected Widgets:**
1. ✓ Pending Approvals
2. ✓ Recent Decisions

**Check for:**
- [ ] Approval requests load
- [ ] Status displays correctly
- [ ] Action buttons work
- [ ] No permission errors

**Browser Console Check:**
Verify approval API calls succeed.

---

### Tab 6: Reports
**URL:** http://localhost:3000/director?tab=reports

**Expected Widgets:**
1. ✓ Financial Reports
2. ✓ Academic Reports

**Check for:**
- [ ] Reports generate without errors
- [ ] Data displays accurately
- [ ] Charts render properly
- [ ] Export functionality works (if present)

**Browser Console Check:**
No failed report generation errors.

---

## Common Issues to Report

### Database Connection Errors
If you see this error:
```
prisma:error Error in PostgreSQL connection: Error { kind: Closed, cause: None }
```

**Report:**
- Which tab caused the error
- What widget was loading
- Full error message from console

### UI Errors
- Layout shifts
- Missing widgets
- Broken links
- Incorrect data

### Performance Issues
- Slow page loads (>3 seconds)
- Tab switching delays
- Memory leaks

## Browser Developer Tools

### Open Console
- Chrome/Edge: Press F12 or Ctrl+Shift+J
- Firefox: Press F12 or Ctrl+Shift+K
- Safari: Cmd+Option+C

### Check Network Tab
1. Open DevTools
2. Click "Network" tab
3. Switch between tabs
4. Look for failed requests (shown in red)

### Check Console Tab
1. Open DevTools
2. Click "Console" tab
3. Look for errors (shown in red)
4. Warnings (yellow) are usually okay

## Reporting Results

After testing all tabs, report:

1. **Successful Tabs:** List tabs that worked perfectly
2. **Tabs with Errors:** List tabs with issues and the error messages
3. **Console Errors:** Copy any red error messages
4. **Network Failures:** Note any failed API calls

## Expected Database Calls

Each tab should make calls to:
- `/api/notifications/unread-count`
- `/api/conversations/unread-count`
- Internal server-side Prisma queries (not visible in Network tab)

All should return successfully (status 200).

