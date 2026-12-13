# Deploy Bursary Migration to Production

**Error:** `The column enrolments.discountAmountUgx does not exist in the current database`

**Cause:** The bursary system migration hasn't been applied to the production database yet.

---

## Quick Fix - Apply Migration to Production

### Option 1: Using Vercel CLI (Recommended if deployed on Vercel)

```bash
# If you have Vercel CLI installed
vercel env pull .env.production.local
DATABASE_URL="your-production-database-url" npx prisma migrate deploy
```

### Option 2: Direct Migration (Using the DATABASE_URL from .env)

```bash
# Apply the migration to production database
DATABASE_URL="postgresql://neondb_owner:npg_UbN5Edvj1DKP@ep-purple-pond-bc8ow353-pooler.c-16.us-east-1.aws.neon.tech/neondb?sslmode=require&connection_limit=5&pool_timeout=10&connect_timeout=10" npx prisma migrate deploy
```

### Option 3: Via Neon Dashboard SQL Editor

If you prefer to run the SQL manually:

1. Go to [Neon Dashboard](https://console.neon.tech/)
2. Select your project
3. Open SQL Editor
4. Run this SQL:

```sql
-- Add bursary/discount tracking fields to enrolments table
ALTER TABLE "enrolments" ADD COLUMN IF NOT EXISTS "discountAmountUgx" INTEGER NOT NULL DEFAULT 0;
ALTER TABLE "enrolments" ADD COLUMN IF NOT EXISTS "discountReason" TEXT;
ALTER TABLE "enrolments" ADD COLUMN IF NOT EXISTS "bursaryApplied" BOOLEAN NOT NULL DEFAULT false;

-- Add comments for clarity
COMMENT ON COLUMN "enrolments"."discountAmountUgx" IS 'Amount discounted from the original course fee (e.g., bursary, scholarship)';
COMMENT ON COLUMN "enrolments"."discountReason" IS 'Reason for discount (e.g., "Bursary", "Scholarship", "Financial Aid")';
COMMENT ON COLUMN "enrolments"."bursaryApplied" IS 'Flag to easily query which students have bursaries or discounts';
```

---

## After Migration: Apply Bursary to Students

Once the migration is successful, run the bursary application script:

```bash
# Connect to production database
DATABASE_URL="postgresql://neondb_owner:npg_UbN5Edvj1DKP@ep-purple-pond-bc8ow353-pooler.c-16.us-east-1.aws.neon.tech/neondb?sslmode=require&connection_limit=5&pool_timeout=10&connect_timeout=10" npx tsx scripts/apply-bursary-discount.ts
```

This will:
- Find the 3 bursary students
- Set their fees to 750,000 UGX
- Keep their paid amount at 50,000 UGX
- Create audit trail entries

---

## Verification

After running the migration, verify it worked:

```bash
# Check if columns exist
DATABASE_URL="your-production-url" npx prisma db execute --stdin <<EOF
SELECT column_name, data_type, is_nullable 
FROM information_schema.columns 
WHERE table_name = 'enrolments' 
AND column_name IN ('discountAmountUgx', 'discountReason', 'bursaryApplied');
EOF
```

Expected output:
```
discountAmountUgx | integer  | NO
discountReason    | text     | YES
bursaryApplied    | boolean  | NO
```

---

## Troubleshooting

### Error: "migration has already been applied"
This is fine - the migration already ran. Skip to applying the bursary to students.

### Error: "Cannot reach database server"
Check your DATABASE_URL is correct and the database is accessible.

### Error: "Permission denied"
Make sure the database user has ALTER TABLE permissions.

---

## Alternative: Regenerate Prisma Client on Server

If you're using a platform like Vercel/Netlify, you may need to:

1. Trigger a new deployment after pushing the schema changes
2. The build process will run `prisma generate` automatically
3. Then run the migration in the deployment environment

---

## Important Notes

⚠️ **Do NOT run this on local/development database if it's different from production**

✅ Always backup production database before migrations

✅ Test migrations on a staging environment first if available

✅ The migration is safe - it only adds columns with default values, doesn't modify existing data

---

## Status Check

After completing the migration, the errors should disappear:
- ✅ `/admin/students` - Should load without errors
- ✅ `/admin/payments` - Should load without errors  
- ✅ `/admin/payments/reminders` - Should load without errors
- ✅ Student detail pages should show the "Apply Bursary" button

---

## Need Help?

Contact: Daniel Kabagambe - itadmin@mtc.ac.ug - 0705686573
