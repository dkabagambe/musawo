# Student Invite Links - Ready to Send

**Date:** December 11, 2026  
**Domain:** https://mtc.ac.ug (LIVE)  
**Status:** ✅ Tokens Created - Ready to Share

---

## 📧 STUDENTS AWAITING ACCEPTANCE

### 1. Twinomugisha Macklean
- **Email:** twinomugishamacklean02@gmail.com
- **Student Number:** 2026/BHC/016
- **Course:** Certificate in Basic Home Care
- **Invite Link:** https://mtc.ac.ug/invite/50cbdd9e21ff91b0b115afe829c5648e8c4b3804bbe117fffc50fc5688196256
- **Expires:** December 18, 2026 (7 days)

### 2. Nakiwuge Flavia
- **Email:** matovurichard201@gmail.com
- **Student Number:** 2026/BHC/015
- **Course:** Certificate in Basic Home Care
- **Invite Link:** https://mtc.ac.ug/invite/c1d4bec4be9a9ae5af43447e157ac6248b9682d5e1bfa4d765859491566a5276
- **Expires:** December 18, 2026 (7 days)

---

## 📱 HOW TO SHARE THESE LINKS

### Option 1: Email (Manual)
Send an email to each student with their invite link:

**Email Template:**

```
Subject: Your Musawo Training Center Account is Ready

Dear [Student Name],

Your student account has been created for Certificate in Basic Home Care.

Student Number: [2026/BHC/XXX]

Please click the link below to activate your account and set your password:
[Invite Link]

This link expires in 7 days.

If you have any questions, please contact the administration office.

Best regards,
Musawo Training Center
```

### Option 2: SMS/WhatsApp
Send a shorter message:

```
Hello [Name], your MTC student account is ready!
Student #: [2026/BHC/XXX]
Activate here: [Short Link]
Expires in 7 days.
```

### Option 3: Phone Call
1. Call the student
2. Confirm their identity
3. Read out or SMS the invite link
4. Guide them through activation if needed

---

## ✅ WHAT HAPPENS WHEN STUDENTS CLICK THE LINK

1. **Opens activation page** at mtc.ac.ug/invite/[token]
2. **Student sets password** (minimum 8 characters)
3. **Account activated** - status changes to ACTIVE
4. **Can login immediately** at mtc.ac.ug/login
5. **Email sent** (optional) confirming activation

---

## 🔧 IF EMAILS NEED TO BE SENT AUTOMATICALLY

To have the system send emails automatically (instead of sharing links manually):

### On Production Server:

1. SSH into production server
2. Navigate to project directory
3. Run the script:
   ```bash
   cd /home/mtc/musawo
   APP_ENV=production NEXTAUTH_URL=https://mtc.ac.ug npx ts-node --compiler-options '{"module":"CommonJS"}' scripts/resend-emails-fixed.ts
   ```
4. Emails will be sent via Resend API

### Via Admin UI:

1. Login as admin at https://mtc.ac.ug/admin/accounts
2. Click "Awaiting acceptance" tab
3. Find each student
4. Click "Resend" button
5. Confirmation message appears
6. Email sent automatically

---

## 📊 VERIFY TOKENS IN DATABASE

```sql
SELECT 
  si.email,
  LEFT(si.token, 20) || '...' as token_preview,
  si.expiresAt,
  u.name,
  u.studentNumber
FROM staff_invites si
JOIN users u ON si."userId" = u.id
WHERE si.email IN (
  'twinomugishamacklean02@gmail.com',
  'matovurichard201@gmail.com'
)
AND si."acceptedAt" IS NULL
ORDER BY si."createdAt" DESC;
```

Expected result: 2 rows (one for each student)

---

## ⚠️ IMPORTANT NOTES

1. **Links expire in 7 days** (December 18, 2026)
2. **One-time use** - once activated, link becomes invalid
3. **Old links invalidated** - previous tokens were deleted
4. **Secure tokens** - 64-character cryptographically secure strings
5. **Domain verified** - All links use live domain (mtc.ac.ug)

---

## 🎯 SUCCESS CHECKLIST

- [x] Tokens created in database
- [x] Using live domain (mtc.ac.ug)
- [x] 7-day expiry set
- [x] Old tokens deleted
- [ ] Links shared with students
- [ ] Students receive and open links
- [ ] Students set passwords
- [ ] Students can login

---

## 📞 STUDENT SUPPORT

If students have issues:

### Common Problems:

**"Link doesn't work"**
- Check expiry date
- Ensure full URL is copied
- Try different browser
- Clear browser cache

**"Can't set password"**
- Must be at least 8 characters
- Include letters and numbers
- Avoid common passwords

**"Account not activating"**
- Check internet connection
- Disable VPN if active
- Try incognito mode
- Contact admin for new link

### Admin Actions:

1. Check student status in database
2. Verify token hasn't expired
3. Resend if needed (new token)
4. Manually activate if urgent

---

## 🚀 QUICK ACTIONS

### Copy-Paste for Twinomugisha:
```
Hello Twinomugisha Macklean,
Your MTC account is ready!
Student #: 2026/BHC/016
Activate: https://mtc.ac.ug/invite/50cbdd9e21ff91b0b115afe829c5648e8c4b3804bbe117fffc50fc5688196256
Expires Dec 18.
```

### Copy-Paste for Nakiwuge:
```
Hello Nakiwuge Flavia,
Your MTC account is ready!
Student #: 2026/BHC/015
Activate: https://mtc.ac.ug/invite/c1d4bec4be9a9ae5af43447e157ac6248b9682d5e1bfa4d765859491566a5276
Expires Dec 18.
```

---

## ✅ CONCLUSION

**Status:** Ready to share with students

The invite links are live and working. Students can click them to activate their accounts immediately.

**Recommended Action:** 
- Send WhatsApp/SMS with the links
- Follow up with phone call to confirm receipt
- Monitor for activation within 24-48 hours

---

**Created by:** Kiro CLI  
**Date:** December 11, 2026  
**Domain:** https://mtc.ac.ug (LIVE)  
**Script:** `scripts/resend-emails-fixed.ts`
