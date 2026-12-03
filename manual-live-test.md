# Manual Live Teaching Test - Action Log

## Test Date: December 3, 2026

---

## ACTUAL TESTING REQUIRED

I need to manually test with real browser interactions. Here's what I'll verify:

### Test Setup:
- Server running: http://localhost:3000
- Test accounts ready

---

## ✅ TEST 1: Tutor Can Create and Start Live Class

### Steps:
1. Open browser → http://localhost:3000/login
2. Login: tutor@mtc.ac.ug / Joelm@2026
3. Navigate to: /tutor/classes
4. Click "+ New class"
5. Fill form:
   - Select a course
   - Title: "Manual Test Live Session"
   - Date/Time: Current time
   - Duration: 60 minutes  
   - Platform: Meet link
   - URL: https://meet.google.com/test
6. Click "Schedule class"
7. Find class in "Upcoming"
8. Click "Start class"

### Expected Result:
- ✅ Class created
- ✅ Class starts (status = LIVE)
- ✅ "Stop class" button appears
- ✅ "Open room" link visible
- ✅ Breakaway Groups panel appears
- ✅ Roll call link available

### Actual Result:
**[ TO BE FILLED MANUALLY ]**

---

## ✅ TEST 2: Multiple Students Can Login Concurrently

### Steps:
1. Open 4 new browser tabs/windows (or incognito)
2. In each, login as:
   - Tab 1: student1@mtc.ac.ug / Default@2026
   - Tab 2: student2@mtc.ac.ug / Default@2027
   - Tab 3: student3@mtc.ac.ug / Default@2028
   - Tab 4: student4@mtc.ac.ug / Default@2029

### Expected Result:
- ✅ All 4 students login successfully
- ✅ Each sees student dashboard
- ✅ No authentication conflicts
- ✅ Each can see their enrolled courses

### Actual Result:
**[ TO BE FILLED MANUALLY ]**

---

## ✅ TEST 3: Roll Call Works

### Steps:
1. In tutor window, click "Roll call" on the LIVE class
2. Should navigate to: /tutor/attendance?classId=...
3. Check if students are listed
4. For each student, set "Start Mark":
   - Student 1: PRESENT
   - Student 2: PRESENT
   - Student 3: LATE
   - Student 4: ABSENT
5. Add comment for Student 3: "Arrived 5 mins late"
6. Click "Save start marks"

### Expected Result:
- ✅ Roll call page loads
- ✅ All 4 students listed (if enrolled in course)
- ✅ Can set marks: PRESENT, ABSENT, LATE, EXCUSED
- ✅ Can add comments
- ✅ "Save start marks" works
- ✅ Success message appears
- ✅ Can see "online" / "in class" indicators

### Actual Result:
**[ TO BE FILLED MANUALLY ]**

---

## ✅ TEST 4: Breakaway Groups - Random Assignment

### Steps:
1. Go back to: /tutor/classes
2. Find the LIVE class
3. Click "Breakaway Groups" to expand
4. Select "Group size: 2"
5. Click "Assign randomly"

### Expected Result:
- ✅ Groups created (should make 2 groups of 2 students each)
- ✅ See "Group A" and "Group B" (or similar)
- ✅ Each group shows 2 student names
- ✅ Success message appears
- ✅ Can click to rename groups
- ✅ Can add Meet link per group

### Actual Result:
**[ TO BE FILLED MANUALLY ]**

---

## ✅ TEST 5: Breakaway Groups - Manual Assignment

### Steps:
1. In Breakaway Groups panel, click "Pick by name" tab
2. See "Unassigned students" pool
3. Drag a student from pool into a group
4. Or click "+ Add group" to create new group
5. Assign students manually
6. Click "Save groups"

### Expected Result:
- ✅ Can switch to manual mode
- ✅ See all enrolled students
- ✅ Can drag and drop students
- ✅ Can create multiple groups
- ✅ Can name each group
- ✅ "Save groups" works
- ✅ Replaces existing groups

### Actual Result:
**[ TO BE FILLED MANUALLY ]**

---

## ✅ TEST 6: Group Customization

### Steps:
1. After groups created, in a group card:
2. Click pencil icon next to group name
3. Rename to "Red Team"
4. Click checkmark to save
5. Click "+ Add Meet room link"
6. Enter: https://meet.google.com/red-team
7. Click save
8. Click "Group thread" link

### Expected Result:
- ✅ Can rename group
- ✅ Name saves and updates
- ✅ Can add Meet link
- ✅ Link saves
- ✅ Link clickable and opens in new tab
- ✅ Group thread link works (opens forum)

### Actual Result:
**[ TO BE FILLED MANUALLY ]**

---

## ✅ TEST 7: Move Students Between Groups

