# How to Resend Activation Emails to Students

## Quick Guide

When a student doesn't receive their activation email, you can easily resend it from the admin panel.

---

## Method 1: Using the Admin Panel (Recommended)

### Step-by-Step:

1. **Login as Admin**
   - Go to: `https://mtc.ac.ug/login`
   - Use your admin credentials

2. **Navigate to Accounts Page**
   - Go to: `https://mtc.ac.ug/admin/accounts`
   - Or click "Accounts" in the navigation menu

3. **Find the Student**
   
   **Option A - In Applications Tab:**
   - Look for the student's name in the applications list
   - If their account was already created, you'll see "View student" button
   - Below that, look for "Resend activation link" button

   **Option B - In Pending Students Tab:**
   - Click the "Pending Students" tab at the top
   - Find the student by name or email
   - Click "Resend activation link" button

4. **Click "Resend activation link"**
   - The button will show "Sending..."
   - After a few seconds, you'll see "New link sent."
   - The email is now on its way to the student!

---

## Example: Mugisha Andrew

**Student Details:**
- Name: Mugisha Andrew
- Email: cybersmartug@gmail.com
- Phone: 256773445535
- Student Number: 2026/GEN/001
- Course: Certificate in Basic Home Care (March 2027)
- Status: PENDING_ACCEPTANCE

**How to Resend:**
1. Go to `/admin/accounts`
2. Find "mugisha andrew" in the list
3. Click "Resend activation link"
4. Done! Email sent to cybersmartug@gmail.com

---

## Method 2: Using the Command Line (Technical)

If the admin panel is unavailable, use this script:

```bash
cd /home/daniel/websites/musawo
npx tsx -e "
import { db } from './src/lib/db';
import { sendEmail } from './src/lib/email';
import { randomBytes } from 'crypto';

async function resend() {
  const email = 'cybersmartug@gmail.com'; // Change this
  
  const student = await db.user.findUnique({
    where: { email },
    include: { 
      applications: { 
        include: { course: true },
        orderBy: { createdAt: 'desc' },
        take: 1
      }
    }
  });
  
  if (!student) {
    console.log('Student not found');
    return;
  }
  
  // Delete old invites
  await db.staffInvite.deleteMany({
    where: { email, acceptedAt: null }
  });
  
  // Create new invite
  const token = randomBytes(32).toString('hex');
  await db.staffInvite.create({
    data: {
      email: student.email,
      role: 'STUDENT',
      token,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      createdById: 'system',
      userId: student.id,
      courseId: student.applications[0]?.courseId,
      intakeId: student.applications[0]?.intakeId
    }
  });
  
  // Send email
  const siteUrl = process.env.NEXTAUTH_URL || 'https://mtc.ac.ug';
  await sendEmail({
    to: student.email,
    subject: \`Your Musawo Training Center account is ready - \${student.applications[0]?.course?.title}\`,
    template: 'student-invite',
    variables: {
      name: student.name,
      studentNumber: student.studentNumber || 'Pending',
      courseName: student.applications[0]?.course?.title || 'your course',
      inviteUrl: \`\${siteUrl}/invite/\${token}\`
    }
  });
  
  console.log('✅ Email sent to', student.email);
  await db.\$disconnect();
}

resend();
"
```

---

## Important Notes

### Rate Limiting
- System allows 1 resend per student every 5 minutes
- If you try too soon, you'll see: "A link was sent recently. Try again in five minutes."

### Token Invalidation
- When you resend, the old activation link stops working
- Only the newest link will work
- This is a security feature to prevent multiple activations

### Token Expiry
- Each activation link is valid for **7 days**
- After 7 days, you need to resend
- The system will show expiry date when you resend

### Email Delivery
- Emails are sent via Resend API
- Usually delivered within 1-2 minutes
- Ask student to check spam/junk folder if not received

---

## Troubleshooting

### Student Didn't Receive Email

**Check:**
1. ✅ Email address is correct in the system
2. ✅ Student checks spam/junk folder
3. ✅ Search inbox for "Musawo Training Center"
4. ✅ Check the email address typos

**Solution:**
- Use "Resend activation link" button
- Email will be sent again with a new 7-day link

### "Resend" Button Not Showing

**Reason:** Student may have already activated

**Check:**
- Look at student status in `/admin/students/[id]`
- If status is `ACTIVE`, they already activated
- If status is `PENDING_ACCEPTANCE`, button should show

### Email Sent But Student Can't Find It

