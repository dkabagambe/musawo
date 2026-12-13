-- Add bursary/discount tracking fields to enrolments table
ALTER TABLE "enrolments" ADD COLUMN "discountAmountUgx" INTEGER NOT NULL DEFAULT 0;
ALTER TABLE "enrolments" ADD COLUMN "discountReason" TEXT;
ALTER TABLE "enrolments" ADD COLUMN "bursaryApplied" BOOLEAN NOT NULL DEFAULT false;

-- Add comments for clarity
COMMENT ON COLUMN "enrolments"."discountAmountUgx" IS 'Amount discounted from the original course fee (e.g., bursary, scholarship)';
COMMENT ON COLUMN "enrolments"."discountReason" IS 'Reason for discount (e.g., "Bursary", "Scholarship", "Financial Aid")';
COMMENT ON COLUMN "enrolments"."bursaryApplied" IS 'Flag to easily query which students have bursaries or discounts';
