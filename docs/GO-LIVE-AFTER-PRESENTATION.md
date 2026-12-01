# GO-LIVE AFTER PRESENTATION - Exact Steps

**This document lists the exact steps to transition from presentation mode to production mode.**

**Timeline:** 2-4 hours
**Performed by:** Technical lead + Director (for approvals)
**Audience:** None (internal only)

---

## PHASE 1: PREPARE & BACKUP (30 minutes)

### Step 1: Backup Current Database
```bash
# Export demo data (keep for reference)
export DATABASE_URL="postgresql://neondb_owner:npg_UbN5Edvj1DKP@ep-purple-pond-bc8ow353-pooler.c-16.us-east-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require"

# Create backup
pg_dump "$DATABASE_URL" > backup-presentation-demo-$(date +%Y%m%d-%H%M%S).sql

# Upload to S3 for safekeeping
aws s3 cp backup-presentation-demo-*.sql s3://mtc-backups/
```

### Step 2: Notify Stakeholders
- Email: Director, Principal, Admin
- Subject: "MTC Portal Going Live - System Maintenance Window"
- Message: "We will wipe demo data and restore production settings. ETA: 2 hours. System will be offline."

### Step 3: Scheduled Maintenance
1. Set status page: https://www.mtc.ac.ug/maintenance
   - Or: Vercel dashboard → Deployments → Mark as maintenance
2. Expected downtime: 30 minutes

---

## PHASE 2: WIPE DEMO DATA (15 minutes)

### Step 4: Remove Demo Accounts
```bash
# Log into production database
export DATABASE_URL="postgresql://neondb_owner:npg_UbN5Edvj1DKP@ep-purple-pond-bc8ow353-pooler.c-16.us-east-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require"

# Delete demo data (all @mtc.ac.ug presentation accounts)
psql "$DATABASE_URL" << EOF
-- Delete demo accounts
DELETE FROM "User" WHERE email IN (
  'director@mtc.ac.ug',
  'principal@mtc.ac.ug',
  'admin@mtc.ac.ug',
  'itadmin@mtc.ac.ug',
  'tutor@mtc.ac.ug',
  'tutor1@mtc.ac.ug',
  'student1@mtc.ac.ug',
  'student2@mtc.ac.ug',
  'student3@mtc.ac.ug',
  'student4@mtc.ac.ug'
);

-- Delete demo courses if they're test data (keep if real)
-- DELETE FROM "Course" WHERE courseCode IN ('MHC', 'BHC', 'BCS', 'MHA', 'COP', 'BLS', 'ALS', 'AFA');
EOF

echo "Demo accounts deleted"
```

### Step 5: Wipe All Approvals & Payments
```bash
# Reset all approvals to initial state
psql "$DATABASE_URL" << EOF
DELETE FROM "ApprovalRequest" WHERE status IN ('DRAFT', 'SUBMITTED', 'IN_REVIEW', 'APPROVED', 'REJECTED');
DELETE FROM "Payment" WHERE status IN ('PENDING', 'PENDING_APPROVAL');
DELETE FROM "ExamAttempt" WHERE id IS NOT NULL;
DELETE FROM "Enrolment" WHERE userId IN (SELECT id FROM "User" WHERE email LIKE '%@example.com%');
EOF

echo "Approvals and payments cleared"
```

### Step 6: Clear Cache & Sessions
```bash
# Clear Redis sessions (all users logged out)
redis-cli -u "$REDIS_URL" FLUSHALL

echo "All sessions cleared"
```

---

## PHASE 3: CONFIGURE PRODUCTION (30 minutes)

### Step 7: Update Environment Variables in Vercel

**Go to: Vercel Dashboard → Settings → Environment Variables**

**Update these (DO NOT use .env or .env.vercel - use Vercel UI):**

```
# Production Settings
NODE_ENV=production
APP_ENV=production  # CHANGED: was staging
DEMO_MODE=false     # UNCHANGED

# Auth
NEXTAUTH_URL=https://mtc.ac.ug/
AUTH_URL=https://mtc.ac.ug/
# Keep NEXTAUTH_SECRET and AUTH_SECRET (don't change)

# Database (UNCHANGED - same Neon)
DATABASE_URL=postgresql://...
DIRECT_URL=postgresql://...

# Features - DISABLE DEMO
SHOW_DEMO_BANNER=false          # Already set
DEV_PAGES_ENABLED=false         # Already set
FEATURE_DEMO_PAYMENT_SHORTCUT=false  # Disable

# 2FA - FORCE for staff
TWO_FACTOR_REQUIRED_ROLES=DIRECTOR,PRINCIPAL

# Emails - PRODUCTION
RESEND_API_KEY=[from Resend dashboard]
EMAIL_FROM=MTC Admin <admin@mtc.ac.ug>

# Payments (if live)
PESAPAL_CONSUMER_KEY=[real key]
PESAPAL_CONSUMER_SECRET=[real key]
# ... other payment keys
```

