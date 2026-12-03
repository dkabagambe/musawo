# Duplicate Instructor Removed ✅

## Issue
When viewing the Instructors list, two "Jennifer" instructors appeared:

1. **Atim Jennifer** (tutor3@mtc.ac.ug) - ✅ Correct (in seed file)
2. **Jennifer Atim** (tutor1@mtc.ac.ug) - ❌ Duplicate (not in seed file)

Both were essentially the same person with names reversed.

## Root Cause
The `tutor1@mtc.ac.ug` user was **old data in the production database** that is not in the current seed file.

### Seed File Has (Correct):
```typescript
const tutor = await mkStaff("tutor@mtc.ac.ug", "Mirembe Joel", UserRole.INSTRUCTOR);
const tutor2 = await mkStaff("tutor2@mtc.ac.ug", "Muwanga Charles", UserRole.INSTRUCTOR);
const tutor3 = await mkStaff("tutor3@mtc.ac.ug", "Atim Jennifer", UserRole.INSTRUCTOR);
```

### Database Had (Extra):
- `tutor1@mtc.ac.ug` - Jennifer Atim ← **This was the duplicate**

## Solution
Created and ran a script to safely remove the duplicate instructor.

### Script: `scripts/remove-duplicate-instructor.mjs`
The script:
1. Finds the user by email: `tutor1@mtc.ac.ug`
2. Checks for related data (enrolments, sessions)
3. Only deletes if no related data exists (safe deletion)
4. Confirms the remaining instructor count

### Execution Result
```
Found duplicate:
  Email: tutor1@mtc.ac.ug
  Name: Jennifer Atim
  Role: INSTRUCTOR
  ID: cmx3cxmca000511gr79zmprk3

Checking for related data...
Related data:
  Enrolments: 0
  Login sessions: 0

✅ Successfully deleted duplicate instructor: tutor1@mtc.ac.ug

Remaining active instructors: 3
Expected: 3 (Mirembe Joel, Muwanga Charles, Atim Jennifer)
```

## Current State
The instructors page now correctly shows **3 unique instructors**:

1. **Mirembe Joel** (tutor@mtc.ac.ug)
2. **Muwanga Charles** (tutor2@mtc.ac.ug)
3. **Atim Jennifer** (tutor3@mtc.ac.ug)

No more duplicates! ✅

## Files
- **Created**: `scripts/remove-duplicate-instructor.mjs`
- **Executed**: Successfully removed duplicate from database
- **Committed**: Changes pushed to GitHub

## Git Commit
```
commit 27c9678
Author: Kiro
Date: Thu Dec 3, 2026

Remove duplicate instructor from database

- Created script to identify and remove tutor1@mtc.ac.ug (Jennifer Atim)
- This was old data not in the seed file
- Duplicate of tutor3@mtc.ac.ug (Atim Jennifer)
- Successfully removed with no related data
- Now showing 3 instructors as expected
```

## Verification
Refresh your Instructors page and you should now see only **3 instructors** with no duplicates.

If you need to prevent this in the future, make sure to run a fresh seed when setting up new environments, or use this script pattern to clean up old data.

---

**Total Session Commits: 13**

This was fix #13 in this session.
