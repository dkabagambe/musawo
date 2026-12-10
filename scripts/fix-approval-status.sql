-- Fix approval requests with inconsistent status
-- These have decidedById set (meaning they were decided) 
-- but status is still "SUBMITTED" or "IN_REVIEW"

-- First, let's see what we have
SELECT 
    id,
    type,
    status,
    decided_by_id,
    decided_at,
    decision_note,
    created_at
FROM approval_requests
WHERE decided_by_id IS NOT NULL 
  AND status IN ('SUBMITTED', 'IN_REVIEW')
ORDER BY created_at DESC;

-- If you see results above, run these fixes:

-- Fix 1: Set to REJECTED if decision note indicates rejection
UPDATE approval_requests
SET status = 'REJECTED'
WHERE decided_by_id IS NOT NULL 
  AND status IN ('SUBMITTED', 'IN_REVIEW')
  AND (
    LOWER(decision_note) LIKE '%reject%' 
    OR LOWER(decision_note) LIKE '%denied%'
    OR LOWER(decision_note) LIKE '%sent back%'
  );

-- Fix 2: Set remaining to APPROVED (they were decided but note doesn't indicate rejection)
UPDATE approval_requests
SET status = 'APPROVED'
WHERE decided_by_id IS NOT NULL 
  AND status IN ('SUBMITTED', 'IN_REVIEW');

-- Verify: This should return 0 rows after fixes
SELECT COUNT(*) as inconsistent_count
FROM approval_requests
WHERE decided_by_id IS NOT NULL 
  AND status IN ('SUBMITTED', 'IN_REVIEW');
