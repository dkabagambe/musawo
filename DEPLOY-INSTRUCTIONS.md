# Deployment Instructions - Production Error Fixes

## Critical: Run These Steps in Order

### Step 1: Backup Database (Recommended)
```bash
# If using Vercel Postgres or similar, take a snapshot first
# Or export backup:
pg_dump $DATABASE_URL > backup_$(date +%Y%m%d_%H%M%S).sql
```

### Step 2: Run Migration Script on Production Database
This must be done **BEFORE** deploying the code changes.

```bash
# Set your production database URL
export DATABASE_URL="postgresql://user:password@host:port/database"

# Run the migration
npx tsx scripts/migrate-registrar-role.ts
```

Expected output:
```
Starting ACADEMIC_REGISTRAR → ADMIN migration...

Found N user(s) with ACADEMIC_REGISTRAR role:
  - [User Name] ([email])

Updating roles to ADMIN...
✓ Updated N user(s) to ADMIN role
✓ Removed N obsolete setting(s)

✅ Migration complete!
```

If you see "No ACADEMIC_REGISTRAR users found", that's fine - proceed to next step.

### Step 3: Deploy Code Changes

#### Option A: Via Git + Vercel/Netlify
```bash
git add .
git commit -m "fix: Remove ACADEMIC_REGISTRAR role and fix Prisma schema mismatches

- Removed all references to deprecated ACADEMIC_REGISTRAR role
- Fixed SupportTicket assignedUser → assignee
- Fixed AttemptStatus SCORED → MARKED
- Added migration script for database cleanup
"
git push origin main
```

The deployment will automatically:
- Install dependencies
- Run `prisma generate`
- Build the Next.js app
- Deploy to production

#### Option B: Manual Deployment
```bash
# Install dependencies
npm install

# Generate Prisma client
npx prisma generate

# Build
npm run build

# Deploy to your hosting platform
```

### Step 4: Verify Deployment

Test these critical routes in production:

1. **Messages:** https://your-domain.com/principal/messages
   - Should load without "ACADEMIC_REGISTRAR not found" error

2. **Support:** https://your-domain.com/principal/support
   - Should load without "assignedUser" field error
   - Should show assigned tickets correctly

3. **Certificates:** https://your-domain.com/principal/certificates
   - Should load without "passMark" field error
   - Should calculate eligibility correctly

4. **Results:** https://your-domain.com/principal/results
   - Should load without "SCORED" status error
   - "Ready to Publish" tab should show marked exams

5. **Approvals Inbox:** https://your-domain.com/principal/approvals-inbox
   - Should load without role validation errors

6. **User Management:** https://your-domain.com/principal/user-management
   - Should load user list correctly

### Step 5: Check Production Logs

Monitor your logs for 10-15 minutes after deployment:

```bash
# Vercel
vercel logs --follow

# Or check your hosting dashboard
```

Look for:
- ✅ No more Prisma validation errors
- ✅ No "ACADEMIC_REGISTRAR not found" errors
- ✅ No "assignedUser" field errors
- ✅ No "passMark" field errors
- ✅ No "SCORED" status errors

### Step 6: Test User Workflows

Log in as different roles and verify:
- [ ] Principal can view messages
- [ ] Principal can see support tickets with assignees
- [ ] Principal can see certificate eligibility
- [ ] Principal can see exam results ready to publish
- [ ] Admin can invite staff (no ACADEMIC_REGISTRAR option)
- [ ] All dashboards load correctly

---

## Rollback Plan (If Needed)

If something goes wrong:

### 1. Revert Code Deployment
```bash
git revert HEAD
git push origin main
```

### 2. Restore Database Users (if needed)
If you need to restore ACADEMIC_REGISTRAR users:
```sql
-- Only if you absolutely need to rollback
UPDATE users SET role = 'ACADEMIC_REGISTRAR' WHERE email IN (
  'registrar@mtc.ac.ug'  -- list specific emails
);
```

**Note:** You'd also need to revert the Prisma schema change and redeploy.

---

## Summary of Changes

- **20 code changes** across 17 files
- **1 migration script** created
- **4 error types** fixed:
  1. ACADEMIC_REGISTRAR enum value (database + code)
  2. assignedUser field name (code)
  3. passMark field name (already correct)
  4. SCORED status value (code)

## Files Changed

See `PRODUCTION-FIXES-APPLIED.md` for detailed list.

---

## Support

If you encounter issues:

1. Check production logs first
2. Verify migration script ran successfully
3. Ensure Prisma client regenerated (`npx prisma generate`)
4. Check that all principal routes are accessible
5. Review the error messages for any remaining schema mismatches

## Questions?

- Review `PRODUCTION-FIXES-APPLIED.md` for technical details
- Check `scripts/migrate-registrar-role.ts` for migration logic
- All changes are backward-compatible (users migrated to ADMIN role)
