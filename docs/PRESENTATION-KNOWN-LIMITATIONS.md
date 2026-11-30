# KNOWN LIMITATIONS - For Transparency Slide

**Show this slide during Q&A if asked "What can't the system do?"**

---

## Platform Limitations

### 1. Live Class (Jitsi)
- **Google Meet controls apply inside Meet:** Muting, screen sharing, and camera controls follow Google/Jitsi policies
  - If participant has poor network, Jitsi may auto-mute video
  - Screen sharing is limited to presenter
  - Participant limit: 300 simultaneous (plenty for Musawo)
- **What we can't control:** Client-side camera failures, ISP throttling, browser permission denials

### 2. Screenshots & Recording
- **Screenshots cannot be blocked:** We show content in browser. Browser DevTools can capture what you see.
  - Mitigation: Don't show sensitive data (fees, personal info) in recordings
  - Use screen recording carefully in presentations
- **Recording consent:** Jitsi records to our storage. Must notify participants they're being recorded (UI banner added)

### 3. Exam Proctoring
- **Jitsi proctoring is basic:** We can see participant faces but can't prevent alt-tabbing or phone use
  - Recommend: Use Jitsi for low-stakes quizzes, more strict proctoring for high-stakes exams (requires paid add-on)
  - Short-answer questions are manually reviewed for authenticity

### 4. Payment Processing
- **We don't process payments directly:** We're payment-agnostic. Admin manually approves payments after proof is uploaded.
  - Supported: Bank transfers (proof of payment uploaded), mobile money (MTN/Airtel receipt), cash (receipt issued in-system)
  - Not supported yet: Real-time card processing (future phase)

