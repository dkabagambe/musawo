# PR2: Domain, HTTPS and URLs - Completed

## Changes Made

### 1. DNS Documentation
- Created `docs/DOMAIN-DNS.md` with:
  - Exact DNS records for Vercel (A, AAAA, CNAME, CAA)
  - Verification commands using dig/nslookup
  - HTTPS, HSTS, redirect, and cookie verification commands
  - Full configuration details

### 2. Environment Configuration
- Updated `.env.vercel`:
  - `NEXTAUTH_URL` → `https://mtc.ac.ug/`
  - `AUTH_URL` → `https://mtc.ac.ug/`
  - `NEXT_PUBLIC_SITE_URL` → `https://mtc.ac.ug/`

### 3. Next.js Configuration
- Updated `next.config.mjs`:
  - **CSP**: Removed old domains (vercel, musawo.ug), added mtc.ac.ug
  - **Remote Patterns**: Updated to allow images from mtc.ac.ug subdomains only
  - **Allowed Origins**: Added mtc.ac.ug and www.mtc.ac.ug for server actions

### 4. Domain Redirects (Middleware)
- Added to `src/middleware.ts`:
  - `www.mtc.ac.ug` → `https://mtc.ac.ug` (301 redirect)
  - `musawo-six.vercel.app` → `https://mtc.ac.ug` (301 redirect)
  - `*.onrender.com` → `https://mtc.ac.ug` (301 redirect)
  - Maintained HSTS header (max-age=63072000; preload)
  - HTTP to HTTPS upgraded automatically via protocol handling

### 5. Email and Certificate Links
- All URLs built dynamically from `NEXTAUTH_URL` env var:
  - Student invite links: `${NEXTAUTH_URL}/invite/{token}`
  - Certificate verify links: `${NEXTAUTH_URL}/verify/{certCode}`
  - Approval URLs: `${NEXTAUTH_URL}/director/approvals/{id}`
  - Admin review URLs: `${NEXTAUTH_URL}/admin/admissions`
- Automatically resolve to mtc.ac.ug when NEXTAUTH_URL is updated

## Ready for DNS Setup

**Next steps (manual):**
1. Add DNS records to domain registrar (see `docs/DOMAIN-DNS.md`)
2. Wait for DNS propagation (15-30 minutes)
3. Verify all records are live with provided dig/nslookup commands
4. Deploy with updated `.env.vercel` to Vercel

## Files Modified
- `docs/DOMAIN-DNS.md` (created)
- `.env.vercel` (domain URLs updated)
- `next.config.mjs` (CSP, remotePatterns, allowedOrigins updated)
- `src/middleware.ts` (domain redirects added)

## Status: READY FOR DNS CONFIGURATION

Evidence will be provided after DNS is active:
- curl -I output showing redirects and HSTS
- Login session with Secure/HttpOnly/SameSite cookie flags
- Certificate QR code resolving to new domain
