# Safe Domain URL Fix - Permanent Solution

**Date**: 2026-12-01  
**Status**: PLANNING  
**Current State**: Rolled back to 7e15da3 (working)

---

## What We Know

### ✅ What Works Now (commit 7e15da3)
- Site loads correctly
- Styles and images work
- Redirect loop is fixed
- Middleware: `.vercel.app` → `www.mtc.ac.ug` ✅
- Vercel domain: `mtc.ac.ug` → `www.mtc.ac.ug` ✅

### ❌ What Still Needs Fixing
- Hardcoded fallback URLs use old domains (`www.musawo.ug`)
- These are ONLY used when environment variables are missing
- Since env vars ARE set in Vercel, these fallbacks are rarely used

---

## The Problem With Previous Approach

**What broke the site**:
1. Added `metadataBase` to layout.tsx
2. This interfered with Next.js asset resolution
3. Static CSS/JS files failed to load

**Why domain fixes seemed urgent but weren't**:
- Environment variables ARE already set: `NEXT_PUBLIC_SITE_URL=https://www.mtc.ac.ug`
- The hardcoded fallbacks are ONLY used if env vars are missing
- Since they're set, the old fallbacks weren't actually being used in production

---

## The Safe Fix Strategy

### Phase 1: Fix ONLY Fallback URLs (No metadata changes)

Change hardcoded fallback strings from `www.musawo.ug` to `www.mtc.ac.ug` in:

1. `src/lib/email/index.ts` - Email footer (rarely seen)
2. `src/lib/live/reminders.ts` - Class reminders (uses env vars first)
3. `src/app/api/apply/route.ts` - Application API (uses env vars first)
4. `src/app/api/conversations/[id]/messages/route.ts` - Messages (uses env vars first)
5. `src/app/api/conversations/route.ts` - Messages (uses env vars first)

**DO NOT touch**:
- ❌ layout.tsx metadata
- ❌ metadataBase
- ❌ Next.js configuration
- ❌ Anything that affects asset loading

### Phase 2: Fix Visible Text Only (Low risk)

Public pages with visible domain text:
1. `src/app/(public)/privacy/page.tsx` - Text says "www.musawo.ug"
2. `src/app/(public)/terms/page.tsx` - Text says "www.musawo.ug"
3. `src/app/(public)/partner/[slug]/page.tsx` - Link text
4. `src/app/verify/[certificateId]/[certId]/page.tsx` - Footer link

These are just text/links - safe to change.

### Phase 3: Fix System Defaults (Low risk)

1. `src/lib/pdf/certificate.tsx` - PDF verification URL
2. `src/lib/contact.ts` - Website URL setting
3. `src/app/robots.ts` - Sitemap URL fallback
4. `src/app/api/dashboard/timetable/ics/route.ts` - Calendar UID
5. `src/app/api/tutor/classes/route.ts` - Calendar UID

---

## Implementation Plan

### Test Locally First
```bash
npm run build
npm run start
# Verify site works
```

### Deploy in Stages

**Stage 1**: Phase 1 only (5 files)
- Commit, push, test
- If broken, rollback immediately

**Stage 2**: Phase 2 only (4 files)  
- Commit, push, test
- If broken, rollback immediately

**Stage 3**: Phase 3 only (5 files)
- Commit, push, test
- If broken, rollback immediately

---

## What We WON'T Do

❌ **Never add metadataBase** - This breaks asset loading  
❌ **Never change Next.js asset config** - Too risky  
❌ **Never change middleware for static assets** - Already correct  
❌ **Never change vercel.json redirects** - Already correct  

---

## Reality Check

### Do We Actually Need This Fix?

**Current situation**:
- ✅ Site works
- ✅ No redirect loops
- ✅ Environment variables are set correctly
- ✅ Production uses `www.mtc.ac.ug` (from env vars)

**The fallback URLs only matter if**:
- Environment variables are missing (they're not)
- Or someone deploys without setting env vars (unlikely)

**Recommendation**: 
1. Keep site working as-is (7e15da3)
2. Apply domain fixes ONLY if truly needed
3. Test each change thoroughly
4. Have rollback ready

---

## Minimal Fix Option (Safest)

If domain fixes are really needed, do ONLY this:

### Fix 1: Text-only changes (100% safe)
Only change visible text strings:
- Privacy page text
- Terms page text
- Partner page link text

**Risk**: ZERO - Just HTML text, no code logic

### Fix 2: Fallback strings (Low risk)
Change `?? "https://www.musawo.ug"` to `?? "https://www.mtc.ac.ug"`

**Risk**: LOW - Only affects cases where env vars are missing

---

## Decision

**What do you want to do?**

### Option A: Keep Current (RECOMMENDED)
- Site works perfectly
- No domain issues since env vars are set
- Zero risk

### Option B: Apply Minimal Fix
- Change only visible text (privacy, terms pages)
- Change fallback URLs (rarely used)
- Test thoroughly between each commit
- Rollback immediately if any issues

### Option C: Wait and Test Properly
- Set up staging environment
- Test all domain fixes there first
- Deploy to production only after verification

---

**Current Status**: Site is working (rolled back to 7e15da3)  
**Waiting for**: Your decision on next steps
