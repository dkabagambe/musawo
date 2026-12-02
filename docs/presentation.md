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

### REAL ACTION TEST for TUTOR and STUDENTS.

Do not infer anything from code. Every row of your report must come from a browser interaction you performed in THIS run. If you cannot do a step, mark it BLOCKED with the reason; never write PASS for something you did not do. Do NOT fix anything in this pass: test, record, report, stop.

SETUP

- Target: https://www.mtc.ac.ug (live). Accounts: tutor@mtc.ac.ug, tutor1@mtc.ac.ug, student1@ (fully paid), student2@ (50 percent paid), student3@ (overdue hold), student4@ (completed), all @mtc.ac.ug. Credentials:
  | Email | Password |
  |---|---|
  | director@mtc.ac.ug | Director@2026 |
  | principal@mtc.ac.ug | Principal@2026 |
  | admin@mtc.ac.ug | Admin@2026 |
  | itadmin@mtc.ac.ug | Makeit@2026 |
  | tutor@mtc.ac.ug | Joelm@2026 |
  | tutor1@mtc.ac.ug | Tutor@2026 |
  | student1@mtc.ac.ug | Default@2026 |
  | student2@mtc.ac.ug | Default@2027 |
  | student3@mtc.ac.ug | Default@2028 |
  | student4@mtc.ac.ug | Default@2029 |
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

### REAL ACTION TEST for the PRINCIPAL dashboard (every tab, every action).

Do not infer anything from code. Every row of your report must come from a browser interaction you performed in THIS run. If you cannot do a step, mark it BLOCKED with the reason; never write PASS for something you did not do. Do NOT fix anything in this pass: test, record, report, stop.

SETUP

- Target: https://www.mtc.ac.ug (live, warmed up). Accounts @mtc.ac.ug: principal@ (acts), admin@, director@, itadmin@, tutor@, tutor1@, student1@ (fully paid), student2@ (50 percent), student3@ (overdue hold), student4@ (completed). Credentials:
  | Email | Password |
  |---|---|
  | director@mtc.ac.ug | Director@2026 |
  | principal@mtc.ac.ug | Principal@2026 |
  | admin@mtc.ac.ug | Admin@2026 |
  | itadmin@mtc.ac.ug | Makeit@2026 |
  | tutor@mtc.ac.ug | Joelm@2026 |
  | tutor1@mtc.ac.ug | Tutor@2026 |
  | student1@mtc.ac.ug | Default@2026 |
  | student2@mtc.ac.ug | Default@2027 |
  | student3@mtc.ac.ug | Default@2028 |
  | student4@mtc.ac.ug | Default@2029 |
- Playwright, several browser contexts at once (principal plus the other role needed for each flow), video 'on', trace 'on', one worker. Save tests to e2e/real/principal/ and artifacts to test-results/real/. Prefix everything you create with "RT-" so it can be cleaned up. Do NOT use student5@ (reserved for the live demo): for the admission test use the address in the environment variable TEST_STUDENT_EMAIL; if it is missing, mark email delivery BLOCKED.
- For every step record: expected, actual, URL, page title, screenshot file, console errors, failed network requests (4xx or 5xx), time in ms, result.

PART A: EVERY TAB OPENS AND MATCHES ITS LABEL

1. Read the real sidebar and dashboard tabs of the Principal. List every item (name and URL) and compare with principal.md: items missing, extra, duplicated, or in the wrong group.
2. Open every sidebar item, every dashboard tab, every widget header icon, every widget row and button ("View", "Open", "Message", "View more") and every notification. For each: the label, the destination URL, the page title, and whether the destination matches the label and the subject (a row about a class opens that class, "Message" opens a conversation with that person, never a generic list or another person's page or another role's portal). Flag 404s, empty pages, errors, pages over 1 second warm, horizontal scroll at 390px, links to /director, /admin or removed portals, and two different rows pointing to the same URL.
3. Counts: the approvals badge, the "Needs my decision" widget and the Approvals Inbox list must show the same number; the Director's count must differ and be its own query.

