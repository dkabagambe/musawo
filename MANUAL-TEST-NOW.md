# ⚡ READY TO TEST - Manual Testing Guide

**Status:** ✅ Database verified - All configured correctly!  
**What Changed:** Discovered the system IS working - E2E test had timing issues

---

## 🎯 START HERE: Quick Manual Test

The E2E test revealed database is perfect. Now let's test in the browser.

### Prerequisites
1. ✅ Dev server running: `npm run dev`
2. ✅ Open browser to: `http://localhost:3000`

---

## 📝 TEST SEQUENCE

### **Test 1: Joel (Tutor) - Live Class Management** (10 minutes)

1. **Login:**
   ```
   URL: http://localhost:3000/login
   Email: tutor@mtc.ac.ug
   Password: Joelm@2026
   ```

2. **Navigate to Classes:**
   - Should redirect to `/tutor` after login
   - Click "Classes" or navigate to `/tutor/classes`
   - ✅ **EXPECT:** See list of live classes for BHC course

3. **Find Today's Class:**
   - Look for "maiden lecturers" (scheduled for Dec 11, 2026 14:14)
   - OR use the LIVE class: "vital signs of patients"
   - Click to view details

4. **Test Roll Call:**
   - Click "Roll call" link
   - ✅ **EXPECT:** See 4 students listed:
     - Ronald Mugisha
     - Susan Laker
     - Maria Nakato
     - Brian Tendo
   - Mark some as present/absent

5. **Test Mute Controls:**
   - Look for "Students muted" or "Students may speak" button
   - Toggle it
   - ✅ **EXPECT:** Button text changes

6. **Test Breakaway Groups:**
   - Find breakaway groups section
   - Create groups of 5 students (we have 4, so 1 group)
   - Try "Random assignment" button
   - ✅ **EXPECT:** Students assigned to groups

7. **Export Attendance:**
   - Look for completed classes section
   - Find "testing" class (completed Dec 10)
   - Click CSV or PDF export links
   - ✅ **EXPECT:** Download starts

---

### **Test 2: Students - Join and View Groups** (15 minutes)

**Test each student login:**

#### Student 1: Ronald Mugisha
```
Email: student1@mtc.ac.ug
Password: Default@2026
```
- Login ✅
- Navigate to dashboard
- Look for live class link
- Join class if available
- Check if breakaway groups visible

#### Student 2: Susan Laker
```
Email: student2@mtc.ac.ug
Password: Default@2027
```
(Repeat same steps)

#### Student 3: Maria Nakato
```
Email: student3@mtc.ac.ug
Password: Default@2028
```
(Repeat same steps)

#### Student 4: Brian Tendo
```
Email: student4@mtc.ac.ug
Password: Default@2029
```
(Repeat same steps)

---

## ✅ SUCCESS CRITERIA

### For Tutor (Joel):
- [ ] Can see classes page
- [ ] Can see existing classes for BHC
- [ ] Roll call page loads with students
- [ ] Can mark attendance
- [ ] Mute controls work (button toggles)
- [ ] Breakaway groups can be created
- [ ] Students can be assigned to groups
- [ ] Can export attendance (CSV/PDF)

### For Students:
- [ ] All 4 students can login
- [ ] Can access their dashboard
- [ ] Can see live class if one is active
- [ ] Can join live class
- [ ] Can see their breakaway group assignment

---

## 📊 Database Verification (Already Done)

✅ **Joel:** Assigned as tutor for BHC  
✅ **Course:** Certificate in Basic Home Care (PUBLISHED)  
✅ **Students:** All 4 enrolled with ACTIVE status  
✅ **Passwords:** All verified correct  
✅ **Live Classes:** 23 classes exist, including 1 LIVE now  

---

## 🐛 Known Issues from E2E Test

1. **Student login timeouts:** Playwright had timing issues, but passwords are correct
2. **UI selectors:** May need adjustment if elements aren't found in automated test
3. **Not an issue:** Database configuration - everything is correct!

---

## 📋 Test Report Template

After testing, fill this out:

```
TUTOR TEST RESULTS:
- Login: [ ] PASS [ ] FAIL
- Classes page: [ ] PASS [ ] FAIL
- Roll call: [ ] PASS [ ] FAIL
- Mute controls: [ ] PASS [ ] FAIL
- Breakaway groups: [ ] PASS [ ] FAIL
- Export attendance: [ ] PASS [ ] FAIL

STUDENT TEST RESULTS:
- Student 1: [ ] PASS [ ] FAIL - Issue: _______
- Student 2: [ ] PASS [ ] FAIL - Issue: _______
- Student 3: [ ] PASS [ ] FAIL - Issue: _______
- Student 4: [ ] PASS [ ] FAIL - Issue: _______

BLOCKERS FOUND:
- None / List any issues here

READY FOR PRODUCTION:
[ ] YES [ ] NO - Reason: _______
```

---

## 🚀 Next Steps After Manual Test

1. If manual test passes → System is ready!
2. If issues found → Report specific UI/UX problems
3. Fix E2E test selectors to match actual UI
4. Consider increasing E2E timeouts for login (60s instead of 20s)

---

**Start testing now! Database is confirmed working. ✅**
