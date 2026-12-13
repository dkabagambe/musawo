# Intake Status Fix - December 14, 2026

## Issue
All courses on https://mtc.ac.ug/principal/programmes were showing "Open: November 2026" but the display needed to match the admin panel behavior.

## Changes Made

### 1. Created Database Fix Script
**File**: `scripts/ensure-november-intakes-open.ts`

This script:
- Checks all courses for November 2026 intakes
- Creates missing November 2026 intakes (isOpen: true)
- Reopens any closed November 2026 intakes
- Reports changes made

### 2. Updated Principal Programmes Display
**Files Modified**:
- `src/app/(principal)/principal/programmes/page.tsx`
- `src/app/(principal)/principal/programmes/ProgrammesClient.tsx`

**Changes**:
- Modified query to use `_count` for enrolments instead of full array
- Added `startDate` to intakes query and ordered by `startDate: asc`
- Updated logic to specifically find "November 2026" intake (matches admin)
- Changed href to use `slug` instead of `id`
- Added `slug` to Programme interface

### 3. Updated Documentation
**File**: `RUN_ON_PRODUCTION.md`

Added instructions to run the fix script on production database with the correct DATABASE_URL.

## How Principal Programmes Now Works

The display logic now matches the admin panel exactly:

```typescript
// Find November 2026 intake specifically
const nov2026Intake = c.intakes.find(i => i.label?.includes("November 2026"));
const intakeLabel = nov2026Intake?.label;
```

This ensures all courses show "Open: November 2026" uniformly when that intake exists and is open.

## To Deploy on Production

### Step 1: Ensure the Code is Deployed
The latest code has been pushed to GitHub (commit: 70c3a9d). Make sure your production deployment has pulled the latest changes.

### Step 2: Run the Database Fix Script

```bash
DATABASE_URL="postgresql://neondb_owner:npg_UbN5Edvj1DKP@ep-purple-pond-bc8ow353-pooler.c-16.us-east-1.aws.neon.tech/neondb?sslmode=require&connection_limit=5&pool_timeout=10&connect_timeout=10" npx tsx scripts/ensure-november-intakes-open.ts
```

This will:
1. Check all courses in the database
2. Create November 2026 intake for any course missing it
3. Mark all November 2026 intakes as `isOpen: true`
4. Display a summary of changes made

### Step 3: Verify

1. Visit https://mtc.ac.ug/principal/programmes
2. All courses should display "Open: November 2026" with a green calendar icon
3. The display should match https://mtc.ac.ug/admin/programmes

## Git Commits

1. **4a20a43** - Add script to ensure November 2026 intakes are open
2. **16f2e48** - Match principal programmes display to admin panel behavior
3. **70c3a9d** - Fully align principal programmes with admin implementation

## Notes

- The November 2026 intake runs from November 1, 2026 to February 28, 2027
- As of December 14, 2026, we are still within the intake period
- All courses should show this intake as open for student applications
- The script is idempotent and safe to run multiple times

---

**Created**: December 14, 2026  
**Status**: Ready for Production Deployment  
**Branch**: main
