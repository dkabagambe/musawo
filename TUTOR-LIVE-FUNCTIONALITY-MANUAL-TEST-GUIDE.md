# Tutor Live Functionality - Manual Testing Guide

**Tutor:** Joel Mirembe (tutor@mtc.ac.ug)  
**Password:** Joelm@2026  
**Production URL:** https://www.mtc.ac.ug

---

## Test Results from Automated Check

### ✅ VERIFIED - UI EXISTS:
1. ✅ Student list page (11 students visible)
2. ✅ Course filter on students page
3. ✅ Message button on students page
4. ✅ Live class management interface
5. ✅ Roll call interface with class selector
6. ✅ "Mark All Present" button
7. ✅ Groups/Breakout feature mentioned
8. ✅ Student messages inbox exists

### ⚠ NEEDS MANUAL TESTING:
1. ⚠ Sending message to student
2. ⚠ Student receiving message
3. ⚠ Starting live class
4. ⚠ Roll call with actual students
5. ⚠ Creating breakaway groups

---

## Manual Testing Steps

### 1. VIEW ENROLLED STUDENTS ✅

**Steps:**
1. Login as `tutor@mtc.ac.ug` / `Joelm@2026`
2. Navigate to **Students** tab
3. You should see **11+ students**

**What to verify:**
- ✅ Student names visible (Ronald, Susan, Maria, Brian, etc.)
- ✅ Course filter dropdown works
- ✅ Search functionality works
- ✅ Each student row has a "Message" button

**Expected Result:**
![Students List](test-results/tutor-students-list.png)

---

### 2. SEND MESSAGE TO A STUDENT 📧

**Steps:**
1. On the **Students** page
2. Find "Ronald Mugisha" (student1@mtc.ac.ug)
3. Click the **"Message"** button (📧 icon)
4. A message drawer should open
5. Type message: "Hello Ronald, this is a test message from your tutor. Please confirm receipt."
6. Click **Send**

**What to verify:**
- ✅ Message drawer opens
- ✅ Student name appears in recipient
- ✅ Can type message
- ✅ Send button works
- ✅ Confirmation appears after sending

**Screenshot:** `test-results/tutor-compose-message.png`

---

### 3. VERIFY STUDENT RECEIVES MESSAGE ✉️

**Steps:**
1. Open a **NEW INCOGNITO window**
2. Go to https://www.mtc.ac.ug
3. Login as `student1@mtc.ac.ug` / `Default@2026`
4. Navigate to **Messages** tab
5. Check for the message from Joel Mirembe

**What to verify:**
- ✅ Student sees unread message indicator
- ✅ Message appears in inbox
- ✅ Message content matches what tutor sent
- ✅ Tutor name shown as sender
- ✅ Student can reply

**Screenshot:** `test-results/student-messages-inbox.png`

---

### 4. CREATE AND START LIVE CLASS 🎥

**Steps:**
1. As tutor, go to **My Classes** tab
2. Click **"Create Class"** or **"Schedule Class"** button
3. Fill in details:
   - **Course:** Select one of your courses (e.g., "Medical Home Care")
   - **Title:** "Live Test Session"
   - **Date/Time:** Today, now or in 5 minutes
   - **Duration:** 60 minutes
   - **Description:** "Testing live class functionality"
4. Click **Create** or **Schedule**
5. Find the newly created class
6. Click **"Start Now"** or **"Join"** button

**What to verify:**
- ✅ Class creation form works
- ✅ Can select course from dropdown
- ✅ Date/time picker works
- ✅ Class appears in upcoming classes list
- ✅ "Start Now" button available
- ✅ Clicking starts live session

**Screenshot:** `test-results/tutor-classes-list.png`

---

### 5. DO ROLL CALL WITH 10+ STUDENTS 📋

**Current Issue:** Test showed 0 students in roll call. This means:
- No students are enrolled in the selected class, OR
- Need to have students join the class first

**Steps:**
1. Go to **Attendance** tab
2. Select a class from dropdown (one with enrolled students)
3. Select **"Start of Class"** or **"End of Class"**
4. You should see list of enrolled students

**If NO students appear:**
- Need to enroll students in course first
- Or select a different class with enrolled students

**If students DO appear:**
1. Click checkboxes or dropdowns next to each student
2. Mark them as: PRESENT / ABSENT / LATE / EXCUSED
3. OR click **"Mark All Present"** button at top
4. Click **Save** or **Submit**

**What to verify:**
- ✅ Class selector shows classes
- ✅ Roll call point selector (Start/End)
- ✅ Student list appears (10+ students)
- ✅ Can mark individual students
- ✅ "Mark All Present" button works
- ✅ Can export to CSV/PDF
- ✅ Changes save successfully

**Screenshot:** `test-results/tutor-roll-call.png`

---

### 6. CREATE BREAKAWAY GROUPS 👥

