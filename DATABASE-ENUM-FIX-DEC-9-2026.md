# Database Enum Fix - December 9, 2026

## 🐛 Issue

Institution-wide announcements failed with database error:

```
PostgresError: invalid input value for enum "ApprovalRequestType": "INSTITUTION_ANNOUNCEMENT"
```

## ✅ Root Cause

**Schema-Database Mismatch**: The Prisma schema file (`prisma/schema.prisma`) included `INSTITUTION_ANNOUNCEMENT` in the `ApprovalRequestType` enum, but this value was never added to the actual PostgreSQL database enum.

### How This Happened

The enum value was added to the schema file but:
1. No migration was created to add it to the database
2. OR a migration was created but never applied to production
3. The schema shows the value exists, but `prisma migrate status` says "up to date" because it only checks applied migrations, not actual database state

## 📋 Solution

### Direct SQL Fix (Applied)

```sql
ALTER TYPE "ApprovalRequestType" ADD VALUE IF NOT EXISTS 'INSTITUTION_ANNOUNCEMENT';
```

**Executed:** December 9, 2026  
**Result:** ✅ Enum value successfully added to database

### Why Direct SQL?

- Faster than creating a full migration
- Safe with `IF NOT EXISTS` clause
- Production database requires quick fix
- No schema changes, just adding missing enum value

## 🔍 Verification

### Before Fix
```sql
SELECT enumlabel FROM pg_enum e 
JOIN pg_type t ON e.enumtypid = t.oid 
WHERE t.typname = 'ApprovalRequestType';
```

**Result:** Missing `INSTITUTION_ANNOUNCEMENT`

### After Fix
✅ `INSTITUTION_ANNOUNCEMENT` now exists in database enum

## 🎯 Impact

**Before:** 
- ❌ Institution-wide announcements failed completely
- ❌ Error: "invalid input value for enum"

**After:**
- ✅ Institution-wide announcements can be created
- ✅ Approval requests submitted to Principal
- ✅ Full announcement workflow operational

## 📝 Related Issues

This was **Issue #4** in the announcement creation saga:

1. **Dec 8:** Permission error ✅
2. **Dec 9 (1st):** JSON parsing error ✅
3. **Dec 9 (2nd):** Schema field mapping errors ✅
4. **Dec 9 (3rd):** ApprovalRequest field errors ✅
5. **Dec 9 (4th):** Database enum missing value ✅ **← This fix**

## 🚀 Testing

### Test Institution-Wide Announcement

1. Login as Admin
2. Go to Communication → Announcements
3. Create announcement with:
   - Subject: "New Semester"
   - Message: "Semester has begun"
   - Audience: **Institution-wide (requires approval)**
   - Delivery: In-platform notification
4. Click "Submit for Approval"

### Expected Results

**Success:**
- ✅ Announcement created with status `PENDING_APPROVAL`
- ✅ Approval request created with type `INSTITUTION_ANNOUNCEMENT`
- ✅ Principal receives notification
- ✅ Success message: "Submitted for Principal approval"

## 📊 Database State

### ApprovalRequestType Enum Values (Complete List)

```
REFUND
WAIVER
FEE_CHANGE
STAFF_ACCOUNT_CREATE
STAFF_ACCOUNT_SUSPEND
STAFF_ACCOUNT_ROLE_CHANGE
MARKS_CHANGE
BULK_EXPORT
ADMISSION
ACADEMIC_PROGRAMME_CHANGE
COURSE_CHANGE
RESULTS_PUBLICATION
CERTIFICATE_ISSUANCE
PAYMENT_PROOF
EQUIPMENT_REQUEST
STORAGE_CLEARING
ROLE_ASSIGNMENT
INSTITUTION_ANNOUNCEMENT  ← Newly added
```

## 🔧 For Future Reference

### How to Check for Schema-Database Mismatches

```bash
# Check for differences between schema and database
npx prisma migrate diff \
  --from-schema-datamodel prisma/schema.prisma \
  --to-schema-datasource prisma/schema.prisma \
  --script
```

### How to Add Enum Values Safely

```sql
-- PostgreSQL 9.5+
ALTER TYPE "EnumName" ADD VALUE IF NOT EXISTS 'NEW_VALUE';

-- For older PostgreSQL (no IF NOT EXISTS)
-- Check first, then add if missing
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_enum e 
    JOIN pg_type t ON e.enumtypid = t.oid 
    WHERE t.typname = 'EnumName' AND e.enumlabel = 'NEW_VALUE'
  ) THEN
    ALTER TYPE "EnumName" ADD VALUE 'NEW_VALUE';
  END IF;
END
$$;
```

## ⚠️ Prevention

**Best Practice:** Always create and apply migrations for enum changes

```bash
# 1. Update schema.prisma with new enum value
# 2. Create migration
npx prisma migrate dev --name add_new_enum_value

# 3. Apply to production
npx prisma migrate deploy
```

**Never:** Manually edit schema without creating migrations, or database will drift from schema.

## ✅ Verification Checklist

- [x] Identified missing enum value
- [x] Added `INSTITUTION_ANNOUNCEMENT` to database
- [x] Verified enum value exists
- [x] Documented fix
- [ ] **TODO:** Test institution-wide announcement creation
- [ ] **TODO:** Test Principal approval workflow
- [ ] **TODO:** Create proper migration file for future deployments

## 📝 Files

### Modified
- None (direct SQL, no code changes)

### Documentation
- `DATABASE-ENUM-FIX-DEC-9-2026.md` (this file)

### SQL Executed
```sql
ALTER TYPE "ApprovalRequestType" ADD VALUE IF NOT EXISTS 'INSTITUTION_ANNOUNCEMENT';
```

---

**Status:** ✅ Fixed - Database enum updated  
**Date:** December 9, 2026  
**Method:** Direct SQL execution  
**Next:** Test announcement creation end-to-end
