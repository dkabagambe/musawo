# Tutor Live Teaching Features - Test Guide

## ✅ Features Available to Test

Based on the codebase analysis, the tutor has the following live teaching features:

### 1. **Live Classes** 
   - Create/schedule live classes
   - Start and stop classes
   - Set platform (Meet, Zoom, BigBlueButton, Jitsi)
   - Add meeting links

### 2. **Roll Call / Attendance** ✅
   - Mark attendance at start and end of class
   - See who's online/in class (presence tracking)
   - See students waiting to join
   - See raised hands
   - Export attendance (CSV/PDF)
   - Self check-in option

### 3. **Breakaway Groups** ✅
   - Create groups randomly (choose size 2-10)
   - Create groups manually (pick by name, drag & drop)
   - Assign Meet links per group
   - Rename groups
   - Move students between groups
   - Group discussion threads
   - Reshuffle groups

### 4. **Group Work Submissions** ✅
   - View submissions from breakaway groups
   - Grade group work (0-100)
   - Set individual marks per member (optional adjustments)
   - Add notes to individual grades

### 5. **Presentation Panel** (mentioned in code)
   - Share presentations during class

### 6. **Student Controls**
   - Toggle "students may speak" / "students muted"
   - Manage who can present

---

## 📋 Step-by-Step Test Instructions

### Setup:
You have:
- **Tutor:** tutor@mtc.ac.ug (Joelm@2026)
- **Students:** 
  - student1@mtc.ac.ug (Default@2026)
  - student2@mtc.ac.ug (Default@2027)
  - student3@mtc.ac.ug (Default@2028)
  - student4@mtc.ac.ug (Default@2029)

---

## Test Scenario: "Live Teaching Session with Breakaway Groups"

### Step 1: Tutor - Create a Live Class

1. **Login as tutor:**
   - Go to: http://localhost:3000/login
   - Email: `tutor@mtc.ac.ug`
   - Password: `Joelm@2026`

2. **Navigate to Live Classes:**
   - Go to: http://localhost:3000/tutor/classes
   - Or click "Classes" in the tutor menu

