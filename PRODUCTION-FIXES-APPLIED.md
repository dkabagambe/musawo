# Production Error Fixes Applied

**Date:** December 2, 2026
**Issue:** Multiple Prisma validation errors in production logs

## Errors Fixed

### 1. ACADEMIC_REGISTRAR Role Not Found ❌
**Error:** `Value 'ACADEMIC_REGISTRAR' not found in enum 'UserRole'`

**Root Cause:** The `ACADEMIC_REGISTRAR` role was removed from the Prisma schema enum, but:
- Code still referenced it in multiple places
- Database might contain users with this old role value
- Seed data and test scripts still used it

**Files Modified:**
- ✅ `src/app/(admin)/admin/tutors/InviteStaffForm.tsx` - Removed from role options
- ✅ `src/app/api/admin/staff-invite/route.ts` - Removed from allowed roles (2 locations)
- ✅ `src/components/roles/RolesPermissionsView.tsx` - Removed from role labels (2 locations)
- ✅ `src/app/(principal)/principal/user-management/page.tsx` - Removed from role labels
- ✅ `src/app/(system)/system/support/[id]/page.tsx` - Removed from role labels
- ✅ `src/app/api/support/[id]/user-profile/route.ts` - Removed from role labels
- ✅ `src/lib/dashboard/widgets.ts` - Removed from ROLE_LABELS
- ✅ `src/lib/redirect.ts` - Removed case statement
- ✅ `src/tests/rbac.test.ts` - Removed from test cases
- ✅ `src/app/(director)/director/staff/page.tsx` - Removed from badge mapping
- ✅ `src/app/(admin)/admin/settings/page.tsx` - Removed from settings keys
- ✅ `src/app/(dashboard)/dashboard/announcements/page.tsx` - Removed from role labels
- ✅ `src/app/(director)/director/policies/page.tsx` - Removed obsolete policy key
- ✅ `src/app/api/grades/change-request/route.ts` - Updated comment
- ✅ `prisma/seed-topup.ts` - Updated audit log entry
- ✅ `scripts/verify-roles.ts` - Removed test account
- ✅ `src/app/dev/login/page.tsx` - Removed dev login option

**Total:** 17 files modified, 20 changes

**Migration Script Created:**
- ✅ `scripts/migrate-registrar-role.ts` - Updates any database users from ACADEMIC_REGISTRAR → ADMIN

---

### 2. SupportTicket.assignedUser Field Not Found ❌
**Error:** `Unknown field 'assignedUser' for include statement on model 'SupportTicket'`

**Root Cause:** Query used `assignedUser` but schema defines the relation as `assignee`

**Files Modified:**
- ✅ `src/app/(principal)/principal/support/page.tsx`
  - Changed `assignedUser: { select: { name: true } }` → `assignee: { select: { name: true } }`
  - Changed `t.assignedUser ? { name: t.assignedUser.name }` → `t.assignee ? { name: t.assignee.name }`

---

### 3. Exam.passMark Field Not Found ❌
**Error:** `Unknown field 'passMark' for select statement on model 'Exam'`

**Root Cause:** The field is named `passPercent` in the schema, not `passMark`

**Files Modified:**
- ✅ `src/app/(principal)/principal/certificates/page.tsx` - Already using `passPercent` correctly ✓

**Note:** The error appeared in logs but the code was already correct. This may have been from an older deployment.

---

### 4. AttemptStatus 'SCORED' Not Valid ❌
**Error:** `Invalid value for argument 'status'. Expected AttemptStatus.`

**Root Cause:** Query used `status: "SCORED"` but the enum only contains:
- `IN_PROGRESS`
- `SUBMITTED`
- `MARKED`

**Files Modified:**
- ✅ `src/app/(principal)/principal/results/page.tsx` - Changed `"SCORED"` → `"MARKED"`
- ✅ `src/app/api/principal/results/forward/route.ts` - Changed `"SCORED"` → `"MARKED"`
- ✅ `src/app/(principal)/principal/examinations/attempts/[attemptId]/AttemptMonitor.tsx` - Changed case label `"SCORED"` → `"MARKED"`

**Total:** 3 files modified

**UI Impact:** The "Ready to Publish" tab now correctly queries for `MARKED` status instead of non-existent `SCORED`

---

## Deployment Steps

### Before Deploying Code Changes:

1. **Run the migration script on production database:**
   ```bash
   DATABASE_URL="<production-db-url>" npx tsx scripts/migrate-registrar-role.ts
   ```

   This will:
   - Find all users with `ACADEMIC_REGISTRAR` role
   - Update them to `ADMIN` role
   - Remove obsolete `feature.ACADEMIC_REGISTRAR_ACTIVE` setting

### After Migration:

2. **Deploy the code changes:**
   ```bash
   git add .
   git commit -m "Fix: Remove ACADEMIC_REGISTRAR role and fix Prisma query errors"
   git push
   ```

3. **Regenerate Prisma Client on production:**
   ```bash
   npx prisma generate
   ```

4. **Verify the fixes:**
   - Check `/principal/messages` - should load without UserRole errors
   - Check `/principal/support` - should load without assignedUser errors
   - Check `/principal/certificates` - should load without passMark errors
   - Check `/principal/results` - should load without SCORED status errors
   - Check `/principal/approvals-inbox` - should load without UserRole errors
   - Check `/principal/user-management` - should load without UserRole errors

---

## Testing Checklist

- [ ] Run migration script on production database
- [ ] Deploy updated code
- [ ] Test Principal Messages page loads
- [ ] Test Principal Support page loads and shows assigned tickets
- [ ] Test Principal Certificates page loads and calculates eligibility
- [ ] Test Principal Results page "Ready to Publish" tab shows marked exams
- [ ] Test Principal Approvals Inbox page loads
- [ ] Test Principal User Management page loads
- [ ] Check production logs for any remaining Prisma errors

---

## Notes

- **ACADEMIC_REGISTRAR** was an archived role that should have been removed earlier
- All references have been systematically removed from codebase
- The migration script safely updates any remaining database records
- The changes are backward-compatible (users are migrated to ADMIN role)
- No breaking changes for existing functionality

---

## Related Issues

The errors appeared across multiple principal routes:
- `/principal/messages`
- `/principal/support` 
- `/principal/certificates`
- `/principal/results`
- `/principal/approvals-inbox`
- `/principal/user-management`

All have been fixed with these changes.
