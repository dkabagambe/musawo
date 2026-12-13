# Missing Buttons on Student Detail Page - Fix Summary

**Issue:** When admin views a student, the "Record Payment" and "Apply Bursary" buttons are missing

**Root Cause:** Two issues:
1. Production deployment with new code hasn't completed yet (Prisma Client mismatch)
2. Button visibility logic was nested incorrectly in permission checks

---

## What You're Currently Seeing

Because the production deployment hasn't finished:
- ❌ System crashes when viewing students (Prisma error)
- ❌ No "Record Payment" button visible
- ❌ No "Apply Bursary" button visible
- ❌ Page shows error or loads incompletely

---

## What Was Fixed (in code, waiting for deployment)

### Fix 1: Button Permission Logic ✅
**Problem:** "Record Payment" button was nested inside `students.manage` permission check, but should be visible to anyone with `payments.collect` permission.

**Before:**
```typescript
{can(session.user.role, "students.manage") && (
  <div>
    <ApplyBursaryForm />
    {can(session.user.role, "payments.collect") && (
      <RecordPaymentForm />  // Hidden unless you have BOTH permissions!
    )}
  </div>
)}
```

**After:**
```typescript
{(can(session.user.role, "students.manage") || can(session.user.role, "payments.collect")) && (
  <div>
    {can(session.user.role, "students.manage") && (
      <ApplyBursaryForm />  // Only for students.manage
    )}
    {can(session.user.role, "payments.collect") && (
      <RecordPaymentForm />  // For anyone with payments.collect
    )}
  </div>
)}
```

### Fix 2: Triggered Redeployment ✅
Pushed commits to trigger new deployment that will:
- Generate new Prisma Client with bursary fields
- Include the fixed button permission logic
- Stop the Prisma errors

---

## What You Should See After Deployment Completes

### On Student Detail Page:

```
┌─────────────────────────────────────────────────┐
│ Student Name                                     │
│ 2026/BHC/001                                    │
├─────────────────────────────────────────────────┤
│ Profile Information                              │
│ Email: student@example.com                      │
│ Phone: 0700000000                               │
│ ...                                             │
├─────────────────────────────────────────────────┤
│ Enrolments & Payments                           │
│                                                  │
│ ┌─ Certificate in Basic Home Care (BHC) ──────┐│
│ │ November 2026 • ACTIVE                       ││
│ │                                              ││
│ │ 🎓 Bursary Applied       -UGX 100,000      ││  ← If bursary applied
│ │ Original Course Fee:  UGX 850,000          ││
│ │ Discounted Fee:       UGX 750,000          ││
│ │ Total Paid:           UGX 50,000           ││
│ │ Balance:              UGX 700,000          ││
│ │                                              ││
│ │ Recent Payments (1)                          ││
│ │ 💵 12/01/2026 • CASH     UGX 50,000        ││
│ │                                              ││
│ │ [Apply Bursary]  [Record Payment]           ││  ← Both buttons visible
│ └──────────────────────────────────────────────┘│
└─────────────────────────────────────────────────┘
```

**For bursary students (Nakitende, Twinomugisha, Nakiwuge):**
- ✅ Bursary badge shows "Bursary Applied -UGX 100,000"
- ✅ Original fee shown crossed out
- ✅ Discounted fee of 750,000 UGX
- ✅ "Modify Bursary" button (instead of "Apply Bursary")
- ✅ "Record Payment" button

**For non-bursary students:**
- ✅ Regular fee display
- ✅ "Apply Bursary" button
- ✅ "Record Payment" button

---

## Current Status

### ✅ Completed:
1. Database migration applied (columns exist)
2. Schema updated with bursary fields
3. Button permission logic fixed
4. Code pushed to GitHub
5. Deployment triggered (Commits: `8694ab0`, `4242c08`, current commit)

### ⏳ In Progress:
- **Deployment building** (takes 3-10 minutes)
- Once complete, all fixes will be live

### ⏱️ Waiting For:
- Deployment to finish
- Then apply bursary to 3 students with script

---

## How to Check When It's Fixed

### Method 1: Check Deployment Dashboard
1. Go to your hosting platform (Vercel, etc.)
2. Look for latest deployment
3. Wait for "Ready" or "Success" status

### Method 2: Try the Admin Panel
1. Wait 5-10 minutes from now
2. Go to `/admin/students`
3. If it loads WITHOUT crashing → deployment done! ✅
4. Click on a student
5. If you see buttons → fully fixed! ✅

### Method 3: Check Logs
When deployment completes, the error logs will stop showing:
```
❌ The column `enrolments.discountAmountUgx` does not exist
```

---

## Why This Happened

This is a **timing issue** when deploying schema changes:

**Timeline:**
1. 17:30 - Pushed schema changes (added bursary fields)
2. 17:35 - You tried to access admin panel
3. 17:35 - **Deployment still building** with old Prisma Client
4. 17:40 - Applied migration to database (columns added)
5. 17:45 - **Mismatch:** Database has columns, deployed app doesn't know about them
6. 17:50 - Triggered redeployment (generating new Prisma Client)
7. 17:55 - **Now:** Waiting for new deployment to complete

**The Gap:** Between when database was updated (17:40) and when deployment completes (soon)

---

## Once Deployment Completes - Apply Bursary

After the deployment finishes and buttons appear:

### Option 1: Use Admin UI (Recommended)
1. Go to any of the 3 students:
   - Nakitende Jovia
   - Twinomugisha Macklean
   - Nakiwuge Flavia
2. Click "Apply Bursary"
3. Choose:
   - Discount Type: Fixed Amount
   - Amount: 100,000 UGX (to make fee 750,000)
   - Reason: Bursary
4. Click "Apply Bursary"
5. Repeat for other 2 students

### Option 2: Use Script (Faster)
```bash
DATABASE_URL="your-production-url" npx tsx scripts/apply-bursary-discount.ts
```

This will apply the bursary to all 3 students at once.

---

## Permission Roles

**Who can see which buttons:**

| Role | Can See "Apply Bursary"? | Can See "Record Payment"? |
|------|-------------------------|---------------------------|
| DIRECTOR | ✅ Yes | ✅ Yes |
| PRINCIPAL | ✅ Yes | ✅ Yes |
| ADMIN | ✅ Yes | ✅ Yes |
| INSTRUCTOR | ❌ No | ❌ No |
| SYSTEM_IT | ❌ No | ❌ No |

The admin role has both `students.manage` and `payments.collect` permissions, so both buttons should be visible.

---

## Estimated Timeline

- **Now (17:50-18:00):** Deployment building
- **18:00-18:05:** Deployment completes
- **18:05+:** System works, buttons appear! ✅

---

## Need Help?

If after 10 minutes the buttons still don't appear:
1. Clear browser cache (Ctrl+Shift+R)
2. Check deployment status in hosting dashboard
3. Check error logs - should be clear of Prisma errors
4. Contact: Daniel Kabagambe - itadmin@mtc.ac.ug

---

**Last Updated:** December 13, 2026 - 18:00
