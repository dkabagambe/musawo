-- CreateTable: free_submissions
-- Student-initiated work submissions that do not require a formal Assignment record.
-- Note: "SubmissionStatus" enum already exists (used by assignment_submissions).

CREATE TABLE "free_submissions" (
    "id"          TEXT NOT NULL,
    "userId"      TEXT NOT NULL,
    "courseId"    TEXT NOT NULL,
    "title"       TEXT NOT NULL,
    "description" TEXT,
    "textBody"    TEXT,
    "fileS3Key"   TEXT,
    "submittedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "status"      "SubmissionStatus" NOT NULL DEFAULT 'SUBMITTED',
    "grade"       INTEGER,
    "feedback"    TEXT,
    "gradedBy"    TEXT,
    "gradedAt"    TIMESTAMP(3),

    CONSTRAINT "free_submissions_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "free_submissions_userId_submittedAt_idx" ON "free_submissions"("userId", "submittedAt");
CREATE INDEX "free_submissions_courseId_status_idx"    ON "free_submissions"("courseId", "status");

ALTER TABLE "free_submissions"
    ADD CONSTRAINT "free_submissions_userId_fkey"
        FOREIGN KEY ("userId")   REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "free_submissions"
    ADD CONSTRAINT "free_submissions_courseId_fkey"
        FOREIGN KEY ("courseId") REFERENCES "courses"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "free_submissions"
    ADD CONSTRAINT "free_submissions_gradedBy_fkey"
        FOREIGN KEY ("gradedBy") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