3. **Create a new class:**
   - Click "+ New class"
   - Select a course
   - Title: "Test Live Session - Breakaway Groups"
   - Date & Time: Set to current date/time (or just past, so it's "upcoming")
   - Duration: 60 minutes
   - Platform: "Meet, Zoom or another link"
   - Join URL: `https://meet.google.com/test-session` (or any URL)
   - Check "Allow self check-in"
   - Click "Schedule class"

4. **Start the class:**
   - Find the class in "Upcoming" section
   - Click "Start class" button
   - Status should change to **LIVE**

---

### Step 2: Students - Join the Class

**Open 4 separate browser windows/tabs (or use incognito for each):**

#### Student 1:
1. Go to: http://localhost:3000/login
2. Login: `student1@mtc.ac.ug` / `Default@2026`
3. Navigate to their dashboard
4. Find and join the live class

#### Repeat for Students 2, 3, and 4:
- student2@mtc.ac.ug / Default@2027
- student3@mtc.ac.ug / Default@2028
- student4@mtc.ac.ug / Default@2029

**Note:** Keep all 5 windows open (1 tutor + 4 students)

---

### Step 3: Tutor - Roll Call

1. **Go back to tutor window**
2. **Click "Roll call" button** on the live class
   - URL: http://localhost:3000/tutor/attendance?classId=[CLASS_ID]

3. **Mark attendance:**
   - You should see all 4 students listed
   - For each student, set "Start Mark" to either:
     - PRESENT
     - ABSENT  
     - LATE
     - EXCUSED
   - Add optional comments
   - Click "Save start marks"

4. **Check presence tracking:**
   - Look for "Online" and "In Class" counters
   - Should show which students are currently connected

---

### Step 4: Tutor - Create Breakaway Groups

1. **Go back to the class page:** http://localhost:3000/tutor/classes

2. **Find the "Breakaway Groups" section** (expandable panel below the live class)

3. **Test Random Assignment:**
   - Click "Breakaway Groups" to expand
   - Select group size: **2**
   - Click "Assign randomly"
   - Should create 2 groups with 2 students each

4. **View groups:**
   - Should see "Group A" and "Group B" (or similar names)
   - Each with 2 students

5. **Test Manual Assignment (Optional):**
   - Click "Pick by name" tab
   - You'll see unassigned students
   - Drag and drop students into groups
   - Or click "Add group" to create more groups
   - Click "Save groups" when done

6. **Customize groups:**
   - Click the pencil icon to rename a group
   - Click "+ Add Meet room link" to add a group-specific meeting URL
   - Example: `https://meet.google.com/group-a-room`

7. **Test moving students:**
   - Click the ↔ icon next to a student's name
   - Then click another group to move them there

8. **Test group thread:**
   - Click "Group thread" link
   - Opens a discussion forum for that specific group

---

### Step 5: Students - View Their Groups

**In each student window:**
1. Navigate to the student's class page or dashboard
2. Students should see which group they're assigned to
3. They should see the group Meet link (if you added one)
4. They can access the group discussion thread

---

### Step 6: Group Work Submission (If Applicable)

If your class has group work enabled:

1. **Students submit group work** (from their group interface)

2. **Tutor grades submissions:**
   - In the class page, expand "Group Work Submissions"
   - You'll see all submitted work
   - Enter a "Group mark" (0-100)
   - Optionally, click "Set individual mark adjustments"
     - Set different marks for individual students
     - Add notes
   - Click "Save mark"

---

### Step 7: Tutor - Control Student Permissions

1. **Back on the live class page** (http://localhost:3000/tutor/classes)

2. **Toggle speaking permissions:**
   - Click "Students muted" or "Students may speak"
   - This controls whether students can unmute themselves

3. **Manage raised hands:**
   - Go to Roll call page
   - See list of students with raised hands
   - Can admit/dismiss them

---

### Step 8: End of Class - Final Roll Call

1. **Go back to Roll call:** http://localhost:3000/tutor/attendance?classId=[CLASS_ID]

2. **Mark end attendance:**
   - Change roll call point to "End"
   - Mark each student's "End Mark"
   - Save end marks

3. **Stop the class:**
   - Go back to: http://localhost:3000/tutor/classes
   - Click "Stop class"
   - Class moves to "Past classes"

---

### Step 9: Export Attendance

1. **In Past classes section:**
   - Find your completed class
   - Click "Attendance CSV" to download CSV
   - Click "Attendance PDF" to download PDF

2. **Verify export contains:**
   - Student names
   - Start marks
   - End marks
   - Comments

---

## ✅ What to Verify

### Authentication & Access:
- [ ] Tutor can log in
- [ ] All 4 students can log in simultaneously
- [ ] Each sees appropriate role-based interface

### Live Class Creation:
- [ ] Tutor can create a class
- [ ] Class appears in "Upcoming" section
- [ ] "Start class" button works
- [ ] Class status changes to "LIVE"

### Roll Call / Attendance:
- [ ] Roll call page loads
- [ ] All enrolled students appear
- [ ] Can mark PRESENT/ABSENT/LATE/EXCUSED
- [ ] Can save start marks
- [ ] Can save end marks
- [ ] Can add comments
- [ ] Presence indicators work (online/in class)

### Breakaway Groups:
- [ ] Can create groups randomly
- [ ] Can choose group size
- [ ] Can reshuffle groups
- [ ] Can create groups manually (pick by name)
- [ ] Can drag and drop students
- [ ] Can rename groups
- [ ] Can add Meet links per group
- [ ] Can move students between groups
- [ ] Can remove students from groups
- [ ] Group thread links work

### Group Work:
- [ ] Can view group submissions
- [ ] Can set group marks
- [ ] Can set individual marks per student
- [ ] Can add notes
- [ ] Marks save correctly

### Student Controls:
- [ ] Can toggle "students may speak"
- [ ] Can see raised hands
- [ ] Can manage waiting room

### Exports:
- [ ] Can export attendance as CSV
- [ ] Can export attendance as PDF
- [ ] Exports contain correct data

### End Class:
- [ ] "Stop class" button works
- [ ] Class moves to "Past classes"
- [ ] Can add replay link to past classes

---

## 🚦 Expected Results

### ✅ Success Criteria:
1. All 5 users (1 tutor + 4 students) can be logged in concurrently
2. Tutor can create and start a live class
3. Roll call works for all students
4. Breakaway groups can be created (random or manual)
5. Students are properly assigned to groups
6. Group controls work (rename, move, links)
7. Attendance can be exported
8. Class can be stopped cleanly

### ⚠️ Known Limitations:
- **BigBlueButton & Jitsi:** Require IT configuration
- **External video platforms:** Meet/Zoom links open externally (not embedded)
- **Real-time presence:** Requires students to be actively on the platform
- **Self check-in:** Students must check in within the allowed time window

---

## 📝 Quick Test URLs

Assuming your class ID is `[CLASS_ID]`, replace with actual ID:

| Feature | URL |
|---|---|
| Tutor Classes | http://localhost:3000/tutor/classes |
| Roll Call | http://localhost:3000/tutor/attendance?classId=[CLASS_ID] |
| Students List | http://localhost:3000/tutor/students |
| Forum/Discussions | http://localhost:3000/tutor/forum |
| Announcements | http://localhost:3000/tutor/announcements |

---

## 🎯 Summary

The tutor **CAN**:
- ✅ Go live (start a class)
- ✅ Do roll call (mark attendance)
- ✅ Create breakaway groups (random or manual)
- ✅ Assign students to groups
- ✅ Set group meeting links
- ✅ Grade group work
- ✅ Export attendance
- ✅ Control student permissions
- ✅ Manage multiple students concurrently

All the features you asked about are **implemented and ready to test**!

---

## 🐛 Troubleshooting

### Students don't appear in roll call:
- Ensure students are enrolled in the course
- Check that the class is associated with a course the students are in

### Can't create groups:
- Ensure the class is LIVE or SCHEDULED
- Verify students are enrolled in the course

### Presence not updating:
- Requires real-time connection (WebSocket or polling)
- Students must be actively on the platform

### Exports not working:
- Check server logs for errors
- Ensure Prisma can query attendance records

---

**Ready to test!** Open 5 browser windows and follow the steps above. 🚀
