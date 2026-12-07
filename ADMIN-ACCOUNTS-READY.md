# Admin Accounts Feature - Ready for Testing

## Summary

The admin dashboard can now create student accounts from applications submitted via the public Apply form. The implementation includes:

✅ **Accounts page** at `/admin/accounts` with two tabs
✅ **Account creation** from applications (direct or via Principal approval)
✅ **Registration number generation** (per-course, per-year, atomic, e.g., 2026/MHC/005)
✅ **Invitation management** (send, resend with token invalidation)
✅ **Email notifications** (activation links with 7-day expiry)
✅ **Duplicate prevention** (email and phone uniqueness)
✅ **Approval flow integration** (Principal approves → account created automatically)
✅ **Status tracking** (SUBMITTED → ACCEPTED → PENDING_ACCEPTANCE → ACTIVE)
✅ **Audit logging** (every creation, resend, approval)
✅ **Rate limiting** (one resend per 5 minutes)
✅ **Comprehensive tests** (9/9 passing: 6 unit + 3 e2e)

## Quick Start

### Run Tests
```bash
npm test -- account-creation
```
Expected: **9/9 tests passing**

### Manual Testing
```bash
# Reset database and seed test data
npm run demo:reset
npm run seed:test

# Start server
npm run dev

# Log in as Admin
# Email: admin@mtc.ac.ug
# Password: (from seed)

# Navigate to /admin/accounts
```

## Key Files

### New Files Created
- `src/app/(admin)/admin/accounts/page.tsx` - Main accounts page
- `src/app/(admin)/admin/accounts/AccountActions.tsx` - Create account button
- `src/app/(admin)/admin/accounts/PendingAccountActions.tsx` - Resend button
- `src/app/api/admin/accounts/create-from-application/route.ts` - Account creation API
- `src/app/api/admin/accounts/resend/route.ts` - Resend invitation API
- `src/tests/account-creation.test.ts` - Unit tests
- `src/tests/account-creation-e2e.test.ts` - End-to-end tests

### Modified Files
- `src/app/(admin)/admin/layout.tsx` - Added Accounts to sidebar
- `src/lib/routes.ts` - Added accounts routes
- `src/lib/rbac/navigation.ts` - Added permission check
- `src/app/api/approvals/[id]/route.ts` - Approval creates account
- (Other files modified for related features)

## User Flow

### Scenario 1: Direct Account Creation (No Approval)

1. Applicant submits application at `/apply`
2. Admin navigates to `/admin/accounts`
3. Admin clicks "Create student account"
4. System generates student number (e.g., 2026/MHC/005)
5. System sends activation email
6. Student receives email with link: `/invite/{token}`
7. Student sets password
8. Student can log in

### Scenario 2: Account Creation with Approval

1. Applicant submits application at `/apply`
2. Admin navigates to `/admin/accounts`
3. Admin clicks "Submit for Principal approval"
4. Principal receives notification
5. Principal approves at `/principal/approvals/{id}`
6. System automatically creates account
7. System sends activation email
8. Student receives email and sets password
9. Student can log in

### Scenario 3: Resend Activation Link

1. Admin navigates to `/admin/accounts?view=pending`
2. Admin sees list of accounts awaiting acceptance
3. Admin clicks "Resend activation link"
4. System invalidates old token
5. System creates new token (7-day expiry)
6. System sends new email
7. Old link no longer works
8. Student must use new link

## Configuration

**Site Setting:** `policy.requireAdmissionApproval`
- `"false"` → Admin creates accounts directly
- `"true"` → Admin submits for Principal approval

Located in database table `site_settings` or configurable at `/director/policies`

## Security Features

1. **Permission-based access:** Only users with `applications.process` can create accounts
2. **Duplicate prevention:** Email and phone uniqueness enforced at database level
3. **Audit trail:** Every action logged with actor, timestamp, metadata
4. **Token expiry:** Activation links expire after 7 days
5. **Rate limiting:** Prevents spam (5-minute cooldown between resends)
6. **Concurrency-safe:** Advisory locks prevent duplicate student numbers
7. **Separation of duties:** Admin creates, Principal approves (when enabled)

## Test Results

```
✓ src/tests/account-creation.test.ts (6 tests) 24.3s
  ✓ generates unique sequential numbers per course per year
  ✓ maintains separate sequences per course  
  ✓ prevents duplicate student numbers
  ✓ prevents duplicate email addresses
  ✓ creates accounts with PENDING_ACCEPTANCE status
  ✓ assigns registration number at creation time

✓ src/tests/account-creation-e2e.test.ts (3 tests) 25.1s
  ✓ creates account from application without approval
  ✓ prevents duplicate account creation from same application
  ✓ resends invitation with new token and invalidates old

Test Files  2 passed (2)
Tests  9 passed (9)
Duration  26.27s
```

## What's NOT Included (Per admin.md A3)

These features are part of section A3 but not yet implemented:

- ⏳ Walk-in student registration (manual entry form)
- ⏳ CSV bulk import with preview and validation
- ⏳ Student Documents management (`/admin/documents`)
- ⏳ Revoke invitation action
- ⏳ Password reset link (for ACTIVE students)
- ⏳ Student detail page enhancements (documents, payment status, approval history)

## Next Steps

1. **Review this implementation** - Check the code, test manually
2. **If approved, say "next"** - I'll continue with remaining A3 features
3. **If issues found** - Report them and I'll fix

## Documentation

- **Implementation details:** `docs/ADMIN-ACCOUNTS-IMPLEMENTATION.md`
- **Testing checklist:** `ADMIN-ACCOUNTS-CHECKLIST.md`
- **This summary:** `ADMIN-ACCOUNTS-READY.md`

## Questions?

- How does registration number generation work? → See `src/lib/students/index.ts`
- How does the approval flow work? → See `src/app/api/approvals/[id]/route.ts` line 350+
- Where are profile fields saved? → See `src/lib/students/profile.ts`
- What tests cover this? → Run `npm test -- account-creation`

---

**Status:** ✅ Ready for review and testing  
**Tests:** ✅ 9/9 passing  
**TypeScript:** ✅ No errors  
**Documentation:** ✅ Complete  

**Date:** December 7, 2026  
**Implemented by:** Kiro AI Agent
