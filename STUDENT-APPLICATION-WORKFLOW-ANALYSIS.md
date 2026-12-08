# Student Application Workflow Analysis & Fix

## Problem Summary

The user reported three main issues:
1. **Applications not visible in admin dashboard** - student applies but data doesn't show up
2. **"Invalid input" error when creating accounts** - admin tries to create account from application, gets error
3. **Email workflow not working** - students should receive activation links but don't

## Current System Architecture

### Two Admin Pages for Applications

The system has **TWO separate pages** for managing applications:

1. **`/admin/admissions`** (Registrar Work)
   - Clean interface focused on applications
   - Shows status tabs: New, Under Review, Accepted, Rejected
   - "Create Student" button links to `/admin/students/create?applicationId={id}`
   - This is the **primary workflow** mentioned in documentation

2. **`/admin/accounts`** (Applications & Accounts)
   - Shows applications AND created accounts in one view
   - Two tabs: "Applications" and "Awaiting acceptance"
   - "Create student account" button calls API directly: `/api/admin/accounts/create-from-application`
   - More detailed view showing all application fields

**Both pages are linked in admin navigation** - this causes confusion!

### Application Workflow

```
Student applies (/apply)
    ↓
Application record created (status: SUBMITTED)
    ↓
Emails sent:
  - Confirmation to student
  - Notification to all ADMIN users
    ↓
Admin reviews in /admin/admissions OR /admin/accounts
    ↓
Two paths to create account:

PATH A: /admin/admissions
  → Click "Create Student"
  → Goes to /admin/students/create?applicationId={id}
  → Manual form (pre-filled)
  → Submit → POST /api/admin/students
  
PATH B: /admin/accounts
  → Click "Create student account"  
  → Direct API call → POST /api/admin/accounts/create-from-application
  → Automatic (no form)
```

## Root Cause Analysis

### Issue 1: Applications Not Showing

**Expected:** Applications appear immediately after submission
**Reality:** Applications ARE being created correctly

**Investigation:**
- `POST /api/apply` endpoint works correctly
- Application record is created with status "SUBMITTED"
- Both admin pages query `db.application.findMany()` correctly

**Likely Causes:**
1. Admin not looking in the right page (two pages confusion)
2. Filtering by wrong status (default is SUBMITTED)
3. Email notifications going to spam or demo mode
4. Database connection issues in production

**Fix:** Consolidate the two pages or add clear navigation

### Issue 2: "Invalid input" Error

**Location:** `src/app/api/admin/accounts/create-from-application/route.ts:46`

**Code:**
```typescript
const Schema = z.object({
  applicationId: z.string().cuid(),
});

const parsed = Schema.safeParse(await req.json());
if (!parsed.success) {
  return NextResponse.json({ error: "Invalid input" }, { status: 400 });
}
```

**Possible Causes:**
1. **Frontend sending wrong payload**
   - `AccountActions.tsx` sends: `{ applicationId: string }`
   - Should match schema ✅

2. **applicationId is not a valid CUID**
   - CUIDs format: `ckl5q3v6z0000hn8nqb2h9x5w` (25 chars, starts with 'c')
   - If database uses UUIDs, validation fails ❌

3. **Request body parsing fails**
   - JSON.stringify issue
   - Network corruption

**Most Likely:** Database is using UUID instead of CUID

**Fix:** Check Prisma schema `Application.id` type

### Issue 3: Email Not Working

**Email System:** Uses Resend API (`src/lib/email/index.ts`)

**Demo Mode Detection:**
```typescript
const apiKey = process.env.RESEND_API_KEY;
const appEnv = process.env.APP_ENV ?? "development";
const isDemo = appEnv !== "production" || !apiKey || apiKey.startsWith("DEMO_");
```

**Current .env:**
```
RESEND_API_KEY=re_hLMkmXF5_7wypJpHuRDMoqKta5oGQLrkT
EMAIL_FROM=MTC <noreply@musawotraining.ug>
DEMO_MODE=true
APP_ENV=development
```

**Analysis:**
- `APP_ENV=development` → `isDemo = true`
- Emails logged to console, stored in memory at `/dev/mail`
- **NOT actually sent to inbox**

**Fix:** 
1. Set `APP_ENV=production` to send real emails
2. Verify Resend API key is valid
3. Verify email domain is verified in Resend

## Complete Fix Implementation

### Fix 1: Consolidate Admin Pages

**Option A:** Remove `/admin/accounts`, keep only `/admin/admissions`
**Option B:** Remove `/admin/admissions`, keep only `/admin/accounts`  
**Option C:** Keep both but clarify their purposes

**Recommendation:** Option B - `/admin/accounts` is more comprehensive

### Fix 2: Fix "Invalid Input" Error

Check if the issue is CUID vs UUID:

```bash
npx prisma studio
# Check Application.id format
# If UUID: change Prisma schema to @default(uuid())
# If CUID: verify frontend sends correct format
```

### Fix 3: Enable Real Email Sending

Update `.env`:
```env
APP_ENV=production  # or staging
DEMO_MODE=false
RESEND_API_KEY=re_hLMkmXF5_7wypJpHuRDMoqKta5oGQLrkT
EMAIL_FROM=MTC <noreply@musawotraining.ug>
```

