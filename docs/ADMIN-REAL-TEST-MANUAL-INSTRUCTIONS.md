# ADMIN REAL ACTION TEST - MANUAL TESTING INSTRUCTIONS

**Target:** https://www.mtc.ac.ug  
**Test Date:** December 2, 2026  
**Credentials:** admin@mtc.ac.ug / Admin@2026

## Instructions

Perform each test manually in a browser. Record PASS/FAIL/BLOCKED for each step with screenshots.

---

## PART A: EVERY TAB OPENS AND MATCHES ITS LABEL

### A1: Read Admin sidebar structure

**Expected:** Sidebar shows organized groups:
- Overview: Dashboard
- People: Students, Admissions, Instructors, Student Documents
- Academics: Academic Programmes, Courses, Classes and Groups, Terms
- Teaching: Timetable, Attendance, Examinations, Results and Grading, Certificate Lists
- Finance: Payments, Payment Proofs
- Operations: Equipment
- Communication: Announcements, Messages, Notifications
- Reports: Reports
- Support and Account: Support, Profile

**Steps:**
1. Login at https://www.mtc.ac.ug/login with admin@mtc.ac.ug / Admin@2026
2. Take screenshot of sidebar
3. List all sidebar items and compare with expected structure
4. Check for horizontal scrollbar (should not exist)
5. Check for duplicate items like "Announcements" and "Notices"

**Result:** [ ] PASS [ ] FAIL [ ] BLOCKED  
**Screenshot:** ___________________  
**Notes:** ___________________

---

### A2: Open every sidebar item

**Expected:** Each sidebar item opens without 404 or errors

**Steps:**
For each sidebar item:
1. Click the link
2. Wait for page to load
3. Check URL matches expectation
4. Check page title is relevant
5. Check for 404 or error messages
6. Take screenshot
7. Record load time

**Items to test:**
- [ ] Dashboard
- [ ] Students
- [ ] Admissions
- [ ] Instructors
- [ ] Student Documents
- [ ] Academic Programmes
- [ ] Courses
- [ ] Classes and Groups
- [ ] Terms
- [ ] Timetable
- [ ] Attendance
- [ ] Examinations
- [ ] Results and Grading
- [ ] Certificate Lists
- [ ] Payments
- [ ] Payment Proofs
- [ ] Equipment
- [ ] Announcements
- [ ] Messages
- [ ] Notifications
- [ ] Reports
- [ ] Support
- [ ] Profile

**Result:** [ ] PASS [ ] FAIL [ ] BLOCKED  
**Failed items:** ___________________  
**Notes:** ___________________

---

### A3: Check dashboard tabs

**Expected:** Tabs General, Students, Timetable, Finance each show populated widgets

**Steps:**
1. Go to /admin/dashboard
2. Click "General" tab - count widgets, check for data
3. Click "Students" tab - count widgets, check for data
4. Click "Timetable" tab - count widgets, check for data
5. Click "Finance" tab - count widgets, check for data
6. Take screenshot of each tab

**Check for known issues:**
- [ ] Duplicate widgets (two "To Dos", two "Operations")
- [ ] Support tickets showing IT Admin tickets (should only show own)
- [ ] Raw role keys instead of labels (fix: "Instructor" not "instructor")
- [ ] Message buttons all opening /admin/tutors instead of conversations

**Result:** [ ] PASS [ ] FAIL [ ] BLOCKED  
**Widget counts:** General=___ Students=___ Timetable=___ Finance=___  
**Notes:** ___________________

---

## PART B: REAL ACTIONS

### B4: Profile

**Expected:** Profile page loads with settings for phone, photo, password, theme

**Steps:**
1. Go to /admin/profile
2. Check fields: email (locked), name (locked), phone (editable), photo upload
3. Try uploading a photo
4. Check avatar shows initials "RN" (Rahiima Nakiyimba)
5. Check role label shows "Admin" not "ADMINISTRATION"

**Result:** [ ] PASS [ ] FAIL [ ] BLOCKED  
**Screenshot:** ___________________  
**Notes:** ___________________

---

### B5: Admissions inbox

**Expected:** Admissions page shows applications from public Apply form

**Steps:**
1. Go to /admin/admissions
2. Check if applications are listed
3. Look for "Create student" button
4. Take screenshot

**Result:** [ ] PASS [ ] FAIL [ ] BLOCKED  
**Screenshot:** ___________________  
**Notes:** ___________________

---

### B7: Students list

**Expected:** Students page shows list with search and filters

**Steps:**
1. Go to /admin/students
2. Check if students are listed in a table
3. Look for search box
4. Look for filters (course, intake, class, status, payment phase)
5. Try clicking on a student row
6. Count visible students

**Result:** [ ] PASS [ ] FAIL [ ] BLOCKED  
**Student count:** ___________________  
**Screenshot:** ___________________  
**Notes:** ___________________

---

### B9: Student Documents

**Expected:** Page is functional (not "Coming Soon")

**Steps:**
1. Go to /admin/documents
2. Check if page shows "Coming Soon" or actual functionality
3. Look for upload controls
4. Take screenshot

**Result:** [ ] PASS [ ] FAIL [ ] BLOCKED  
**Is Coming Soon?** [ ] Yes [ ] No  
**Screenshot:** ___________________  
**Notes:** ___________________

