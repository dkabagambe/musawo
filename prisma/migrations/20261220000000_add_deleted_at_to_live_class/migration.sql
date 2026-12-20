-- Add deletedAt timestamp for soft delete functionality
-- This preserves attendance records and allows classes to be hidden without breaking foreign keys
ALTER TABLE "live_classes" ADD COLUMN "deletedAt" TIMESTAMP(3);

-- Add index for filtering out deleted classes efficiently
CREATE INDEX "live_classes_deleted_at_idx" ON "live_classes"("deletedAt");
