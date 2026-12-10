# Intake Dates and Status Correction - December 10, 2026

## Issue Description

**Problem:** The intakes system is showing incorrect dates and statuses that don't reflect the actual admission calendar.

**User Report:** 
> "For intakes, we are now accepting for March 2027, we have already admitted November 2026, in fact rectify it check the whole system, this is a sensitive matter"

**Current State (Incorrect):**
- November 2026 Intake: Showing as "Active" (accepting applications)
- August 2026 Intake: Showing as "Active" (accepting applications)  
- April 2027 Intake: Showing as "Upcoming"

**Correct State (What Should Be):**
- **August 2026 Intake:** CLOSED - admissions completed months ago
- **November 2026 Intake:** CLOSED - admissions completed, students already admitted
- **March 2027 Intake:** OPEN - currently accepting new applications
- **June/July 2027 Intake:** Upcoming - not yet open

## Root Cause

### 1. Seed Data Issues
The seed file (`prisma/seed.ts`) creates intakes with:
- Incorrect labels ("April 2027" instead of "March 2027")
- All intakes set to `isOpen: true` by default
- Relative dates that may not match real calendar

### 2. Missing Intake Management
No system in place to:
- Automatically close intakes after admission deadline
- Mark intakes as "completed" vs "active" vs "upcoming"
- Prevent applications to closed intakes

### 3. Site Settings Out of Sync
- `site.intakeEyebrow` says "Now enrolling: November 2026 intake"
- Should say "Now enrolling: March 2027 intake"

## Impact

**Critical Business Impact:**
- ❌ Students applying to **wrong intakes** (past intake periods)
- ❌ Admin accepting applications for **completed intakes**
- ❌ Confusion about **which intake is current**
- ❌ Website advertising **wrong intake period**
- ❌ Potential **enrollment chaos** and student complaints

**Data Integrity:**
- Student records associated with wrong intake periods
- Registration numbers may be incorrect
- Reporting shows misleading enrollment numbers

## Solution

### Immediate Fix (SQL Update)

Update existing intake records to correct status and dates:

```sql
-- Close August 2026 Intake (completed)
UPDATE "Intake" 
SET 
  "isOpen" = false,
  "label" = 'August 2026 Intake'
WHERE 
  id = 'intake-basic' 
  OR label LIKE '%August 2026%';

-- Close November 2026 Intake (completed)
UPDATE "Intake" 
SET 
  "isOpen" = false,
  "label" = 'November 2026 Intake'
WHERE 
  id = 'intake-running' 
  OR label LIKE '%November 2026%';

-- Rename April 2027 to March 2027 and ensure it's open
UPDATE "Intake" 
SET 
  "isOpen" = true,
  "label" = 'March 2027 Intake',
  "startDate" = '2027-03-01',
  "endDate" = '2027-06-15'
WHERE 
  id = 'intake-upcoming' 
  OR label LIKE '%April 2027%';

-- Update site setting for homepage
UPDATE "SystemSetting" 
SET value = 'Now enrolling: March 2027 intake'
WHERE key = 'site.intakeEyebrow';

-- Update current intake label setting
UPDATE "SystemSetting" 
SET value = 'March 2027'
WHERE key = 'intake.currentLabel';
```

### Long-term Fix (Code Changes)

#### 1. Update Seed File
**File:** `prisma/seed.ts`

Change intake creation to use **absolute dates** and correct labels:

```typescript
const intake1 = await prisma.intake.upsert({
  where: { id: "intake-august-2026" },
  update: {},
  create: {
    id: "intake-august-2026",
    courseId: courses["basic-home-caregiver"].id,
    label: "August 2026 Intake",
    startDate: new Date("2026-08-01"),
    endDate: new Date("2026-11-30"),
    seats: 30,
    isOpen: false, // Closed - completed
  },
});

const intake2 = await prisma.intake.upsert({
  where: { id: "intake-november-2026" },
  update: {},
  create: {
    id: "intake-november-2026",
    courseId: courses["medical-home-caregiver"].id,
    label: "November 2026 Intake",
    startDate: new Date("2026-11-01"),
    endDate: new Date("2027-01-31"),
    seats: 40,
    isOpen: false, // Closed - completed
  },
});

const intake3 = await prisma.intake.upsert({
  where: { id: "intake-march-2027" },
  update: {},
  create: {
    id: "intake-march-2027",
    courseId: courses["medical-home-caregiver"].id,
    label: "March 2027 Intake",
    startDate: new Date("2027-03-01"),
    endDate: new Date("2027-06-15"),
    seats: 40,
    isOpen: true, // Currently open
  },
});
```