---

### B10: Programmes (view only)

**Expected:** Programmes page accessible, view only

**Steps:**
1. Go to /admin/programmes
2. Check if programmes are listed
3. Look for create/edit/delete buttons (should NOT exist)
4. Take screenshot

**Result:** [ ] PASS [ ] FAIL [ ] BLOCKED  
**Has edit buttons?** [ ] Yes (FAIL) [ ] No (PASS)  
**Screenshot:** ___________________

---

### B11: Courses

**Expected:** Courses page shows course units

**Steps:**
1. Go to /admin/courses
2. Check if courses are listed
3. Take screenshot

**Result:** [ ] PASS [ ] FAIL [ ] BLOCKED  
**Screenshot:** ___________________

---

### B12: Timetable

**Expected:** Timetable shows coordination matrix

**Steps:**
1. Go to /admin/timetable
2. Check if timetable is displayed
3. Look for lecturer, block, time, venue information
4. Take screenshot

**Result:** [ ] PASS [ ] FAIL [ ] BLOCKED  
**Screenshot:** ___________________

---

### B13: Attendance

**Expected:** Attendance page with filters

**Steps:**
1. Go to /admin/attendance
2. Check for filters (class, course, instructor, student)
3. Take screenshot

**Result:** [ ] PASS [ ] FAIL [ ] BLOCKED  
**Screenshot:** ___________________

---

### B14: Examinations

**Expected:** Examinations page with coordination tools

**Steps:**
1. Go to /admin/examinations
2. Check if exam timetable or list is shown
3. Take screenshot

**Result:** [ ] PASS [ ] FAIL [ ] BLOCKED  
**Screenshot:** ___________________

---

### B15: Results and Grading

**Expected:** Results page for processing

**Steps:**
1. Go to /admin/results
2. Check if results interface is shown
3. Take screenshot

**Result:** [ ] PASS [ ] FAIL [ ] BLOCKED  
**Screenshot:** ___________________

---

### B16: Payments (view only)

**Expected:** Payments page with NO edit/delete/verify buttons

**Steps:**
1. Go to /admin/payments
2. Check for payment records
3. **CRITICAL:** Look for Edit, Delete, or Verify buttons (should NOT exist)
4. Take screenshot

**Result:** [ ] PASS [ ] FAIL [ ] BLOCKED  
**Has edit/delete buttons?** [ ] Yes (FAIL) [ ] No (PASS)  
**Screenshot:** ___________________

---

### B17: Payment Proofs

**Expected:** Payment Proofs page for collecting proofs

**Steps:**
1. Go to /admin/payments/proofs
2. Check if proof collection interface exists
3. Take screenshot

**Result:** [ ] PASS [ ] FAIL [ ] BLOCKED  
**Screenshot:** ___________________

---

### B18: Equipment

**Expected:** Equipment page for requests

**Steps:**
1. Go to /admin/equipment
2. Check if equipment interface is shown
3. Take screenshot

**Result:** [ ] PASS [ ] FAIL [ ] BLOCKED  
**Screenshot:** ___________________

---

### B19: Announcements

**Expected:** Announcements page for creating notices

**Steps:**
1. Go to /admin/announcements
2. Check if announcements list and create button exist
3. Take screenshot

**Result:** [ ] PASS [ ] FAIL [ ] BLOCKED  
**Screenshot:** ___________________

---

### B20: Messages

**Expected:** Messages page for conversations

**Steps:**
1. Go to /admin/messages
2. Check if messages interface is shown
3. Take screenshot

**Result:** [ ] PASS [ ] FAIL [ ] BLOCKED  
**Screenshot:** ___________________

---

### B21: Reports

**Expected:** Reports page with various report types

**Steps:**
1. Go to /admin/reports
2. Check if report options are listed
3. Take screenshot

**Result:** [ ] PASS [ ] FAIL [ ] BLOCKED  
**Screenshot:** ___________________

---

### B22: Support

**Expected:** Support page shows only own tickets

**Steps:**
1. Go to /admin/support
2. Check if support ticket interface is shown
3. Count tickets (should only show admin's own tickets)
4. Take screenshot

**Result:** [ ] PASS [ ] FAIL [ ] BLOCKED  
**Ticket count:** ___________________  
**Screenshot:** ___________________

---

### B24: Mobile at 390px

**Expected:** Dashboard works at 390px without horizontal scroll

**Steps:**
1. Open Chrome DevTools
2. Set viewport to 390x844 (iPhone 12 Pro)
3. Go to /admin/dashboard
4. Check for horizontal scrollbar
5. Try opening sidebar
6. Try clicking widgets
7. Take screenshot

**Result:** [ ] PASS [ ] FAIL [ ] BLOCKED  
**Has horizontal scroll?** [ ] Yes (FAIL) [ ] No (PASS)  
**Screenshot:** ___________________

---

## SUMMARY

**Total Tests:** 21  
**PASS:** ___  
**FAIL:** ___  
**BLOCKED:** ___

**Slowest Pages (>1 second):**
1. ___________________
2. ___________________
3. ___________________

**Critical Issues Found:**
1. ___________________
2. ___________________
3. ___________________

**Test Completed By:** ___________________  
**Date:** ___________________  
**Time Taken:** ___________________ minutes
