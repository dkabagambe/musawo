# Musawo Training Center - Pre-Launch Data Preparation Guide

**Status:** READY FOR PRODUCTION LAUNCH  
**Prepared:** December 11, 2026  
**System:** Musawo Training Center Learning Management System

---

## 🎯 EXECUTIVE SUMMARY

Your system is ready to go live. Before launch, you must:

1. **Clear all dummy/demo data** from the database
2. **Collect real institutional information** from the administration
3. **Set up production accounts** with proper security
4. **Configure live payment gateways** and third-party services
5. **Verify all institutional details** are accurate

This guide tells you **exactly what information to request** from your administration team.

---

## 📋 PHASE 1: DUMMY DATA TO CLEAR

### What to Delete Before Launch

Run these commands to clear ALL demo/seed data:

```bash
# CAUTION: This will delete ALL data. Only run on a fresh production database before first use.
npx prisma migrate reset --force
npx prisma migrate deploy
# DO NOT run "npx prisma db seed" on production
```

**Demo data that will be cleared:**
- 11 dummy staff accounts (director@mtc.ac.ug, principal@mtc.ac.ug, etc.)
- 10 dummy student accounts (student.new@example.com, student.full@example.com, etc.)
- 6 demo courses with fake content
- Fake payments, enrollments, exam attempts
- Test announcements, support tickets, forum posts
- All demo audit logs

---

## 📝 PHASE 2: INSTITUTIONAL INFORMATION TO COLLECT

### A. INSTITUTIONAL IDENTITY & CONTACT

Request this information from **Administration/Principal**:

| **Information Required** | **Example** | **Where It's Used** |
|--------------------------|-------------|---------------------|
| Official institution name | "Musawo Training Center" | Site header, emails, certificates |
| Registration/license number | "REG/2024/MTC/001" | Footer, certificates, legal pages |
| Physical address (full) | "Lugala Trading Center, Lubaga Division, Kampala (near Pr. Namutebi's Church)" | Contact page, emails, certificates |
| GPS coordinates | Lat: 0.3251859, Lng: 32.539685 | Interactive map on Contact page |
| Primary phone number | "+256709184468" | Contact page, SMS sender |
| Secondary phone number | "+256772795991" (optional) | Contact page |
| WhatsApp business number | "256709184468" (digits only) | WhatsApp support link |
| General email | "info@mtc.ac.ug" | Contact forms, support |
| Admissions email | "admissions@mtc.ac.ug" | Application notifications |
| Official website URL | "www.musawo.ug" | Branding, SEO, emails |
| Tagline/motto | "Learn · Serve · Transform" | Hero section, about page |
| Instagram handle | "https://www.instagram.com/musawotm" | Social media footer |
| TikTok handle | "https://www.tiktok.com/@mtc.trainingcenter" | Social media footer |
| Twitter/X handle | "https://x.com/MTCKampala" | Social media footer |
| Facebook page URL | (if any) | Social media footer |

### B. ACCREDITATION & LEGAL

Request from **Director/Principal**:

| **Information Required** | **Example** | **Where It's Used** |
|--------------------------|-------------|---------------------|
| Accrediting body name | "Uganda Allied Health Practitioners Council" | Accreditation page |
| Accreditation number | "AHPC/ACC/2024/078" | Accreditation page, marketing |
| Date accredited | "2024-03-15" | Accreditation page |
| License expiry date | "2027-03-14" | Internal tracking |
| Accreditation statement | "MTC is accredited by the Uganda Allied Health..." (200-500 words) | Full accreditation page |
| Tax Identification Number (TIN) | "1000123456" | Invoices, receipts, legal |
| Business registration certificate | (upload PDF) | Governance documents |

**Note:** If not yet accredited, leave these blank. The system will hide the Accreditation page automatically.

### C. CURRENT INTAKE INFORMATION

Request from **Academic Registrar/Principal**:

| **Information Required** | **Example** | **Where It's Used** |
|--------------------------|-------------|---------------------|
| Current intake name | "November 2026 Intake" | Hero banner, course pages |
| Intake start date | "2026-11-15" | Course calendar, deadlines |
| Intake end date | "2027-02-28" | Course calendar, deadlines |
| Application deadline | "2026-11-01" | Application forms, countdown |
| Available seats (per course) | e.g., "Medical Home Care: 50 seats" | Course pages, waitlist |
| Is intake currently open? | Yes/No | Application form visibility |

