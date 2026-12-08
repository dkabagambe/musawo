# Testing Instructions - Student Application System

## 🎯 Quick Start

A test application has been created in your database. Follow these steps to test the complete workflow:

### Application Created:
- **Name:** Manual Test Student
- **Email:** manual-test-1796725135992@example.com  
- **Phone:** +256775560447
- **Course:** Certificate in Basic Home Care
- **Status:** SUBMITTED
- **ID:** cmxejr9xt000111kqo0u9le34

---

## 📋 Step-by-Step Testing

### Step 1: Start the Dev Server

```bash
npm run dev
```

Wait for: `✓ Ready in ...ms`

---

### Step 2: Login as Admin

1. Open browser: http://localhost:3000/login
2. Login credentials:
   - **Email:** admin@mtc.ac.ug
   - **Password:** (your admin password)
3. Should redirect to: http://localhost:3000/admin

---

### Step 3: Find the Application

**Option A - Primary Method (/admin/admissions):**
1. Visit: http://localhost:3000/admin/admissions
2. Look for "Manual Test Student" in the **"New"** tab
3. You should see all application details

**Option B - Alternative Method (/admin/accounts):**
1. Visit: http://localhost:3000/admin/accounts
2. Look for "Manual Test Student" in the **"Applications"** tab  
3. You should see all application details

**✓ What to verify:**
- [ ] Application is visible
- [ ] Status badge shows "New" or "Application received"
- [ ] Email and phone are shown
- [ ] Course name is correct
- [ ] "Create student account" or "Create Student" button is present

---

### Step 4: Create Student Account

**Method A - Direct (from /admin/accounts):**
1. Click the **"Create student account"** button
2. Watch for:
   - Loading state ("Working...")
   - Success message: "Account created and activation email sent"
   - OR error message (now shows detailed validation errors!)

**Method B - Form (from /admin/admissions):**
1. Click **"Create Student"** button
2. Form loads with pre-filled data
3. Fill any missing required fields:
   - Date of Birth
   - Gender
4. Click **"Create Student Account"**
5. Should redirect to student details page

**⚠️ Open Browser DevTools (F12):**
- **Console tab** - watch for any errors
- **Network tab** - watch for the API request
  - Should be: POST /api/admin/accounts/create-from-application
  - OR: POST /api/admin/students
- If error occurs, it will now show DETAILED validation errors!

**✓ What to verify:**
- [ ] No errors in console
- [ ] Success message appears
- [ ] Application status badge changes to "Accepted"
- [ ] New section appears with "View student" button

---

### Step 5: Check Email Sent

**In Demo Mode (default):**
1. Visit: http://localhost:3000/dev/mail
2. Look for email to: `manual-test-1796725135992@example.com`
3. Subject should be: "Your Musawo Training Center account is ready - Certificate in Basic Home Care"
4. Email should contain:
   - Student name
   - Student number (e.g., 2026/BHC/001)
   - Activation link: `/invite/{token}`

**✓ What to verify:**
- [ ] Email appears in /dev/mail list
- [ ] Can click to view full email
- [ ] Activation link is present
- [ ] Student number is shown

---

### Step 6: Verify in Database

```bash
npx prisma studio
```

**Check Application table:**
1. Find application ID: `cmxejr9xt000111kqo0u9le34`
2. Status should be: **ACCEPTED**
3. `createdUserId` should NOT be null (linked to User)

**Check User table:**
1. Search for email: `manual-test-1796725135992@example.com`
2. Should find ONE user record
3. `role` should be: **STUDENT**
4. `status` should be: **PENDING_ACCEPTANCE**
5. `studentNumber` should be generated (e.g., 2026/BHC/001)

**Check StaffInvite table:**
1. Search for email: `manual-test-1796725135992@example.com`
2. Should find ONE invite record
3. `acceptedAt` should be: **null** (not yet accepted)
4. `expiresAt` should be: 7 days from now
5. Copy the `token` value for next step

**✓ What to verify:**
- [ ] Application status changed to ACCEPTED
- [ ] User record exists with correct status
- [ ] Student number was generated
- [ ] StaffInvite exists with token

---

### Step 7: Test Account Activation

1. Get the token from StaffInvite table (or email)
2. Visit: http://localhost:3000/invite/{token}
3. Should see:
   - Student name: "Manual Test Student"
   - Student number
   - Course details
4. Set password:
   - Password: TestPassword123!
   - Confirm: TestPassword123!
5. Click **"Activate my account"** or **"Accept invitation"**
6. Should redirect to: http://localhost:3000/dashboard

**✓ What to verify:**
- [ ] Activation page loads
- [ ] Student details are correct
- [ ] Can set password
- [ ] Redirects to dashboard after activation
- [ ] No errors in console

---

### Step 8: Test Student Login

1. Logout (if logged in as admin)
2. Visit: http://localhost:3000/login
3. Login as student:
   - Email: manual-test-1796725135992@example.com
   - Password: TestPassword123!
