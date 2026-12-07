# Admin Accounts Feature - Completion Checklist

## Testing Instructions

### Prerequisites
```bash
# Reset database and seed test data
npm run demo:reset
npm run seed:test

# Start development server
npm run dev
```

### Manual Testing Steps

#### 1. Access the Accounts Page
- [ ] Log in as Admin (Rahiima Nakiyimba - admin@mtc.ac.ug)
- [ ] Navigate to `/admin/accounts` via sidebar under "People" > "Accounts"
- [ ] Page loads without errors
- [ ] See two tabs: "Applications" and "Awaiting acceptance"

#### 2. Applications Tab
- [ ] Applications list displays with correct data
- [ ] Each application shows: name, email, phone, course, intake, category, qualifications
- [ ] Status badges show correct colors (SUBMITTED = warning, ACCEPTED = success, etc.)
- [ ] Applications without email show helpful message: "This application has no email address..."
- [ ] Pagination works (if more than 20 applications)

#### 3. Create Account (No Approval Mode)
- [ ] Set `REQUIRE_ADMISSION_APPROVAL=false` in .env or site settings
- [ ] Find a SUBMITTED application with an email
- [ ] Click "Create student account" button
- [ ] Success message appears
- [ ] Application status changes to ACCEPTED
- [ ] Student account appears in "Awaiting acceptance" tab
- [ ] Registration number format is correct: `YYYY/COURSECODE/###` (e.g., 2026/MHC/005)
- [ ] Check /dev/mail for activation email
- [ ] Email contains correct name, student number, course, and activation link

#### 4. Create Account (Approval Mode)
- [ ] Set `REQUIRE_ADMISSION_APPROVAL=true` in site settings
- [ ] Find a SUBMITTED application
- [ ] Click "Submit for Principal approval" button
- [ ] Success message appears: "Submitted for Principal approval..."
- [ ] Log out and log in as Principal
- [ ] Navigate to `/principal/approvals`
- [ ] Find the ADMISSION approval request
- [ ] Approve with a note
- [ ] Log back in as Admin
- [ ] Check application status is ACCEPTED
- [ ] Student account created in "Awaiting acceptance" tab
- [ ] Check /dev/mail for activation email

#### 5. Awaiting Acceptance Tab
- [ ] Tab shows count of pending accounts
- [ ] Table displays: name, email, student number, days waiting, link expiry
- [ ] Expired links show "Expired" in red
- [ ] "Resend activation link" button works
- [ ] After resend, success message appears
- [ ] Check /dev/mail for new activation email
- [ ] Try resending again within 5 minutes - should show rate limit error

#### 6. Duplicate Prevention
- [ ] Try creating account from application with existing email
- [ ] Should show error: "A user account already exists for this email address."
- [ ] Try creating account from application with existing phone
- [ ] Should show error: "A user account already exists for this phone number."

#### 7. Student Number Generation
- [ ] Create multiple students for the same course
- [ ] Numbers should be sequential: 2026/MHC/001, 2026/MHC/002, 2026/MHC/003
- [ ] Create students for different courses
- [ ] Each course should have separate sequence: 2026/BHC/001, 2026/MHC/001
- [ ] Numbers should persist after page refresh

#### 8. Responsive Design
- [ ] Test at 390px width (mobile)
  - [ ] Tabs wrap correctly
  - [ ] Application cards stack properly
  - [ ] Buttons are accessible
  - [ ] No horizontal scroll
- [ ] Test at 1440px width (desktop)
  - [ ] Layout looks clean
  - [ ] Actions column properly aligned
  - [ ] Table in "Awaiting" tab readable

#### 9. Navigation & Permissions
- [ ] "Accounts" link appears in sidebar under "People"
- [ ] Link has UserCog icon
- [ ] Log in as Student - should NOT see Accounts link
- [ ] Try accessing `/admin/accounts` as Student - should redirect to 403
- [ ] Log in as Instructor - should NOT see Accounts link

#### 10. Audit Logging
- [ ] Create a student account
- [ ] Check audit_logs table for CREATE action on Application
- [ ] Resend an invitation
- [ ] Check audit_logs table for UPDATE action on User with event=invitation_resent
- [ ] Verify actorId, entityType, entityId, timestamp are correct

## Automated Tests

```bash
# Run all account creation tests
npm test -- account-creation

# Expected: 9/9 tests passing
# - 6 unit tests (student-creation.test.ts)
# - 3 e2e tests (account-creation-e2e.test.ts)
```

## Production Build Test

```bash
# Build and test production version
npm run build
npm start

# Navigate to /admin/accounts
# Verify all functionality works in production mode
```

## Edge Cases to Test

- [ ] Application with no email - should show message, no create button
- [ ] Application already linked to a user - should show "View student" link instead
- [ ] Token expired - resend should work
- [ ] Multiple admins creating accounts simultaneously - no duplicate numbers
- [ ] Phone number in various formats (+256, 0, international)
- [ ] Very long names and districts - should not break layout
- [ ] Empty/null optional fields - should not show or show "Not provided"

## Known Limitations

1. **Walk-in registration** - Not yet implemented (admin.md A3.2)
2. **CSV bulk import** - Not yet implemented (admin.md A3.2)
3. **Document management** - Not yet implemented (admin.md A3.5)
4. **Revoke invitation** - Not yet implemented (admin.md A3.3)
5. **Password reset link** - Not yet implemented (admin.md A3.3)
6. **Student detail enhancements** - Partial (admin.md A3.4)

## Issues Found

(Document any issues discovered during testing)

---

## Sign-off

- [ ] All manual tests completed
- [ ] All automated tests passing
- [ ] No console errors or warnings
- [ ] Responsive at 390px and 1440px
- [ ] Dark theme works correctly
- [ ] Audit logging verified
- [ ] Ready for user acceptance testing

Tested by: ___________________
Date: ___________________
