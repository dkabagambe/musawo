# PRESENTATION SAFETY NET

## Pre-Demo Checklist (Day of Presentation)

### 1 Hour Before
- [ ] Test login with all 10 accounts at https://www.mtc.ac.ug/login
- [ ] Run warmup: `npm run warmup` (expect <1 second response)
- [ ] Test live class join (open Jitsi, test audio/video)
- [ ] Check mobile responsiveness at 390px width (use Chrome DevTools)
- [ ] Verify email delivery (send test email to director@mtc.ac.ug)
- [ ] Check DNS resolution: `dig mtc.ac.ug` (should show Vercel IP)
- [ ] Clear browser cache and cookies (for clean demo)
- [ ] Test backup plan: load musawo-six.vercel.app (Render fallback)

### 15 Minutes Before
- [ ] Open all three browser windows/tabs:
  1. Demo window (https://www.mtc.ac.ug) - logged out
  2. Admin window (admin@mtc.ac.ug logged in)
  3. Student window (student1@mtc.ac.ug logged in)
- [ ] Disable Slack, email notifications
- [ ] Set browser zoom to 100%
- [ ] Have screenshots backed up locally (see below)

### During Demo
- [ ] Speak clearly (record presentation or have subtitles ready)
- [ ] Move slowly through UI (viewers may not follow fast clicks)
- [ ] Pause 5 seconds after each action to let page load
- [ ] Say what you're doing BEFORE clicking ("Now I'll click Approvals")
- [ ] If something loads slowly, explain it (database query, cold start, etc.)

---

## Reset Script: `npm run presentation:reset`

The reset script restores the demo data to its starting state (< 2 minutes).

```bash
# Before presenting: seed the system
CONFIRM_PRESENTATION_RESET=yes npm run seed:presentation

# During presentation: if something breaks, reset
CONFIRM_PRESENTATION_RESET=yes npm run presentation:reset
```

**What it does:**
1. Removes all data created during demo (new students, grades, etc.)
2. Restores 10 original accounts with fresh state
3. Restores 8 courses to published state
4. Clears all approvals, payments, results

**Time to restore:** 60-90 seconds
**When to use:** If you accidentally delete something or need to show the same flow twice

**Note:** Use only on staging. Will refuse if APP_ENV=production.

---

## Backup Screenshots (Capture These Before Demo)

Capture these screenshots and store locally (Dropbox, USB). If something fails live, show the screenshot instead.

| Section | What to Capture | File Name |
|---------|-----------------|-----------|
| Home Page | Landing page with no demo banner | `01-home.png` |
| Courses | All 8 courses visible | `02-courses.png` |
| Application Form | Filled-out apply form | `03-apply-form.png` |
| Admin Dashboard | Admin home with stats | `04-admin-dashboard.png` |
| Admissions List | Pending applications | `05-admissions-list.png` |
| Student Created | Newly created student detail | `06-student-created.png` |
| Principal Approvals | Approval pending UI | `07-principal-approvals.png` |
| Student Dashboard | Student home with courses/classes | `08-student-dashboard.png` |
| Course Materials | Materials page with PDFs | `09-materials.png` |
| Live Class | Jitsi meeting room interface | `10-live-class.png` |
| Attendance | Roll call with attendance marks | `11-attendance.png` |
| Exam Taking | Quiz interface with questions | `12-exam.png` |
| Exam Results | Auto-marked results showing | `13-results.png` |
| Payment Status | Payment stages and statuses | `14-payments.png` |
| Certificate | Issued certificate detail | `15-certificate.png` |
| Public Verify | Certificate verification page | `16-verify-public.png` |
| IT Dashboard | System health, email queue | `17-it-health.png` |
| Director Dashboard | Director overview/approvals | `18-director.png` |

**Commands to capture (on your local machine):**

```bash
# Install Playwright (one-time)
npm install @playwright/test

# Capture all pages
npx playwright codegen https://www.mtc.ac.ug
```

---

## Fallback Plan: Render

**If mtc.ac.ug is unreachable:**

1. Switch to: https://musawo-six.vercel.app (Render deployment)
2. Same data (synced nightly from production)
3. Same 10 accounts, same courses
4. Full feature parity
5. URL is longer but all functionality identical

**What to say if switching:**
"We're switching to our staging backup to show you the system. It has the same data and features."

---

## Network Failure Protocol

**If internet drops completely:**

1. **If still have browser loaded:** Show cached pages (most pages cache locally)
   - Student dashboard will show cached data
   - Some interactive features will fail (but you can show screenshots)

2. **If browser resets:** 
   - Ask audience for 5-minute break
   - Reconnect to network
   - Load backup (Render URL)

3. **What to say:**
   "Let me reconnect. While I do, let me show you these screenshots of the certification flow..."

**Reconnect steps:**
```bash
# Check DNS
dig mtc.ac.ug

# Check if site is up
curl -I https://www.mtc.ac.ug/api/health

# If down, switch to Render
# https://musawo-six.vercel.app
```

---

## Common Issues & Quick Fixes

| Issue | Cause | Fix | Time |
|-------|-------|-----|------|
| Login page shows 404 | Route not loading | F5 refresh, clear cache | 5s |
| "Incorrect email or password" | Wrong password or DB not synced | Check passwords.json, wait 30s | 30s |
| Course won't load | Cold start or DB timeout | Reload page, wait for cold start | 10s |
| Live class won't join | Network/Jitsi issue | Show recording instead | 30s |
| Payment page slow | Database query | Show screenshot, explain | N/A |
| Certificate won't generate | PDF generation queue | Show submitted status, demo complete | N/A |
| Email not arriving | Resend delay/bounce | Check /admin/email-queue | 5s |
| Mobile responsive broken | Viewport not 390px | Resize to 390px in DevTools | 5s |

---

## Mobile Demo (Optional - 2 minutes)

If presenter wants to show mobile responsiveness:

**Setup:**
1. Use Chrome DevTools (F12) → Toggle Device Toolbar (Ctrl+Shift+M)
2. Select "iPhone 13" or "Pixel 5" (390px width)
3. Reload https://www.mtc.ac.ug

**What to show:**
- Home page stacks correctly (no overflow)
- Login form readable on small screen
- Dashboard cards reflow
- Buttons are thumb-friendly (minimum 48px height)

**What to say:**
"The system is fully responsive. Students on phones can complete entire courses, take exams, and join classes."

---

## Post-Demo - What to Clean Up

After the presentation:

1. **Don't reset database immediately** - attendees may want to log in and explore
2. **Keep all data for 48 hours** (in case attendees email questions)
3. **After 48 hours:** Run reset script if holding another demo
   ```bash
   CONFIRM_PRESENTATION_RESET=yes npm run presentation:reset
   ```

4. **Archive screenshots and notes** for next presentation

---

## Contact & Support During Demo

**If something goes wrong:**
- **Technical support:** Have IT Admin account logged in on second device
  - Email: itadmin@mtc.ac.ug
  - Can check email queue, audit logs, database status
  - Can verify system health in real-time

- **DNS/Domain issues:** Check Vercel dashboard
  - Verify DNS records are correct
  - Check deployment status (should show "Ready")

- **Database issues:** Check Neon status page
  - https://neon.tech/status
  - If Neon is down, all features fail (use Render as fallback)

---

**Remember: You have 15 minutes of demo + 10 minutes Q&A. Stick to the script but be flexible. If attendees ask interesting questions, dig deeper. If something fails, have your backup screenshots ready. The goal is to show confidence in the system and answer "Can we really do that?" -- which the answer is always YES.**
