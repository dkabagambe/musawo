# Email DNS Configuration for mtc.ac.ug

This document provides the DNS records needed to configure Resend with the verified domain mtc.ac.ug for real email sending.

## Overview

- **Email Sender:** Musawo Training Center <no-reply@mtc.ac.ug>
- **Reply-To:** admin@mtc.ac.ug
- **Service:** Resend (SMTP and API-based email platform)
- **Status:** Add these records after Resend verifies mtc.ac.ug in dashboard

## DNS Records to Add

Add these records to your domain registrar's DNS control panel for `mtc.ac.ug`:

### 1. SPF Record (Sender Policy Framework)

Add exactly ONE SPF record for the domain. If one already exists, merge these senders into it:

| Type | Name | Value | TTL |
|------|------|-------|-----|
| TXT | @ | `v=spf1 include:sendgrid.net include:resend.com ~all` | 3600 |

**Important:** A domain can have only ONE SPF record. If you already have an SPF record (e.g., for SendGrid), merge all senders:
```
v=spf1 include:sendgrid.net include:resend.com ~all
```

### 2. DKIM Records (DomainKeys Identified Mail)

Resend provides two DKIM records. Add both:

| Type | Name | Value | TTL |
|------|------|-------|-----|
| CNAME | `default._domainkey` | `default._domainkey.resend.com` | 3600 |
| CNAME | `resend._domainkey` | `resend._domainkey.resend.com` | 3600 |

### 3. DMARC Record (Domain-based Message Authentication, Reporting, and Conformance)

| Type | Name | Value | TTL |
|------|------|-------|-----|
| TXT | `_dmarc` | `v=DMARC1; p=quarantine; rua=mailto:admin@mtc.ac.ug` | 3600 |

**Explanation:**
- `p=quarantine` - Messages that fail DMARC checks are quarantined (not rejected)
- `rua=mailto:admin@mtc.ac.ug` - Send aggregate reports to admin@mtc.ac.ug

## Verification Steps

After adding records, verify them before enabling real sending:

### 1. Verify SPF Record

```bash
dig mtc.ac.ug TXT +short
# Should include: v=spf1 include:sendgrid.net include:resend.com ~all
```

Or test with SPF lookup:
```bash
nslookup -type=TXT mtc.ac.ug
```

### 2. Verify DKIM Records

```bash
dig default._domainkey.mtc.ac.ug CNAME +short
# Should return: default._domainkey.resend.com

dig resend._domainkey.mtc.ac.ug CNAME +short
# Should return: resend._domainkey.resend.com
```

### 3. Verify DMARC Record

```bash
dig _dmarc.mtc.ac.ug TXT +short
# Should include: v=DMARC1; p=quarantine; rua=mailto:admin@mtc.ac.ug
```

### 4. Test Email Delivery

After DNS records are added and propagated, test with:
```bash
# Send a test email via Resend API
curl -X POST "https://api.resend.com/emails" \
  -H "Authorization: Bearer $RESEND_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "from": "no-reply@mtc.ac.ug",
    "to": "test@example.com",
    "subject": "Test Email",
    "html": "<p>This is a test email from mtc.ac.ug</p>"
  }'
```

## DNS Propagation

After adding records:
1. DNS propagation typically takes 15-30 minutes globally
2. Use `dnschecker.org` to monitor propagation across nameservers
3. Wait for all nameservers to show the correct records before enabling real sending

## Configuration Files

After DNS verification and Resend setup:

1. **Environment Variables (.env.vercel):**
   ```
   RESEND_API_KEY=re_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
   EMAIL_FROM=Musawo Training Center <no-reply@mtc.ac.ug>
   EMAIL_REPLY_TO=admin@mtc.ac.ug
   ```

2. **Code Changes:**
   - Email templates updated with mtc.ac.ug domain
   - Certificate verification links use https://mtc.ac.ug/verify/...
   - Support email bounce handling configured
   - Suppression list for non-deliverable addresses active

## Email Templates

The following templates will use the verified domain:

1. Account Created & Set Password
2. Admission Approved
3. Password Reset
4. Approvals Waiting
5. Payment Proof Returned
6. Class Reminders
7. Results Ready
8. Support Replies
9. Messages (throttled)
10. Announcements

All templates include:
- Proper sender (Musawo Training Center <no-reply@mtc.ac.ug>)
- Reply-To header (admin@mtc.ac.ug)
- Plain text version
- Institute address and contact details in footer
- Links to https://mtc.ac.ug (not staging domains)
- No demo wording

## Bounce & Complaint Handling

The system automatically:
1. Tracks bounces and complaints from Resend webhooks
2. Adds addresses to suppression list (email_suppressed flag in database)
3. Logs suppressed addresses to prevent sending attempts
4. Reports suppressed addresses in IT Admin dashboard

## Notes

- Resend automatically retries failed sends for 5 days
- SPF/DKIM/DMARC improve deliverability and prevent spoofing
- Monitor Resend dashboard for bounce and complaint rates
- Keep RESEND_API_KEY secure (never commit to git, use Vercel secrets)
- Test emails thoroughly before live presentation
