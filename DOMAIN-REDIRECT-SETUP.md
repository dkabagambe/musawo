# Domain Redirect Configuration

**Updated:** December 1, 2026  
**Primary Domain:** https://mtc.ac.ug

## Changes Made

### 1. ✅ Middleware Domain Redirects
**File:** `src/middleware.ts`

- All `.vercel.app` domains → `https://mtc.ac.ug` (301 redirect)
- All `.onrender.com` domains → `https://mtc.ac.ug` (301 redirect)
- `www.mtc.ac.ug` → `https://mtc.ac.ug` (301 redirect)

### 2. ✅ Vercel Configuration
**File:** `vercel.json`

Added redirect rules:
```json
"redirects": [
  {
    "source": "/:path*",
    "has": [{ "type": "host", "value": "(?<host>.*\\.vercel\\.app)" }],
    "destination": "https://mtc.ac.ug/:path*",
    "permanent": true
  },
  {
    "source": "/:path*",
    "has": [{ "type": "host", "value": "www.mtc.ac.ug" }],
    "destination": "https://mtc.ac.ug/:path*",
    "permanent": true
  }
]
```

The middleware also redirects Vercel, Render, and `www.mtc.ac.ug` hosts to the apex domain, preserving the path and query string.

## How It Works

### For Users
1. User visits `https://musawo-six.vercel.app/tutor?tab=general`
2. Automatically redirected to `https://mtc.ac.ug/tutor?tab=general`
3. URL in browser shows professional domain
4. Redirect is **permanent (301)** so browsers cache it

### For Developers
- Local development still uses `localhost:3000` (no redirects)
- Preview deployments on Vercel will redirect to production
- Staging/testing can bypass with `DEMO_GATE_USER` and `DEMO_GATE_PASSWORD`

## Environment Variables

Ensure these are set correctly on Vercel:

### Production
```bash
NEXTAUTH_URL=https://mtc.ac.ug
AUTH_URL=https://mtc.ac.ug
AUTH_TRUST_HOST=true
NODE_ENV=production
APP_ENV=production
```

### Local Development
```bash
NEXTAUTH_URL=http://localhost:3000
AUTH_URL=http://localhost:3000
AUTH_TRUST_HOST=true
NODE_ENV=development
APP_ENV=development
```

## Vercel Domain Setup

Ensure on Vercel dashboard:

1. **Domains Tab:**
   - ✅ `mtc.ac.ug` (Primary)
   - ✅ `www.mtc.ac.ug` → redirects to `mtc.ac.ug`
   - ✅ `musawo-six.vercel.app` (auto-assigned)

2. **DNS Records (at domain registrar):**
   ```
   A     mtc.ac.ug        →  76.76.21.21 (Vercel)
   CNAME www.mtc.ac.ug    →  cname.vercel-dns.com
   ```

3. **SSL Certificates:**
   - Vercel automatically provisions SSL for custom domains
   - Both `mtc.ac.ug` and `www.mtc.ac.ug` get certificates

## Testing

After deployment:

```bash
# Should redirect to mtc.ac.ug and preserve the path and query string
curl -I https://musawo-six.vercel.app
# Expected: HTTP/1.1 301 Moved Permanently
# Location: https://mtc.ac.ug/

# Should redirect www to the canonical apex domain
curl -I https://www.mtc.ac.ug
# Expected: HTTP/1.1 301 Moved Permanently
# Location: https://mtc.ac.ug/

# Should load normally
curl -I https://mtc.ac.ug
# Expected: HTTP/1.1 200 OK
```

## What This Fixes

✅ **Before:**
- Users see `musawo-six.vercel.app` in browser
- Unprofessional appearance
- Vercel branding visible

✅ **After:**
- Users only see `mtc.ac.ug`
- Professional institutional domain
- Consistent branding across all pages
- SEO benefits (single canonical domain)

## Rollback

If issues occur, revert by:

1. Comment out redirect rules in `vercel.json`
2. Comment out domain redirect in `middleware.ts`
3. Push changes

```bash
git revert HEAD
git push origin main
```

## Notes

- Redirects happen at edge (middleware) = very fast
- No performance impact
- Works for all routes: `/tutor`, `/admin`, `/student`, etc.
- Preserves query parameters: `?tab=general`, `?page=2`, etc.
- Preserves path: `/tutor/profile` stays `/tutor/profile`
