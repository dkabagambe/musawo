-- Performance Optimization: Add missing database indexes
-- These indexes optimize the most common query patterns

-- Live Classes queries (tutors viewing their classes, students finding upcoming classes)
CREATE INDEX IF NOT EXISTS idx_live_classes_tutor_status ON live_classes(tutor_id, status);
CREATE INDEX IF NOT EXISTS idx_live_classes_course_start ON live_classes(course_id, start_time);
CREATE INDEX IF NOT EXISTS idx_live_classes_start_time ON live_classes(start_time) WHERE status IN ('SCHEDULED', 'LIVE');

-- Attendance queries (roll call, student attendance records)
CREATE INDEX IF NOT EXISTS idx_attendance_user_class ON attendance(user_id, live_class_id);
CREATE INDEX IF NOT EXISTS idx_attendance_class_status ON attendance(live_class_id, status);

-- Assignment queries (tutors viewing assignments, students viewing submissions)
CREATE INDEX IF NOT EXISTS idx_assignments_course_due ON assignments(course_id, due_date);
CREATE INDEX IF NOT EXISTS idx_assignment_submissions_assignment ON assignment_submissions(assignment_id, status);
CREATE INDEX IF NOT EXISTS idx_assignment_submissions_user ON assignment_submissions(user_id, submitted_at);

-- Exam queries
CREATE INDEX IF NOT EXISTS idx_exams_course_status ON exams(course_id, status);
CREATE INDEX IF NOT EXISTS idx_exam_attempts_user ON exam_attempts(user_id, started_at);
CREATE INDEX IF NOT EXISTS idx_exam_attempts_exam_user ON exam_attempts(exam_id, user_id);

-- Announcement queries (filtering by author, course)
CREATE INDEX IF NOT EXISTS idx_announcements_author ON announcements(author_id, created_at);
CREATE INDEX IF NOT EXISTS idx_announcements_course ON announcements(course_id, created_at);

-- Forum queries
CREATE INDEX IF NOT EXISTS idx_forum_threads_class ON forum_threads(live_class_id, updated_at);
CREATE INDEX IF NOT EXISTS idx_forum_threads_author ON forum_threads(author_id, created_at);
CREATE INDEX IF NOT EXISTS idx_forum_posts_thread ON forum_posts(thread_id, created_at);

-- Course queries (finding active/published courses)
CREATE INDEX IF NOT EXISTS idx_courses_status ON courses(status) WHERE status = 'PUBLISHED';

-- Payment queries (tracking payment status)
CREATE INDEX IF NOT EXISTS idx_payments_enrolment_status ON payments(enrolment_id, status);
CREATE INDEX IF NOT EXISTS idx_payments_gateway_ref ON payments(gateway_ref) WHERE gateway_ref IS NOT NULL;

-- Notification queries (fetching unread notifications)
CREATE INDEX IF NOT EXISTS idx_notifications_user_read ON notifications(user_id, is_read, created_at);

-- Support ticket queries
CREATE INDEX IF NOT EXISTS idx_support_tickets_assigned ON support_tickets(assigned_to, status);
CREATE INDEX IF NOT EXISTS idx_support_tickets_creator ON support_tickets(created_by, created_at);

-- Material queries
CREATE INDEX IF NOT EXISTS idx_materials_course ON materials(course_id, created_at);
CREATE INDEX IF NOT EXISTS idx_materials_block ON materials(block_id) WHERE block_id IS NOT NULL;

-- User queries (finding users by role and status)
CREATE INDEX IF NOT EXISTS idx_users_email_status ON users(email, status);

-- Certificate queries
CREATE INDEX IF NOT EXISTS idx_certificates_user ON certificates(user_id, issued_at);
CREATE INDEX IF NOT EXISTS idx_certificates_course ON certificates(course_id, issued_at);