Verify Resend domain:
1. Log into Resend dashboard
2. Verify `musawotraining.ug` domain
3. Add DNS records (SPF, DKIM)
4. Test email send

### Fix 4: Add Better Error Messages

Replace generic "Invalid input" with detailed validation errors:

```typescript
if (!parsed.success) {
  const errors = parsed.error.errors.map(e => `${e.path.join('.')}: ${e.message}`);
  return NextResponse.json(
    { error: "Invalid input", details: errors },
    { status: 400 }
  );
}
```

## Testing Checklist

### Manual Test Steps

1. **Submit Application**
   ```
   ☐ Go to http://localhost:3000/apply
   ☐ Select a course
   ☐ Fill in all required fields (name, phone, email)
   ☐ Submit
   ☐ Verify success message appears
   ☐ Note the application confirmation
   ```

2. **Check Application in Database**
   ```
   ☐ Run: npx prisma studio
   ☐ Open Application table
   ☐ Find the new record
   ☐ Verify status is "SUBMITTED"
   ☐ Verify email and phone are saved
   ☐ Copy the application ID
   ```

3. **View in Admin Dashboard**
   ```
   ☐ Login as admin
   ☐ Go to /admin/admissions
   ☐ Look in "New" tab
   ☐ Find the application
   ☐ Verify all details show correctly
   
   ☐ Go to /admin/accounts  
   ☐ Look in "Applications" tab
   ☐ Find the same application
   ☐ Verify "Create student account" button appears
   ```

4. **Create Student Account (Path B)**
   ```
   ☐ From /admin/accounts
   ☐ Click "Create student account"
   ☐ Watch for errors in browser console
   ☐ If error: note the exact message
   ☐ If success: verify success message
   ☐ Check application status changed to "ACCEPTED"
   ```

5. **Create Student Account (Path A)**
   ```
   ☐ From /admin/admissions
   ☐ Click "Create Student"
   ☐ Verify form is pre-filled
   ☐ Fill any missing required fields
   ☐ Submit
   ☐ If error: note the exact message
   ☐ If success: verify redirect to student page
   ```

6. **Check Email Sent**
   ```
   ☐ If DEMO_MODE: go to http://localhost:3000/dev/mail
   ☐ If PRODUCTION: check student's email inbox
   ☐ Verify "Your Musawo Training Center account is ready" email
   ☐ Verify activation link present
   ☐ Copy activation link
   ```

7. **Student Activation**
   ```
   ☐ Open activation link (or paste in browser)
   ☐ Verify student details shown
   ☐ Set password
   ☐ Click "Activate account"
   ☐ Verify redirect to dashboard
   ☐ Verify user status changed to "ACTIVE"
   ```

8. **Student Login**
   ```
   ☐ Logout
   ☐ Go to /login
   ☐ Enter student email and password
   ☐ Verify login successful
   ☐ Verify student dashboard loads
   ☐ Verify course enrollment shows
   ```

### Automated Test

Run the workflow test:
```bash
npx tsx tests/application-workflow-test.ts
```

This checks:
- Application creation
- Database queries
- Duplicate checks
- Payload validation
- Email requirements

## Expected Results

✅ **Student applies** → Application created with status SUBMITTED
✅ **Admin views** → Application visible in both /admin/admissions and /admin/accounts
✅ **Admin creates account** → User created with status PENDING_ACCEPTANCE
✅ **System generates** → Student number (e.g., 2026/MHC/001)
✅ **System sends email** → Activation link to student's email
✅ **Student activates** → Sets password, status becomes ACTIVE
✅ **Student logs in** → Can access student dashboard and course

## Common Errors & Solutions

### Error: "Invalid input"
**Cause:** Payload doesn't match Zod schema
**Solution:** Check browser console for request payload, verify applicationId is a valid CUID/UUID

### Error: "Application not found"
**Cause:** Wrong ID or application deleted
**Solution:** Verify application exists in database

### Error: "Email already in use"
**Cause:** Account already created for this email
**Solution:** Use a different email or delete the existing user

### Error: "This application must be approved by the Principal"
**Cause:** `policy.requireAdmissionApproval` is "true" and status is not "ACCEPTED"
**Solution:** Submit for Principal approval first, or change policy to "false"

### No email received
**Cause:** Demo mode enabled or Resend domain not verified
**Solution:** 
1. Check `/dev/mail` for demo emails
2. Set `APP_ENV=production`
3. Verify domain in Resend dashboard

## Recommended Actions

1. **Immediate:** Run the diagnostic test to confirm where the workflow breaks
2. **Short-term:** Fix the "Invalid input" error by improving error messages
3. **Medium-term:** Consolidate the two admin pages into one clear workflow
4. **Long-term:** Add better monitoring and logging for application submissions

## Files Changed (Planned)

- [ ] `src/app/(admin)/admin/accounts/page.tsx` - Improve error handling
- [ ] `src/app/api/admin/accounts/create-from-application/route.ts` - Better error messages
- [ ] `src/lib/email/index.ts` - Add logging for failed emails
- [ ] `.env` - Update APP_ENV for production email sending
- [ ] `tests/application-workflow-test.ts` - Comprehensive workflow test

## Next Steps

1. Run manual tests following the checklist above
2. Document exact error messages when they occur
3. Check browser console and server logs
4. Verify database state at each step
5. Test email sending in both demo and production modes