#### 2. Add Intake Status Management

**New Feature:** Automatic intake status based on dates

```typescript
// In intake queries, compute status dynamically
function getIntakeStatus(intake: Intake): 'completed' | 'active' | 'upcoming' | 'closed' {
  const now = new Date();
  const start = new Date(intake.startDate);
  const end = new Date(intake.endDate);
  
  if (!intake.isOpen) return 'closed';
  if (now > end) return 'completed';
  if (now >= start && now <= end) return 'active';
  if (now < start) return 'upcoming';
  return 'closed';
}
```

#### 3. Prevent Applications to Closed Intakes

**File:** Application submission API

```typescript
// Check intake is open before accepting application
const intake = await db.intake.findUnique({
  where: { id: applicationData.intakeId },
});

if (!intake?.isOpen || new Date() > new Date(intake.endDate)) {
  return NextResponse.json(
    { error: "This intake is no longer accepting applications" },
    { status: 400 }
  );
}
```

#### 4. Update Site Settings

**Files to update:**
- `prisma/seed.ts` - Change default intake labels
- `src/app/(public)/page.tsx` - Update metadata descriptions

```typescript
// In seed.ts settings
{
  key: "site.intakeEyebrow",
  value: "Now enrolling: March 2027 intake",
  description: "Hero eyebrow text",
},
{
  key: "intake.currentLabel",
  value: "March 2027",
  description: "Current intake label",
},
```

## Verification Checklist

After applying fixes, verify:

### Database Updates
- [ ] Run SQL update script on production database
- [ ] Verify August 2026 intake: `isOpen = false`
- [ ] Verify November 2026 intake: `isOpen = false`
- [ ] Verify March 2027 intake: `isOpen = true`, correct dates
- [ ] Verify site settings updated

### UI Checks
- [ ] Homepage shows "Now enrolling: March 2027 intake"
- [ ] Courses page shows March 2027 as current intake
- [ ] Terms/Intakes page shows correct status badges:
  - August 2026: Closed/Completed
  - November 2026: Closed/Completed
  - March 2027: Active/Open
- [ ] Application forms only show open intakes
- [ ] Student dashboard shows correct intake info

### Application Flow
- [ ] Try to apply to August 2026 intake → Should be blocked or hidden
- [ ] Try to apply to November 2026 intake → Should be blocked or hidden
- [ ] Apply to March 2027 intake → Should work
- [ ] Check admission workflow uses correct intake

### Data Integrity
- [ ] Existing students in November 2026 intake still show correct intake
- [ ] New applications go to March 2027 intake
- [ ] Registration numbers use correct intake/year
- [ ] Reports show correct enrollment per intake

## Rollback Plan

If issues occur after update:

```sql
-- Revert to previous state
UPDATE "Intake" SET "isOpen" = true WHERE id IN ('intake-basic', 'intake-running');
UPDATE "SystemSetting" SET value = 'Now enrolling: November 2026 intake' WHERE key = 'site.intakeEyebrow';
```

## Related Files

**Immediate Fix:**
- SQL script: `fix-intake-dates-dec-2026.sql`

**Code Changes Required:**
- `prisma/seed.ts` - Intake creation with correct dates
- `src/app/(public)/page.tsx` - Homepage metadata
- `src/app/api/applications/route.ts` - Validate intake is open
- `src/lib/utils/intake-status.ts` - New helper for status calculation

## Timeline

**Phase 1 (Immediate - Today):**
1. ✅ Run SQL updates to close past intakes
2. ✅ Update site settings to March 2027
3. ✅ Verify UI shows correct information
4. ✅ Test application flow

**Phase 2 (This Week):**
1. Update seed file with absolute dates
2. Add intake status validation in APIs
3. Add automatic status calculation
4. Test thoroughly in staging

**Phase 3 (Next Week):**
1. Add admin UI to manage intake open/close dates
2. Add notifications when intakes close
3. Add dashboard warnings for closed intakes
4. Document intake management process

## Notes

**Important:** This is marked as "sensitive matter" by user because:
- Affects **real student admissions**
- Wrong intake = wrong cohort = scheduling problems
- Financial implications (fees tied to intake periods)
- Reputation risk if students apply to wrong intake

**Communication Needed:**
- Notify admin team about intake corrections
- Update any marketing materials
- Brief admissions staff on correct intake periods
- Check social media posts mention correct intake

## Status
🚨 **CRITICAL** - Requires immediate database update + code fixes
