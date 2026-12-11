# 📧 Production Email Sending Instructions

## Overview

The script `scripts/send-invites-production.ts` will send actual emails to the three students via Resend API. This script **must be run on the production server** where the environment variables are properly configured.

---

## ⚠️ Prerequisites

Before running this script on production, ensure:

1. ✅ **RESEND_API_KEY** is configured in production environment
2. ✅ **EMAIL_FROM** is set (e.g., `Musawo Training Center <admin@mtc.ac.ug>`)
3. ✅ **NEXTAUTH_URL** is set to `https://mtc.ac.ug`
4. ✅ Database is accessible (DATABASE_URL configured)
5. ✅ The three student accounts exist with active invite tokens

---

## 🚀 How to Run on Production Server

### Step 1: SSH into Production Server

```bash
ssh user@your-production-server.com
```

### Step 2: Navigate to Project Directory

```bash
cd /path/to/musawo
```

### Step 3: Pull Latest Code

```bash
git pull origin main
```

### Step 4: Install Dependencies (if needed)

```bash
npm install
```

### Step 5: Run the Email Sending Script

```bash
npx ts-node --compiler-options '{"module":"CommonJS"}' scripts/send-invites-production.ts
```

---

## 📋 What the Script Does

1. **Checks environment** - Verifies RESEND_API_KEY exists
2. **Finds students** - Looks up each student by email
3. **Gets active invites** - Finds valid, unexpired invite tokens
4. **Sends emails** - Uses Resend API to send HTML + plain text emails
5. **Reports results** - Shows success/failure for each email

---

## 📧 Students That Will Receive Emails

1. **Twinomugisha Macklean**
   - Email: twinomugishamacklean02@gmail.com
   - Student Number: 2026/BHC/016

2. **Nakiwuge Flavia**
   - Email: matovurichard201@gmail.com
   - Student Number: 2026/BHC/015

3. **Nakitende Jovia**
   - Email: ssemwangarogers88@gmail.com
   - Student Number: 2026/BHC/017

---

## ✅ Expected Output

```
📧 Sending invite emails to students...

✓ Email from: Musawo Training Center <admin@mtc.ac.ug>
✓ Site URL: https://mtc.ac.ug
✓ Resend API Key: re_PZGvs4p...

📝 Processing: 2026/BHC/016 (twinomugishamacklean02@gmail.com)
   ✓ Found: Twinomugisha macklean (PENDING_ACCEPTANCE)
   ✓ Active invite found (expires: 12/18/2026)
   ✓ Email sent successfully! (ID: xxx)
   ✓ Invite URL: https://mtc.ac.ug/invite/...
   ✅ SUCCESS

📝 Processing: 2026/BHC/015 (matovurichard201@gmail.com)
   ✓ Found: Nakiwuge Flavia (PENDING_ACCEPTANCE)
   ✓ Active invite found (expires: 12/18/2026)
   ✓ Email sent successfully! (ID: xxx)
   ✓ Invite URL: https://mtc.ac.ug/invite/...
   ✅ SUCCESS

📝 Processing: 2026/BHC/017 (ssemwangarogers88@gmail.com)
   ✓ Found: Nakitende jovia (PENDING_ACCEPTANCE)
   ✓ Active invite found (expires: 12/18/2026)
   ✓ Email sent successfully! (ID: xxx)
   ✓ Invite URL: https://mtc.ac.ug/invite/...
   ✅ SUCCESS

======================================================================
SUMMARY:

✅ Successfully sent: 3
❌ Failed: 0

SENT TO:
  ✓ Twinomugisha macklean (2026/BHC/016)
    Email: twinomugishamacklean02@gmail.com
    Resend ID: xxx

  ✓ Nakiwuge Flavia (2026/BHC/015)
    Email: matovurichard201@gmail.com
    Resend ID: xxx

  ✓ Nakitende jovia (2026/BHC/017)
    Email: ssemwangarogers88@gmail.com
    Resend ID: xxx

======================================================================

✅ Email sending complete!
```

---

## ❌ Troubleshooting

### Error: RESEND_API_KEY not found
**Solution:** Set the environment variable on production server
```bash
export RESEND_API_KEY=re_your_key_here
```

### Error: Student not found
**Solution:** Verify the student email exists in the database
```bash
npx prisma studio
# Check the users table
```

### Error: No active invite token
**Solution:** Regenerate the invite tokens
```bash
npx ts-node --compiler-options '{"module":"CommonJS"}' scripts/regenerate-all-three-invites.ts
```

### Error: Module not found
**Solution:** Install dependencies
```bash
npm install
npm install resend
```

---

## 🔄 Alternative: Run Locally (Won't Send Real Emails)

If you run this script locally, it will fail with:
```
❌ ERROR: RESEND_API_KEY not found in environment variables
```

This is expected. Local environment uses demo mode and doesn't send real emails.

---

## 📝 Email Content

Each student will receive a professional HTML email with:
- Welcome header
- Student number and course name
- Prominent "Activate My Account" button
- Invite link (also as plain text)
- Expiry warning (7 days)
- List of features they'll access
- Contact information

The email also includes a plain text version for email clients that don't support HTML.

---

## ✅ Verification

After running the script, you can verify emails were sent by:

1. **Check Resend Dashboard:**
   - Go to https://resend.com/emails
   - Look for the three emails sent

2. **Check with students:**
   - Ask them to check their inbox (and spam folder)

3. **Database check:**
   - The StaffInvite records should still exist (they're not deleted after sending)

---

## 🔐 Security Notes

- ✅ Script only sends to the three specific student emails (hardcoded)
- ✅ Uses existing invite tokens (doesn't create new ones)
- ✅ Requires production environment with proper API keys
- ✅ All invite links use HTTPS production domain
- ✅ Tokens expire after 7 days

---

## 📞 Support

If you encounter issues running this script on production:
1. Check the error message
2. Verify environment variables are set
3. Ensure database is accessible
4. Check that invite tokens haven't expired

---

**Ready to send emails! Run this on your production server.** 🚀
