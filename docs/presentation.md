# PRESENTATION READINESS ON mtc.ac.ug

Read this whole file first. Goal: the live system runs at https://mtc.ac.ug with no demo banner, real staff and student mailboxes, real emails, sample data that tells a clear story, and a rehearsed script. This file covers ONLY the presentation layer. Do not refactor or redo the work in tutor.md, student.md, director.md, principal.md, admin.md or it.md.

## 0. Rules (apply to every section)

1. Work on ONE section at a time (PR1, PR2, ...). When a section is finished: write docs/PRESENTATION-PR<n>.md (under 20 lines), commit, push, then STOP and wait for me to say "next". Keep credits low: change only what the section needs, run only the tests that apply, no new documentation files beyond the ones named.
2. Never write PASS or DONE for something you did not run. Write NOT RUN with the reason and the exact command for me. Show real command output as evidence.
3. NEVER print, log, commit or paste secrets (API keys, database URLs, passwords, AUTH_SECRET). Use placeholders in docs.
4. No em dashes or en dashes anywhere (UI, emails, seed, docs). Use a hyphen, comma or full stop.
5. The target host is the deployment I currently use (Vercel with Neon and Upstash, last seen at musawo-six.vercel.app). Render stays as the fallback until I say otherwise. If something here cannot work on that host, say so and propose the smallest fix.

## Reference data

- Domain: mtc.ac.ug (purchased). Mailboxes created by me: director@, principal@, admin@, itadmin@, tutor@, tutor1@, student1@, student2@, student3@, student4@, student5@ (all @mtc.ac.ug).
- Account mapping and display names (EDIT NAMES BEFORE SENDING TO KIRO IF NEEDED; the same person must never appear in two roles):
- director@ DIRECTOR: Dr. Mathias Senyondo
- principal@ PRINCIPAL: Nankya Shanita
- admin@ ADMIN: Rahiima Nakiyimba
- itadmin@ SYSTEM_IT: Daniel Kabagambe
- tutor@ INSTRUCTOR: Joel Mirembe
- tutor1@ INSTRUCTOR: Jennifer Atim
- student1@ STUDENT: Ronald Mugisha (fully paid, active, rich history)
- student2@ STUDENT: Susan Laker (50 percent paid, some content locked)
- student3@ STUDENT: Maria Nakato (overdue with a payment hold)
- student4@ STUDENT: Brian Tendo (completed, certificate issued)
- student5@ STUDENT: NOT seeded. Reserved for the LIVE admission demo (the Admin creates it during the presentation and the email really arrives).
- The 8 courses and codes: MHC, BHC, BCS, MHA, COP, BLS, ALS, AFA, with the names from student.md. Registration numbers per course and year (2026/MHC/001).
- Contact details on the site stay as configured in settings (flyer phone numbers and addresses).
- if there is any tab in the former of academic registrar which wasnt for the admin it should be brought to admin coz that role of academic registrar was agreed to be removed,admin handles that work as well according to the seetting of the school.

## PR1. A WORKING, SAFE DEPLOYMENT

Problem seen: the push to GitHub was blocked by a leaked Resend key, and login failed on Vercel with "argon2 native build missing".(CLAUDE AI THOUGHT THIS WAY BUT IT WAS RECTIFIED AND IT WORKS FINE,ITS NO LONGER A PROBLEM)

1. Secrets: I revoked the leaked Resend key. Scan the working tree and the whole git history (gitleaks or similar). Remove secrets from every MIGRATION-\*.md file and script, add .env.vercel and all .env files except .env.example to .gitignore, and rewrite the unpushed local commits if needed so that no secret is in the history. Do not use GitHub's "allow secret" link. Show the clean scan output, then push.
2. Node and argon2: do NOT downgrade to Node 20.x (Vercel discontinued it). Use Node 22.x. Find the real cause of the argon2 native build error (Node version, missing prebuilds in the deployed function, tracing). Fix it with serverComponentsExternalPackages and outputFileTracingIncludes for the argon2 prebuilds, and upgrade argon2. If it still fails, switch to @node-rs/argon2 with a test that existing Argon2id hashes still verify. Evidence: a successful password login on the deployed URL.
3. Prisma on Neon: DATABASE_URL (pooled, pgbouncer=true, connection_limit=1) for the app and DIRECT_URL (unpooled) as directUrl in the datasource for migrations and seeding. Show `prisma migrate status` against the Neon database as up to date.
4. Serverless limits: no upload above 4 MB may pass through a Vercel function (use presigned direct uploads or lower the limits and show them in the UI); secure all cron routes with a CRON_SECRET bearer token and list the schedules for an external scheduler; throttle heartbeats and presence so Redis commands stay low (report commands per minute for 30 users against the Upstash free limit).
5. Health: GET /api/health returns 200 on the deployed URL; cold start time of the first request is reported.
   Evidence required: clean secret scan, pushed commit hash, deployed URL health output, one successful login, migrate status.