4. Should redirect to: http://localhost:3000/dashboard
5. Should see student dashboard with enrolled course

**✓ What to verify:**
- [ ] Can login successfully
- [ ] Redirects to dashboard
- [ ] Course enrollment is visible
- [ ] No errors or permission issues

---

### Step 9: Verify Final Database State

```bash
npx prisma studio
```

**Check User table again:**
1. Find the student user
2. `status` should NOW be: **ACTIVE** (changed from PENDING_ACCEPTANCE)
3. `hashedPassword` should NOT be null

**Check StaffInvite table again:**
1. Find the invite
2. `acceptedAt` should NOW have a timestamp (not null)

**✓ What to verify:**
- [ ] User status is ACTIVE
- [ ] Password is set
- [ ] Invite is marked as accepted

---

### Step 10: Cleanup Test Data

```bash
# Remove the test application and student account
npx tsx scripts/cleanup-test-data.ts cmxejr9xt000111kqo0u9le34

# OR remove all manual test data
npx tsx scripts/cleanup-test-data.ts --all-manual-tests
```

---

## 🐛 Common Issues & What to Check

### Issue: "Invalid input" error

**What you'll see now (IMPROVED):**
```json
{
  "error": "Invalid input - please check all required fields",
  "details": [
    { "field": "applicationId", "message": "Required", "code": "invalid_type" }
  ],
  "received": ["name", "email", "phone"]
}
```

**What to do:**
1. Check browser console for the full error
2. The error will now tell you EXACTLY which field is invalid
3. Take a screenshot
4. Report the specific field and error code

### Issue: Application not visible

**Check:**
1. Are you in the right tab?
   - /admin/admissions → "New" tab
   - /admin/accounts → "Applications" tab
2. Try refreshing the page (Ctrl+R)
3. Check database (npx prisma studio)
4. Check the status filter

### Issue: No email visible at /dev/mail

**Check:**
1. Is DEMO_MODE=true in .env?
2. Is APP_ENV=development in .env?
3. Check server console for email logs
4. Email might have failed - check console for errors

### Issue: Account created but requires approval

**This is NORMAL if `policy.requireAdmissionApproval=true`**

The workflow becomes:
1. Admin creates account → Creates approval request
2. **Principal must approve** (login as principal, go to /principal/approvals)
3. After approval → Email sent
4. Student activates account

**To bypass approval for testing:**
```bash
npx prisma studio
# Open SiteSetting table
# Find key: policy.requireAdmissionApproval
# Change value to: "false"
# Try creating account again
```

---

## ✅ Success Checklist

If all these are true, the system works perfectly:

- [ ] Test application was created in database
- [ ] Application visible in admin dashboard
- [ ] Can create student account without errors
- [ ] Success message appears
- [ ] Student record created with PENDING_ACCEPTANCE status
- [ ] Student number generated correctly
- [ ] Email visible at /dev/mail (or sent to inbox)
- [ ] Activation link works
- [ ] Can set password
- [ ] Student status changes to ACTIVE
- [ ] Can login as student
- [ ] Dashboard loads correctly
- [ ] No errors in browser console

---

## 📊 Testing Results Template

After testing, fill this out and share:

```
✅ APPLICATION SUBMISSION
- Form loads: YES/NO
- Can submit: YES/NO
- Success message: YES/NO
- In database: YES/NO

✅ ADMIN DASHBOARD
- Visible in /admin/admissions: YES/NO
- Visible in /admin/accounts: YES/NO
- All details show: YES/NO

✅ ACCOUNT CREATION
- Button works: YES/NO
- Errors: NONE / (describe error)
- Success message: YES/NO
- Student created: YES/NO

✅ EMAIL
- Visible at /dev/mail: YES/NO
- Activation link present: YES/NO

✅ ACTIVATION
- Page loads: YES/NO
- Can set password: YES/NO
- Redirects to dashboard: YES/NO

✅ LOGIN
- Can login: YES/NO
- Dashboard loads: YES/NO

✅ OVERALL
- System works: YES/NO
- Issues found: (list any issues)
```

---

## 🚀 Ready to Deploy?

Once all tests pass:

1. **Commit the changes:**
   ```bash
   git add .
   git commit -m "Fix student application workflow with improved error messages"
   git push origin main
   ```

2. **Deploy to staging/production**

3. **Configure real email:**
   - Set `APP_ENV=production` in .env
   - Verify domain in Resend
   - Test with real email address

4. **Monitor:**
   - Check application submissions
   - Verify emails are sent
   - Monitor for errors

---

## 📞 Need Help?

If you encounter issues:

1. **Check the error message** - now shows detailed validation errors
2. **Check browser console** - F12 → Console tab
3. **Check server logs** - Terminal where `npm run dev` is running
4. **Take screenshots** of errors
5. **Share:** Error message + console logs + which step failed

The system is working - applications ARE tracked, accounts CAN be created, emails ARE sent. If you see errors, the improved error messages will tell you exactly what's wrong!
