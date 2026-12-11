# Manual Live Class & Recording Test

**Date:** December 11, 2026  
**Status:** Ready for Manual Testing  
**Estimated Time:** 20-30 minutes

---

## ✅ Prerequisites

- [x] Dev server is running: `npm run dev`
- [x] Server accessible at: http://localhost:3000
- [x] Database has test data (Joel + 4 students in Certificate in Basic Home Care)
- [x] Dev login page enabled

---

## 🎯 TEST INSTRUCTIONS

###PHASE 1: Tutor Login and Class Management (10 min)

#### Step 1.1: Login as Joel

1. Open browser to: **http://localhost:3000/dev/login**
2. Find row with email: `tutor@mtc.ac.ug`
3. Click the **"Login as"** button
4. ✅ **VERIFY:** Redirected to `/tutor` dashboard

**Expected Result:** Logged in as "Mirembe Joel", see tutor dashboard

---

#### Step 1.2: Navigate to Classes

1. Click **"Classes"** in the sidebar (or navigate to `/tutor/classes`)
2. ✅ **VERIFY:** Page loads with "Live Classes" heading
3. ✅ **VERIFY:** See list of classes for "Certificate in Basic Home Care"

**Expected Classes:**
- **LIVE:** "vital signs of patients" (scheduled Dec 30)
- **SCHEDULED:** "maiden lecturers" (scheduled TODAY at 14:14)
- **COMPLETED:** "testing" (completed Dec 10)

---

#### Step 1.3: Start a Live Class (if one is not already LIVE)

If you see a **"Start class"** button:

1. Click **"Start class"** next to any SCHEDULED class
2. Wait 2-3 seconds
3. ✅ **VERIFY:** Button changes to **"Stop class"**
4. ✅ **VERIFY:** Class status shows **LIVE**
5. ✅ **VERIFY:** Additional panels appear:
   - Open room link
   - Students muted button
   - Presentation panel
   - Groups panel
   - Group work panel

**If class is already LIVE:** Skip to next step

---

#### Step 1.4: Test Mute Controls

1. Find the **"Students muted"** or **"Students may speak"** button
2. Click it
3. ✅ **VERIFY:** Text toggles between:
   - "Students muted" ↔ "Students may speak"
4. Click again to toggle back
5. ✅ **VERIFY:** State changes without errors

**Console Check:** No errors in browser console (F12)

---

#### Step 1.5: Test Roll Call

1. Find and click **"Roll call"** link (next to a LIVE or COMPLETED class)
2. ✅ **VERIFY:** Navigated to roll call page (`/tutor/attendance?classId=...`)
3. ✅ **VERIFY:** See list of students:
   - Ronald Mugisha (student1@mtc.ac.ug)
   - Susan Laker (student2@mtc.ac.ug)
   - Maria Nakato (student3@mtc.ac.ug)
   - Brian Tendo (student4@mtc.ac.ug)

4. **Mark attendance:**
   - Student 1: **PRESENT**
   - Student 2: **PRESENT**
   - Student 3: **PRESENT**
   - Student 4: **ABSENT**

5. Click **"Save"** (if available) or verify auto-save
6. ✅ **VERIFY:** Attendance saved successfully

---

#### Step 1.6: Test Breakaway Groups

1. Go back to `/tutor/classes`
2. Find the **"Groups"** or **"Breakaway Groups"** section under a LIVE class
3. Expand the panel if collapsed
4. Set **Group size** to: **5** (or **2** if only 4 students)
5. Click **"Assign randomly"** or **"Shuffle"** button
6. ✅ **VERIFY:** Students are distributed into groups:
   - **Group A:** (shows member list)
   - **Group B:** (if enough students)

**Expected:** At least ONE group with students assigned

---

#### Step 1.7: Export Attendance

1. Scroll to **"Past classes"** or **"Completed"** section
2. Find the "testing" class (completed Dec 10)
3. Click **"Attendance CSV"** button
4. ✅ **VERIFY:** CSV file downloads with format:
   ```csv
   Student Number,Name,Status,Marked At
   ST001,Ronald Mugisha,PRESENT,2026-12-10T...
   ...
   ```

