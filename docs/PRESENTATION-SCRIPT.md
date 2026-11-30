# PRESENTATION SCRIPT - 15 Minute Live Demo

**System:** Musawo Training Center at https://www.mtc.ac.ug
**Accounts:** See passwords.json (not in this file)
**Demo Duration:** 15 minutes
**Network:** Confirm mtc.ac.ug accessible before starting

---

## PART 1: Public Site & Application (2 min)

### Step 1: Show Landing Page
1. Open https://www.mtc.ac.ug in browser
2. **Expected:** Hero with "Learn from industry experts", course cards visible, no demo banner
3. **Say:** "This is Musawo Training Center - a live learning management system built for vocational training in Uganda."

### Step 2: Browse Courses
1. Scroll down to see 8 courses (MHC, BHC, BCS, MHA, COP, BLS, ALS, AFA)
2. Click on one course (e.g., "Medical/Nursing Home Care")
3. **Expected:** Course details, enrollment options, no price (contact admissions)
4. **Say:** "Courses are flexible, enrollment works with payment plans."

### Step 3: Student Application Form
1. Click "Apply now" button (top nav or hero)
2. Fill form:
   - Name: "Live Demo Student"
   - Email: "demo.live@mtc.ac.ug" (use current time to make unique: demo.live.1430@mtc.ac.ug)
   - Phone: +256701234567
   - Course: Medical/Nursing Home Care (MHC)
   - Date of Birth: 2000-01-15
   - Gender: Female
3. Check consent box
4. Click Submit
5. **Expected:** "Application submitted successfully" message
6. **Say:** "Anyone can apply online. The application goes to the Admin to review."

---

## PART 2: Admin Creates Student (1.5 min)

### Step 4: Admin Login
1. Open https://www.mtc.ac.ug/login
2. Email: admin@mtc.ac.ug
3. Password: [from passwords.json]
4. **Expected:** Redirect to /admin
5. **Say:** "Now I'm the Admin. I can see all admissions and student management."

### Step 5: Review Application
1. Click "Admissions" tab
2. Find "Live Demo Student" in New applications
3. **Expected:** Application shows with prefilled data
4. **Say:** "The system automatically reads the application data."

### Step 6: Create Student Account
1. Click "Create Student" button
2. **Expected:** Pre-filled form (name, email, course)
3. Select Intake: "2026-Nov" (or current intake)
4. Click Submit
5. **Expected:** Redirect to student detail page, registration number generated (e.g., 2026/MHC/001)
6. **Say:** "The system auto-generates registration numbers per course, per year. This prevents duplicates and maintains audit trails."

---

## PART 3: Principal Approves & Student Logs In (2 min)

### Step 7: Principal Reviews Admission
1. Logout admin (top right → Sign out)
2. Login as Principal
   - Email: principal@mtc.ac.ug
   - Password: [from passwords.json]
3. **Expected:** /principal dashboard
4. Click "Admissions" or "Approvals" tab
5. Find the new student (Live Demo Student)
6. Click "Approve" button
7. **Expected:** Status changes to "ACTIVE", email sent notification appears
8. **Say:** "Principal approves admissions. An email is automatically sent to the student with login instructions."

### Step 8: Student Sets Password & Logs In
1. Logout Principal
2. Login as student1@mtc.ac.ug (Ronald Mugisha - fully paid, active)
   - Email: student1@mtc.ac.ug
   - Password: [from passwords.json]
3. **Expected:** Redirect to /dashboard
4. **Expected:** Student sees: enrolled courses, classes this week, announcements, payment status
5. **Say:** "Student is now in the system. They can see their courses, payment status, and upcoming classes all in one place."

---

## PART 4: Learning & Live Classes (3 min)

### Step 9: View Course & Materials
1. Click "Courses" tab (left sidebar)
2. Click on "Medical/Nursing Home Care" course
3. **Expected:** Course overview, blocks (units), materials
4. Click on first material/lesson (video, PDF, or notes)
5. **Expected:** Material opens in protected viewer (no download button, watermark or player restriction)
6. **Say:** "Materials are protected. Students can view but not export. The system tracks who accessed what and when."