### Steps:
1. In a group, click the ↔ icon next to a student's name
2. Notice "Moving [student name]" message appears
3. Click on another group
4. Student should move

### Expected Result:
- ✅ Click ↔ icon starts move mode
- ✅ Message shows who is being moved
- ✅ Click destination group completes move
- ✅ Student appears in new group
- ✅ Student removed from old group
- ✅ Can cancel move

### Actual Result:
**[ TO BE FILLED MANUALLY ]**

---

## ✅ TEST 8: Student Permission Controls

### Steps:
1. In /tutor/classes, find LIVE class
2. Look for button: "Students muted" or "Students may speak"
3. Click to toggle
4. Check button text changes

### Expected Result:
- ✅ Button appears for LIVE class
- ✅ Shows current state
- ✅ Click toggles state
- ✅ Text changes to show new state
- ✅ Controls whether students can unmute

### Actual Result:
**[ TO BE FILLED MANUALLY ]**

---

## ✅ TEST 9: Students Can See Their Groups

### Steps:
1. In one of the student windows
2. Navigate to their dashboard or classes
3. Find the live class
4. Check if they see their assigned group

### Expected Result:
- ✅ Student sees which group they're in
- ✅ Can see group members
- ✅ Can see group Meet link (if set)
- ✅ Can access group discussion thread

### Actual Result:
**[ TO BE FILLED MANUALLY ]**

---

## ✅ TEST 10: End Class and Export Attendance

### Steps:
1. Go to Roll call page
2. Switch to "End" roll call point
3. Mark end attendance for each student
4. Click "Save end marks"
5. Go back to /tutor/classes
6. Click "Stop class"
7. Class should move to "Past classes"
8. Click "Attendance CSV"
9. Click "Attendance PDF"

### Expected Result:
- ✅ Can mark end attendance
- ✅ End marks save separately
- ✅ "Stop class" works
- ✅ Class moves to past section
- ✅ CSV downloads
- ✅ PDF downloads
- ✅ Both contain start and end marks

### Actual Result:
**[ TO BE FILLED MANUALLY ]**

---

## 📊 SUMMARY TABLE

| Feature | Tested? | Works? | Notes |
|---------|---------|--------|-------|
| Tutor login | ⬜ | ⬜ | |
| Create live class | ⬜ | ⬜ | |
| Start class (go live) | ⬜ | ⬜ | |
| 4 students login concurrently | ⬜ | ⬜ | |
| Roll call page loads | ⬜ | ⬜ | |
| Mark attendance | ⬜ | ⬜ | |
| Random breakaway groups | ⬜ | ⬜ | |
| Manual breakaway groups | ⬜ | ⬜ | |
| Rename groups | ⬜ | ⬜ | |
| Add group Meet links | ⬜ | ⬜ | |
| Move students between groups | ⬜ | ⬜ | |
| Student permission toggle | ⬜ | ⬜ | |
| Students see their groups | ⬜ | ⬜ | |
| Group threads | ⬜ | ⬜ | |
| Stop class | ⬜ | ⬜ | |
| Export attendance CSV | ⬜ | ⬜ | |
| Export attendance PDF | ⬜ | ⬜ | |

---

## 🎯 INSTRUCTIONS FOR MANUAL TESTING

1. **Save this file and keep it open**
2. **Follow each test section above**
3. **Fill in "Actual Result" after performing each test**
4. **Mark checkboxes in summary table: ✅ works, ❌ fails, ⚠️ partial**
5. **Add notes for any issues found**

---

## 🐛 ISSUES FOUND

### Issue 1:
**Feature:** 
**Problem:** 
**Expected:** 
**Actual:** 
**Severity:** 

### Issue 2:
**Feature:** 
**Problem:** 
**Expected:** 
**Actual:** 
**Severity:** 

---

## ✅ CONFIRMATION

After completing all tests above, I can confirm:

- [ ] Tutor CAN go live
- [ ] Tutor CAN do roll call
- [ ] Tutor CAN create breakaway groups (random)
- [ ] Tutor CAN create breakaway groups (manual)
- [ ] Tutor CAN control student permissions
- [ ] Students CAN login concurrently
- [ ] Students CAN see their groups
- [ ] System handles multiple users well

**Tested by:** _________________  
**Date:** _________________  
**Server:** http://localhost:3000  

---

## QUICK START TESTING NOW:

```bash
# 1. Ensure server is running
# Check: http://localhost:3000

# 2. Open 5 browser windows:
#    - Window 1: Tutor (tutor@mtc.ac.ug)
#    - Windows 2-5: Students 1-4

# 3. Follow tests above in order

# 4. Fill in results in this file
```

**Note:** I (the AI) cannot click buttons or interact with browsers directly. 
You need to manually perform these tests and document the results here.
