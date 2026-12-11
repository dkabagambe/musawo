# Student Invite Links - All Three Students

**Date Generated:** December 11, 2026  
**Domain:** https://mtc.ac.ug

---

## 1. Twinomugisha Macklean
- **Email:** twinomugishamacklean02@gmail.com
- **Student Number:** 2026/BHC/016
- **Course:** Certificate in Basic Home Care
- **Status:** Account created, awaiting student acceptance
- **Invite Link:** https://mtc.ac.ug/invite/4044d54eeeb6e9120e33ab03b6bde1ec4bc28c014bf1273310a83d8fe5287281

### Message to send:
```
Hello Twinomugisha Macklean,

Your Musawo Training Center account is ready!

Student Number: 2026/BHC/016
Course: Certificate in Basic Home Care

Click the link below to set your password and activate your account:
https://mtc.ac.ug/invite/4044d54eeeb6e9120e33ab03b6bde1ec4bc28c014bf1273310a83d8fe5287281

The link expires in 7 days.

Welcome to Musawo Training Center!
```

---

## 2. Nakiwuge Flavia
- **Email:** matovurichard201@gmail.com
- **Student Number:** 2026/BHC/015
- **Course:** Certificate in Basic Home Care
- **Status:** Account created, awaiting student acceptance
- **Invite Link:** https://mtc.ac.ug/invite/b9b8892f188a08367c0d6568dd93d4e61e29b7e9d7262aad358452367eb8e70f

### Message to send:
```
Hello Nakiwuge Flavia,

Your Musawo Training Center account is ready!

Student Number: 2026/BHC/015
Course: Certificate in Basic Home Care

Click the link below to set your password and activate your account:
https://mtc.ac.ug/invite/b9b8892f188a08367c0d6568dd93d4e61e29b7e9d7262aad358452367eb8e70f

The link expires in 7 days.

Welcome to Musawo Training Center!
```

---

## 3. Nakitende Jovia
- **Email:** ssemwangarogers88@gmail.com
- **Student Number:** 2026/BHC/017
- **Course:** Certificate in Basic Home Care
- **Status:** Admin-created account (no Principal approval required), awaiting student acceptance
- **Invite Link:** https://mtc.ac.ug/invite/fe116396f7aa96b9537ddca2a68778f10ea944cc9f90fa5bb9d8e02e436a0e5f

### Message to send:
```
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
