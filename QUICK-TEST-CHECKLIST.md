# Quick Test Checklist - 15 Minute Verification
**For:** Live Class System (Tutor & Student)

---

## Before You Start

✅ Server running: http://localhost:3000  
✅ Have these credentials ready:
- Tutor: `tutor@mtc.ac.ug` / `Joelm@2026`
- Student: `student1@mtc.ac.ug` / `Default@2026`

---

## Test Sequence (15 minutes)

### Part 1: Create Class (2 min) - As Joel

1. Login as tutor@mtc.ac.ug
2. Go to `/tutor/classes`
3. Click "+ New class"
4. Fill in:
   - Course: Certificate in Basic Home Care
   - Title: "Test Class"
   - Date/Time: Now + 2 minutes
   - Duration: 60
   - Join URL: https://meet.google.com/test
5. Click "Schedule class"

**✅ Pass if:** Class appears in Upcoming section

---

### Part 2: Start Class & Groups (3 min) - As Joel

6. Click "Start class" button
7. Wait for status to change to LIVE
8. Expand "Groups" panel
9. Set group size to 5
10. Click "Random assignment" or "Shuffle"

**✅ Pass if:** 
- Status shows LIVE
- Groups are created with students

---

### Part 3: Roll Call (2 min) - As Joel

11. Click "Roll call" button
12. Mark 3 students as Present
13. Mark 1 student as Absent
14. Save or confirm changes

**✅ Pass if:** Attendance is saved

---

### Part 4: Mute Controls (1 min) - As Joel

15. Find "Students muted" button
16. Click to toggle
17. Verify text changes to "Students may speak"
18. Click again to toggle back

**✅ Pass if:** Button toggles correctly

---

### Part 5: Student View (3 min) - As Student

19. Open incognito/private window
20. Login as student1@mtc.ac.ug
21. Go to Classes or Dashboard
22. Find the LIVE class
23. Click "Join" or "Open room"
24. Check if group assignment is visible

**✅ Pass if:** 
- Student sees LIVE class
- Can view group assignment

---

### Part 6: Exports (2 min) - As Joel

25. Return to Joel's browser
26. Click "Stop class"
27. Find class in "Past classes"
28. Click "Attendance CSV"
29. Click "Attendance PDF"

**✅ Pass if:** Both files download

---

### Part 7: Recording (2 min) - As Joel

30. Enter a recording URL (any URL)
31. Click "Save replay"

**✅ Pass if:** Replay link is saved

---

## Quick Pass/Fail Summary

| Test | Status | Notes |
|------|--------|-------|
| Create class | ⬜ | |
| Start class | ⬜ | |
| Create groups | ⬜ | |
| Roll call | ⬜ | |
| Mute toggle | ⬜ | |
| Student join | ⬜ | |
| Export CSV | ⬜ | |
| Export PDF | ⬜ | |
| Recording link | ⬜ | |

---

## If Any Test Fails

1. Check browser console (F12)
2. Note the error message
3. Take a screenshot
4. Report using bug template

---

## Overall Result

**All 9 tests passed:** ✅ System works!  
**1-3 tests failed:** ⚠️ Minor issues, investigate  
**4+ tests failed:** ❌ Major issues, do not deploy

---

**Time:** 15 minutes  
**Confidence:** High if all tests pass
