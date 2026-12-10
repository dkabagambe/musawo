# Testing Checklist - Student Update Fixes

## ✅ Test 1: Duplicate Student Number Validation

### Setup:
1. Have at least 2 students in the system
2. Note Student A's number (e.g., "2026/MHC/001")
3. Note Student B's number (e.g., "2026/MHC/002")

### Test Steps:
1. Go to Student B's edit page: `/principal/students/{student-B-id}/edit`
2. Try to change Student B's number to Student A's number ("2026/MHC/001")
3. Click "Save Changes"

### Expected Result:
- ❌ Update should fail
- 🔴 Error message should appear: "Student number 2026/MHC/001 is already assigned to [Student A's Name]"
- ✅ Student B's data should remain unchanged

### Actual Result:
- [ ] Test passed
- [ ] Test failed - describe: __________

---

## ✅ Test 2: Valid Student Number Update

### Test Steps:
1. Go to any student's edit page
2. Change their student number to a NEW, unused number (e.g., "2026/MHC/999")
3. Click "Save Changes"

### Expected Result:
- ✅ Update should succeed
- ✅ Should redirect to student detail page
- ✅ New student number should be displayed

### Actual Result:
- [ ] Test passed
- [ ] Test failed - describe: __________

---

## ✅ Test 3: Duplicate Email Validation

### Setup:
1. Have at least 2 students with email addresses
2. Note Student A's email
3. Note Student B's email

### Test Steps:
1. Go to Student B's edit page
2. Try to change Student B's email to Student A's email
3. Click "Save Changes"

### Expected Result:
- ❌ Update should fail
- 🔴 Error message: "Email [email] is already in use by [Student A's Name]"

### Actual Result:
- [ ] Test passed
- [ ] Test failed - describe: __________

---

## ✅ Test 4: Gender Options - Student Form

### Test Steps:
1. Go to any student's edit page: `/principal/students/{id}/edit`
2. Locate the "Gender" dropdown
3. Click the dropdown to see all options

### Expected Result:
- ✅ Should see exactly 3 options:
  1. "Select..." (blank/default)
  2. "Male"
  3. "Female"
- ❌ Should NOT see "Other" option

### Actual Result:
- [ ] Test passed - Only Male and Female visible
- [ ] Test failed - "Other" is still visible

---

## ✅ Test 5: Gender Options - Instructor Form

### Test Steps:
1. Go to any instructor's edit page: `/principal/instructors/{id}/edit`
2. Locate the "Gender" dropdown
3. Click the dropdown to see all options

### Expected Result:
- ✅ Should see exactly 3 options:
  1. "Select..." (blank/default)
  2. "Male"
  3. "Female"
- ❌ Should NOT see "Other" option

### Actual Result:
- [ ] Test passed - Only Male and Female visible
- [ ] Test failed - "Other" is still visible

---

## ✅ Test 6: Same Student Number (No Change)

### Test Steps:
1. Go to any student's edit page
2. Note their current student number
3. Make changes to other fields (e.g., phone number)
4. Leave the student number UNCHANGED
5. Click "Save Changes"

### Expected Result:
- ✅ Update should succeed
- ✅ Should not trigger duplicate error
- ✅ Other field changes should be saved

### Actual Result:
- [ ] Test passed
- [ ] Test failed - describe: __________

---

## ✅ Test 7: Error Message Display

### Test Steps:
1. Trigger a duplicate student number error (see Test 1)
2. Observe the error message display

### Expected Result:
- ✅ Error should appear in a red box at the top of the form
- ✅ Error message should be clear and specific
- ✅ Error should include the conflicting student's name
- ✅ Form fields should retain the values entered

### Actual Result:
- [ ] Test passed
- [ ] Test failed - describe: __________

---

## Edge Cases to Test

### EC1: Empty Student Number
- [ ] Can save with blank student number (should allow)

### EC2: Whitespace Handling
- [ ] Student numbers with leading/trailing spaces handled correctly

### EC3: Case Sensitivity
- [ ] "2026/MHC/001" vs "2026/mhc/001" - are they considered duplicates?

---

## Browser Testing

Test on:
- [ ] Chrome/Edge
- [ ] Firefox
- [ ] Safari (if available)
- [ ] Mobile browser

---

## Deployment Verification

After deploying to production:
- [ ] Check production logs for any Prisma P2002 errors
- [ ] Verify forms load correctly
- [ ] Test one complete student update flow

---

## Rollback Plan

If issues are found:
1. Revert commits:
   - API route changes
   - Student form changes
   - Instructor form changes
2. Redeploy previous version
3. Document issues found
4. Fix and retest in staging

---

## Sign-off

| Role | Name | Date | Signature |
|------|------|------|-----------|
| Tester | _______ | _______ | _______ |
| Developer | Kiro AI | Dec 10, 2026 | ✓ |
| Principal | _______ | _______ | _______ |