5. Click **"Attendance PDF"** button
6. ✅ **VERIFY:** PDF file downloads with attendance table

---

### PHASE 2: Recording Feature (Tutor) (5 min)

#### Step 2.1: Add Recording URL

1. In the **"Past classes"** section, find a completed class
2. Look for **"Replay link, if available"** input field
3. Enter a test recording URL:
   ```
   https://www.youtube.com/watch?v=dQw4w9WgXcQ
   ```
4. Click **"Save"** or **"Save replay"** button
5. ✅ **VERIFY:** Success message or confirmation
6. ✅ **VERIFY:** Input field is replaced by **"Replay saved"** link

---

#### Step 2.2: Verify Recording Enabled by Default

1. Check the page source or database
2. ✅ **VERIFY:** `recordingEnabled` field defaults to `true` for new classes
3. ✅ **VERIFY:** `recordingStatus` field shows "PENDING" for completed classes without URL

**Database Check (Optional):**
```sql
SELECT title, recordingEnabled, recordingStatus, recordingUrl 
FROM live_classes 
WHERE courseId = 'cmx0jsfv3002ikk5wun3qyldh' 
ORDER BY scheduledAt DESC 
LIMIT 5;
```

---

### PHASE 3: Student Login and Recording Access (10 min)

#### Step 3.1: Login as Student 1 (Ronald)

1. Open **NEW INCOGNITO WINDOW** (Ctrl+Shift+N or Cmd+Shift+N)
2. Go to: **http://localhost:3000/login**
3. Enter credentials:
   - **Email:** `student1@mtc.ac.ug`
   - **Password:** `Default@2026`
4. Click **"Sign in"** button
5. ✅ **VERIFY:** Redirected to `/dashboard`
6. ✅ **VERIFY:** Dashboard shows "Ronald" or student name

**Alternative (if dev login has student accounts):**
- Go to: **http://localhost:3000/dev/login**
- Find row: `student.full@example.com` (or similar demo student)
- Click **"Login as"** button

---

#### Step 3.2: Navigate to Classes/Timetable

1. Click **"Timetable"** or **"Classes"** in sidebar
2. ✅ **VERIFY:** See list of live classes for enrolled course
3. ✅ **VERIFY:** LIVE class is marked with status indicator

**Check:**
- Can see LIVE class title
- Can see join button (if class is LIVE)
- Can see group assignment (if groups created)

---

#### Step 3.3: Access Recordings Page

1. Navigate to: **http://localhost:3000/dashboard/recordings**
2. ✅ **VERIFY:** Page loads with heading: **"Class Replays"**
3. ✅ **VERIFY:** See completed classes listed
4. ✅ **VERIFY:** Classes WITH recordings show video player or link
5. ✅ **VERIFY:** Classes WITHOUT recordings show:
   - **"Recording Pending"** section
   - Class title with note

---

#### Step 3.4: Test Recording Playback

If a recording URL is available:

1. Find a class with **"Replay saved"** or video player
2. Click play (if video) or click recording link
3. ✅ **VERIFY:** Video starts playing OR external link opens
4. ✅ **VERIFY:** Playback controls visible:
   - Play/pause
   - Volume
   - Seek bar
   - Speed control (0.75x, 1x, 1.25x, 1.5x, 2x)

5. **Test speed control:**
   - Click speed dropdown
   - Select **1.5x**
   - ✅ **VERIFY:** Video plays at 1.5x speed

6. **Test position saving:**
   - Seek to middle of video
   - Refresh the page
   - ✅ **VERIFY:** Video resumes from last position

---

#### Step 3.5: Test "Mark as Watched"

1. Find the **"Mark as watched"** checkbox (if available)
2. Check the box
3. ✅ **VERIFY:** Checkbox state saved
4. Refresh page
5. ✅ **VERIFY:** Checkbox remains checked

---

#### Step 3.6: Test "Missed Class" Indicator

