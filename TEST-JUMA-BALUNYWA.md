# Test Application: Juma Balunywa

## ✅ Application Created Successfully!

**Application ID:** `cmxekj5xy0001ypoltwka191g`

### Student Details:
- **Name:** Juma Balunywa
- **Email:** cybersmartug@gmail.com
- **Phone:** 0773445535
- **D.O.B:** 29/05/2002
- **Gender:** Male
- **District:** Mukono
- **Highest Qualification:** S.6 (A-Level)
- **Emergency Contact:** 0789370409
- **Course:** Certificate in Basic Home Care (BHC)
- **Status:** SUBMITTED (waiting for admin to create account)

---

## 🚀 TESTING STEPS

### Step 1: Start the Development Server

```bash
npm run dev
```

Wait for: `✓ Ready in ...ms`

---

### Step 2: Login as Admin

1. Open browser: **http://localhost:3000/login**
2. Enter credentials:
   - **Email:** `admin@mtc.ac.ug`
   - **Password:** (your admin password)
3. Should redirect to: http://localhost:3000/admin

---

### Step 3: Find Juma's Application

**Option A (Recommended):**
1. Go to: **http://localhost:3000/admin/admissions**
2. Click on the **"New"** tab
3. Look for: **"Juma Balunywa"**

**Option B:**
1. Go to: **http://localhost:3000/admin/accounts**
2. Look in the **"Applications"** tab
3. Find: **"Juma Balunywa"**

You should see:
- ✅ Full name: Juma Balunywa
- ✅ Email: cybersmartug@gmail.com
- ✅ Phone: 0773445535
- ✅ Course: Certificate in Basic Home Care
- ✅ Status badge: "New" or "Application received"

---

### Step 4: Create Student Account

**Method A - Quick (from /admin/accounts):**
1. Click the **"Create student account"** button
2. Watch for:
   - Loading state: "Working..."
   - Success message: "Account created and activation email sent"
   - OR detailed error message if something fails

**Method B - Form (from /admin/admissions):**
1. Click **"Create Student"** button
2. Form loads pre-filled with Juma's data
3. Verify all fields are correct
4. Click **"Create Student Account"**

**⚠️ IMPORTANT - Open Browser DevTools (F12):**
- **Console tab** - Check for any errors
- **Network tab** - Watch the API request
- If error appears, it will show EXACTLY what's wrong!

---

### Step 5: Check Email Sent

**Configuration Updated:** Emails will now be sent to REAL inbox!

**Check 1 - Server Console:**
Look at the terminal where `npm run dev` is running. You should see:
```
[email] to=cybersmartug@gmail.com subject="Your Musawo Training Center account is ready - Certificate in Basic Home Care"
```

**Check 2 - Gmail Inbox:**
1. Open Gmail: https://mail.google.com
2. Login to: cybersmartug@gmail.com
3. Look for email from: **MTC <noreply@musawotraining.ug>**
4. Subject: **"Your Musawo Training Center account is ready - Certificate in Basic Home Care"**
5. Email should contain:
   - Welcome message for Juma Balunywa
   - Student number (e.g., 2026/BHC/001 or 2027/BHC/001)
   - **Activation link** (this is what you need!)
   - Valid for 7 days

**Check 3 - Spam/Promotions:**
If not in inbox, check:
- Spam folder
- Promotions tab
- Updates tab

**Backup - Demo Mode (if real email fails):**
If email doesn't arrive in Gmail:
1. Go to: http://localhost:3000/dev/mail
2. Look for email to cybersmartug@gmail.com
3. Click to view
4. Copy the activation link

---

### Step 6: Activate Juma's Account

1. **Click the activation link** from the email
   - Format: `http://localhost:3000/invite/{token}`
   - OR copy and paste it into browser

2. **Account Activation Page** should load showing:
   - Name: Juma Balunywa
   - Student Number: 2027/BHC/XXX
   - Course: Certificate in Basic Home Care
   - Email: cybersmartug@gmail.com

3. **Set Password:**
   - Choose a strong password (e.g., `Juma@2024!`)
   - Confirm password
   - Remember this password!

4. **Click "Activate my account"** or **"Accept invitation"**

5. **Should redirect to:** http://localhost:3000/dashboard

6. **Dashboard should show:**
   - Welcome message
   - Enrolled course: Certificate in Basic Home Care
   - Student dashboard interface

---

### Step 7: Test Login

1. **Logout** (if still logged in as admin)

2. **Go to login page:** http://localhost:3000/login

3. **Login as Juma:**
   - Email: `cybersmartug@gmail.com`
   - Password: (the password you set in Step 6)

4. **Should redirect to:** http://localhost:3000/dashboard

5. **Verify:**
   - ✅ Login successful
   - ✅ Dashboard loads
   - ✅ Course enrollment visible
   - ✅ No errors in browser console

---

## ✅ SUCCESS CHECKLIST

After completing all steps, verify:

- [ ] Application created in database
- [ ] Application visible in admin dashboard
- [ ] Can create student account without errors
- [ ] Success message appears
- [ ] **Email received at cybersmartug@gmail.com** ✉️
- [ ] Email contains activation link
- [ ] Activation link works
- [ ] Can set password
- [ ] Account status changes to ACTIVE
- [ ] Can login as Juma
- [ ] Dashboard loads correctly

