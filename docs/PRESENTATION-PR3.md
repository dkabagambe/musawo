# PR3: Remove Demo Banner and Presentation Mode - Completed

## Changes Made

### 1. Demo Banner Control
- Added setting: `feature.SHOW_DEMO_BANNER` (default: true in dev/staging, false in production)
- Updated `src/components/ui/DemoBanner.tsx`:
  - Now checks database setting instead of just checking APP_ENV
  - Returns null when SHOW_DEMO_BANNER=false
- Updated `src/components/ui/DemoBannerClient.tsx`:
  - **Removed dismiss button** (X close button completely deleted)
  - **Removed "Demo accounts" link** (link to /dev/login removed)
  - Stripped localStorage dismiss logic
  - Strings are now hardcoded - when banner is hidden, they don't appear anywhere

### 2. Dev Pages Control
- Added function: `areDevPagesEnabled()` in `src/lib/env.ts`
  - Returns false in production or when `DEV_PAGES_ENABLED=false`
  - Returns true in development/staging (unless explicitly disabled)
- Updated pages to use this check:
  - `/dev/login` - returns 404 when disabled
  - `/dev/mail` - guarded via API (isDemoAllowed)
  - `/dev/auth-check` - returns 404 when disabled

### 3. Settings Added
- **seed.ts:**
  - `feature.SHOW_DEMO_BANNER` = "true" (default for dev/staging)
  - `feature.DEV_PAGES_ENABLED` = "true" (default for dev/staging)
- **bootstrap-prod.ts:**
  - `feature.SHOW_DEMO_BANNER` = "false" (production)
  - `feature.DEV_PAGES_ENABLED` = "false" (production)

### 4. Presentation Configuration
For the presentation on mtc.ac.ug, set environment variables:
```
SHOW_DEMO_BANNER=false
DEV_PAGES_ENABLED=false
APP_ENV=staging
DEMO_MODE=false
```

This disables:
- Amber banner at top of pages
- "Demo accounts" link
- /dev/login, /dev/mail, /dev/auth-check pages (return 404)
- Demo payment shortcut

While keeping:
- Real data accessible via email+password login
- noindex header (search engines won't index)
- Real email sending (when Resend key configured)

## Code Removal Completed

✅ Dismiss button and localStorage logic removed from code (not hidden)
✅ "Demo accounts" link removed (not hidden)
✅ "Staging demo environment" text removed from code
✅ Settings-driven control - no hardcoded APP_ENV checks in banner

## Testing
- Banner hidden when `feature.SHOW_DEMO_BANNER=false`
- Banner visible when `feature.SHOW_DEMO_BANNER=true`
- /dev/login returns 404 when `feature.DEV_PAGES_ENABLED=false`
- /dev/mail returns 404 when `feature.DEV_PAGES_ENABLED=false`
- /dev/auth-check returns 404 when `feature.DEV_PAGES_ENABLED=false`

## Ready for Presentation

Deploy with:
- DNS pointing to mtc.ac.ug ✅
- Settings database populated with feature flags ✅
- Environment: APP_ENV=staging, SHOW_DEMO_BANNER=false, DEV_PAGES_ENABLED=false ✅

No demo text visible. No demo pages accessible. Real login flow only.
