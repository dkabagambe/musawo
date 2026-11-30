# Deploy Seed Data and Test Live Functionality

## 🔴 CRITICAL: Run This to Fix Production Issues

### Issues Found in Live Test:
1. ❌ **Roll call shows 0 students** - No enrollments exist
2. ❌ **Students have 0 courses** - Not enrolled
3. ⚠️ **Can't test messaging** - No enrolled students to message

### What Was Fixed:
✅ Updated seed script to create:
- **8 student enrollments** (each student in 2 courses)
- **2 scheduled live classes** (ready to start)
- **Proper enrollment status** (ACTIVE, PARTIALLY_PAID, COMPLETED)

---

## Deployment Steps

### 1. Prepare Environment Variables

Create password JSON file (temporarily):
```bash
cat > /tmp/passwords.json << 'EOF'
{
  "director@mtc.ac.ug": "Director@2026",
  "principal@mtc.ac.ug": "Principal@2026",
  "admin@mtc.ac.ug": "Admin@2026",
  "itadmin@mtc.ac.ug": "Makeit@2026",
  "tutor@mtc.ac.ug": "Joelm@2026",
  "tutor1@mtc.ac.ug": "Tutor@2026",
  "student1@mtc.ac.ug": "Default@2026",
  "student2@mtc.ac.ug": "Default@2027",
  "student3@mtc.ac.ug": "Default@2028",
  "student4@mtc.ac.ug": "Default@2029"
}
EOF

export PRESENTATION_PASSWORD=$(cat /tmp/passwords.json | tr -d '\n')
export CONFIRM_PRESENTATION_RESET=yes
```

### 2. Run Seed Script

```bash
npm run seed:presentation
```

**Expected Output:**
```
[1/3] Validating passwords...
     ✓ All passwords provided

[2/3] Setting up presentation accounts...
     ✓ director@mtc.ac.ug (DIRECTOR)
     ✓ principal@mtc.ac.ug (PRINCIPAL)
     ✓ admin@mtc.ac.ug (ADMIN)
     ✓ itadmin@mtc.ac.ug (SYSTEM_IT)
     ✓ tutor@mtc.ac.ug (INSTRUCTOR)
     ✓ tutor1@mtc.ac.ug (INSTRUCTOR)
     ✓ student1@mtc.ac.ug (STUDENT)
     ✓ student2@mtc.ac.ug (STUDENT)
     ✓ student3@mtc.ac.ug (STUDENT)
     ✓ student4@mtc.ac.ug (STUDENT)

     Creating 8 courses...
     ✓ MHC - Medical/Nursing Home Care
     ✓ BHC - Business Healthcare Coordination
     ✓ BCS - Business Customer Service
     ✓ MHA - Medical Health Administration
     ✓ COP - Community Outreach Programs
     ✓ BLS - Basic Life Support
     ✓ ALS - Advanced Life Support
     ✓ AFA - Administrative Financial Accounting

[3/3] Creating student enrollments...
     ✓ Enrolled Ronald Mugisha in Medical/Nursing Home Care (ACTIVE)
     ✓ Enrolled Ronald Mugisha in Basic Life Support (ACTIVE)
     ✓ Enrolled Susan Laker in Business Healthcare Coordination (PARTIALLY_PAID)
     ✓ Enrolled Susan Laker in Business Customer Service (PARTIALLY_PAID)
     ✓ Enrolled Maria Nakato in Medical Health Administration (ACTIVE)
     ✓ Enrolled Maria Nakato in Advanced Life Support (ACTIVE)
     ✓ Enrolled Brian Tendo in Community Outreach Programs (COMPLETED)
     ✓ Enrolled Brian Tendo in Administrative Financial Accounting (COMPLETED)

[3/3] Creating scheduled live classes...
     ✓ Created class: Introduction to Home Care Basics (tomorrow 10am)
     ✓ Created class: CPR and First Aid Practical (next week 2pm)

✓ Presentation seed complete!
```

### 3. Clean Up

```bash
rm /tmp/passwords.json
unset PRESENTATION_PASSWORD
unset CONFIRM_PRESENTATION_RESET
```

---

## Verification - Manual Testing

### Test 1: Tutor Can See Enrolled Students

1. **Login as Tutor**
   - URL: https://www.mtc.ac.ug/login
   - Email: `tutor@mtc.ac.ug`
   - Password: `Joelm@2026`

2. **Go to Students Page**
   - Should see **11 students**
   - Filter by course (should work)
   - Each student has "Message" button

3. **✅ PASS if:** Students visible, filters work, message buttons present

---

### Test 2: Send Message to Student

1. **On Students page** (as tutor)
2. **Click "Message" button** next to Ronald Mugisha
3. **Message drawer should open**
4. **Type:** "Hello Ronald, test message from tutor"
5. **Click Send**
6. **✅ PASS if:** Message sends, confirmation shows

