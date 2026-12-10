-- ============================================================================
-- Intake Dates and Status Correction - December 10, 2026
-- ============================================================================
-- Purpose: Close past intakes, open current March 2027 intake, update site
-- Run this on production database immediately
-- ============================================================================

BEGIN;

-- ── Step 1: Close August 2026 Intake (completed) ───────────────────────────
UPDATE "Intake" 
SET 
  "isOpen" = false,
  "label" = 'August 2026 Intake'
WHERE 
  id = 'intake-basic' 
  OR label LIKE '%August 2026%'
  OR label LIKE '%Intake 4%';

-- ── Step 2: Close November 2026 Intake (completed, students admitted) ──────
UPDATE "Intake" 
SET 
  "isOpen" = false,
  "label" = 'November 2026 Intake'
WHERE 
  id = 'intake-running' 
  OR label LIKE '%November 2026%'
  OR label LIKE '%Intake 6%';

-- ── Step 3: Rename April 2027 to March 2027 and ensure it's open ───────────
UPDATE "Intake" 
SET 
  "isOpen" = true,
  "label" = 'March 2027 Intake',
  "startDate" = '2027-03-01 00:00:00+00',
  "endDate" = '2027-06-15 23:59:59+00'
WHERE 
  id = 'intake-upcoming' 
  OR label LIKE '%April 2027%'
  OR label LIKE '%Intake 7%';

-- ── Step 4: Update homepage hero eyebrow text ───────────────────────────────
UPDATE "SystemSetting" 
SET 
  value = 'Now enrolling: March 2027 intake',
  "updatedAt" = NOW()
WHERE 
  key = 'site.intakeEyebrow';

-- ── Step 5: Update current intake label setting ─────────────────────────────
UPDATE "SystemSetting" 
SET 
  value = 'March 2027',
  "updatedAt" = NOW()
WHERE 
  key = 'intake.currentLabel';

-- ── Verification Queries ─────────────────────────────────────────────────────
-- Run these after the update to verify correctness

-- Check all intakes
SELECT 
  id, 
  label, 
  "isOpen",
  "startDate"::date as start,
  "endDate"::date as "end",
  seats,
  "courseId"
FROM "Intake"
ORDER BY "startDate" DESC;

-- Check site settings
SELECT key, value 
FROM "SystemSetting" 
WHERE key IN ('site.intakeEyebrow', 'intake.currentLabel');

-- Check which intake has applications
SELECT 
  i.label,
  i."isOpen",
  COUNT(a.id) as application_count
FROM "Intake" i
LEFT JOIN "Application" a ON a."intakeId" = i.id
GROUP BY i.id, i.label, i."isOpen"
ORDER BY i."startDate" DESC;

COMMIT;

-- ============================================================================
-- Expected Results After Update:
-- ============================================================================
-- August 2026 Intake: isOpen = false
-- November 2026 Intake: isOpen = false  
-- March 2027 Intake: isOpen = true (current)
-- Site shows: "Now enrolling: March 2027 intake"
-- ============================================================================