### D. BANKING & PAYMENT DETAILS

Request from **Finance Officer/Bursar**:

| **Information Required** | **Example** | **Where It's Used** |
|--------------------------|-------------|---------------------|
| Bank name | "Centenary Bank Uganda" | Payment instructions |
| Bank branch | "Kampala Road Branch" | Payment instructions |
| Account name | "Musawo Training Center" | Payment instructions |
| Account number | "3100 4423 5678" | Payment instructions, reconciliation |
| Bank code/SWIFT | "CENTUGSTKLA" (if accepting international) | International student payments |
| MTN Mobile Money merchant code | "582962" | Mobile money instructions (dial *165*3#) |
| Airtel Money merchant ID | "4363108" | Airtel money instructions (dial *185*9#) |
| Preferred currency | "UGX" | All transactions |

**Additional for Online Payments:**
- Pesapal merchant account credentials (Consumer Key & Secret)
- Flutterwave merchant account credentials (Public Key & Secret Key)

### E. COURSES & PROGRAMMES

For **EACH** course you want to offer, request from **Principal/Academic Department**:

| **Information Required** | **Example** | **Where It's Used** |
|--------------------------|-------------|---------------------|
| Official course title | "Certificate in Medical Home Care" | Course catalog, certificates |
| Short course code | "MHC" | Student numbers, internal tracking |
| Category | PROFESSIONAL or OPEN | Eligibility checks, application forms |
| Target audience | "Nurses, midwives, clinical officers and other healthcare providers" | Course description |
| Eligibility requirements | "Applicants must hold a professional nursing qualification..." | Application validation |
| Full tuition fee (UGX) | 1,800,000 | Payment system, invoices |
| International fee (USD) | 638 | International student pricing |
| Payment plan available? | Yes (3 instalments) | Payment options |
| Number of instalments | 3 | Payment schedule |
| Course duration | 3 months | Course pages, certificates |
| Course description | (500-1000 words covering modules, delivery, outcomes) | Course detail page |
| Course thumbnail image | (upload high-quality image, 1200x630px minimum) | Course catalog cards |
| Course flyer/brochure | (upload PDF) | Downloads, marketing |
| Free preview percentage | 12% (what % of content is free before payment?) | Content gating |
| Minimum attendance % | 75% | Completion requirements |
| Main instructor name | "Dr. Mirembe Joel" | Course page, certificates |
| Prerequisites (if any) | None or "Must complete BHC first" | Enrollment checks |

**Course Modules/Blocks:**  
For each course, provide a list of modules/blocks in order:

```
Example for Medical Home Care:
Block 1: Advanced patient assessment in the home setting (Weeks 1-2)
Block 2: Medication management and administration (Weeks 3-4)
Block 3: Wound care and post-operative home nursing (Weeks 5-6)
Block 4: Palliative and end-of-life care at home (Weeks 7-8)
Block 5: Documentation and professional accountability (Weeks 9-10)
Block 6: Practical sessions in the skills lab (Weeks 11-12)
```

### F. STAFF ACCOUNTS & ROLES

Request from **Director/HR**:

For **each staff member** who needs system access:

| **Information Required** | **Example** | **Purpose** |
|--------------------------|-------------|-------------|
| Full name | "Nankya Shanita" | Account creation |
| Official email | "principal@mtc.ac.ug" | Login, notifications |
| Phone number | "+256701234567" | SMS, 2FA |
| Role in institution | "Principal" | Determines system permissions |
| Professional title | "Mrs." or "Dr." | Display name, certificates |
| Date of joining | "2024-01-15" | HR records |
| Staff ID number | "MTC-S-001" | Internal tracking |
| Department | "Administration" | Organization |
| Will handle sensitive data? | Yes/No | 2FA requirement |

**Roles mapping:**

| **Institution Role** | **System Role** | **System Access** |
|----------------------|-----------------|-------------------|
| Managing Director / CEO | DIRECTOR | Full system access, final approvals, board documents |
| Principal / Academic Head | PRINCIPAL | Academic operations, staff management, course CRUD |
| PA to Principal / Administrator | ADMIN | Day-to-day operations, student accounts, announcements |
| Teaching staff | INSTRUCTOR | Own courses only, grading, attendance, live classes |
| IT Support | SYSTEM_IT | Technical support, system logs, user issues (no financial access) |

**Initial staff account checklist:**
- [ ] Director (1 person)
- [ ] Principal (1 person)
- [ ] Admin/PA (1-2 people)
- [ ] IT Admin (1 person)
- [ ] Instructors (one per active course minimum)

### G. CERTIFICATE TEMPLATE DETAILS

Request from **Director/Principal**:

| **Information Required** | **Example** | **Where It's Used** |
|--------------------------|-------------|---------------------|
| Certificate issuer name | "Musawo Training Center" | PDF certificate generation |
| Authorized signatory 1 name | "Mr. Mathias Senyondo" | Certificate signature line |
| Authorized signatory 1 title | "Director" | Certificate signature line |
| Authorized signatory 2 name | "Mrs. Nankya Shanita" | Certificate signature line |
| Authorized signatory 2 title | "Principal" | Certificate signature line |
| Institution seal/logo | (upload high-res PNG with transparent background) | Certificate header |
| Certificate background | (optional: upload watermark or border design) | Certificate styling |
| Certificate footer text | "This is to certify that..." | Legal text on certificates |

### H. NOTIFICATION PREFERENCES

Request from **Director/IT Admin**:

| **Information Required** | **Decision** | **Impact** |
|--------------------------|-------------|------------|
| Send email notifications? | Yes/No | Student enrollment confirmations, payment receipts |
| Send SMS notifications? | Yes/No | Payment reminders, class reminders (costs apply) |
| Send WhatsApp messages? | Yes/No | Class reminders, announcements (requires WhatsApp Business API) |
| Email provider account | Resend API key | Email delivery service |
| SMS provider account | Africa's Talking API key | SMS delivery (costs per message) |
| SMS sender ID | "MUSAWO" or "MTC" | Sender name on SMS messages |

### I. CONTENT & MEDIA ASSETS

Request from **Principal/Marketing**:

| **Asset Type** | **Specifications** | **Purpose** |
|----------------|-------------------|-------------|
| Institution logo | PNG/SVG, transparent background, 512x512px minimum | Header, favicon, certificates |
| Favicon | 512x512px square PNG/ICO | Browser tab icon |
| Hero banner image | 1920x1080px, JPG/WebP | Homepage hero section |
| About page images | Multiple, 1200x800px each | About Us page gallery |
| Instructor photos | 400x400px square, professional headshots | Course pages, staff directory |
| Facility photos | 1200x800px | About page, facilities section |
| Student testimonials | Text + optional photo (400x400px) | Homepage, testimonials section |
| Accreditation certificates | Scanned PDFs | Governance documents, downloads |

---

## 🔐 PHASE 3: SECURITY SETUP CHECKLIST

### Before Launch, Administration Must Provide:

- [ ] **Director's secure email and phone** for 2FA setup (REQUIRED)
- [ ] **Principal's secure email and phone** for 2FA setup (REQUIRED)
- [ ] **Emergency contact person** (name, phone, email) if Director/Principal unavailable
- [ ] **Preferred admin password policy**: minimum length (default: 12 characters)
- [ ] **Decision on student account creation process**:
  - Option A: Admin creates accounts and sends invite links (RECOMMENDED)
  - Option B: Students self-register and await approval (requires moderation)

### Production Security Settings:

```bash
# Generate strong secrets (run these commands):
openssl rand -base64 32  # Use for NEXTAUTH_SECRET
openssl rand -hex 32     # Use for DATA_ENCRYPTION_KEY
openssl rand -hex 32     # Use for TOTP_ENCRYPTION_KEY
openssl rand -base64 32  # Use for database password
```

---

## 📊 PHASE 4: THIRD-PARTY SERVICE ACCOUNTS

### Required Services (Administration Must Set Up):

| **Service** | **Purpose** | **Who Sets It Up** | **Cost** |
|-------------|-------------|-------------------|----------|
| **Pesapal Merchant Account** | Online card payments, mobile money | Finance Officer | Transaction fees (~3%) |
| **Flutterwave Account** | Alternative payment gateway | Finance Officer | Transaction fees (~3.8%) |
| **Resend Email** | Transactional emails (receipts, notifications) | IT Admin | Free tier: 3,000 emails/month |
| **Africa's Talking** | SMS notifications | IT Admin | Pay-as-you-go per SMS |
| **Bunny Stream** | Video hosting (course content) | IT Admin | €10-20/month depending on storage |
| **Cloudflare R2** | File storage (documents, receipts, images) | IT Admin | Free tier: 10GB storage |
| **WhatsApp Business API** | (Optional) Class reminders via WhatsApp | IT Admin | Varies by provider |
| **Domain & Hosting** | www.musawo.ug + LMS hosting | IT Admin | Varies |

### Service Setup Priority:

**MUST HAVE (required for basic operation):**
1. Payment gateway (Pesapal OR Flutterwave)
2. Email service (Resend)
3. File storage (Cloudflare R2 or AWS S3)
4. Domain name and SSL certificate

**SHOULD HAVE (recommended for full features):**
5. SMS service (Africa's Talking)
6. Video hosting (Bunny Stream)

**NICE TO HAVE (optional):**
7. WhatsApp Business API
8. Analytics (Google Analytics)

---

## ✅ PHASE 5: PRE-LAUNCH VERIFICATION CHECKLIST

### Administration Must Review and Confirm:

**Site Settings Review:**
- [ ] Institution name is correctly spelled on all pages
- [ ] Contact information (phone, email, address) is accurate
- [ ] Social media links work and point to official accounts
- [ ] GPS coordinates show correct location on map
- [ ] Bank account details are correct (triple-check account number!)
- [ ] Mobile money codes are correct and tested

**Course Information Review:**
- [ ] All course titles are official and match certificates
- [ ] Tuition fees are correct and approved by Director
- [ ] Course descriptions are complete and accurate
- [ ] Eligibility requirements match institutional policy
- [ ] Instructor assignments are correct
- [ ] Course images are professional and appropriate

**Legal & Compliance Review:**
- [ ] Accreditation details are current and accurate
- [ ] Privacy policy is complete
- [ ] Terms of service are approved by legal counsel
- [ ] Refund policy matches institutional policy
- [ ] Data protection notice complies with Uganda DPA 2019

**Staff Accounts Review:**
- [ ] All staff emails are institutional emails (not personal Gmail/Yahoo)
- [ ] Director and Principal have enabled 2FA
- [ ] All staff have strong passwords (12+ characters)
- [ ] Role assignments are correct
- [ ] No demo accounts remain (no @example.com emails)

**Payment Gateway Test:**
- [ ] Test payment successful (use test mode first)
- [ ] Receipt PDF generated correctly
- [ ] Confirmation email delivered
- [ ] Payment reflected in student dashboard
- [ ] Bank transfer instructions are clear

---

## 📅 RECOMMENDED LAUNCH TIMELINE

### 4 Weeks Before Launch:
- [ ] Complete institutional information collection (Section 2A-2I)
- [ ] Set up all third-party service accounts (Section 4)
- [ ] Provide course content (descriptions, syllabi, images)

### 3 Weeks Before Launch:
- [ ] IT Admin configures production environment
- [ ] Clear all dummy data
- [ ] Create real staff accounts
- [ ] Test payment gateways in sandbox mode

### 2 Weeks Before Launch:
- [ ] Upload first course content (videos, notes, quizzes)
- [ ] Configure live payment gateways
- [ ] Enable 2FA for Director and Principal
- [ ] Conduct full system walkthrough with Principal

### 1 Week Before Launch:
- [ ] Complete pre-launch verification checklist (Section 5)
- [ ] Run test enrollment with real staff member
- [ ] Verify email delivery works
- [ ] Test SMS delivery (if enabled)
- [ ] Backup database

### Launch Day:
- [ ] Final verification of all contact information
- [ ] Monitor first few enrollments closely
- [ ] IT Admin on standby for support
- [ ] Principal reviews first student applications

---

## 📞 WHO TO ASK FOR WHAT

| **Information Type** | **Ask This Person** |
|---------------------|---------------------|
| Institutional identity, motto, branding | **Director or Principal** |
| Course details, syllabi, instructor assignments | **Principal or Academic Registrar** |
| Tuition fees, payment plans, bank details | **Finance Officer or Bursar** |
| Staff names, roles, emails | **HR Manager or Principal** |
| Legal text, policies, accreditation | **Director or Legal Counsel** |
| Technical setup, domains, hosting | **IT Admin** |
| Marketing images, testimonials | **Marketing Officer or Principal** |
| Student intake dates, deadlines | **Academic Registrar or Principal** |

---

## 🚨 CRITICAL WARNINGS

### DO NOT Launch Until:

1. ❌ **All demo/dummy data is DELETED** (no @example.com accounts!)
2. ❌ **Bank account details are VERIFIED** (wrong account = lost payments!)
3. ❌ **Director and Principal have enabled 2FA** (required for security)
4. ❌ **Payment gateway is in LIVE mode** (not test mode)
5. ❌ **All course fees match official institutional pricing**
6. ❌ **Certificate template shows correct signatory names**
7. ❌ **Privacy policy and terms of service are reviewed by lawyer**
8. ❌ **Environment variable `APP_ENV` is set to `production`** (not `development`)
9. ❌ **Environment variable `DEMO_MODE` is set to `false`**
10. ❌ **All institutional emails (@mtc.ac.ug) are real and monitored**

---

## 📋 INFORMATION REQUEST TEMPLATE

**Use this template to request information from your team:**

---

**To:** Director, Principal, Finance Officer, Academic Registrar  
**From:** IT Department  
**Subject:** Information Required for LMS Launch - URGENT

Dear Team,

We are preparing to launch the Musawo Training Center Learning Management System. To complete the setup, we need the following information from each department:

**Please complete your section by [DATE].**

**See attached:** PRE-LAUNCH-DATA-PREPARATION-GUIDE.md (this document)

**Director/Principal - Sections A, B, G**
**Finance Officer - Section D**
**Academic Registrar - Sections C, E**
**HR Manager - Section F**
**Marketing - Section I**

Please send all information to [IT_EMAIL] by [DEADLINE].

If you have questions about what information is needed, please refer to the guide or contact IT Admin.

Thank you for your cooperation.

---

## 🎓 NEXT STEPS AFTER DATA COLLECTION

Once you have collected all information above:

1. **Share this document with your IT Admin** who will configure the system
2. **IT Admin will input all data** into the production database and site settings
3. **Schedule a walkthrough session** with Director, Principal, and key staff
4. **Conduct user acceptance testing** with 2-3 real enrollments (staff family members)
5. **Fix any issues** found during testing
6. **Go live** and monitor closely for first week

---

## 📖 APPENDIX: DATABASE TABLES TO POPULATE

### Minimum Required Data for Launch:

**MUST populate before launch:**
1. `site_settings` - All institutional information (40+ settings)
2. `users` - Real staff accounts (Director, Principal, Admin, Instructors, IT Admin)
3. `courses` - At least 1-2 courses ready for enrollment
4. `blocks` - Course modules/units
5. `lessons` - At least first 2-3 lessons per course for free preview
6. `intakes` - Current intake with dates and seat limits

**Can add after launch:**
7. `resources` - Downloadable resources (policies, forms, guides)
8. `partner_pages` - Custom landing pages for employer partners
9. `venues` - Physical locations for practical sessions
10. `canned_replies` - Pre-written support responses

---

## ✨ CONCLUSION

This system is production-ready and waiting for your real data. 

**The only thing standing between you and launch is collecting the information listed in Phase 2 above.**

Print this guide, assign sections to the appropriate team members, and schedule a data collection deadline. Once you have all information, your IT Admin can configure everything in 1-2 days.

**Good luck with your launch! 🚀**

---

**Document Version:** 1.0  
**Last Updated:** December 11, 2026  
**Maintained By:** IT Department  
**Questions?** Contact IT Admin at itadmin@mtc.ac.ug
