# 📧 HOW TO SEND THE EMAILS - QUICK GUIDE

## ✅ What's Ready

All three student accounts are created with valid invite tokens:
- ✅ Twinomugisha Macklean (2026/BHC/016)
- ✅ Nakiwuge Flavia (2026/BHC/015)
- ✅ Nakitende Jovia (2026/BHC/017)

All invite links use production domain: **https://mtc.ac.ug**

---

## 🚀 TWO OPTIONS TO SEND EMAILS

### Option 1: Run Script on Production Server (RECOMMENDED)

**This will send actual emails via Resend API**

1. SSH into your production server
2. Navigate to project: `cd /path/to/musawo`
3. Pull latest code: `git pull origin main`
4. Run the script:
   ```bash
   npx ts-node --compiler-options '{"module":"CommonJS"}' scripts/send-invites-production.ts
   ```

**Full instructions:** See `PRODUCTION-EMAIL-SENDING-INSTRUCTIONS.md`

---

### Option 2: Send Manually (FALLBACK)

Copy and paste these messages to each student:

#### To: twinomugishamacklean02@gmail.com
```
Subject: Your Musawo Training Center Account is Ready

Hello Twinomugisha Macklean,

Your Musawo Training Center account is ready!

Student Number: 2026/BHC/016
Course: Certificate in Basic Home Care

Click the link below to set your password and activate your account:
https://mtc.ac.ug/invite/4044d54eeeb6e9120e33ab03b6bde1ec4bc28c014bf1273310a83d8fe5287281

The link expires in 7 days.

Welcome to Musawo Training Center!
```

#### To: matovurichard201@gmail.com
```
Subject: Your Musawo Training Center Account is Ready

Hello Nakiwuge Flavia,

Your Musawo Training Center account is ready!

Student Number: 2026/BHC/015
Course: Certificate in Basic Home Care

Click the link below to set your password and activate your account:
https://mtc.ac.ug/invite/b9b8892f188a08367c0d6568dd93d4e61e29b7e9d7262aad358452367eb8e70f

The link expires in 7 days.

Welcome to Musawo Training Center!
```

#### To: ssemwangarogers88@gmail.com
```
Subject: Your Musawo Training Center Account is Ready

Hello Nakitende Jovia,

Your Musawo Training Center account is ready!

Student Number: 2026/BHC/017
Course: Certificate in Basic Home Care

Click the link below to set your password and activate your account:
https://mtc.ac.ug/invite/fe116396f7aa96b9537ddca2a68778f10ea944cc9f90fa5bb9d8e02e436a0e5f

The link expires in 7 days.

Welcome to Musawo Training Center!
```

---

## 📋 Summary of What Was Done

1. ✅ Created/verified all 3 student accounts
2. ✅ Generated fresh invite tokens (7-day expiry)
3. ✅ All tokens use production URL: https://mtc.ac.ug
4. ✅ Created production email sending script
5. ✅ Created manual email templates as backup
6. ✅ Pushed all code to GitHub

---

## 📁 Reference Files

- `PRODUCTION-EMAIL-SENDING-INSTRUCTIONS.md` - Full guide for production server
- `FINAL-INVITE-LINKS-READY.md` - All links with templates
- `INVITES-RESENT-SUMMARY.md` - Quick reference
- `scripts/send-invites-production.ts` - Production email script
- `scripts/regenerate-all-three-invites.ts` - Regenerate tokens if needed

---

## ⏱️ Next Steps

**Choose one:**
1. **Run the script on production** (sends professional HTML emails automatically)
2. **Send manually** (copy/paste the messages above)

Either way, the students will receive their invite links and can activate their accounts!

---

✅ **Everything is ready!**