### Step 8: Rotate All Secrets

**Generate new secrets (don't reuse presentation secrets):**

```bash
# Generate new NEXTAUTH_SECRET
openssl rand -base64 32
# Output: [32-char string]

# Generate new DATA_ENCRYPTION_KEY
openssl rand -hex 32
# Output: [64-char hex string]

# Update in Vercel and locally in .env.vercel
```

**Update in Vercel UI:**
- NEXTAUTH_SECRET=[new]
- AUTH_SECRET=[new]
- DATA_ENCRYPTION_KEY=[new]
- TOTP_ENCRYPTION_KEY=[new]
- CRON_SECRET=[new]

### Step 9: Enable 2FA for Staff
```bash
# SSH into app or run locally (requires database access)
# This marks all DIRECTOR/PRINCIPAL as requiring 2FA
export DATABASE_URL="postgresql://..."
npm run reset-2fa

# Users will be prompted to set up 2FA on next login
```

### Step 10: Real Payment Gateway Setup
```bash
# 1. Get live API keys from:
#    - Pesapal: https://pesapal.com
#    - Flutterwave: https://flutterwave.com

# 2. Add to Vercel:
PESAPAL_CONSUMER_KEY=[live key]
PESAPAL_CONSUMER_SECRET=[live key]
PESAPAL_IPN_ID=[from Pesapal]
PESAPAL_BASE_URL=https://pay.pesapal.com/v3  # Switch from sandbox
PESAPAL_WEBHOOK_SECRET=[generate]

# 3. Update webhook URLs in Pesapal & Flutterwave admin:
# https://mtc.ac.ug/api/webhooks/payment/pesapal
# https://mtc.ac.ug/api/webhooks/payment/flutterwave
```

### Step 11: Real Fees Configuration

**Have Director/Principal review and confirm:**

```bash
# Update course fees in database (through Admin UI or SQL)
# Real fees should replace placeholder "Contact admissions"

# Example SQL (via Admin UI is safer):
UPDATE "Course" SET 
  fullFeeUgx = 2500000,  -- UGX 2.5M
  instalmentCount = 3
WHERE courseCode = 'MHC';
```

---

## PHASE 4: DEPLOY TO PRODUCTION (15 minutes)

### Step 12: Redeploy with Production Config
```bash
# Ensure .env.example is committed (not .env)
# Production uses Vercel env vars automatically

git add .env.vercel
git commit -m "Production: Enable 2FA, disable demo, real payment keys"
git push origin main

# Vercel auto-deploys on push
# Monitor: https://vercel.com/dashboard → deployments
```

**Wait for:** Green checkmark on deployment
**Time:** 2-5 minutes

### Step 13: Verify Production Deploy

```bash
# 1. Check health
curl https://mtc.ac.ug/api/health
# Expected: {"status":"ok"}

# 2. Check demo banner is gone
curl https://mtc.ac.ug | grep "demo"
# Expected: No "demo" in response

# 3. Test login (try with one real staff account - new one created)
# If no staff yet, see Step 15 below

# 4. Check /dev/login returns 404
curl -I https://mtc.ac.ug/dev/login
# Expected: HTTP 404
```

---

## PHASE 5: BOOTSTRAP PRODUCTION DATA (30 minutes)

### Step 14: Create First Admin Account
```bash
# Option A: Via SQL (if no one can access yet)
export DATABASE_URL="postgresql://..."

# Create admin account with known password
psql "$DATABASE_URL" << EOF
INSERT INTO "User" (
  id,
  name,
  email,
  passwordHash,
  role,
  status,
  emailVerified,
  createdAt,
  updatedAt
) VALUES (
  'admin-prod-001',
  'Director Name',
  'director@mtc.ac.ug',
  '[argon2 hash of their password]',
  'DIRECTOR',
  'ACTIVE',
  NOW(),
  NOW(),
  NOW()
);
EOF

# Note: Argon2 hash must be generated via app (can't do in SQL easily)
# Option B (better): Wait for password reset link
```

**Option B (Recommended):**
1. Create admin account via bootstrap script:
```bash
npm run bootstrap:prod
```

2. User receives email with password-reset link
3. User sets password via email link
4. User logs in with new password

### Step 15: Create Staff Accounts
```bash
# Via Admin UI (once first admin logs in):
# 1. Admin clicks "Staff Accounts"
# 2. Click "New Staff"
# 3. Enter name, email, role
# 4. Send invitation
# 5. Staff receives email with setup link
# 6. Staff sets password and 2FA

# Accounts to create:
# - 1x DIRECTOR
# - 1x PRINCIPAL
# - 1-2x ADMIN
# - 1x SYSTEM_IT
# - 2-3x INSTRUCTOR
```

### Step 16: Create Real Courses
```bash
# Via Admin UI:
# 1. Admin clicks "Courses"
# 2. Click "New Course"
# 3. Enter real course details:
#    - Name: Real course name
#    - Code: Course code (e.g., NURSING-101)
#    - Description: Real description
#    - Fee: Real fee in UGX
#    - Tutor: Assign instructor
# 4. Set status: PUBLISHED (after content ready)

# Courses must be ready before accepting students
```

### Step 17: Create Intake Schedule
```bash
# Via Admin UI:
# 1. Click "Settings" → "Intakes"
# 2. Add intakes:
#    - January 2024 Cohort
#    - April 2024 Cohort
#    - etc.
```

---

## PHASE 6: TEST & VERIFY (30 minutes)

### Step 18: Run Smoke Tests on Production
```bash
# Test all 10 critical flows with REAL accounts
# See: e2e/all-accounts-login.spec.ts

# Create temporary test accounts (or use real staff)
E2E_BASE_URL=https://mtc.ac.ug npx playwright test all-accounts-login.spec.ts

# Expected: 10/10 pass
```

### Step 19: Test Payment Flow (Low-Value)
1. Create test student account
2. Try to enroll in course (requires payment)
3. Admin receives payment claim
4. Admin approves payment
5. Student gets access
6. **Verify:** Student can access course materials

### Step 20: Test Email Delivery
1. Admin invites a staff member
2. Check email arrives in inbox
3. Staff clicks reset link
4. Staff sets password successfully
5. **Verify:** 2FA prompt appears (if applicable)

### Step 21: Backup Production Database
```bash
# After verification complete, backup the clean database
export DATABASE_URL="postgresql://..."
pg_dump "$DATABASE_URL" > backup-production-clean-$(date +%Y%m%d-%H%M%S).sql
aws s3 cp backup-production-clean-*.sql s3://mtc-backups/

echo "Production database backed up"
```

---

## PHASE 7: RESTORE SERVICES & ANNOUNCE (15 minutes)

### Step 22: Remove Maintenance Page
- Vercel → Deployments → Remove maintenance status
- Status page: Green (operational)

### Step 23: Announce Go-Live
**Email to: All stakeholders**

```
Subject: Musawo Training Center is now LIVE

Hi everyone,

The system is now in production mode at https://mtc.ac.ug

What's changed:
✓ Demo banner removed
✓ All demo accounts deleted
✓ Real payment processing enabled
✓ 2FA mandatory for staff
✓ All course fees are real

What you can do now:
- Create staff accounts and invite via email
- Set up real courses with real fees
- Students can apply and enroll
- Instructors can teach and grade
- Directors can approve and generate reports

Support:
- Email: admin@mtc.ac.ug
- Phone: [contact info]
- Help desk: [link to help center]

Questions? Reply to this email.

--Musawo Team
```

### Step 24: Create Runbooks

**Create these documentation files for ongoing operations:**

1. **Runbook: Daily Health Check** (5 min daily)
   - Check /api/health
   - Check email queue
   - Check student enrollments (should grow)

2. **Runbook: Weekly Backup Verification** (1x per week)
   - Run backup script
   - Verify file size > 100MB
   - Verify S3 upload successful

3. **Runbook: Monthly Disaster Recovery Drill** (1x per month)
   - Restore backup to staging
   - Verify data integrity
   - Document time to restore (target: < 2 hours)

---

## PHASE 8: ONGOING OPERATIONS (Post-Launch)

### Monthly Tasks
- [ ] Rotate API keys (every 90 days)
- [ ] Review audit logs (look for suspicious activity)
- [ ] Check database storage usage (Neon free: 256MB limit)
- [ ] Monitor error rates (< 0.1%)
- [ ] Review user feedback / support tickets

### Quarterly Tasks
- [ ] Security audit (penetration testing)
- [ ] Database optimization (index analysis)
- [ ] Compliance audit (GDPR, data handling)
- [ ] Cost review (are we still on free tier? Time to upgrade?)

### Annually
- [ ] SOC2 compliance review
- [ ] Disaster recovery full test
- [ ] Infrastructure scaling assessment

---

## Rollback Plan (If Something Breaks)

**If production has critical issue within first 24 hours:**

```bash
# Option 1: Revert to previous git commit
git revert HEAD
git push origin main
# Vercel redeploys automatically

# Option 2: Restore from backup
psql "$DATABASE_URL" < backup-production-clean-20240115-120000.sql

# Option 3: Switch to staging (Render)
# Update DNS to point to musawo-six.vercel.app
# (not recommended, but possible emergency measure)
```

**Call escalation:**
1. Technical lead: Assess issue
2. Director: Approve rollback
3. Execute rollback
4. Notify stakeholders: "Issue resolved, reverting to previous version"

---

**You're now in production. No more demo mode. All data is real. Users depend on you. Good luck!**
