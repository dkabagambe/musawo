# Email System Documentation - Student Account Creation

## ✅ Current Implementation Status

The email notification system for student account creation is **FULLY IMPLEMENTED AND CONFIGURED**.

---

## How It Works

### 1. Admin Creates Student from Application

**Route:** `POST /api/admin/accounts/create-from-application`

**Flow:**
1. Admin views an application in `/admin/accounts` or `/admin/admissions`
2. Clicks "Create Student" button
3. System creates:
   - User account with status `PENDING_ACCEPTANCE`
   - Unique student registration number (e.g., `NUR-001-2026`)
   - Student profile with application data
   - Single-use activation token (valid 7 days)
4. **Email sent automatically** to the applicant's email address
5. Application status updated to `ACCEPTED`

**Code Location:** `src/app/api/admin/accounts/create-from-application/route.ts` (lines 189-201)

---

### 2. Admin Creates Walk-in Student

**Route:** `POST /api/admin/students`

**Flow:**
1. Admin goes to `/admin/students/create`
2. Fills in student details manually
3. System creates student account
4. **Two scenarios:**
   - **If `requireAdmissionApproval=true`**: Submits for Principal approval, email sent AFTER approval
   - **If `requireAdmissionApproval=false`**: Email sent IMMEDIATELY

**Code Location:** `src/app/api/admin/students/route.ts` (lines 192-202)

---

## Email Content

**Template:** `student-invite` (defined in `src/lib/email/index.ts`)

**Subject:** 
```
Your Musawo Training Center account is ready - [Course Name]
```

**Content Includes:**
- Personalized greeting with student's name
- Secure activation link button (valid for 7 days)
- Student registration number
- Course name
- Instructions to activate account and set password
- Option to dispute incorrect details
- Contact information

**Example:**
```
Dear John Doe,

The Academic Registrar has created a student account for you at Musawo Training Center.

[Activate my account] (button)

Your student number is: NUR-001-2026
Course: Certificate in Nursing

If your details are not correct, use the "These details are wrong" option 
on the activation page and the Registrar will be notified.

Contact: admissions@mtc.ac.ug | +256 709 184 468
```

---

## Configuration

### Environment Variables (Configured ✅)

```env
RESEND_API_KEY=re_*************************** # (configured and active)
EMAIL_FROM=Musawo Training Center <admin@mtc.ac.ug>
NEXTAUTH_URL=https://mtc.ac.ug
APP_ENV=staging
```

### Email Provider
- **Service:** Resend (https://resend.com)
- **Status:** ✅ Active and configured
- **From Address:** `admin@mtc.ac.ug`

---

## Student Activation Process

1. **Student receives email** with activation link: `https://mtc.ac.ug/invite/[TOKEN]`
2. Student clicks the link (valid for 7 days)
3. **Activation page** (`/invite/[token]`) shows:
   - Student's name, email, phone
   - Student number
   - Course and intake
   - Password creation form
   - "These details are wrong" option
4. Student sets password and submits
5. Account status changes from `PENDING_ACCEPTANCE` → `ACTIVE`
6. Student can now log in at `https://mtc.ac.ug/login`

---

## Related Email Templates

The system includes these other email templates (all configured):

1. **application-confirmation** - Sent when someone submits the public apply form
2. **application-received-registrar** - Notifies registrar of new application
3. **application-accepted** - Alternative acceptance notification
4. **application-rejected** - Rejection notification
5. **password-reset** - Password reset emails
6. **payment-receipt** - Payment confirmations
7. **certificate-issued** - Certificate ready notifications

---

## Testing in Development

When `APP_ENV=development`:
- Emails are logged to console (not sent)
- Viewable at `/dev/mail` endpoint
- No Resend API calls made

When `APP_ENV=staging` or `APP_ENV=production`:
- Emails are sent via Resend API
- If sending fails, queued in `failed_emails` table for retry

---

## Admin Actions

### Resend Activation Email
If a student didn't receive the email:

1. Go to `/admin/accounts`
2. Find the student in "Pending Student Accounts" section
3. Click "Resend activation email"
4. New token generated, old one invalidated

**API:** `POST /api/admin/accounts/resend`

### Revoke Invitation
To invalidate all activation links for a student:

1. Go to `/admin/invites/student/[id]`
2. Click "Revoke"
3. All unaccepted invites deleted

**API:** `POST /api/admin/invites/student/[id]`

---

## Code References

| File | Purpose |
|------|---------|
| `src/lib/email/index.ts` | Email templates and sending logic |
| `src/app/api/admin/accounts/create-from-application/route.ts` | Create from application + send email |
| `src/app/api/admin/students/route.ts` | Create walk-in student + send email |
| `src/app/api/admin/accounts/resend/route.ts` | Resend activation email |
| `src/app/(admin)/admin/students/create/StudentCreateForm.tsx` | Student creation form UI |
| `src/app/(admin)/admin/accounts/page.tsx` | View applications and pending accounts |

---

## Security Features

1. **Single-use tokens** - Each activation link works only once
2. **7-day expiry** - Links expire after 7 days
3. **Token invalidation** - Old tokens deleted when new ones generated
4. **Secure random generation** - 32-byte cryptographically secure tokens
5. **Email verification** - Student must have access to the email address
6. **Detail verification** - Student can dispute incorrect information

---

## Troubleshooting

### Student didn't receive email?

1. Check spam/junk folder
2. Verify email address is correct in admin panel
3. Use "Resend activation email" button
4. Check `/dev/mail` in development mode
5. Check `failed_emails` table in database

### Email bounced?

1. Verify email address format
2. Check Resend dashboard for bounce reason
3. Update student email in admin panel
4. Resend activation email

### Token expired?

1. Use "Resend activation email" button
2. New 7-day token generated automatically
3. Old token invalidated

---

## Database Schema

### StaffInvite Table
Stores activation tokens:

```prisma
model StaffInvite {
  id          String    @id @default(cuid())
  email       String
  role        Role
  token       String    @unique
  expiresAt   DateTime
  acceptedAt  DateTime?
  createdById String
  userId      String?   // Links to User after account created
  courseId    String?
  intakeId    String?
  createdAt   DateTime  @default(now())
}
```

### User Status Flow
```
PENDING_ACCEPTANCE → (student activates account) → ACTIVE
```

---

## Summary

✅ **System is fully operational**
- Emails sent automatically when admin creates student
- Secure 7-day activation links
- Professional email template with school branding
- Resend integration active and working
- Fallback to console logging in development
- Failed email retry queue implemented

**No further action needed** - the feature is complete and working as designed.

---

Last Updated: December 13, 2026
