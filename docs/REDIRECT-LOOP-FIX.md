# Redirect Loop Fix - mtc.ac.ug

**Issue:** Infinite 308 redirects between `https://mtc.ac.ug` ↔ `https://www.mtc.ac.ug`

## Root Cause

The middleware redirects www → apex (line 142-152 in `src/middleware.ts`):

```typescript
if (hostname === "www.mtc.ac.ug") {
  const url = req.nextUrl.clone();
  url.protocol = "https:";
  url.hostname = "mtc.ac.ug";  // Redirect to apex
  url.port = "";
  return NextResponse.redirect(url, { status: 301 });
}
```

**BUT** something (likely Vercel domain configuration) is ALSO redirecting apex → www, creating a loop:

```
1. User visits https://mtc.ac.ug
2. Vercel redirects → https://www.mtc.ac.ug (308)
3. Middleware redirects → https://mtc.ac.ug (301)
4. Loop continues forever
```

## Solution

### Option A: Use www as Canonical (Recommended)

Change middleware to redirect apex → www:

```typescript
// In src/middleware.ts line 142:
if (
  hostname &&
  (hostname.endsWith(".vercel.app") ||
    hostname.endsWith(".onrender.com") ||
    hostname === "mtc.ac.ug")  // Changed from www.mtc.ac.ug
) {
  const url = req.nextUrl.clone();
  url.protocol = "https:";
  url.hostname = "www.mtc.ac.ug";  // Changed to www
  url.port = "";
  return NextResponse.redirect(url, { status: 301 });
}
```

### Option B: Use Apex as Canonical (Current Intent)

Fix Vercel domain configuration to NOT redirect apex → www:

1. Go to Vercel Project → Settings → Domains
2. Ensure `mtc.ac.ug` is set as the **Primary domain**
3. Ensure `www.mtc.ac.ug` has **Redirect to mtc.ac.ug** enabled
4. Remove any conflicting redirects in Vercel redirects config

### Option C: Remove All Domain Redirects

Let Vercel handle both domains equally:

```typescript
// In src/middleware.ts, only redirect deployment URLs:
if (
  hostname &&
  (hostname.endsWith(".vercel.app") ||
    hostname.endsWith(".onrender.com"))
) {
  const url = req.nextUrl.clone();
  url.protocol = "https:";
  url.hostname = "mtc.ac.ug";  // or www.mtc.ac.ug
  url.port = "";
  return NextResponse.redirect(url, { status: 301 });
}
// Remove the www check entirely
```

## Testing

After applying fix:

```bash
# Should resolve without redirects:
curl -I https://mtc.ac.ug
curl -I https://www.mtc.ac.ug

# Should show 301 redirect to canonical domain (not 308 loop):
curl -L -I https://mtc.ac.ug/login | grep -E "HTTP|location"
```

Expected result:
```
HTTP/2 200 OK  (or 301 → one final location, then 200)
```

## Environment Variables to Check

Ensure these are set correctly in production:

```bash
AUTH_URL=https://mtc.ac.ug  # or www.mtc.ac.ug - must match canonical
NEXTAUTH_URL=https://mtc.ac.ug  # must match AUTH_URL
NEXT_PUBLIC_SITE_URL=https://mtc.ac.ug  # must match canonical
```

## Recommended Action

**Choose ONE canonical domain** and configure everything consistently:

| Setting | Apex (mtc.ac.ug) | WWW (www.mtc.ac.ug) |
|---------|------------------|---------------------|
| Middleware redirect | www → apex | apex → www |
| Vercel primary domain | mtc.ac.ug | www.mtc.ac.ug |
| AUTH_URL | https://mtc.ac.ug | https://www.mtc.ac.ug |
| NEXTAUTH_URL | https://mtc.ac.ug | https://www.mtc.ac.ug |
| NEXT_PUBLIC_SITE_URL | https://mtc.ac.ug | https://www.mtc.ac.ug |

**Current Issue:** Middleware says apex is canonical, but Vercel is configured for www as canonical → loop.

## Quick Fix for Testing

Temporarily disable domain redirects in middleware:

```typescript
// Comment out lines 142-152 in src/middleware.ts
// if (hostname === "www.mtc.ac.ug") { ... }
```

This allows testing to proceed while deciding on canonical domain strategy.
