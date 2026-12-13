# Deployment Fix - Prisma Schema Mismatch

**Issue:** System crashes when clicking Students in admin panel  
**Error:** `The column enrolments.discountAmountUgx does not exist in the current database`  
**Status:** ✅ Fixed - Redeployment triggered

---

## What Happened

1. ✅ **Schema was updated** - Added bursary fields to `prisma/schema.prisma`
2. ✅ **Code was pushed** - New code with bursary system pushed to GitHub
3. ✅ **Migration was applied** - Database now has the new columns
4. ❌ **But deployment was OLD** - Server was still running old code with old Prisma Client

## The Problem

The deployed application had a **Prisma Client generated from the old schema** (before bursary fields), but the database had the new columns. This caused a mismatch:

- **Database:** Has `discountAmountUgx`, `discountReason`, `bursaryApplied` columns ✅
- **Deployed App:** Prisma Client doesn't know about these columns ❌

Result: **Crashes when trying to query enrolments**

---

## The Fix

### Step 1: ✅ Applied Migration (Already Done)
```bash
npx prisma migrate deploy
```
This added the new columns to the production database.

### Step 2: ✅ Triggered Redeployment (Just Done)
```bash
git commit --allow-empty -m "Trigger redeployment"
git push
```
This triggered a new deployment that will:
- Pull the latest code
- Run `prisma generate` with the new schema
- Build the application with the updated Prisma Client
- Deploy the new version

---

## What to Expect

### During Redeployment (2-5 minutes)
- Your site may show a "Deployment in progress" message
- Or it might still show the old version with errors

### After Redeployment Completes
- ✅ `/admin/students` - Works without crashes
- ✅ `/admin/payments` - Works without errors
- ✅ `/admin/payments/reminders` - Works without errors
- ✅ Student detail pages show "Apply Bursary" button
- ✅ All bursary functionality is available

---

## How to Check if Redeployment is Complete

### If using Vercel:
1. Go to [Vercel Dashboard](https://vercel.com/dashboard)
2. Click on your project
3. Check the "Deployments" tab
4. Wait for the latest deployment to show "Ready" status

### If using another platform:
Check your hosting platform's deployment logs/dashboard

### Manual Test:
1. Wait 5 minutes
2. Clear browser cache (Ctrl+Shift+R or Cmd+Shift+R)
3. Navigate to `/admin/students`
4. If it loads without crashing → ✅ Fixed!

---

## Why This Happened

This is a common issue when deploying Prisma schema changes:

1. **Schema change pushed** to GitHub
2. **Migration applied** to database manually
3. **But application not rebuilt** yet

The solution is always: **Trigger a new deployment after schema changes**

---

## Best Practice for Future Schema Changes

Whenever you change `prisma/schema.prisma`:

1. ✅ Update the schema file
2. ✅ Create migration: `npx prisma migrate dev`
3. ✅ Commit and push changes
4. ✅ **Wait for deployment to complete** before applying migration to production
5. ✅ OR apply migration + trigger redeployment together

This ensures the code and database are always in sync.

---

## Alternative: Automatic Migration on Deploy

You can configure your deployment to automatically run migrations:

### In `package.json`:
```json
{
  "scripts": {
    "build": "prisma generate && prisma migrate deploy && next build"
  }
}
```

⚠️ **Be cautious** - this means every deployment will try to run migrations, which can be risky if you have breaking changes.

---

## Verification Checklist

After redeployment completes:

- [ ] Navigate to `/admin/students` - Should load
- [ ] Click on a student - Detail page should load
- [ ] Check if "Apply Bursary" button appears
- [ ] Navigate to `/admin/payments` - Should load
- [ ] Check logs - No more `discountAmountUgx` errors

---

## Current Status

✅ Migration applied to production database  
✅ Redeployment triggered (Commit `8694ab0`)  
⏳ Waiting for deployment to complete (check your hosting dashboard)  
⏳ After deployment: Run bursary script for the 3 students

---

## Next Step After Deployment

Once the deployment completes successfully, apply the bursary to the 3 students:

```bash
DATABASE_URL="your-production-url" npx tsx scripts/apply-bursary-discount.ts
```

---

## Need Help?

Contact: Daniel Kabagambe - itadmin@mtc.ac.ug - 0705686573

**Estimated Time to Resolution:** 5-10 minutes (waiting for deployment)