## PR2. DOMAIN, HTTPS AND URLS

1. I will point mtc.ac.ug and www.mtc.ac.ug to the host myself. Give me the exact DNS records for the host (apex and www) in docs/DOMAIN-DNS.md, and a command list to verify them (dig or nslookup) and HTTPS.
2. After the domain works, update every environment value and code reference: AUTH_URL, NEXTAUTH_URL, NEXT_PUBLIC_SITE_URL, trusted hosts, cookie domain and secure flags, CSP and frame sources, Open Graph and canonical URLs, sitemap and robots, email links, certificate verification links and QR codes (they must use https://mtc.ac.ug/verify/...), receipts and PDFs. Redirect www to the apex (or the reverse, one canonical) and http to https. Remove every mention of musawo-six.vercel.app, onrender.com and localhost from user-visible output.
3. The old Vercel and Render addresses must redirect to https://mtc.ac.ug where possible.
4. Evidence: curl -I output showing the redirects, HSTS, and a login that keeps its session on https://mtc.ac.ug (cookie flags shown), plus a QR code on a certificate resolving to the new domain.

## PR3. REMOVE THE DEMO BANNER AND PRESENTATION MODE

1. Add a setting SHOW_DEMO_BANNER (default true outside production). With it false the amber banner, the "Demo accounts" link and every "staging" or "demo" wording disappear from every page, email, PDF and the page title.
2. For the presentation set: SHOW_DEMO_BANNER=false, APP_ENV=staging (so sample data is allowed), DEV_PAGES_ENABLED=false (the /dev/login, /dev/mail and /dev/auth-check pages return 404 on the live domain), demo payment shortcut OFF (real proof flow only), DEMO_MODE off, noindex kept (search engines must not index until launch), and the basic auth gate OFF unless I turn it on. Show the production-unsafe flags and confirm none is enabled that exposes a shortcut login.

3. The banner dismiss button and the "Staging demo environment" string are removed from the code, not only hidden.
4. Evidence: screenshots (or DOM checks) of the landing page, a dashboard and an email source with no demo text, 404 on /dev/login, and a test that fails if the banner string exists when SHOW_DEMO_BANNER=false.

## PR4. REAL ACCOUNTS AND PRESENTATION DATA

1. Add `npm run seed:presentation`. It refuses to run when APP_ENV=production. It first removes the old demo seed accounts (Demo1234! users and @example.com addresses) with a double confirmation (CONFIRM_PRESENTATION_RESET=yes). It is idempotent.
2. It creates exactly the accounts in the Reference data table with the real mailboxes. Passwords: take one strong password from the environment variable PRESENTATION_PASSWORD (never written to any file, log or the repository; refuse to run if it is missing or shorter than 14 characters); mark accounts as email verified; student5 is NOT created.
3. Sample data tells one story across all roles: the 8 courses with real names; classes this week with overlapping live classes (one live now for tutor@, one for tutor1@ with a class of 30 sample students split into 6 groups); recordings and roll calls for past classes; materials (PDFs, notes, a video link) with the protected viewer; assignments and submissions; an exam with auto-marked attempts; results waiting at each stage of the Principal and Director chain; payment proofs at each stage; certificates (one issued to student4@, verifiable at the public page); support tickets; messages; announcements; the timetable; equipment requests; approvals in every state; audit entries; storage and backup status for the IT Admin.
4. Sample students other than student1@ to student4@ get addresses that can never receive mail (for example sample001@sample.invalid) and are flagged email-suppressed: the system must never attempt to email them, so there are no bounces that hurt the mtc.ac.ug sender reputation. Add the suppression check to the email sender and a test.
5. Registration numbers come from the per-course, per-year generator. Names are unique across roles. All dates relative to the day of the seed so the data always looks current.
6. Evidence: row counts per table, a login for each of the 10 accounts through the real login form (not a shortcut) with the password from the environment, and the dashboard of each role showing populated widgets.

## PR5. REAL EMAIL FROM mtc.ac.ug

1. Resend with the verified domain mtc.ac.ug: sender "Musawo Training Center <no-reply@mtc.ac.ug>", reply-to admin@mtc.ac.ug. Give me the exact DNS records to add (SPF, DKIM, DMARC) in docs/EMAIL-DNS.md, with a note that a domain may have only ONE SPF record and it must list every sender (the mailbox provider and Resend), and commands to verify. I will add the records and the new RESEND_API_KEY to the host.
2. Switch real sending on when RESEND_API_KEY is present and the domain is verified, in staging as well as production (the presentation needs real invitation emails). Keep console and /dev/mail capture only when no key exists.
3. Review and brand every template: account created and set password, admission approved, password reset, approvals waiting, payment proof returned, class reminders, results ready, support replies, messages (throttled). Correct sender, subject lines, links to https://mtc.ac.ug, plain text version, footer with the institute address and contact details, no demo wording, no placeholder text.
4. The IT Admin's email queue shows sent, failed and retry; bounces and complaints add the address to the suppression list.
5. Live test (I will provide a Resend key and verified DNS): the Admin creates student5@mtc.ac.ug, the email arrives in that mailbox, the link sets a password, the student logs in; a password reset email arrives; an approval notification email arrives at principal@. Evidence: Resend delivery log lines (without secrets), the email headers showing SPF, DKIM and DMARC pass.

## PR6. SMOKE TEST AND FIXES ON THE LIVE DOMAIN

1. Warm-up: add `npm run warmup` that requests the key pages and APIs so that the first demo click is fast (Vercel cold starts and Neon auto-suspend). Document an external pinger (every 5 minutes) for the day of the presentation. Report first-request and warm times.
2. Run the demo path end to end on https://mtc.ac.ug with Playwright (production build behaviour, the 10 accounts): login for each role; the Admin creates student5@ and the email arrives; the Principal approves the admission; the student sets a password and logs in; the tutor starts a class, admits students, grants speak, takes roll call and downloads attendance; the student joins and later plays a replay; materials open in the protected viewer with no download; a timed exam is taken and auto-marked; marks go from instructor to Principal to Director and the student sees them; a payment proof moves from Admin to Principal to Director and content unlocks; a certificate is approved and verified publicly; a support ticket is answered by the IT Admin; messages and notifications; profile photo upload; widget rearranging; timetable. Mobile check at 390px for the student and the tutor.
3. Fix every dead button, empty page, wrong link, slow page (over 1 second warm) or visible error found on this path. Do not widen the scope beyond this path.
4. Evidence: the Playwright list output, a table of any failures with root cause and fix, and warm response times.

## PR7. PRESENTER KIT AND AFTERCARE

1. docs/PRESENTATION-SCRIPT.md: a 15 minute story in order (public site, apply, Admin creates the student live, Principal approves, student logs in, learning, live class, roll call, exam, results chain, payment chain, certificate, reports, audit, IT health, backups), with the account and the exact clicks for each step, the expected result, and a one-line answer to likely questions. No passwords in the file (they are in PRESENTATION_PASSWORD).
2. Safety net: `npm run presentation:reset` restores the sample data to its starting state in under 2 minutes (refuses in production, needs CONFIRM_PRESENTATION_RESET=yes); a list of screenshots to capture as a backup; a fallback plan (Render URL) and what to say if the network fails.
3. Known limitations slide: Google Meet controls are applied in Meet, screenshots cannot be blocked, free host plans, emails limits.
4. After the presentation: docs/GO-LIVE-AFTER-PRESENTATION.md listing the exact steps to switch to production (APP_ENV=production, wipe sample data, bootstrap:prod with the real emails, 2FA forced, paid hosting decision because Vercel's free plan is non-commercial, rotate every secret that was shared, restore drill, real fees and merchant codes).
5. Final: update docs/PRESENTATION-STATUS.md with one honest table (section, status, evidence) and list anything NOT RUN.

## START WITH PR1 ONLY. Stop after PR1 and wait for "next".

REAL ACTION TEST for TUTOR and STUDENTS. Do not infer anything from code. Every row of your report must come from a browser interaction you performed in THIS run. If you cannot do a step, mark it BLOCKED with the reason; never write PASS for something you did not do. Do NOT fix anything in this pass: test, record, report, stop.

SETUP

- Target: https://www.mtc.ac.ug (live). Accounts: tutor@mtc.ac.ug, tutor1@mtc.ac.ug, student1@ (fully paid), student2@ (50 percent paid), student3@ (overdue hold), student4@ (completed), all @mtc.ac.ug. Password only from the environment variable PRESENTATION_PASSWORD; never print or log it.
- Use Playwright with several browser contexts at once (tutor plus student1, student2 and student3 online together), headed or with video: set video: 'on' and trace: 'on'. One worker. Save files to e2e/real/ and artifacts to test-results/real/. Prefix everything you create with "RT-" so it can be removed afterwards.
- If a login is locked by the rate limiter, wait and note it as a finding.

TUTOR (tutor@) with STUDENTS, in this order. For every step record: expected, actual, URL, page title, screenshot file name, console errors, failed network requests (4xx or 5xx), time taken, result.

1. Login as each account; dashboard loads; every sidebar item and tab opens without error; widgets show data.
2. Timetable: today's and this week's classes are real; reschedule an RT- class and check that a student sees the change and a notification.
3. GO LIVE: open a class, press Start class. Before starting, confirm the join link is hidden from the student. After starting, student1 and student2 press "Request to join". Check the tutor's waiting room shows their real names. Admit student1 only: the Meet link appears for student1 and NOT for student2. Admit all enrolled. student3 (overdue) and an enrolled-elsewhere student must be refused with the right message.
4. Speak rights: student1 raises a hand ("Request to speak"), the tutor grants it, the student's status updates within 10 seconds, the tutor revokes it, it updates again.
5. Presentation panel: the tutor uploads a PDF, students see it view-only (no download, print or copy), a student cannot upload.
6. ROLL CALL at the start: mark Present, Late, Absent, Excused and "Mark all present", save with a timestamp. Self check-in window: the tutor opens it, a student presses "I am here" and is marked present.
7. Breakaway groups for a class: create groups of 5 randomly, then by name, reshuffle, move a student, open a group thread, submit a group assignment once, check that a student sees only their own group.
8. STOP CLASS: the status becomes ended, admission closes, joining again is refused. ROLL CALL at the end. Download attendance as CSV and PDF at three moments (before class, during, after) and open the files: names, registration numbers, course unit, status at start and end, minutes.
9. Recording: the tutor adds a recording link; student1 plays it inside the platform (no download, watermark with name and number, speed, resume position after reload); a student not enrolled cannot open it; the "Recording pending" state shows before the link is added.
10. Messages: the tutor opens Message on student1, then on student2 (two different conversations with the right names), sends a message; each student sees the unread badge and the message within 15 seconds, replies, the tutor sees the reply. A student cannot message another tutor's student.
11. Materials: the tutor uploads a PDF and adds a video link; student1 reads them in the protected viewer (try to download, print, right-click, and request the raw file URL without a signature: must fail); after a redeploy or after 10 minutes open them again (storage must persist).
12. Assignments: create, publish, student submits with a file, tutor grades with feedback and returns, student sees the grade.
13. Exam: the tutor creates an exam with a start time, duration and per-question minutes; students see the waiting screen and countdown; questions appear one at a time, forward only; refresh mid-exam keeps the clock; auto-submit at time up; auto-marked scores; the tutor sees live progress and downloads results and the question paper; the tutor submits marks for the Principal's review but cannot publish.
14. Announcement to a class reaches the students (and not others). Profile photo upload by the tutor and by a student: logout, login, still there. Widget rearranging: move a widget to the top, reload, order persists.
15. STUDENT STATES: student2 (50 percent) sees locked items with the exact unlock message and cannot open the final exam; student3 (hold) is blocked with the reason and a link to My Fees; student4 downloads their certificate and the public verification link confirms it; student1 opens every sidebar item without error.
16. Mobile at 390px: student1 joins a class, opens a material, takes the exam; the tutor takes roll call.

REPORT
Write docs/REAL-TEST-REPORT.md: one table with every step number and sub-check, result (PASS, FAIL, BLOCKED), evidence file names, and for each FAIL: what happened versus what was expected, the URL, the console or network error, and your best root-cause hypothesis with the file. Add a count (PASS, FAIL, BLOCKED), the slowest pages, and a list of data you created. Do not delete anything yet. Commit the report and the test files (not test-results), push, and STOP. Wait for me to say "fix".