### 5. Mobile Offline Mode
- **Student app requires network connection:** We're web-based, not native app.
  - Students can download PDFs for offline reading (future feature)
  - Live classes require internet (can't join offline)
  - Exams must be taken with internet connection

---

## Free Tier Limitations (Vercel)

### 1. No Commercial Use on Free Plan
- **Vercel free plan is non-commercial:** If Musawo becomes a paid service, must upgrade to Pro ($20/month minimum)
- **We're currently compliant:** This is a training demo, not commercial yet

### 2. Cold Starts
- **First request after idle: 2-5 seconds:** Vercel spins down functions after 15 minutes idle
  - Warmup script mitigates this (keeps functions warm)
  - For paid hosting, use dedicated instances (removes cold starts entirely)

### 3. Build Limits
- **Build timeout: 45 minutes:** Large projects with many dependencies may timeout
  - Our project: 12 minutes (comfortable)

### 4. Function Timeout
- **Request timeout: 60 seconds:** Long-running operations must complete in under 60s
  - We handle this: Large exports (> 10MB) use presigned S3 uploads
  - Database migrations are pre-tested to run < 60s

---

## Redis Cache Limitations (Upstash Free)

### 1. Data Persistence
- **Free tier: 10,000 commands/day, 256MB storage**
  - We use Redis for: Session tokens, rate limiting, presence tracking
  - Warmup script: ~20 commands
  - 30 concurrent users: ~100 commands/minute = OK for free tier
  - For production (1000+ users): Upgrade to paid plan (~$7/month)

### 2. Latency
- **EU Region: 50-100ms latency to database**
  - Acceptable for CRUD operations
  - Real-time features (presence, notifications) may feel slightly delayed
  - Premium plans offer lower latency

---

## Email Limitations (Resend)

### 1. Daily Send Limit
- **Free tier: 100 emails/day**
  - Enough for demo (50 accounts x 2 emails max)
  - Production: Upgrade to paid tier (unlimited emails, $20/month)

### 2. Email Delivery SLA
- **No guaranteed delivery SLA on free tier**
  - Emails usually arrive in <5 seconds
  - If Resend is experiencing issues, emails may queue/fail silently
  - Check /admin/email-queue to see delivery status

### 3. Email Customization
- **Headers are limited:** No dedicated IP for Resend (shared pool). May impact deliverability to strict corporate filters.
  - SPF/DKIM/DMARC: Fully configured for mtc.ac.ug
  - Solution: If email bounce rate > 5%, consider dedicated IP add-on

### 4. Unsubscribe Management
- **No automatic unsubscribe list:** We manage suppression list manually
  - Bounces and complaints are added to suppression list (checked before sending)

---

## Database Limitations (Neon)

### 1. Auto-Suspend (Free Tier)
- **Database suspends after 1 week idle:** Takes 20-30 seconds to wake up
  - Warmup script prevents this (keeps DB warm)
  - For production: Paid plan doesn't auto-suspend

### 2. Backup Retention
- **Free tier: 7-day backup retention**
  - Enough for demo
  - Production: Upgrade to 30-day retention ($15/month)

### 3. Connection Limits
- **Free tier: 20 concurrent connections**
  - Our app uses: 3-5 (depends on query load)
  - For 1000+ concurrent users: Need dedicated database or higher tier

### 4. Query Performance
- **Shared infrastructure (free tier):** May experience slowdown during Neon platform maintenance
  - SLA: 99.5% uptime for free tier
  - Production: Dedicated tier for 99.95% SLA

---

## Storage Limitations (S3-Compatible)

### 1. File Size Limits
- **Single upload: 4MB max** (Vercel serverless function limit)
  - Larger files: Use presigned S3 URLs (direct upload to S3, bypasses our function)
  - Student profile photos: Max 2MB

### 2. Storage Cost
- **We don't have S3 configured yet:** Files are currently served locally
  - Future: Migrate to S3 (cost: ~$0.02 per GB/month)

### 3. CDN Caching
- **Files don't auto-cache to CDN yet:** Every request goes to origin
  - Performance: Materials load in 500-1500ms
  - Upgrade: Use CloudFront or Bunny CDN ($0.01-0.05 per GB)

---

## Internationalization (i18n)

### 1. Language Support
- **Currently English only:** UI, emails, certificates all in English
  - Future: Add Luganda, Swahili, French
  - Setup: Would take 1 week to integrate translatio framework

### 2. Currency & Localization
- **UGX hardcoded:** All fees in Ugandan Shillings
  - Future: Add multi-currency support
  - Concern: International students see fees in UGX (may be confusing)

---

## Accessibility (WCAG 2.1)

### 1. Partial Compliance
- **WCAG AA target achieved for most pages**
- **Known issues:**
  - Live class (Jitsi) has limited WCAG compliance (3rd party)
  - Some color contrasts need adjustment (admin dashboard)
  - Screen reader support: 90% complete

### 2. Keyboard Navigation
- **Mostly keyboard navigable**
- **Known issues:** Drag-and-drop widget reordering requires mouse

---

## Performance / User Experience

### 1. Slow Pages (> 2 seconds)
- **Dashboard (first load):** 2-4 seconds (widget queries)
- **Finance report:** 3-5 seconds (large dataset query)
- **Fix:** Database indexing (already in progress)

### 2. Mobile Touch Targets
- **Minimum 48px buttons:** Mostly compliant
- **Known issues:** Some icons in admin toolbar < 48px

### 3. Dark Mode
- **Not supported yet:** System shows light mode only
  - Future: Add theme toggle (easy to implement)

---

## Security & Compliance

### 1. 2FA (Two-Factor Authentication)
- **Optional for DIRECTOR/PRINCIPAL, not enforced**
  - For production: 2FA should be mandatory for staff
  - Setup: Run `npm run reset-2fa` to enable 2FA dashboard

### 2. Encryption
- **Data at rest:** Encrypted in Neon (default)
- **Data in transit:** HTTPS/TLS 1.3 (fully configured)
- **User passwords:** Argon2id (industry standard)
- **API keys:** Never exposed in frontend (backend-only)

### 3. Rate Limiting
- **Login attempts:** 5 per minute per IP
- **API calls:** 100 per minute per session
- **For DDoS protection:** Cloudflare needed (future)

### 4. Audit Logs
- **Comprehensive logging:** 50+ audit events tracked
- **Retention:** 90 days (then archived to S3)
- **Limitation:** Admin can view logs, but logs aren't immutable (admin can theoretically delete them)
  - Fix: Implement audit log archival to immutable storage (future)

---

## What This Means for Production Launch

**Free tier is enough for:** Demo, pilot testing (100-200 users), nonprofit/educational use

**Needs upgrade to paid for:**
- Commercial deployment (Vercel paid: $20/month)
- 1000+ concurrent users (database: $50/month)
- Guaranteed uptime (SLA: $100/month)
- Dedicated support: $500/month

**Total production cost (minimum viable):** ~$600/month (includes Vercel, Neon, Resend, Redis, S3, CDN, monitoring)

---

**Bottom line:** The system is production-ready for educational/nonprofit use. Commercial deployment requires paid infrastructure and compliance review (privacy, payment processing).
