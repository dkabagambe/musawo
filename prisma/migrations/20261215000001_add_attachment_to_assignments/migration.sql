-- Add attachment columns to assignments so tutors can attach a reference
-- file (PDF, Word, image) when creating or editing an assignment.

ALTER TABLE "assignments"
  ADD COLUMN IF NOT EXISTS "attachmentS3Key"    TEXT,
  ADD COLUMN IF NOT EXISTS "attachmentData"     BYTEA,
  ADD COLUMN IF NOT EXISTS "attachmentMimeType" TEXT;
