-- Add tutorId to assignments and free_submissions so each assignment is
-- clearly owned by the tutor who created it, not just the course.

-- assignments: add tutorId (backfilled from course.tutorId for existing rows)
ALTER TABLE "assignments" ADD COLUMN IF NOT EXISTS "tutorId" TEXT;

UPDATE "assignments" a
SET "tutorId" = c."tutorId"
FROM "courses" c
WHERE a."courseId" = c.id
  AND a."tutorId" IS NULL;

ALTER TABLE "assignments" ALTER COLUMN "tutorId" SET NOT NULL;

ALTER TABLE "assignments"
    ADD CONSTRAINT "assignments_tutorId_fkey"
        FOREIGN KEY ("tutorId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

CREATE INDEX IF NOT EXISTS "assignments_tutorId_status_idx" ON "assignments"("tutorId", "status");

-- free_submissions: add nullable tutorId (existing rows submitted before this migration have none)
ALTER TABLE "free_submissions" ADD COLUMN IF NOT EXISTS "tutorId" TEXT;

ALTER TABLE "free_submissions"
    ADD CONSTRAINT "free_submissions_tutorId_fkey"
        FOREIGN KEY ("tutorId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

CREATE INDEX IF NOT EXISTS "free_submissions_tutorId_idx" ON "free_submissions"("tutorId");
