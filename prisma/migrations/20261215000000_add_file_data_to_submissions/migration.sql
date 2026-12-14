-- Add fileData columns to store file bytes in the database when no S3 is configured.
-- This prevents Vercel ephemeral /tmp storage from losing student file uploads.

ALTER TABLE "free_submissions"
  ADD COLUMN IF NOT EXISTS "fileData"     BYTEA,
  ADD COLUMN IF NOT EXISTS "fileMimeType" TEXT;

ALTER TABLE "assignment_submissions"
  ADD COLUMN IF NOT EXISTS "fileData"     BYTEA,
  ADD COLUMN IF NOT EXISTS "fileMimeType" TEXT;