**Steps:**
1. In **My Classes** tab
2. Click on a live/scheduled class
3. Look for **"Groups"** or **"Breakout Rooms"** tab/button
4. Click **"Create Group"** or **"Add Group"**
5. Enter group details:
   - **Group Name:** "Group A"
   - **Assign Students:** Select 3-5 students
6. Repeat for Group B, Group C, etc.
7. Click **Save** or **Create**

**What to verify:**
- ✅ Groups section exists
- ✅ Can create multiple groups
- ✅ Can assign students to groups
- ✅ Can edit group membership
- ✅ Can delete groups
- ✅ Students can see their group assignment

**Screenshot:** `test-results/tutor-groups.png`

**Note from test:** Groups feature mentioned 12 times on page, button exists but may need active class session.

---

## Expected Workflow

### Complete Real-World Test Flow:

```
1. TUTOR (Joel) logs in
   ↓
2. Views STUDENTS page (sees Ronald, Susan, Maria, etc.)
   ↓
3. Clicks MESSAGE button next to Ronald
   ↓
4. Sends message: "Hello Ronald, please join today's live class"
   ↓
5. STUDENT (Ronald) logs in (different browser/device)
   ↓
6. Checks MESSAGES → sees message from Joel ✓
   ↓
7. TUTOR creates/starts LIVE CLASS
   ↓
8. TUTOR does ROLL CALL → marks Ronald PRESENT
   ↓
9. TUTOR creates BREAKAWAY GROUPS:
    - Group A: Ronald, Susan, Maria
    - Group B: Brian, Others
   ↓
10. Students see group assignments
    ↓
11. ✅ ALL FEATURES WORKING
```

---

## Common Issues & Solutions

### Issue 1: No Students in Roll Call
**Cause:** Class has no enrolled students  
**Solution:** 
- Use Admin to enroll students in course
- Or select a class that already has enrollments
- Or create enrollments via seed script

### Issue 2: Can't Send Message
**Cause:** Message drawer not opening  
**Solution:**
- Check browser console for errors
- Verify student has valid user ID
- Check messaging permissions

### Issue 3: Can't Start Live Class
**Cause:** No classes scheduled  
**Solution:**
- Create a new class first
- Schedule it for now/today
- Then start it

### Issue 4: Groups Feature Not Visible
**Cause:** Only visible during active live class  
**Solution:**
- Start a live class first
- Then access groups feature
- May be nested in live session UI

---

## Data Requirements

For full testing, need:
- ✅ 10+ students enrolled in courses (EXISTS)
- ✅ Tutor assigned to courses (EXISTS)
- ⚠ Students enrolled in SAME class (VERIFY)
- ⚠ Scheduled live classes (CREATE)
- ⚠ Active class session (START)

---

## Screenshots Reference

All screenshots saved in `test-results/`:
1. `tutor-students-list.png` - 11 students visible ✓
2. `tutor-compose-message.png` - Message drawer (not captured - compose button not found in auto test)
3. `tutor-classes-list.png` - Classes page with create button ✓
4. `tutor-roll-call.png` - Attendance interface ✓
5. `tutor-groups.png` - Groups section ✓
6. `student-messages-inbox.png` - Student inbox (empty) ✓

---

## Verification Checklist

Manual tester should verify and check off:

**Students & Messaging:**
- [ ] Can view list of enrolled students
- [ ] Can filter students by course
- [ ] Can click Message button on student row
- [ ] Message drawer opens
- [ ] Can type and send message
- [ ] Student receives message in their inbox
- [ ] Student can reply to message

**Live Classes:**
- [ ] Can create new live class
- [ ] Can schedule class for specific time
- [ ] Can start scheduled class
- [ ] Can join live class session
- [ ] Live class interface loads

**Roll Call:**
- [ ] Can select class from dropdown
- [ ] Student list appears (10+ students)
- [ ] Can mark individual students (Present/Absent/Late/Excused)
- [ ] "Mark All Present" button works
- [ ] Changes save successfully
- [ ] Can export attendance to CSV
- [ ] Can export attendance to PDF

**Breakaway Groups:**
- [ ] Can access groups feature
- [ ] Can create new group
- [ ] Can name group
- [ ] Can assign students to group
- [ ] Can create multiple groups (Group A, B, C)
- [ ] Can edit group membership
- [ ] Can delete groups
- [ ] Students see their group assignment

---

## Next Steps

1. **Run this manual test** with real login
2. **Document any issues** found
3. **Take screenshots** of successful flows
4. **Report bugs** if features don't work as expected
5. **Update seed data** if enrollments missing

---

## Contact for Issues

If features don't work:
1. Check browser console for errors
2. Check Vercel deployment logs
3. Check database for missing data
4. Review this guide again
5. Test with different student accounts

**Expected Outcome:** ALL features should work end-to-end in production.