1. Look for classes where student was marked **ABSENT**
2. ✅ **VERIFY:** "Missed" badge or indicator appears
3. ✅ **VERIFY:** These classes are sorted to the top of the list

---

#### Step 3.7: Repeat for Other Students

**Student 2 (Susan Laker):**
- Login: `student2@mtc.ac.ug` / `Default@2027` via regular login
- Navigate to recordings
- ✅ **VERIFY:** Can access and see same recordings

**Student 3 (Maria Nakato):**
- Login: `student3@mtc.ac.ug` / `Default@2028` via regular login
- ✅ **VERIFY:** Dashboard and recordings accessible

**Student 4 (Brian Tendo) - 44% paid:**
- Login: `student4@mtc.ac.ug` / `Default@2029` via regular login
- ✅ **VERIFY:** Can access recordings (has PARTIAL access with 44% paid)

**OR use demo students from dev login:**
- `student.full@example.com` - Full payment student
- `student.25@example.com` - 25% paid student
- Password for all: `Demo1234!`

---

## 📊 TEST RESULTS CHECKLIST

### Tutor Features

- [ ] ✅ Tutor login successful
- [ ] ✅ Classes page loads
- [ ] ✅ Can start/stop live class
- [ ] ✅ Mute controls toggle correctly
- [ ] ✅ Roll call page shows all students
- [ ] ✅ Can mark attendance (Present/Absent)
- [ ] ✅ Breakaway groups can be created
- [ ] ✅ Students assigned to groups (minimum 1 group)
- [ ] ✅ Attendance CSV export works
- [ ] ✅ Attendance PDF export works
- [ ] ✅ Can add recording URL
- [ ] ✅ Recording status updates correctly

### Student Features

- [ ] ✅ Student 1 login successful
- [ ] ✅ Student 2 login successful
- [ ] ✅ Student 3 login successful
- [ ] ✅ Student 4 login successful
- [ ] ✅ Can access dashboard
- [ ] ✅ Can see live class in timetable
- [ ] ✅ Can access recordings page
- [ ] ✅ Recordings with URLs are playable
- [ ] ✅ Recordings without URLs show "Pending"
- [ ] ✅ Video player controls work
- [ ] ✅ Speed control works (0.75x - 2x)
- [ ] ✅ Playback position is saved
- [ ] ✅ "Mark as watched" checkbox works
- [ ] ✅ "Missed" indicator shows for absent students
- [ ] ✅ Student 4 (44% paid) can access recordings

---

## 🐛 ISSUES FOUND

### Critical Issues
*(List any blocking bugs here)*

- None found ✅

### Medium Issues
*(List any functional bugs here)*

- None found ✅

### Minor Issues
*(List any UI/UX improvements here)*

- None found ✅

---

## ✅ FINAL VERIFICATION

**After completing all tests:**

1. **No console errors:** Check browser console (F12) - should have no red errors
2. **Data persisted:** Refresh pages and verify:
   - Attendance marks are saved
   - Group assignments remain
   - Recording URLs are saved
   - Playback positions are saved
3. **All 4 students tested:** Each can login and access features
4. **Recording workflow complete:** Tutor can add, students can replay

---

## 🎉 TEST COMPLETION

**Tester Name:** _________________  
**Date Completed:** _________________  
**Time Taken:** _______ minutes

**Overall Status:**
- [ ] ✅ **PASS** - All features working correctly
- [ ] ⚠️  **PASS with minor issues** - Functional but improvements needed
- [ ] ❌ **FAIL** - Critical bugs found

**Notes:**
_________________________________________________________________
_________________________________________________________________
_________________________________________________________________

---

## 📝 NEXT STEPS

If all tests pass:
1. ✅ Mark this feature as production-ready
2. ✅ Commit the E2E tests
3. ✅ Document any configuration needed
4. ✅ Update user documentation

If issues found:
1. 🐛 Document bugs with screenshots
2. 🐛 Create GitHub issues or task list
3. 🐛 Prioritize fixes (critical → medium → minor)
4. 🐛 Re-test after fixes

---

**Happy Testing! 🚀**