---

## 🐛 Troubleshooting

### No Email Received?

**Check 1 - Resend Domain:**
The email sends from: `noreply@musawotraining.ug`

This domain must be verified in Resend:
1. Login to: https://resend.com/dashboard
2. Check if `musawotraining.ug` is verified
3. If not verified, you need to add DNS records

**Temporary Solution - Use Demo Mode:**
If domain is not verified, emails won't send. To test without real email:

1. Update `.env`:
   ```env
   APP_ENV=development
   DEMO_MODE=true
   ```
2. Restart server: `npm run dev`
3. Check email at: http://localhost:3000/dev/mail

**Check 2 - Server Logs:**
Look at terminal for email errors:
```
Email send failed: Domain not found
Email send failed: API key invalid
```

**Check 3 - Resend API Key:**
Make sure the API key is valid:
- Login to Resend dashboard
- Check API Keys section
- Key should start with `re_`

### "Invalid input" Error?

The error will now show EXACTLY what's wrong:
```json
{
  "error": "Invalid input - please check all required fields",
  "details": [
    { "field": "applicationId", "message": "Required" }
  ]
}
```

Take a screenshot and check:
- Browser Console (F12 → Console tab)
- Network tab (see the full response)
- Server logs (terminal)

### Account Created but No Email?

Check the database:
```bash
npx prisma studio
```

1. Open **User** table → Find Juma's record
2. Open **StaffInvite** table → Find the invite
3. Copy the `token` from StaffInvite
4. Manually create the link: `http://localhost:3000/invite/{token}`

---

## 📊 Database Verification

```bash
# Open Prisma Studio
npx prisma studio
```

**Check Application table:**
- Find: `cmxekj5xy0001ypoltwka191g`
- Status should be: **ACCEPTED** (after creating account)
- `createdUserId` should NOT be null

**Check User table:**
- Search for: cybersmartug@gmail.com
- Role should be: **STUDENT**
- Status should be: **PENDING_ACCEPTANCE** → then **ACTIVE** after activation
- `studentNumber` should be generated (e.g., 2027/BHC/001)

**Check StaffInvite table:**
- Search for: cybersmartug@gmail.com
- Should have a `token` (long random string)
- `expiresAt` should be 7 days from creation
- `acceptedAt` should be null until activated

---

## 📝 Expected Results

### After Creating Account:
✅ Success message: "Account created and activation email sent"
✅ Application status changes to "Accepted"
✅ User created with status "PENDING_ACCEPTANCE"
✅ Student number generated (e.g., 2027/BHC/001)
✅ Email sent to cybersmartug@gmail.com

### Email Should Contain:
✅ Subject: "Your Musawo Training Center account is ready - Certificate in Basic Home Care"
✅ Dear Juma Balunywa
✅ Your student number is: 2027/BHC/XXX
✅ Course: Certificate in Basic Home Care
✅ Activation button/link
✅ Link valid for 7 days
✅ Contact info if details are wrong

### After Activation:
✅ User status changes to "ACTIVE"
✅ Can login with email + password
✅ Dashboard shows enrolled course
✅ All student features accessible

---

## 🧹 Cleanup (After Testing)

If you want to remove the test data:

```bash
# Remove Juma's application and account
npx tsx scripts/cleanup-test-data.ts cmxekj5xy0001ypoltwka191g

# OR remove by email
npx tsx scripts/cleanup-test-data.ts --email=cybersmartug@gmail.com
```

---

## 🎯 Next Steps

1. **Complete the test** following steps 1-7 above
2. **Check if email arrives** at cybersmartug@gmail.com
3. **Share results:**
   - ✅ Did it work?
   - ✅ Did you receive the email?
   - ✅ Did the activation link work?
   - ❌ Any errors? (share the detailed error message)

4. **If everything works:**
   - We'll commit the changes
   - Push to GitHub
   - Deploy to production

5. **If there are issues:**
   - Share the exact error message (now very detailed!)
   - Share browser console logs
   - Share which step failed

---

## 📧 Email Configuration Summary

**Current Settings (.env):**
```
APP_ENV=production          ← Real emails enabled
DEMO_MODE=false             ← Demo mode disabled
RESEND_API_KEY=re_hLMkmXF5_7wypJpHuRDMoqKta5oGQLrkT
EMAIL_FROM=MTC <noreply@musawotraining.ug>
```

**This means:**
- ✅ Emails will be sent to real inbox (cybersmartug@gmail.com)
- ✅ NOT stored in /dev/mail
- ✅ Requires musawotraining.ug domain to be verified in Resend
- ⚠️  If domain not verified, emails will fail (use demo mode as backup)

---

**🚀 START TESTING NOW!**

1. Run: `npm run dev`
2. Login: http://localhost:3000/login (admin@mtc.ac.ug)
3. Go to: http://localhost:3000/admin/admissions
4. Find: Juma Balunywa
5. Click: "Create Student" or "Create student account"
6. **Check Gmail: cybersmartug@gmail.com** ✉️

Let me know what happens! 🎉