**Common Issues:**
1. **Spam Filter:** Check spam/junk/promotions folders
2. **Wrong Email:** Verify email address in admin panel
3. **Typo:** Check for extra spaces or typos in email

**Solutions:**
1. Ask student to search for "Musawo" in their email
2. Ask for alternate email address
3. Check Resend dashboard for bounce notifications

### Link Expired

**Message:** "This invitation link has expired"

**Solution:**
- Use "Resend activation link" button
- Student gets fresh 7-day link

---

## What the Student Receives

### Email Subject
```
Your Musawo Training Center account is ready - Certificate in Basic Home Care
```

### Email Content
```
Dear mugisha andrew,

The Academic Registrar has created a student account for you 
at Musawo Training Center.

[Activate my account] (button)

Your student number is: 2026/GEN/001
Course: Certificate in Basic Home Care

If your details are not correct, use the "These details are wrong" 
option on the activation page.

Contact: admissions@mtc.ac.ug | +256 709 184 468
```

---

## Activation Process

### What the Student Does:

1. **Opens Email**
   - Receives email at their registered address
   - Subject: "Your Musawo Training Center account is ready"

2. **Clicks Activation Link**
   - Opens: `https://mtc.ac.ug/invite/[TOKEN]`
   - Sees their details: name, email, student number, course

3. **Reviews Details**
   - Checks if name, email, phone are correct
   - Can click "These details are wrong" if needed

4. **Sets Password**
   - Creates a secure password
   - Confirms password
   - Submits form

5. **Account Activated**
   - Status changes: `PENDING_ACCEPTANCE` → `ACTIVE`
   - Redirected to login page
   - Can now log in and access student portal

---

## Security Features

### 1. Single-Use Tokens
- Each link works only once
- After activation, token is marked as used
- Cannot be reused

### 2. Time-Limited
- Links expire after 7 days
- Must resend if expired
- Prevents old links from being misused

### 3. Token Rotation
- Resending invalidates old tokens
- Only newest token works
- Prevents multiple active links

### 4. Rate Limiting
- Max 1 resend per 5 minutes per student
- Prevents email spam
- Reduces abuse potential

---

## Admin Panel Locations

### Where to Find Resend Button

1. **`/admin/accounts`** (Accounts page)
   - Applications tab → Find student → "Resend activation link"
   - Pending Students tab → Find student → "Resend activation link"

2. **`/admin/students/[id]`** (Student detail page)
   - If status is `PENDING_ACCEPTANCE`
   - Shows "Resend activation link" button

3. **`/admin/invites`** (Invites page)
   - Shows all pending invites
   - Can resend from there

---

## API Endpoint

The resend functionality uses this endpoint:

**Endpoint:** `POST /api/admin/accounts/resend`

**Request Body:**
```json
{
  "studentId": "cmxl7rf5300013ufjn4i52bv0"
}
```

**Success Response:**
```json
{
  "ok": true,
  "message": "A new activation link was sent to cybersmartug@gmail.com. The previous link no longer works."
}
```

**Error Responses:**
```json
// Too soon
{
  "error": "A link was sent recently. Try again in five minutes."
}

// Already activated
{
  "error": "This student has already activated their account."
}

// Student not found
{
  "error": "Student not found"
}
```

---

## Permissions Required

To resend activation emails, you need:
- Role: `ADMIN`, `REGISTRAR`, or `SYSTEM_ADMIN`
- Permission: `invites.resend`

If you see "Forbidden" error, contact your system administrator.

---

## Monitoring

### Check Email Status

**In Resend Dashboard:**
- Go to: https://resend.com/emails
- Search for student's email address
- View delivery status, opens, clicks

**In Application:**
- Check `failed_emails` table for any failures
- Review audit logs for resend history
- Monitor `staff_invites` table for expiry dates

### Audit Trail

Every resend is logged in the audit system:
- Actor: Admin who clicked resend
- Action: UPDATE
- Entity: User (student)
- Metadata: `invitation_resent` event

---

## Summary

✅ **Resending activation emails is easy:**
1. Go to `/admin/accounts`
2. Find the student
3. Click "Resend activation link"
4. Done!

✅ **Student receives:**
- Email with activation link
- 7-day validity period
- Their student number and course info
- Instructions to activate

✅ **Security is built-in:**
- Old links automatically invalidated
- 7-day expiry
- Rate limiting
- Audit logging

---

**Last Updated:** December 13, 2026  
**Status:** Fully operational
