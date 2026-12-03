-- Fix existing intake labels to use official months (NOVEMBER, APRIL, AUGUST)
-- Run this in your database to update existing records

-- Update "Intake 6 - August 2026" to "November 2026 Intake"
UPDATE "Intake" 
SET label = 'November 2026 Intake' 
WHERE id = 'intake-running' OR label LIKE '%Intake 6%' OR label LIKE '%August 2026%';

-- Update "Intake 7 - November 2026" to "April 2027 Intake"
UPDATE "Intake" 
SET label = 'April 2027 Intake' 
WHERE id = 'intake-upcoming' OR label LIKE '%Intake 7%' OR label LIKE '%November 2026%';

-- Update "Intake 4 - September 2026" to "August 2026 Intake"
UPDATE "Intake" 
SET label = 'August 2026 Intake' 
WHERE id = 'intake-basic' OR label LIKE '%Intake 4%' OR label LIKE '%September 2026%';

-- Verify the changes
SELECT id, label, "startDate", "endDate", seats, "isOpen" FROM "Intake" ORDER BY "startDate" DESC;