---

### Test 3: Student Receives Message

1. **Open INCOGNITO window**
2. **Login as Student**
   - URL: https://www.mtc.ac.ug/login
   - Email: `student1@mtc.ac.ug`
   - Password: `Default@2026`

3. **Go to Messages tab**
4. **Should see** unread message from Joel Mirembe
5. **✅ PASS if:** Message received, can read it, can reply

---

### Test 4: Student Can See Enrolled Courses

1. **As Student** (Ronald)
2. **Go to My Courses**
3. **Should see:**
   - Medical/Nursing Home Care (MHC)
   - Basic Life Support (BLS)

4. **✅ PASS if:** 2 courses visible, can click into them

---

### Test 5: Roll Call Shows Students

1. **As Tutor**
2. **Go to Attendance tab**
3. **Select class:** "Introduction to Home Care Basics"
4. **Should see:** Ronald Mugisha (enrolled in MHC)
5. **Can mark:** Present/Absent/Late/Excused
6. **Click:** "Mark All Present"
7. **Save attendance**

8. **✅ PASS if:** 
   - Students appear in roll call (at least Ronald)
   - Can mark attendance
   - Save works

---

### Test 6: Start Live Class

1. **As Tutor**
2. **Go to My Classes**
3. **Should see:** 2 scheduled classes
   - Introduction to Home Care Basics (tomorrow)
   - CPR and First Aid Practical (next week)

4. **Click:** "Start Now" on first class
5. **Should:** Enter live class interface
6. **✅ PASS if:** Can start class, interface loads

---

### Test 7: Create Breakaway Groups

1. **In live class** (after starting)
2. **Look for:** Groups or Breakout Rooms section
3. **Click:** Create Group
4. **Create:**
   - Group A: Ronald, Susan
   - Group B: Maria, Brian

5. **✅ PASS if:** Can create groups, assign students

---

## Expected Results After Seed

### Database State:

**Users:** 10
- 1 Director
- 1 Principal  
- 1 Admin
- 1 IT Admin
- 2 Instructors (Tutors)
- 4 Students

**Courses:** 8
- All PUBLISHED status
- Assigned to tutor Joel

**Enrollments:** 8
- Ronald: 2 courses (ACTIVE)
- Susan: 2 courses (PARTIALLY_PAID)
- Maria: 2 courses (ACTIVE)
- Brian: 2 courses (COMPLETED)

**Live Classes:** 2
- MHC class (tomorrow)
- BLS class (next week)
- Both assigned to Joel
- Both SCHEDULED status

---

## Troubleshooting

### Issue: Roll call still shows 0 students

**Check:**
```sql
SELECT u.name, c.title, e.status
FROM enrolments e
JOIN users u ON e.user_id = u.id
JOIN courses c ON e.course_id = c.id
WHERE u.role = 'STUDENT';
```

**Should return 8 rows**

**Fix:** Re-run seed script

---

### Issue: Students don't see courses

**Check student login:**
1. Login as student1@mtc.ac.ug
2. Go to /dashboard/courses
3. Should see 2 courses

**Fix:** Verify enrollment in database, re-run seed

---

### Issue: Message button doesn't work

**Check:**
1. Click message button
2. Check browser console for errors
3. Verify message drawer opens

**Possible causes:**
- JavaScript error
- API endpoint issue
- Student not enrolled (can only message enrolled students)

---

## Automated Test

Run the multi-user concurrent test:

```bash
export PRESENTATION_PASSWORD='{"tutor@mtc.ac.ug":"Joelm@2026","student1@mtc.ac.ug":"Default@2026","student2@mtc.ac.ug":"Default@2027","student3@mtc.ac.ug":"Default@2028","student4@mtc.ac.ug":"Default@2029"}'

export E2E_BASE_URL="https://www.mtc.ac.ug"

npx playwright test e2e/live-multi-user-concurrent-test.spec.ts --reporter=list
```

**Expected:** All checks pass, enrollments visible

---

## Success Criteria

✅ Tutor sees 11 students  
✅ Each student has 2 courses  
✅ Roll call shows enrolled students (not 0)  
✅ Can send message to student  
✅ Student receives message  
✅ 2 live classes scheduled  
✅ Can start live class  
✅ Can do roll call with students  
✅ Can mark all present  
✅ Can create breakaway groups  

**When all pass:** System is 100% functional for live use! 🎉

---

## Notes

- **Seed is idempotent:** Can run multiple times safely
- **Students 5-10:** Not created (reserved for future demo)
- **Passwords:** Individual per account, never commit to git
- **Production:** This seed is for demo/staging only

---

## Support

If issues persist:
1. Check database directly with SQL
2. Review browser console for errors
3. Check Vercel function logs
4. Verify seed script completed successfully
5. Test manually step by step

**Expected timeline:** 10-15 minutes to seed + test
