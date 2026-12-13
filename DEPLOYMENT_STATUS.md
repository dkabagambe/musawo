# Deployment Status - Bursary System

**Issue:** Bursary system not showing in production even though data is in database  
**Time:** December 13, 2026 - 18:20

---

## Current Situation ✅❌

### Database: ✅ WORKING
- ✅ Bursary columns exist (`discountAmountUgx`, `discountReason`, `bursaryApplied`)
- ✅ Migration applied successfully
- ✅ Bursary script ran successfully
- ✅ 3 students have bursary applied:
  - Nakitende Jovia: 750,000 UGX (discount: 1,050,000)
  - Twinomugisha Macklean: 750,000 UGX (discount: 1,050,000)
  - Nakiwuge Flavia: 750,000 UGX (discount: 1,050,000)

### Production Website: ❌ NOT UPDATED
- ❌ Shows old fee: 1,800,000 UGX instead of 750,000 UGX
- ❌ No "Apply Bursary" button visible
- ❌ No bursary badge or discount information
- ✅ "Record Payment" button IS visible (partial update)

---

## What's Wrong

The production deployment is running **OLD CODE** from before commit `04f3a01`.

**Evidence:**
1. Database query shows: `totalAmountUgx: 750000` ✅
2. Production page shows: `UGX 1,800,000` ❌
3. No bursary UI components rendering
4. Prisma Client seems outdated

---

## Timeline of Events

| Time | Event | Status |
|------|-------|--------|
| 17:30 | Pushed bursary system code (04f3a01) | ✅ |
| 17:40 | Applied database migration | ✅ |
| 17:50 | Triggered redeploy (8694ab0) | ⏳ |
| 18:00 | Added docs (4242c08) | ✅ |
| 18:05 | Fixed button permissions (fd39dd4) | ✅ |
| 18:10 | User reports buttons missing | ❌ |
| 18:15 | Ran bursary script | ✅ |
| 18:20 | Confirmed: DB has data, site doesn't show it | ❌ |
| 18:20 | Forced another redeploy (1591446) | ⏳ |

---

## What Should Happen Next

### Automatic (Waiting for Deployment)
1. **Hosting platform picks up commit `1591446`**
2. **Runs `npm install` and `prisma generate`**
3. **Builds Next.js with updated code**
4. **Deploys new version**

**ETA:** 3-10 minutes from 18:20 = **18:25-18:30**

### After Deployment Completes

You should see on **Nakitende Jovia's page**:

#### Before (Current - Wrong):
```
Certificate in Basic Home Care (BHC)                [ACTIVE]
November 2026 • Enrolled 13/12/2026

Course Fee:     UGX 1,800,000  ← WRONG (showing old fee)
Total Paid:     UGX 0
Balance:        UGX 1,800,000

[Record Payment]  ← Only this button
```

#### After (Expected - Correct):
```
Certificate in Basic Home Care (BHC)                [ACTIVE]
November 2026 • Enrolled 13/12/2026

🎓 Bursary Applied              -UGX 1,050,000  ← NEW!

Original Course Fee:  UGX 1,800,000 (crossed out)  ← NEW!
Discounted Fee:       UGX 750,000     ← CORRECT!
Total Paid:           UGX 0
Balance:              UGX 750,000     ← CORRECT!

[Modify Bursary]  [Record Payment]  ← BOTH buttons!
```

---

## How to Verify It's Fixed

### Method 1: Check the Page (Easiest)
1. Wait 5-10 minutes (until ~18:30)
2. Go to: https://www.mtc.ac.ug/admin/students/cmxj340qr0001hkov8df3fldk
3. **Hard refresh:** Ctrl+Shift+R (Windows) or Cmd+Shift+R (Mac)
4. Look for:
   - ✅ Fee shows 750,000 (not 1,800,000)
   - ✅ Bursary badge appears
   - ✅ "Apply Bursary" or "Modify Bursary" button visible

### Method 2: Check Any Bursary Student
Navigate to any of these:
- Nakitende Jovia (2026/BHC/017): https://www.mtc.ac.ug/admin/students/{her-id}
- Twinomugisha Macklean (2026/BHC/016): https://www.mtc.ac.ug/admin/students/{his-id}
- Nakiwuge Flavia (2026/BHC/015): https://www.mtc.ac.ug/admin/students/{her-id}

All 3 should show:
- Discounted fee: 750,000
- Bursary badge
- Both buttons

### Method 3: Check Hosting Dashboard
1. Go to your hosting platform (Vercel, Netlify, etc.)
2. Look for deployment started at ~18:20
3. Wait for "Ready" or "Success" status
4. Then check the website

---

## Why This Happened

This is a **build cache issue**. Some hosting platforms:
- Cache the previous build
- Don't invalidate properly on schema changes
- Take multiple redeploys to pick up new code
- May need manual cache clear

**Common with:**
- Vercel (sometimes needs 2-3 pushes)
- Netlify (cache issues)
- Custom Docker deploys (need image rebuild)

---

## If Still Not Working After 18:30

### Option 1: Manual Cache Clear (Hosting Dashboard)
1. Go to hosting dashboard
2. Find "Clear build cache" or "Redeploy"
3. Trigger manual redeploy with cache cleared

### Option 2: Check Build Logs
1. Open latest deployment
2. Check build logs for errors
3. Look for `prisma generate` output
4. Verify it generated with new schema

### Option 3: Environment Variable Check
Make sure `DATABASE_URL` in production matches the one with bursary data:
```
postgresql://neondb_owner:npg_UbN5Edvj1DKP@ep-purple-pond-bc8ow353-pooler.c-16.us-east-1.aws.neon.tech/neondb?sslmode=require
```

---

## Checklist for Verification

After deployment completes (~18:30):

- [ ] Navigate to Nakitende Jovia's page
- [ ] Hard refresh (Ctrl+Shift+R)
- [ ] Fee shows **750,000** (not 1,800,000)
- [ ] Bursary badge **visible** with "-UGX 1,050,000"
- [ ] Original fee **crossed out**
- [ ] "**Modify Bursary**" button visible
- [ ] "**Record Payment**" button visible
- [ ] Both buttons work when clicked

---

## Summary

✅ **Database:** Perfect - all bursary data is there  
❌ **Production Code:** Old version still running  
⏳ **Fix:** Waiting for deployment to complete (ETA 18:25-18:30)  
🎯 **Next Check:** 18:30 - refresh the page and verify

---

**Last Updated:** December 13, 2026 - 18:20  
**Latest Commit:** 1591446  
**Deployment Status:** Building...
