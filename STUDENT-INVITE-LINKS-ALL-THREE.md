# Student Invite Links - All Three Students

**Date Generated:** December 11, 2026  
**Domain:** https://mtc.ac.ug

---

## 1. Twinomugisha Macklean
- **Email:** twinomugishamacklean02@gmail.com
- **Student Number:** 2026/BHC/016
- **Course:** Certificate in Basic Home Care
- **Status:** Account created, awaiting student acceptance
- **Invite Link:** https://mtc.ac.ug/invite/50cbdd9e21ff91b0b115afe829c5648e8c4b3804bbe117fffc50fc5688196256

### Message to send:
```
Hello Twinomugisha Macklean,

Your Musawo Training Center account is ready!

Student Number: 2026/BHC/016
Course: Certificate in Basic Home Care

Click the link below to set your password and activate your account:
https://mtc.ac.ug/invite/50cbdd9e21ff91b0b115afe829c5648e8c4b3804bbe117fffc50fc5688196256

The link expires in 7 days.

Welcome to Musawo Training Center!
```

---

## 2. Nakiwuge Flavia
- **Email:** matovurichard201@gmail.com
- **Student Number:** 2026/BHC/015
- **Course:** Certificate in Basic Home Care
- **Status:** Account created, awaiting student acceptance
- **Invite Link:** https://mtc.ac.ug/invite/c1d4bec4be9a9ae5af43447e157ac6248b9682d5e1bfa4d765859491566a5276

### Message to send:
```
Hello Nakiwuge Flavia,

Your Musawo Training Center account is ready!

Student Number: 2026/BHC/015
Course: Certificate in Basic Home Care

Click the link below to set your password and activate your account:
https://mtc.ac.ug/invite/c1d4bec4be9a9ae5af43447e157ac6248b9682d5e1bfa4d765859491566a5276

The link expires in 7 days.

Welcome to Musawo Training Center!
```

---

## 3. Nakitende Jovia
- **Email:** ssemwangarogers88@gmail.com
- **Student Number:** 2026/BHC/017
- **Course:** Certificate in Basic Home Care
- **Status:** Admin-created account (no Principal approval required), awaiting student acceptance
- **Invite Link:** https://mtc.ac.ug/invite/97d0aa23ea2f8dbc7bba1ed40ec26ce44d23872297dc6f14332210968c95dbdf

### Message to send:
```
Hello Nakitende Jovia,

Your Musawo Training Center account is ready!

Student Number: 2026/BHC/017
Course: Certificate in Basic Home Care

Click the link below to set your password and activate your account:
https://mtc.ac.ug/invite/97d0aa23ea2f8dbc7bba1ed40ec26ce44d23872297dc6f14332210968c95dbdf

The link expires in 7 days.

Welcome to Musawo Training Center!
```

---

## Technical Notes

### Resend Process
- Used script: `scripts/resend-emails-fixed.ts`
- Deleted old invite tokens before creating new ones
- All invites created by admin: Mathias Senyondo (cmx0js4df001skk5wiq8pkdwu)
- Token expiry: 7 days from creation

### Account Creation Process (Nakitende Jovia)
- Created via: `scripts/create-account-nakitende.ts`
- Status: PENDING_ACCEPTANCE (will become ACTIVE after invite acceptance)
- Application status updated: SUBMITTED → ACCEPTED
- Admin bypass: No Principal approval needed (direct creation)

### Database Updates
1. Created user accounts with status PENDING_ACCEPTANCE
2. Generated sequential student numbers per course/year
3. Created StaffInvite records with 7-day expiry
4. Linked applications to user accounts
5. Updated application status to ACCEPTED

### Next Steps
1. Regenerate Nakitende Jovia's invite with production URL
2. Send all three invite links to respective students
3. Students set passwords and login
4. Status automatically changes to ACTIVE after password setup