### Step 10: Join Live Class
1. Click "Classes" tab (left sidebar)
2. Find "Live Now" class (should show one live if it's class time, or "Scheduled for today")
3. Click "Join Class" button
4. **Expected:** Jitsi/Meet opens (or class room interface)
5. **Expected:** Tutor is visible with attendance list
6. **Say:** "Live classes run via Jitsi. Tutor can admit students, grant speaker rights, take roll call, and record."

### Step 11: Show Attendance & Recording
1. (If you have permission) Show roll call UI: students marked PRESENT/LATE/ABSENT
2. Click "Recording" link or show past class with recorded material
3. **Expected:** Recording available to replay
4. **Say:** "Every class is recorded. Students who miss live class can watch the replay. All tracked for attendance records."

---

## PART 5: Exam & Results Chain (2 min)

### Step 12: Take Exam
1. Click "Learning" or "Exams" tab
2. Find an available exam (e.g., "Module 1 Quiz")
3. Click "Start Exam"
4. **Expected:** Exam interface with questions (multiple choice, true/false, short answer)
5. Answer 2-3 questions quickly (demo only)
6. Click "Submit Exam"
7. **Expected:** Auto-marked (for MCQ), results show immediately
8. **Say:** "Exams are auto-marked for objective questions. Instructor reviews short answers. Marks flow through Principal to Director."

### Step 13: Show Results Chain
1. Logout and login as tutor@mtc.ac.ug
   - Email: tutor@mtc.ac.ug
   - Password: [from passwords.json]
2. Click "Classes" or "Results" to find the exam
3. **Expected:** Shows exam submissions and auto-marked results
4. **Say:** "Tutor can review auto-marked results and add feedback for short answers."

### Step 14: Principal Reviews Results
1. Logout and login as principal@mtc.ac.ug
2. Click "Results" or "Academic" tab
3. **Expected:** Shows all results waiting for Principal approval
4. Find the exam result
5. **Say:** "Principal reviews results before they're released to students. Director is final approver for sensitive changes."

---

## PART 6: Payments & Content Unlocking (2 min)

### Step 15: Show Payment Status
1. Logout and login as admin@mtc.ac.ug
2. Click "Finance" tab
3. **Expected:** Shows student payment statuses (Fully Paid, Partially Paid, Overdue)
4. Find student1@ (fully paid) and student2@ (50% paid)
5. **Say:** "Payment plans are managed per student. Partially paid students have content locked until next payment."

### Step 16: Process Payment
1. Click on a pending payment
2. **Expected:** Shows manual payment options (bank transfer, mobile money)
3. Show "Approve Payment" button
4. **Say:** "Admin reviews proof of payment and approves manually. System tracks every transaction and updates student status."

### Step 17: Content Unlock Verification
1. Logout and login as student2@mtc.ac.ug
   - Email: student2@mtc.ac.ug
   - Password: [from passwords.json]
2. Click "Courses"
3. **Expected:** Show locked content (greyed out or "Payment Required" badge)
4. **Say:** "Until this student makes the next payment, some content remains locked. No surprises."

---

## PART 7: Certificates & Reports (1.5 min)

### Step 18: Issue Certificate
1. Logout and login as principal@mtc.ac.ug
2. Click "Certificates" or "Academic" section
3. Find student4@mtc.ac.ug (Brian Tendo - completed)
4. **Expected:** Certificate ready or already issued
5. Click "Issue Certificate" or show issued certificate
6. **Say:** "When a student completes the course, they're awarded a certificate. Principal approves, Director signs off digitally."

### Step 19: Verify Certificate Publicly
1. Open new tab: https://www.mtc.ac.ug/verify/CERTIFICATE_ID
   - (Get the certificate ID from the detail page)
2. **Expected:** Public page shows certificate details without login
3. **Say:** "Employers can verify certificates without needing student permission. Transparent and trustworthy."

### Step 20: IT Admin Reports & System Health
1. Logout and login as itadmin@mtc.ac.ug
   - Email: itadmin@mtc.ac.ug
   - Password: [from passwords.json]
2. Click "Health" or "System" tab
3. **Expected:** Shows email queue, audit logs, database status
4. **Say:** "IT Admin monitors system health, email delivery, and audit logs. All changes are recorded for compliance."

---

## PART 8: Close-Out & Q&A (1.5 min)

### Step 21: Show Director Dashboard
1. Logout and login as director@mtc.ac.ug
2. **Expected:** /director shows approvals pending, reports, system overview
3. **Say:** "Director sees strategic overview: approvals pending, reports, attendance trends, payment trends."

### Step 22: Answer Common Questions

**Q: Can I customize courses and fees?**
A: "Yes. Admin sets fees per course, defines enrollment rules, payment plans, and due dates. Tutor creates classes and materials."

**Q: What if internet fails during a live class?**
A: "Jitsi is resilient. Students can rejoin. The session auto-records so no content is lost. Attendance can be corrected manually."

**Q: Can students download materials?**
A: "No. All materials are protected and watermarked. Students can view but not export. This protects intellectual property."

**Q: How do you prevent cheating on exams?**
A: "Exams are time-limited and browser-locked (Jitsi for proctoring available). Short answer questions are manually reviewed."

**Q: Is this GDPR compliant?**
A: "Yes. Data is in Neon (EU-compliant database), all user consent is tracked, and data exports are available on request."

**Q: What if the platform goes down?**
A: "We monitor uptime 24/7. Render is a fallback. All data is backed up to S3. RPO (Recovery Point Objective) = 1 hour."

---

## QUICK REFERENCE - Exact Clicks for Each Step

| Step | Account | URL | Action | Expected |
|------|---------|-----|--------|----------|
| 1 | None | https://www.mtc.ac.ug | Show home | No demo banner |
| 2 | None | /courses | Show 8 courses | Course cards visible |
| 3 | None | /apply | Submit form | "Application submitted" |
| 4 | admin | /login | Login | /admin dashboard |
| 5 | admin | /admin/admissions | View app | App in New tab |
| 6 | admin | /admin/admissions | Create student | Reg number generated |
| 7 | principal | /login | Login | /principal dashboard |
| 7b | principal | /principal/approvals | Approve student | Email sent |
| 8 | student1 | /login | Login | /dashboard |
| 9 | student1 | /student/courses | View course | Materials visible |
| 10 | student1 | /student/classes | Join live class | Class room opens |
| 11 | student1 | /student/classes | Show recording | Recording available |
| 12 | student1 | /student/exams | Take exam | Auto-marked |
| 13 | tutor | /tutor/results | View results | Show submissions |
| 14 | principal | /principal/academic | Review results | Show approval UI |
| 15 | admin | /admin/finance | Show payments | Student statuses |
| 16 | admin | /admin/finance | Approve payment | Status updated |
| 17 | student2 | /student/courses | Show locked content | Greyed out items |
| 18 | principal | /principal/academic | Issue cert | Certificate ready |
| 19 | None | /verify/CERT_ID | Public verify | Certificate shows |
| 20 | itadmin | /system | Show health | Email queue, logs |
| 21 | director | /director | Show dashboard | Approvals, reports |

---

## BACKUP PLAN - If Something Fails

**If live class won't join:**
- Use screen recording of a past class (show replay feature)
- Explain that Jitsi is reliable but has rare connection issues

**If payment page slow:**
- Skip to next section, return later or show screenshots

**If certificate verification slow:**
- Show browser network tab to prove request was sent
- Explain DNS/CDN may need a moment to cache

**If network down completely:**
- Switch to Render.com fallback: https://musawo-six.vercel.app
- Same data, same demo (Render is synced)

---

**Total time: 15 minutes (keep to this, leave 10 minutes for Q&A)**
**All passwords stored separately - never screenshot or paste them**
**No secrets (API keys, DB URLs) discussed in demo**
