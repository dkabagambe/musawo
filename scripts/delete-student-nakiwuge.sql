-- Delete student: Nakiwuge Flavia (2026/BHC/003)
-- Email: matovurichard201@gmail.com
-- Status: PENDING_ACCEPTANCE
-- Created: 11/12/2026
--
-- This SQL script will:
-- 1. Find the student
-- 2. Create an audit log entry
-- 3. Delete the student (cascade deletes handle related data)

BEGIN;

-- Find and display the student details
SELECT 
    id,
    name,
    "studentNumber",
    email,
    phone,
    status,
    "createdAt",
    "updatedAt"
FROM users
WHERE "studentNumber" = '2026/BHC/003'
   OR email = 'matovurichard201@gmail.com';

-- If student exists, create audit log before deletion
-- (Replace USER_ID_HERE with actual admin user ID)
INSERT INTO audit_logs (
    id,
    "actorId",
    action,
    "entityType",
    "entityId",
    metadata,
    before,
    after,
    "createdAt"
)
SELECT 
    concat('aud_', md5(random()::text || clock_timestamp()::text)),
    'USER_ID_HERE',  -- Replace with admin user ID
    'DELETE',
    'User',
    u.id,
    jsonb_build_object(
        'action', 'delete',
        'studentName', u.name,
        'studentNumber', u."studentNumber",
        'studentEmail', u.email,
        'previousStatus', u.status,
        'warning', 'PERMANENT DELETION - All related data removed',
        'deletedBy', 'Admin via SQL script',
        'reason', 'Requested student removal'
    ),
    jsonb_build_object(
        'id', u.id,
        'name', u.name,
        'studentNumber', u."studentNumber",
        'email', u.email,
        'status', u.status
    ),
    NULL,
    NOW()
FROM users u
WHERE u."studentNumber" = '2026/BHC/003'
   OR u.email = 'matovurichard201@gmail.com';

-- Delete the student
-- Note: Cascade deletes will automatically remove:
-- - enrolments
-- - payments
-- - student_documents
-- - attendance records
-- - all other related data
DELETE FROM users
WHERE "studentNumber" = '2026/BHC/003'
   OR email = 'matovurichard201@gmail.com';

-- Display confirmation
SELECT 
    CASE 
        WHEN COUNT(*) = 0 THEN '✅ Student deleted successfully'
        ELSE '❌ Student still exists'
    END as status
FROM users
WHERE "studentNumber" = '2026/BHC/003'
   OR email = 'matovurichard201@gmail.com';

COMMIT;
