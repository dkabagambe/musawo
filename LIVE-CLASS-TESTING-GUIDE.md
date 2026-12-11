# Live Class Testing Guide - Certificate in Basic Home Care

**Date:** December 11, 2026  
**Tutor:** Joel (tutor@mtc.ac.ug - Joelm@2026)  
**Course:** Certificate in Basic Home Care

---

## Test Accounts

```json
{
  "tutor@mtc.ac.ug": "Joelm@2026",
  "student1@mtc.ac.ug": "Default@2026",
  "student2@mtc.ac.ug": "Default@2027",
  "student3@mtc.ac.ug": "Default@2028",
  "student4@mtc.ac.ug": "Default@2029"
}
```

---

## Prerequisites Check

Before starting, verify:

- [ ] Dev server is running (http://localhost:3000)
- [ ] Database is accessible
- [ ] Joel (tutor@mtc.ac.ug) has access to "Certificate in Basic Home Care" course
- [ ] At least 4 students are enrolled in the course

---

## TEST SCENARIO: Complete Live Class Workflow

### Phase 1: Schedule a Live Class (as Joel)

1. **Login as Joel**
   - Email: `tutor@mtc.ac.ug`
   - Password: `Joelm@2026`
   - Expected: Redirect to `/tutor` dashboard

2. **Navigate to Classes**
   - Click "Classes" in sidebar
   - URL should be: `/tutor/classes`
   - Expected: See "Live Classes" page with "+ New class" button

3. **Create New Live Class**
   - Click "+ New class" button
   - Fill in the form:
     - **Course:** Select "Certificate in Basic Home Care"
     - **Block:** Optional (leave empty or select a block)
     - **Title:** "Week 1 - Introduction to Basic Home Care"
     - **Date & Time:** Set to current date/time + 2 minutes (so it's upcoming)
     - **Duration:** 60 minutes
     - **Platform:** Google Meet
     - **Join URL:** `https://meet.google.com/test-class-123` (or any valid URL)
     - **Self check-in:** ✓ (checked)
   - Click "Schedule class"
   - Expected: Class appears in "Upcoming" section

**Test Checklist:**

- [ ] Form validates all required fields
- [ ] Class appears after submission
- [ ] No console errors
- [ ] Success message or confirmation shown

---

### Phase 2: Start the Live Class (as Joel)

4. **Start the Class**
   - Find the newly created class in "Upcoming" section
   - Click "Start class" button
   - Expected:
     - Button changes to "Stop class"
     - Class status becomes "LIVE"
     - "Open room" button appears
     - Additional panels appear: Presentation, Groups, Group Work

**Test Checklist:**

- [ ] "Start class" button works
- [ ] Status changes to LIVE
- [ ] "Open room" link is present
- [ ] "Students muted" button appears
- [ ] Presentation panel loads
- [ ] Group panel loads
- [ ] Group work panel loads

---

### Phase 3: Mute/Unmute Control (as Joel)

5. **Test Mute Controls**
   - Find the "Students muted" button
   - Click it to toggle
   - Expected: Button text changes to "Students may speak"
   - Click again
   - Expected: Button text changes back to "Students muted"

**Test Checklist:**

- [ ] Button toggles between "Students muted" and "Students may speak"
- [ ] No errors in console
- [ ] State persists on page refresh

---

### Phase 4: Create Breakaway Groups (as Joel)

6. **Expand Group Panel**
   - Locate the "Groups" section under the live class
   - Click to expand if collapsed
   - Expected: See group management interface

7. **Random Assignment (5 students per group)**
   - Set "Group size" to 5
   - Click "Random assignment" or "Shuffle" button
   - Expected:
     - Students automatically distributed into groups
     - Groups named "Group A", "Group B", etc.
     - Each group shows member list

8. **Verify Groups Created**
   - Check that at least one group appears
   - Verify group has members listed
   - Expected: Students from the enrolled list are assigned

**Alternative: Manual Assignment**

- Switch to "Manual" mode
- Create groups by clicking "+ Add group"
- Drag students into groups
- Click "Save groups"

**Test Checklist:**

- [ ] Group panel expands
- [ ] Random assignment creates groups
- [ ] Group size setting is respected (or close to it)
- [ ] Students are distributed across groups
- [ ] Group names are visible (Group A, Group B, etc.)
- [ ] Can see member count per group
- [ ] No duplicate students in multiple groups

---

### Phase 5: Roll Call / Attendance (as Joel)

9. **Open Roll Call**
   - Find the "Roll call" button next to the live class
   - Click "Roll call"
   - Expected: Navigate to `/tutor/attendance?classId={classId}`

10. **Mark Attendance**
    - Expected to see list of enrolled students
    - For each student, there should be:
      - Student name
      - Student number (if available)
      - Attendance status dropdown or checkboxes
    - Mark students as:
      - **Present** for student1, student2, student3
      - **Absent** for student4
    - Click "Save" or attendance is auto-saved

**Test Checklist:**

- [ ] Roll call page loads
- [ ] All enrolled students appear
- [ ] Can mark each student as Present/Absent/Late
- [ ] Save button works (if present)
- [ ] Attendance is recorded
- [ ] Can return to classes page

---

### Phase 6: Export Attendance (as Joel)

11. **Export Roll Call as CSV**
    - Return to `/tutor/classes`
    - Scroll to "Past classes" section (or the class row)
    - Click "Attendance CSV" button
    - Expected: CSV file downloads with format:
      ```
      Student Number,Name,Status,Marked At
      2026/MHC/001,Student Name,PRESENT,2026-12-11T...
      ```

12. **Export Roll Call as PDF**
    - Click "Attendance PDF" button
    - Expected: PDF file downloads with attendance table

**Test Checklist:**

- [ ] CSV export button exists
- [ ] CSV file downloads
- [ ] CSV contains correct student data
- [ ] PDF export button exists
- [ ] PDF file downloads
- [ ] PDF is formatted correctly

---

### Phase 7: Presentation Panel (as Joel)

13. **Share Presentation Link**
    - In the Presentation Panel (while class is LIVE)
    - Enter a presentation URL (e.g., Google Slides link)
    - Click "Share with students" or similar button
    - Expected: Presentation link is saved and visible to students

**Test Checklist:**

- [ ] Presentation panel is visible
- [ ] Can enter URL
- [ ] "Share" button works
- [ ] Success message appears
- [ ] Students can see the link (test in Phase 8)

---

### Phase 8: Student Experience - Login and Join Class

14. **Login as Student 1**
    - Open new incognito/private window
    - Login with: `student1@mtc.ac.ug` / `Default@2026`
    - Expected: Redirect to `/dashboard`

15. **Navigate to Classes**
    - Click "Classes" in student sidebar
    - Expected: See list of classes
    - Find the LIVE class "Week 1 - Introduction to Basic Home Care"
    - Expected: Status shows "LIVE" or similar indicator

16. **Join the Class**
    - Click "Join class" or "Open room" button
    - Expected:
      - If self check-in enabled: Automatically marked as present
      - Join URL opens in new tab (Google Meet link)

17. **View Breakaway Group Assignment**
    - Look for "Group Work" or "Your Group" section
    - Expected: See which group student is assigned to
    - See list of group members
    - See group Meet link (if tutor set one)

18. **View Presentation Link**
    - Look for "Presentation" or "Materials" section
    - Expected: See the presentation link shared by tutor
    - Click link
    - Expected: Opens in new tab

**Test Checklist (Student 1):**

- [ ] Student can login successfully
- [ ] Dashboard loads
- [ ] Classes page shows LIVE class
- [ ] Can join class
- [ ] Self check-in works (if enabled)
- [ ] Can see group assignment
- [ ] Can see group members
- [ ] Can see presentation link
- [ ] No errors in console

19. **Repeat for Students 2, 3, 4**
    - Login as each student
    - Join the class
    - Verify group assignments
    - Check that at least one group has 5 students (or close)

**Test Checklist (All Students):**

- [ ] Student 2 login and join works
- [ ] Student 3 login and join works
- [ ] Student 4 login and join works
- [ ] All students see their group assignments
- [ ] Groups are properly distributed

---

### Phase 9: Group Work Submission (as Students)

20. **Submit Group Work (as Student 1)**
    - In the student's view of the class
    - Look for "Group Work" panel
    - If there's a text area or file upload:
      - Enter some text: "Our group discussed basic hygiene practices"
      - Or upload a file (if supported)
    - Click "Submit" button
    - Expected: Submission saved with group ID

**Test Checklist:**

- [ ] Group work panel visible to students
- [ ] Can enter text or upload files
- [ ] Submit button works
- [ ] Success confirmation shown

---

### Phase 10: Monitor Group Activity (as Joel)

21. **View Group Submissions**
    - As Joel, return to `/tutor/classes`
    - Expand the Group Work panel for the LIVE class
    - Expected: See list of groups with submission status
    - Click on a group to view their submission
    - Expected: Can see group members and their work

**Test Checklist:**

- [ ] Group work panel shows all groups
- [ ] Can see which groups submitted
- [ ] Can view group submissions
- [ ] Can see group member names

---

### Phase 11: Stop the Class (as Joel)

22. **End the Live Class**
    - Click "Stop class" button
    - Expected:
      - Class status changes from LIVE to COMPLETED or ENDED
      - "Open room" button disappears
      - Class moves to "Past classes" section

**Test Checklist:**

- [ ] "Stop class" button works
- [ ] Status updates correctly
- [ ] Class appears in past classes
- [ ] No longer shows as LIVE to students

---

### Phase 12: Add Recording Link (as Joel)

23. **Add Replay Link**
    - In "Past classes" section
    - Find the completed class
    - Enter a recording URL in the input field (if visible)
    - Example: `https://drive.google.com/file/d/example-recording-id/view`
    - Click "Save replay"
    - Expected:
      - Recording status updates
      - "Replay saved" indicator appears
      - Students can access recording

**Test Checklist:**

- [ ] Recording input field visible
- [ ] Can enter URL
- [ ] Save button works
- [ ] Success message appears
- [ ] Students can see replay link (verify in student view)

---

## COMPLETE TEST MATRIX

### Tutor Portal Features

| Feature                          | Status | Notes |
| -------------------------------- | ------ | ----- |
| Login as Joel                    | ⬜     |       |
| Navigate to Classes              | ⬜     |       |
| Create new live class            | ⬜     |       |
| Schedule future class            | ⬜     |       |
| Start class                      | ⬜     |       |
| Stop class                       | ⬜     |       |
| Mute all students                | ⬜     |       |
| Unmute all students              | ⬜     |       |
| Open room link                   | ⬜     |       |
| Access roll call                 | ⬜     |       |
| Mark attendance                  | ⬜     |       |
| Export attendance CSV            | ⬜     |       |
| Export attendance PDF            | ⬜     |       |
| Share presentation link          | ⬜     |       |
| Create breakaway groups (random) | ⬜     |       |
| Create breakaway groups (manual) | ⬜     |       |
| View group members               | ⬜     |       |
| Set group Meet links             | ⬜     |       |
| View group submissions           | ⬜     |       |
| Add recording link               | ⬜     |       |

### Student Portal Features

| Feature                    | Status | Notes |
| -------------------------- | ------ | ----- |
| Login as Student 1         | ⬜     |       |
| Login as Student 2         | ⬜     |       |
| Login as Student 3         | ⬜     |       |
| Login as Student 4         | ⬜     |       |
| View live classes          | ⬜     |       |
| Join live class            | ⬜     |       |
| Self check-in              | ⬜     |       |
| View group assignment      | ⬜     |       |
| View group members         | ⬜     |       |
| View presentation link     | ⬜     |       |
| Submit group work          | ⬜     |       |
| View recording after class | ⬜     |       |

---

## Known Issues to Test For

### High Priority

- [ ] Class doesn't start (stuck on SCHEDULED)
- [ ] Mute toggle doesn't persist
- [ ] Breakaway groups fail to create
- [ ] Roll call page shows no students
- [ ] Attendance export returns 404
- [ ] Students can't see LIVE class
- [ ] Group assignments don't appear for students

### Medium Priority

- [ ] Self check-in doesn't mark attendance
- [ ] Presentation link doesn't save
- [ ] Group work submission fails
- [ ] Recording link doesn't save
- [ ] Past classes don't show up

### Low Priority

- [ ] UI styling issues
- [ ] Mobile responsiveness
- [ ] Dark mode display issues
- [ ] Loading states not showing

---

## Console Error Checklist

While testing, monitor browser console for:

- [ ] No React hydration errors
- [ ] No failed API calls (check Network tab)
- [ ] No "Cannot read property of undefined" errors
- [ ] No CORS errors
- [ ] No authentication/redirect loops

---

## Browser Testing

Test in:

- [ ] Chrome/Edge (primary)
- [ ] Firefox
- [ ] Safari (if available)

---

## Mobile Testing

Test on:

- [ ] Mobile Chrome (Android or iOS)
- [ ] Mobile Safari (iOS)
- [ ] Responsive mode in desktop browser (375px, 768px, 1024px)

---

## Performance Checks

- [ ] Class creation takes < 2 seconds
- [ ] Roll call page loads < 3 seconds
- [ ] Group creation takes < 5 seconds
- [ ] Attendance export downloads immediately
- [ ] No memory leaks (check DevTools)

---

## Final Verification

After completing all tests:

- [ ] All planned features work
- [ ] No "Coming soon" messages
- [ ] No broken links
- [ ] No missing pages
- [ ] All exports work
- [ ] Data persists correctly
- [ ] Students can fully participate
- [ ] Tutor has full control

---

## Bug Report Template

If issues found, document:

```
Bug: [Short description]
Severity: [Critical / High / Medium / Low]
Steps to Reproduce:
1.
2.
3.

Expected Result:

Actual Result:

Browser:
Console Errors:
Screenshots: [if applicable]
```

---

**Testing should take approximately 30-45 minutes for a complete run-through.**
**Document all findings and report any issues immediately.**

Quick steps:

1. Open http://localhost:3000/dev/login
2. Click tutor@mtc.ac.ug (mailto:tutor@mtc.ac.ug)
3. Go to /tutor/classes
4. Create and start a class
5. Test mute controls
6. Create breakaway groups (5 students)
7. Open roll call
8. Export attendance
9. Login as 4 students
10. Verify everything works
