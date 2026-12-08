-- Performance Optimization: Add missing database indexes
-- These indexes optimize the most common query patterns

-- Live Classes queries (tutors viewing their classes, students finding upcoming classes)
CREATE INDEX IF NOT EXISTS idx_live_classes_tutor_status ON live_classes("tutorId", status);
CREATE INDEX IF NOT EXISTS idx_live_classes_course_start ON live_classes("courseId", "scheduledAt");
CREATE INDEX IF NOT EXISTS idx_live_classes_start_time ON live_classes("scheduledAt") WHERE status IN ('SCHEDULED', 'LIVE');

-- Attendance queries (roll call, student attendance records)
CREATE INDEX IF NOT EXISTS idx_attendance_user_class ON attendance("userId", "liveClassId");
CREATE INDEX IF NOT EXISTS idx_attendance_class_status ON attendance("liveClassId", mark);

-- Assignment queries (tutors viewing assignments, students viewing submissions)
CREATE INDEX IF NOT EXISTS idx_assignments_course_due ON assignments("courseId", "dueDate");
CREATE INDEX IF NOT EXISTS idx_assignment_submissions_assignment ON assignment_submissions("assignmentId", status);
CREATE INDEX IF NOT EXISTS idx_assignment_submissions_user ON assignment_submissions("userId", "submittedAt");

-- Exam queries
CREATE INDEX IF NOT EXISTS idx_exams_course_status ON exams("courseId", status);
CREATE INDEX IF NOT EXISTS idx_exam_attempts_user ON exam_attempts("userId", "startedAt");
CREATE INDEX IF NOT EXISTS idx_exam_attempts_exam_user ON exam_attempts("examId", "userId");

-- Announcement queries (filtering by author, course)
CREATE INDEX IF NOT EXISTS idx_announcements_author ON announcements("authorId", "createdAt");
CREATE INDEX IF NOT EXISTS idx_announcements_course ON announcements("courseId", "createdAt");

-- Forum queries
CREATE INDEX IF NOT EXISTS idx_forum_threads_class ON forum_threads("liveClassId", "updatedAt");
CREATE INDEX IF NOT EXISTS idx_forum_threads_author ON forum_threads("authorId", "createdAt");
CREATE INDEX IF NOT EXISTS idx_forum_replies_thread ON forum_replies("threadId", "createdAt");

-- Course queries (finding active/published courses)
CREATE INDEX IF NOT EXISTS idx_courses_status ON courses(status) WHERE status = 'PUBLISHED';

-- Payment queries (tracking payment status)
CREATE INDEX IF NOT EXISTS idx_payments_enrolment_status ON payments("enrolmentId", status);
CREATE INDEX IF NOT EXISTS idx_payments_gateway_ref ON payments("gatewayRef") WHERE "gatewayRef" IS NOT NULL;

-- Notification queries (fetching unread notifications)
CREATE INDEX IF NOT EXISTS idx_notifications_user_read ON notifications("userId", "readAt", "createdAt");

-- Support ticket queries
CREATE INDEX IF NOT EXISTS idx_support_tickets_assigned ON support_tickets("assignedTo", status);
CREATE INDEX IF NOT EXISTS idx_support_tickets_creator ON support_tickets("createdBy", "createdAt");

-- User queries (finding users by role and status)
CREATE INDEX IF NOT EXISTS idx_users_email_status ON users(email, status);

-- Certificate queries
CREATE INDEX IF NOT EXISTS idx_certificates_user ON certificates("userId", "issuedAt");
CREATE INDEX IF NOT EXISTS idx_certificates_course ON certificates("courseId", "issuedAt");

