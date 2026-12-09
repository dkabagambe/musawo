# Vercel Cache Busting Instructions - URGENT

## Problem
Vercel is using an extremely stale cached build that doesn't include any of our fixes from today:
- ❌ Still has `duration` instead of `durationMin`
- ❌ Still has `createdAt` instead of `reviewedAt`
- ❌ Missing `staff.edit` permission
- ❌ Old Prisma client without `StorageCleanupJob` model

## Solution: Force Fresh Build on Vercel

### Option 1: Vercel Dashboard (Recommended)

1. **Go to Vercel Dashboard**: https://vercel.com/dashboard
2. **Select your project** (musawo/mtc)
3. **Go to Deployments tab**
4. **Find the LATEST deployment** (should say "FORCE REBUILD: Clear Vercel cache...")
5. **Click the 3 dots (⋯)** on that deployment
6. **Click "Redeploy"**
7. **IMPORTANT: UNCHECK "Use existing Build Cache"**
8. **Click "Redeploy"**

This will force Vercel to:
- Run `npm ci` fresh
- Run `prisma generate` fresh
- Build the entire app without any caching

### Option 2: Delete `.vercel` Cache in Git (Nuclear Option)

If Option 1 doesn't work:

1. Go to Vercel Dashboard → Settings → General
2. Scroll to "Build & Development Settings"
3. Click "Edit" next to "Build Command"
4. Change to: `rm -rf .next .vercel && npx prisma generate && npx next build`
5. Save
6. Go to Deployments → Redeploy latest

### Option 3: Vercel CLI (If installed locally)

```bash
vercel --force
```

## Expected Timeline

After forcing a fresh build:
- Build time: 3-5 minutes
- Deploy time: 1-2 minutes
- **Total: 5-7 minutes**

## Verification After Deployment

Once the fresh deployment completes, verify:

1. ✅ **Instructor detail page loads**
   - Visit: https://www.mtc.ac.ug/principal/instructors/cmxf5hjy90000bktm6lfxdxa8
   - Should load without errors

2. ✅ **Edit button works**
   - Click "Edit & Assign Courses"
   - Should NOT get 403 error

3. ✅ **Storage page works**
   - Visit: https://www.mtc.ac.ug/principal/storage
   - Should load without "table not found" errors

## Why This Happened

Vercel's build cache is very aggressive. When we:
1. Added `StorageCleanupJob` model to schema
2. Fixed `duration` → `durationMin`
3. Fixed `createdAt` → `reviewedAt`

Vercel's cache kept serving the OLD Prisma client that was generated before we added the model. The `postinstall` hook we added should prevent this in the future, but for now we need to manually bust the cache.

## What We Added to Prevent This

1. **`postinstall` script** in package.json that runs `prisma generate`
2. This ensures Prisma client is ALWAYS regenerated after `npm ci`

## If Error Persists After Fresh Build

If you still see the error after a fresh build, check the **Vercel Build Logs**:

1. Go to the deployment
2. Click "View Function Logs"
3. Look for:
   - `✓ Generated Prisma Client`
   - Any errors during Prisma generation
   - Database connection errors

Then share the logs with me and I'll diagnose further.

---

**TL;DR: Go to Vercel Dashboard → Deployments → Click ⋯ → Redeploy → UNCHECK "Use existing Build Cache" → Redeploy**
