# Domain Redirect Loop - Diagnosis and Fix

**Status:** CRITICAL - Site Inaccessible  
**Date:** December 2, 2026

---

## Problem

Infinite redirect loop prevents access to the site at ALL URLs:
- ❌ https://mtc.ac.ug
- ❌ https://www.mtc.ac.ug
- ❌ https://musawo-six.vercel.app

```
musawo-six.vercel.app → mtc.ac.ug → www.mtc.ac.ug → mtc.ac.ug → [loop]
```

---

## Root Cause

**Vercel DNS/Domain Configuration** is creating redirects at the platform level that conflict with application middleware.

### Current Redirect Chain

1. `musawo-six.vercel.app` → `mtc.ac.ug` (middleware)
2. `mtc.ac.ug` → `www.mtc.ac.ug` (Vercel domain config)
3. `www.mtc.ac.ug` → `mtc.ac.ug` (middleware OR Vercel config)
4. Loop continues forever

### Evidence

```bash
$ curl -L -I https://mtc.ac.ug/login | grep -E "HTTP|location"
HTTP/2 308 location: https://www.mtc.ac.ug/login
HTTP/2 308 location: https://mtc.ac.ug/login
HTTP/2 308 location: https://www.mtc.ac.ug/login
[continues forever...]
```

---

## What We've Tried

### ✅ Attempt 1: Remove www redirect from middleware
**Result:** Still loops (Vercel config redirecting apex → www)

### ✅ Attempt 2: Redirect to www instead of apex
**Result:** Still loops (requires Vercel deployment to propagate)

### ✅ Attempt 3: Test with Vercel URL directly
**Result:** Still loops (Vercel URL redirects to mtc.ac.ug)

---

## The Real Problem

**We cannot fix this from code alone.** The issue is in Vercel's domain configuration dashboard which requires manual intervention.

### Vercel Domain Configuration

Go to: **Vercel Project → Settings → Domains**

Current (broken) configuration likely shows:
```
mtc.ac.ug         → www.mtc.ac.ug (redirect)
www.mtc.ac.ug     → PRIMARY
```

OR:

```
mtc.ac.ug         → PRIMARY
www.mtc.ac.ug     → mtc.ac.ug (redirect)
```

**Problem:** Both domains are redirecting to each other!

---

## Solution (Requires Vercel Dashboard Access)

### Option A: Use www as Canonical (Recommended)

**In Vercel Dashboard:**
1. Set `www.mtc.ac.ug` as **PRIMARY**
2. Set `mtc.ac.ug` to **Redirect to www.mtc.ac.ug**
3. Remove any other redirect rules

**In Code (already done):**
- Middleware redirects `.vercel.app` → `www.mtc.ac.ug` ✅
- Remove any apex redirects ✅

**Update env vars:**
```bash
AUTH_URL=https://www.mtc.ac.ug
NEXTAUTH_URL=https://www.mtc.ac.ug
NEXT_PUBLIC_SITE_URL=https://www.mtc.ac.ug
```

### Option B: Use Apex as Canonical

**In Vercel Dashboard:**
1. Set `mtc.ac.ug` as **PRIMARY**
2. Set `www.mtc.ac.ug` to **Redirect to mtc.ac.ug**
3. Remove any other redirect rules

**In Code:**
```typescript
// In src/middleware.ts
url.hostname = "mtc.ac.ug";  // Change back to apex
```

**Keep env vars as is** (already set to apex)

### Option C: Support Both (No Redirects)

**In Vercel Dashboard:**
1. Set BOTH domains as valid (no redirects between them)
2. Configure SSL for both
3. Remove ALL redirect rules between apex and www

**In Code:**
```typescript
// Only redirect deployment URLs, not production domains
if (hostname.endsWith(".vercel.app") || hostname.endsWith(".onrender.com")) {
  // Redirect to either apex OR www (pick one)
}
// Don't redirect between apex and www
```

---

## Immediate Workaround

### For Testing Only

Temporarily disable ALL domain redirects:

**In src/middleware.ts, comment out lines 142-152:**
```typescript
// TEMPORARILY DISABLED FOR TESTING
// if (hostname && ...) {
//   return NextResponse.redirect(url, { status: 301 });
// }
```

This allows testing but loses deployment URL redirects.

---

## Manual Testing Instructions

Until the redirect loop is fixed, use **local testing** or access Vercel preview deployments directly with authentication disabled.

### Local Testing

```bash
cd /home/daniel/websites/musawo
npm run build
npm start

# Test at http://localhost:3000
```

### Preview Deployment Testing

Each PR creates a preview URL that might bypass the loop:
```
https://musawo-git-[branch]-[user].vercel.app
```

---

## Verification After Fix

```bash
# Should return 200 OK (or one 301, then 200)
curl -I https://mtc.ac.ug
curl -I https://www.mtc.ac.ug

# Should show no loop
curl -L -I https://mtc.ac.ug/login | grep -E "HTTP|location"

# Should redirect once and load
curl -L https://musawo-six.vercel.app/login
```

Expected:
```
HTTP/2 301  (or 308, once only)
location: https://[canonical-domain]/login
HTTP/2 200
```

---

## Action Required

**Someone with Vercel dashboard access must:**

1. Log into Vercel project
2. Go to Settings → Domains
3. Choose ONE canonical domain
4. Configure the OTHER to redirect to it
5. Remove any conflicting rules
6. Wait 5 minutes for propagation
7. Test with curl commands above

**Then:**
8. Update environment variables to match canonical domain
9. Update middleware if needed
10. Redeploy
11. Test again

---

## Impact

🚫 **BLOCKING:**
- All automated testing
- All manual testing on live site
- Presentation rehearsal
- Demo preparation
- Site is completely inaccessible

⏰ **Time Lost:**
- 2+ hours attempting code fixes
- Cannot proceed with Director testing until resolved

✅ **Ready When Fixed:**
- All test scripts written and ready
- Test infrastructure in place
- Credentials configured
- Just waiting for site access

---

## Files Changed

| File | Purpose | Status |
|------|---------|--------|
| `src/middleware.ts` | Attempted various redirect fixes | Multiple attempts |
| `tests/e2e/real/director/*.ts` | Test scripts ready | ✅ Ready |
| `docs/DIRECTOR-REAL-TEST-REPORT.md` | Test results | Waiting |

---

## Commits Made

- `6ebb811` - Remove www redirect attempt
- `53a9c0f` - Use www.mtc.ac.ug attempt
- Previous attempts in git history

---

## Contact

This requires Vercel dashboard access to fix. Code changes alone cannot resolve a DNS/platform-level redirect configuration.

**Next Steps:** Get Vercel access, fix domain config, test with curl, then proceed with Director testing.
