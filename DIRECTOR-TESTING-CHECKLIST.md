# Director Dashboard Testing Checklist

## Setup
- [x] Fixed DATABASE_URL connection pooling parameters
- [x] Added connection_limit=5, pool_timeout=10, connect_timeout=10
- [ ] Dev server running on http://localhost:3000
- [ ] Logged in as DIRECTOR role

## Tabs to Test

### 1. General Tab (/?tab=general)
**Widgets to verify:**
- [ ] To Dos
- [ ] Pending Approvals
- [ ] Key Numbers (students, instructors, courses, revenue)
- [ ] Alerts
- [ ] Today
- [ ] Recent Decisions
- [ ] Revenue Summary

**Expected Behavior:**
- All widgets load without errors
- Numbers display correctly
- Links navigate to correct pages
- No database connection errors

### 2. Academics Tab (/?tab=academics)
**Widgets to verify:**
- [ ] Enrolment by Programme
- [ ] Students list
- [ ] Results Awaiting Approval
- [ ] Certificates
- [ ] Instructor Activity
- [ ] Graduands

**Expected Behavior:**
- Charts/graphs render properly
- Student data displays correctly
- No missing data errors
- Pagination works if applicable

### 3. Finance Tab (/?tab=finance)
**Widgets to verify:**
- [ ] Recent Payments
- [ ] Revenue (30 days)
- [ ] Payment Proofs Awaiting Review
- [ ] Collections by Phase
- [ ] Fee Changes and Waivers
- [ ] Financial Summary

**Expected Behavior:**
- Payment amounts display correctly
- Currency formatting is proper (UGX)
- Date formatting is correct
- Revenue calculations are accurate

### 4. Staff Tab (/?tab=staff)
**Widgets to verify:**
- [ ] Staff Directory
- [ ] Audit Log

**Expected Behavior:**
- Staff list shows all roles
- Audit log displays recent actions
- Timestamps are correct
- User names and roles display properly

### 5. Approvals Tab (/?tab=approvals)
**Widgets to verify:**
- [ ] Pending Approvals
- [ ] Recent Decisions

**Expected Behavior:**
- Approval requests load
- Status displays correctly
- Action buttons work
- No permission errors

### 6. Reports Tab (/?tab=reports)
**Widgets to verify:**
- [ ] Financial Reports
- [ ] Academic Reports

**Expected Behavior:**
- Reports generate without errors
- Data is accurate
- Export functionality works (if present)
- Charts render properly

## Common Issues to Check

### Database Connection
- [ ] No "Error { kind: Closed, cause: None }" errors
- [ ] Connection pool not exhausted
- [ ] Queries complete in reasonable time

### UI/UX
- [ ] Tab switching works smoothly
- [ ] No layout shifts or flashing
- [ ] Loading states display properly
- [ ] Error boundaries catch errors gracefully

### Performance
- [ ] Initial page load < 3 seconds
- [ ] Tab switching < 1 second
- [ ] No memory leaks
- [ ] No console errors

### Data Integrity
- [ ] Counts match across related widgets
- [ ] No null/undefined errors
- [ ] Date ranges are correct
- [ ] Calculations are accurate

## Browser Console Checks
- [ ] No JavaScript errors
- [ ] No React hydration errors
- [ ] No failed network requests
- [ ] No CORS errors

## Testing Commands

### Manual Testing
1. Login: http://localhost:3000/dev/login
2. Select DIRECTOR role
3. Click through each tab
4. Verify all widgets load
5. Check browser console for errors

### Automated Testing
```bash
# Run the director dashboard test script
npx ts-node --compiler-options '{"module":"CommonJS"}' scripts/test-director-dashboard.ts
```

## Bugs Found

### Database Connection Issues
- [x] Fixed: Missing connection pooling parameters in DATABASE_URL
- [x] Fixed: Added connection_limit, pool_timeout, connect_timeout

### To Be Fixed
- [ ] (List any bugs found during testing)

## Notes
- Database: Neon PostgreSQL (serverless)
- Connection pool limit: 5
- Timeout: 10 seconds
- Environment: Development