PART B: REAL ACTIONS, ONE FLOW PER AREA (check the other person's screen every time)
Identity and security 4. Profile: upload a photo (it shows in sidebar, top bar and cards, survives logout and login), change phone and theme, try changing email and full name (must be refused by the UI and by a direct API call), change password needs the current password; initials show first and last name ("NS"); role label "Principal". 2FA: enrol with a generated code, use a backup code once; the Director resets the Principal's 2FA (context: director).
People 5. Admissions (context: admin): the Admin creates the RT- student from an application, the registration number follows the per-course, per-year sequence; the Principal sees it in the Approvals Inbox, opens the documents, rejects once with a reason (the Admin sees it), then approves; the student email arrives (headers show SPF, DKIM and DMARC pass) and the student sets a password and logs in. Try a professional-course applicant without a registration number (must be blocked). 6. Students: search, every filter, pagination, open a detail page; edit a RT- student, archive and restore; export CSV (an audit entry is created). 7. Instructors: invite an RT- instructor (email, set password, login), assign to a course unit, edit, archive and restore; open the performance view. 8. User Management: invite, resend invite, send a password reset link (the Principal never sees a password), deactivate and archive; change an Instructor role (applies at once); a Principal or Director role change goes to the Director (context: director approves); try to create a Director account (must be refused).
Academic structure 9. Programmes: create an RT- draft programme and submit; the Director sees the diff and approves with a comment; it goes live and a student sees it; modify and see the diff; reject once and see the reason. Departments: create, assign a programme and a head. Courses and Subjects: add a course unit with lessons and an instructor; a change goes through the Director. Classes and Groups: create a class, assign 30 sample students in bulk, assign an instructor, set group size 5. Terms: create an intake period. Academic Calendar: create an event; a student and a tutor see it; export .ics. Timetable: create, move and cancel a session, trigger an instructor conflict (must be blocked); the tutor and a student see the change and get a notification.
Teaching and assessment 10. Attendance: filter by class, course, instructor, student; students below the minimum; edit a record with a reason (audited); export. Class monitor: with tutor@ running a live class (context: tutor), open it from the dashboard, check the roster, students online, roll call so far, the join as observer action (audited). 11. Examinations: create an RT- exam, assign it, watch live sessions (students taking it), extend or stop one session, download results and the question paper. Results and Grading: change the pass mark setting; an instructor submits marks (context: tutor), the Principal reviews, sends back once with a comment (the tutor sees it), then forwards to the Director (director approves; the student sees results only after that). Marks change after release: the instructor requests, the Principal approves with a reason (decides alone). 12. Certificates: open the eligibility checklist for student4@ and for a not-eligible student; request issuance from the Director; the Director approves; the certificate appears for the student, downloads, and the public verification link confirms it; revoke through an approval. Learning Materials: browse, preview in the protected viewer (no download), upload to a course, archive and restore. Discussion Forum: read, pin, lock and delete a post with a reason.
Operations 13. Finance and Fees: open fee phases (percent), a student fee status, the payment records; the Admin collects a payment proof for student2@ (context: admin), the Principal forwards it, the Director approves, and the student's content unlocks (context: student2); a duplicate transaction ID is flagged; place and lift a payment hold on an RT- student (the student sees the reason); prepare a fee change, a waiver and a refund request: each waits for the Director and takes no effect until approved; the Principal cannot approve a payment. 14. Equipment: the Admin prepares a request, the Principal approves one and forwards another to the Director. Storage: the Admin prepares a clearing list, the Principal sees the preview with sizes, confirms; the Director is notified; the trash and Restore work. Support: view all tickets, comment, escalate (an itadmin context answers).
Communication and oversight 15. Announcements: publish to all, to one course and to one class; each audience sees it and others do not; schedule and pin one. Messages: Message opens separate conversations for two different people with the right names; delivery within 15 seconds; badge clears on read; the moderation view of a conversation creates an audit entry. Notifications: every item opens the right page; counts match the bell. 16. Reports and Analytics: every report, every filter, drill-down, export CSV and PDF (audited); the numbers equal the dashboard widgets and a direct database count. Audit Logs: entries for everything you did above in plain sentences with role, entity and before and after; filters and search; try to edit or delete a log row (must fail); export.

PART C: THE RULES (must be REFUSED, test with direct API calls and with the UI) 17. The Principal cannot approve an item that needs the Director, cannot approve his own item, cannot hard delete a student, result, payment, certificate or log, cannot edit audit logs, cannot publish results by himself, cannot approve a payment, cannot create a Director account; other roles (tutor, student, admin) get 403 on every Principal URL and API. 18. Widgets: "Edit My Widgets" on each of the four dashboard tabs: move to top, up, down, bottom, hide, show, reset; reload; order persists; works at 390px. 19. Mobile at 390px: open the dashboard, the Approvals Inbox, an approval detail, Students and Reports; no horizontal scroll; every action reachable.

REPORT
Write docs/PRINCIPAL-REAL-TEST-REPORT.md: one table with every step and sub-check (number, result PASS, FAIL or BLOCKED, evidence file names). For each FAIL: what happened versus expected, URL, console or network error, and your best root-cause hypothesis with the file. Add counts, the slowest pages, a list of every RT- record created, and the list of label-versus-destination mismatches from Part A. Do not delete anything yet. Commit the report and the test files (not test-results), push, and STOP. Wait for me to say "fix".

### REAL ACTION TEST for the DIRECTOR dashboard (every tab, every action).

Do not infer anything from code. Every row of your report must come from a browser interaction you performed in THIS run. If you cannot do a step, mark it BLOCKED with the reason; never write PASS for something you did not do. Do NOT fix anything in this pass: test, record, report, stop.

SETUP

- Target: https://www.mtc.ac.ug (live, warmed up). Accounts @mtc.ac.ug: director@ (acts), principal@, admin@, itadmin@, tutor@, tutor1@, student1@ (fully paid), student2@ (50 percent), student3@ (overdue hold), student4@ (completed). Credentials:
  | Email | Password |
  |---|---|
  | director@mtc.ac.ug | Director@2026 |
  | principal@mtc.ac.ug | Principal@2026 |
  | admin@mtc.ac.ug | Admin@2026 |
  | itadmin@mtc.ac.ug | Makeit@2026 |
  | tutor@mtc.ac.ug | Joelm@2026 |
  | tutor1@mtc.ac.ug | Tutor@2026 |
  | student1@mtc.ac.ug | Default@2026 |
  | student2@mtc.ac.ug | Default@2027 |
  | student3@mtc.ac.ug | Default@2028 |
  | student4@mtc.ac.ug | Default@2029 |
  Do NOT use student5@ (reserved for the live demo); for email delivery use TEST_STUDENT_EMAIL (BLOCKED if missing).
- IMPORTANT: do not enrol or change 2FA on the live director@ and principal@ accounts. Run every 2FA and re-authentication step on a local production build (npm run build && npm start with TOTP_REQUIRED=true) or a preview deployment, then restore state with npm run reset-2fa.
- Playwright, several browser contexts at once (director plus the role that prepares each item), video 'on', trace 'on', one worker. Tests in e2e/real/director/, artifacts in test-results/real/. Prefix everything you create with "RT-".
- For every step record: expected, actual, URL, page title, screenshot file, console errors, failed network requests (4xx or 5xx), time in ms, result.

PART A: EVERY TAB OPENS AND MATCHES ITS LABEL

1. Read the real Director sidebar and dashboard tabs (General, Academics, Finance, Staff, Approvals, Reports) and compare with director.md: items missing, extra, duplicated, in the wrong group, raw or capitalised labels, a "General" wrapper still present.
2. Open every sidebar item, dashboard tab, widget header icon, widget row and button ("View", "Open", "Message", "View more"), notification and approval row. For each: label, destination URL, page title, and whether the destination matches the label and the subject (a payment row opens that payment, not a list). Flag 404s, empty pages, errors, pages over 1 second warm, horizontal scroll at 390px, links to /finance, /principal, /admin or any removed portal, two different rows pointing to the same URL.
3. Known defects to confirm or clear: greeting must be "Hello Mathias!" (not "Hello Dr.!"), the sidebar avatar must fall back to initials "MS" with no broken image, role label "Director", banner and demo wording gone, "payment claims" links must not go to /finance/payments, the To Dos count equals the Approvals list count equals the sidebar badge, Revenue and Outstanding are not zero when payments exist, pending items have readable titles with requester, subject, amount and age.

PART B: REAL ACTIONS, ONE FLOW PER AREA (check the other person's screen every time)
Identity and security 4. Profile: upload a photo (it shows in sidebar, top bar and cards and survives logout and login), change phone and theme, try changing email and full name (refused by UI and direct API), change password needs the current password. 2FA (local build): enrol with a generated code, use a backup code once, see active sessions and sign out another session; the Director resets the Principal's 2FA (audited, the Principal is notified). A fresh 2FA code is required for a high-risk approval (payment proof over the threshold, role assignment, fee change, refund) and not for a low-risk one. Security notifications: login from a new device and repeated failed logins on director@ or principal@ reach the Director.
Approvals (the core) 5. The Approvals list shows only items that need the Director per the policy (programme, course, results publication, certificate issuance, payment proof, fee change, waiver, refund, equipment, Director and Principal role assignments) and NOT admissions, marks changes after release, or storage clearing (notification only). Filters by type, age, requester, amount and status; oldest first; aging colours. 6. Programme and course: the Principal creates an RT- programme and an RT- course change (context: principal); the Director opens the detail with the chain, the diff of old versus new, the comment thread; approves with a comment and it goes live (a student sees it); rejects another with a required comment (the Principal sees the reason); sends one back for changes. A warning appears when the data changed after submission. 7. Results publication: the tutor submits marks, the Principal reviews and forwards (contexts: tutor, principal); the Director sees summary statistics, the pass rate, the distribution and the full marks list, cannot edit a mark, approves; the student sees the results only after approval; test a rejection. 8. Certificates: the Principal requests issuance for student4@ and a batch of RT- students; the Director sees the eligibility checklist per student, approves one and a batch (confirmation lists every item); certificates get unique numbers and QR codes, the student downloads, the public verification page confirms; revoke through an approval with a reason. 9. Payment proof chain: the Admin collects a proof for student2@, the Principal forwards, the Director sees the proof and the automatic checks (unique transaction ID, duplicate image, amount against the phase, time window), approves, and student2's content unlocks; a duplicate transaction ID is flagged; reject with a reason; reversal of an approved payment only through a new approval. 10. Fee change, waiver and refund: the Principal prepares each; the Director sees amounts and effect, approves one and rejects one; nothing applies before approval. Equipment: the Admin prepares, the Principal forwards, the Director approves. Role assignment for a Principal account: the Principal requests, the Director approves with re-authentication. 11. The Director cannot approve an admission (it never appears), cannot approve his own item, and every decision writes an audit entry with before and after and notifies the preparer in the app and by email (check headers: SPF, DKIM, DMARC pass).
Academics (read only) 12. Students: search, every filter, pagination, a detail page with profile, attendance, marks, payment phase, documents (view only), approval history; there is NO edit, archive or delete button and a direct write request returns 403; export CSV creates an audit entry. Instructors: list and detail with classes held versus scheduled, roll calls recorded, marks submitted on time, pass rate. Programmes, Courses, Examinations and Results, Certificates, Graduates: every list, filter and detail opens with the seeded data; Graduates export (audited).
Finance, reports, audit, storage 13. Finance: revenue by month, collected versus outstanding by phase and course, payments by method, refunds and waivers, reconciliation (read only); the figures equal a direct database count and change correctly after the payment approval in step 9; export is audited. 14. Reports and Analytics: every report, filter, drill-down, CSV and PDF export; numbers equal the dashboard. Audit Logs: entries for everything done above in plain sentences with role, entity, IP, before and after; filters, search, export; try to edit or delete a log row (must fail). Storage: used and total, by course, the clearing preview, history, 80 percent warning; the Director is notified of a clearing confirmed by the Principal (context: admin prepares, principal confirms).
Governance and communication 15. Staff Accounts: list with photo, role, last login, 2FA status; approve a Principal role assignment; request deactivation through the approval flow; Access Review lists inactive accounts and accounts without 2FA. Roles and Permissions: the matrix is generated from the real permission code, shows only Director, Principal, Admin, Academic Registrar, Instructor, Student and IT Admin, and mentions no removed role. 16. Policies and Settings: edit the approval policy (who prepares, who reviews, who approves, amount thresholds, re-authentication threshold) with 2FA re-authentication; the change takes effect on a new item and is audited; try to make someone approve their own item or let the Admin edit payments (must be refused); edit a policy document and see the version history. 17. Announcements: post to all staff and to all students; read all announcements. Messages: the Director messages the Principal, the Admin and an instructor (separate conversations with the right names, delivery within 15 seconds, badge clears); a student cannot message the Director. Notifications: approvals waiting, payment proofs, results submitted, certificates ready, storage clearing scheduled, security events; each item opens the right page and counts match the bell.

PART C: THE RULES (must be REFUSED; test with direct API calls and with the UI) 18. The Director cannot edit students, marks, payments, materials or audit logs, cannot create students, enter marks or upload materials, cannot hard delete anything; principal, admin, itadmin, tutor and student accounts get 403 on every Director URL and API; the Director gets 403 on the instructor, admin and IT-only routes. 19. Widgets: "Edit My Widgets" on all six tabs: move to top, up, down, bottom, hide, show, reset; reload; order persists; works at 390px. 20. Mobile at 390px: dashboard, Approvals, an approval detail with Approve and Reject, Reports and Audit Logs; no horizontal scroll; every action reachable.

REPORT
Write docs/DIRECTOR-REAL-TEST-REPORT.md: one table with every step and sub-check (number, result PASS, FAIL or BLOCKED, evidence file names). For each FAIL: what happened versus expected, URL, console or network error, and your best root-cause hypothesis with the file. Add counts, the slowest pages, every RT- record created, and the label-versus-destination mismatches from Part A. Do not delete anything yet. Commit the report and the test files (not test-results), push, and STOP. Wait for me to say "fix".

### REAL ACTION TEST for the ADMIN dashboard (every tab, every action).

Do not infer anything from code. Every row of your report must come from a browser interaction you performed in THIS run. If you cannot do a step, mark it BLOCKED with the reason; never write PASS for something you did not do. Do NOT fix anything in this pass: test, record, report, stop.

SETUP

- Target: https://www.mtc.ac.ug (live, warmed up). Accounts @mtc.ac.ug: admin@ (acts), principal@, director@, itadmin@, tutor@, tutor1@, student1@ (fully paid), student2@ (50 percent), student3@ (overdue hold), student4@ (completed). Credentials:
  | Email | Password |
  |---|---|
  | director@mtc.ac.ug | Director@2026 |
  | principal@mtc.ac.ug | Principal@2026 |
  | admin@mtc.ac.ug | Admin@2026 |
  | itadmin@mtc.ac.ug | Makeit@2026 |
  | tutor@mtc.ac.ug | Joelm@2026 |
  | tutor1@mtc.ac.ug | Tutor@2026 |
  | student1@mtc.ac.ug | Default@2026 |
  | student2@mtc.ac.ug | Default@2027 |
  | student3@mtc.ac.ug | Default@2028 |
  | student4@mtc.ac.ug | Default@2029 |
  Do NOT use student5@ (reserved for the live demo); for the admission and email tests use TEST_STUDENT_EMAIL (email steps BLOCKED if missing).
- Playwright, several browser contexts at once (admin plus the role that continues each chain), video 'on', trace 'on', one worker. Tests in e2e/real/admin/, artifacts in test-results/real/. Prefix everything you create with "RT-".
- For every step record: expected, actual, URL, page title, screenshot file, console errors, failed network requests (4xx or 5xx), time in ms, result.

PART A: EVERY TAB OPENS AND MATCHES ITS LABEL

1. Read the real Admin sidebar and dashboard tabs and compare with admin.md (groups People, Academics, Teaching, Finance, Operations, Communication, Reports, Support and Account; tabs General, Students, Timetable, Finance): items missing, extra, duplicated or in the wrong group, a "General" wrapper still present, "Announcements" and "Notices" both existing, horizontal scrollbar in the sidebar.
2. Open every sidebar item, dashboard tab, widget header icon, widget row and button ("View", "Open", "Message", "Resend", "View more"), and notification. For each: label, destination URL, page title, and whether the destination matches the label and the subject. KNOWN BUG to confirm or clear: on the Staff widget every "Message" button opens /admin/tutors instead of a conversation with that person; check the same pattern on Students, timetable and approval widgets. Flag 404s, empty pages, errors, pages over 1 second warm, horizontal scroll at 390px, links to /principal, /director, /system or removed portals, and two different rows pointing to the same URL.
3. Known defects to confirm or clear: duplicate widgets (two "To Dos", "Operations" and "Today's Operations" identical), support tickets shown to the Admin that belong to the IT Admin (she must see only her own tickets), raw role keys ("system it", "director") instead of labels, duplicate people with reversed names (for example "Atim Jennifer" tutor3@ and "Jennifer Atim" tutor1@), role label "Admin" not "ADMINISTRATION", avatar initials "RN" not "R", banner and demo wording gone, email addresses readable in dark mode (contrast), Student Documents page is real (not "Coming Soon").

PART B: REAL ACTIONS, ONE FLOW PER AREA (check the other person's screen every time)
Identity 4. Profile: upload a photo (shows in sidebar, top bar and cards, survives logout and login), change phone and theme, try changing email and full name (refused by the UI and by a direct API call), change password needs the current password.
Admissions and students 5. Admissions inbox: submit an application from the public Apply form (context: anonymous; consent box required with the exact consent text; the "How did you hear" options are CHW, VHT, Friend or family, Social media, Radio or TV, Poster or flyer, Other). The Admin sees it, clicks Create student with the data prefilled; the registration number follows the per-course, per-year sequence (check two students of the same course and one of another course); duplicate email and duplicate phone are blocked; a professional-course applicant without a professional registration number is blocked; CSV bulk import with a preview and a bad row. 6. The record goes to the Principal as an admission approval and there is NO login yet; the Principal rejects once with a reason (the Admin sees status and reason), then approves (context: principal); only then does the student email arrive at TEST_STUDENT_EMAIL (headers show SPF, DKIM and DMARC pass), the link sets a password and the student logs in; statuses on the Admin screen follow the chain (application received, record created, awaiting Principal, approved, invitation sent, accepted). 7. Invitations: list with days waiting; Resend (the old link stops working), revoke; send a password reset link to an ACTIVE RT- student; the Admin never sees or sets a password and cannot change an email; each action is audited and the student is notified; rate limits apply. 8. Students: search, every filter, pagination, a detail page; edit phone, address and emergency contact; change a registration number, email or full name only with a reason (audited); deactivate, archive and restore; export CSV (audit entry); the payment phase is shown view only. 9. Student Documents: upload an ID copy, a certificate and a photo to an RT- student; view, replace, archive; wrong type and oversize files are refused; open through a signed URL, check it expires; redeploy or wait 10 minutes and open them again (storage must persist); the Missing documents report; only Admin, Principal and Director can view, a student and a tutor cannot; every view and upload creates an audit entry.
Academics and coordination 10. Programmes: view only (no create, edit or archive buttons; direct write returns 403); request a change from the Principal. Courses: edit administrative fields only. Classes and Groups: allocate 30 students in bulk to an RT- class, view the roster with photos, move a student with a reason, export the class list; default group size 5. Terms: view and maintain; prepare the clearing list for a closed intake. 11. Instructors: view and maintain records (contacts, courses, availability, classes held versus scheduled); she cannot create, deactivate or change the role of an instructor account (UI and API). 12. Timetable and coordination matrix: for each block, which lecturer, when and where, by week; create, move and cancel an RT- session; trigger an instructor conflict, a venue conflict and a class conflict (each blocked); the tutor, the students and the Principal see the change and get a notification; venues and skills lab booking; a practical session with equipment needs.
Teaching administration 13. Attendance: filter by class, course, instructor, student; classes held without a roll call are flagged; a tutor runs a live class and takes roll call (context: tutor), the Admin sees it; correct a record with a reason (audited); students below the minimum; download a roll call list with names, registration numbers and course unit at any time; export. 14. Examinations: build the exam timetable, venues, rooms, the candidate list (a student with an unapproved payment phase is excluded), the invigilator list; reschedule and see notifications; she cannot write questions or mark. 15. Results and Grading: the tutor submits marks (context: tutor); the Admin checks completeness (missing marks, absent students, outliers), returns an incomplete submission with a comment (the tutor sees it), prepares the sheet and sends it to the Principal (context: principal); she cannot publish or change released marks (UI and direct API). Certificate Lists: the list of students who meet every requirement for student4@ and a not-eligible student with the reason; send to the Principal; she cannot issue a certificate.
Finance (view only) and operations 16. Payments: fee phases in percent, each student's phases paid, outstanding balances, records, holds; there is NO edit, verify, approve or delete control anywhere and every payment write API returns 403 for the Admin; collections and outstanding reports (CSV and PDF, audited); a student fee statement PDF; receipt printing only after approval. 17. Payment Proofs: collect a proof for student2@ (student, phase, transaction ID, amount, date and time, method MTN or Airtel, screenshot of 5 MB or less); the automatic checks run and the flags show (duplicate transaction ID, duplicate image, amount against the phase); import a mobile money statement CSV for suggested matches; Send to Principal; the Principal forwards, the Director approves (contexts: principal, director) and student2's content unlocks; the Admin sees the status at each step; a rejection shows the reason and she can correct and resubmit; she cannot mark anything verified. 18. Equipment: view and prepare equipment per practical session (needed, available, missing), create a request with quantities, reason and a quote; send to the Principal; the Principal approves one and forwards another to the Director; history; sessions needing equipment show on the dashboard. Storage: prepare the previous-semester clearing list with sizes and send it to the Principal to confirm.
Communication and support 19. Announcements: one list for administrative notices and announcements; create for a class, an intake and staff; an institution-wide one waits for the Principal's approval (context: principal) and is not delivered before; recipients see it in the Inbox and notifications and non-recipients do not. Messages: Message opens separate conversations for two different people with the right names; delivery within 15 seconds; she cannot read other people's conversations. Notifications: every item opens the right page and counts match the bell. 20. Reports: student lists, registration reports by course and intake, class lists, attendance summaries, results summaries, applications funnel, documents missing; every filter; CSV and PDF export (audited); numbers equal the dashboard and a direct database count. 21. Support: the Admin submits a ticket to the IT Admin and sees only her own tickets and replies; the IT Admin answers (context: itadmin) and she is notified; she cannot see anyone else's ticket.

PART C: THE RULES (must be REFUSED; test with direct API calls and with the UI) 22. The Admin cannot approve anything, cannot edit, verify or delete payments, cannot publish results, cannot issue certificates, cannot create Director, Principal or Instructor accounts, cannot see or set a password, cannot read other people's messages, cannot see the audit logs or system settings, cannot hard delete (only archive with a reason), cannot change a programme; principal, director, itadmin, tutor and student accounts get 403 on every Admin URL and API where the role differs; the Admin gets 403 on Principal, Director and IT-only routes. 23. Widgets: "Edit My Widgets" on every dashboard tab: move to top, up, down, bottom, hide, show, reset; reload; order persists; works at 390px; no duplicate widget ids. 24. Mobile at 390px: dashboard, Admissions, Create student, Payment Proofs, Timetable and Student Documents; no horizontal scroll; every action reachable.

REPORT
Write docs/ADMIN-REAL-TEST-REPORT.md: one table with every step and sub-check (number, result PASS, FAIL or BLOCKED, evidence file names). For each FAIL: what happened versus expected, URL, console or network error, and your best root-cause hypothesis with the file. Add counts, the slowest pages, every RT- record created, and the label-versus-destination mismatches from Part A. Do not delete anything yet. Commit the report and the test files (not test-results), push, and STOP. Wait for me to say "fix".
