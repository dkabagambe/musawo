# Manual Quick Fix for Demo Accounts

## Situation
Your presentation accounts (@mtc.ac.ug) exist and are correct.
Demo accounts (@example.com) also exist and need to be deleted.
Foreign key constraints are blocking automatic deletion.

## Easiest Solution

Just **ignore the demo accounts** for now. They won't interfere with:
- The presentation (you'll only use @mtc.ac.ug logins)
- Vercel deployment (database is fine)
- Your demo (the extra accounts are just noise in the DB)

The @example.com accounts are not visible to users and won't show up in the presentation unless someone specifically searches for them.

## If You MUST Delete Them

Connect to your database directly and run:

```sql
-- Connect to your Neon database
-- psql "your-neon-connection-string"

-- Delete all demo data at once (CASCADE will handle dependencies if enabled)
-- Or delete table by table in reverse dependency order:

DELETE FROM forum_replies WHERE author_id IN (SELECT id FROM users WHERE email LIKE '%@example.com');
DELETE FROM forum_threads WHERE author_id IN (SELECT id FROM users WHERE email LIKE '%@example.com');
DELETE FROM lesson_progress WHERE user_id IN (SELECT id FROM users WHERE email LIKE '%@example.com');
DELETE FROM exam_attempts WHERE user_id IN (SELECT id FROM users WHERE email LIKE '%@example.com');
DELETE FROM attendance WHERE user_id IN (SELECT id FROM users WHERE email LIKE '%@example.com');
DELETE FROM assignment_submissions WHERE user_id IN (SELECT id FROM users WHERE email LIKE '%@example.com');
DELETE FROM certificates WHERE user_id IN (SELECT id FROM users WHERE email LIKE '%@example.com');
DELETE FROM notifications WHERE user_id IN (SELECT id FROM users WHERE email LIKE '%@example.com');
DELETE FROM grade_entries WHERE user_id IN (SELECT id FROM users WHERE email LIKE '%@example.com');
DELETE FROM support_replies WHERE user_id IN (SELECT id FROM users WHERE email LIKE '%@example.com');
DELETE FROM support_tickets WHERE user_id IN (SELECT id FROM users WHERE email LIKE '%@example.com');
DELETE FROM announcements WHERE created_by_id IN (SELECT id FROM users WHERE email LIKE '%@example.com');
DELETE FROM dashboard_widget_preferences WHERE user_id IN (SELECT id FROM users WHERE email LIKE '%@example.com');
DELETE FROM user_avatars WHERE user_id IN (SELECT id FROM users WHERE email LIKE '%@example.com');
DELETE FROM otp_codes WHERE user_id IN (SELECT id FROM users WHERE email LIKE '%@example.com');
DELETE FROM conversation_participants WHERE user_id IN (SELECT id FROM users WHERE email LIKE '%@example.com');
DELETE FROM direct_messages WHERE sender_id IN (SELECT id FROM users WHERE email LIKE '%@example.com');
DELETE FROM class_group_members WHERE user_id IN (SELECT id FROM users WHERE email LIKE '%@example.com');
DELETE FROM platform_presence WHERE user_id IN (SELECT id FROM users WHERE email LIKE '%@example.com');
DELETE FROM student_documents WHERE student_id IN (SELECT id FROM users WHERE email LIKE '%@example.com');
DELETE FROM intake_group_members WHERE user_id IN (SELECT id FROM users WHERE email LIKE '%@example.com');
DELETE FROM notification_prefs WHERE user_id IN (SELECT id FROM users WHERE email LIKE '%@example.com');
DELETE FROM short_answer_reviews WHERE reviewer_id IN (SELECT id FROM users WHERE email LIKE '%@example.com');
DELETE FROM class_presentations WHERE presenter_id IN (SELECT id FROM users WHERE email LIKE '%@example.com');

-- Delete enrollments and related
DELETE FROM payments WHERE enrolment_id IN (SELECT id FROM enrolments WHERE user_id IN (SELECT id FROM users WHERE email LIKE '%@example.com'));
DELETE FROM instalments WHERE enrolment_id IN (SELECT id FROM enrolments WHERE user_id IN (SELECT id FROM users WHERE email LIKE '%@example.com'));
DELETE FROM ledger_entries WHERE enrolment_id IN (SELECT id FROM enrolments WHERE user_id IN (SELECT id FROM users WHERE email LIKE '%@example.com'));
DELETE FROM manual_payment_claims WHERE enrolment_id IN (SELECT id FROM enrolments WHERE user_id IN (SELECT id FROM users WHERE email LIKE '%@example.com'));
DELETE FROM enrolments WHERE user_id IN (SELECT id FROM users WHERE email LIKE '%@example.com');

-- Finally delete the users
DELETE FROM users WHERE email LIKE '%@example.com';
```

## Recommended: Just Leave Them

For your presentation, it doesn't matter. Focus on:

1. ✅ Verifying @mtc.ac.ug account passwords work
2. ✅ Testing login with presentation accounts
3. ✅ Making sure the deployment is working

The demo accounts are harmless. You can clean them up after the presentation.
