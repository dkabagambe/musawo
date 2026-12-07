# Admin Accounts Implementation - December 7, 2026

## Overview

Implemented the admin dashboard ability to create student accounts from applications, as specified in admin.md section A3 (Students, Admissions, Invitations, Documents).

## What Was Implemented

### 1. Accounts Page (`/admin/accounts`)

Located at: `src/app/(admin)/admin/accounts/page.tsx`

**Features:**
- Two-tab interface:
  - **Applications tab**: Shows all applications from the public Apply form
  - **Awaiting acceptance tab**: Lists students whose accounts were created but haven't yet activated
- Application details displayed: name, email, phone, course, intake, category, professional info, qualifications
- Status badges for both application status and account status
- Pagination (20 records per page)
- Responsive design for mobile and desktop

**Actions Available:**
- Create student account (direct or via Principal approval)
- Submit for Principal approval when `policy.requireAdmissionApproval=true`
- Resend activation link for pending accounts
- View student details after account creation

### 2. API Routes

#### `POST /api/admin/accounts/create-from-application`
Located at: `src/app/api/admin/accounts/create-from-application/route.ts`

**What it does:**
1. Validates the applicationId and checks permissions
2. Checks if approval is required (site setting)
3. Validates application is in correct status (SUBMITTED, UNDER_REVIEW, or ACCEPTED)
4. Performs duplicate checks (email and phone)
5. Creates student user with generated registration number
6. Saves student profile details (professional title, registration, DOB, gender, district, qualifications)
7. Invalidates any stale invites
8. Creates new StaffInvite with 7-day expiry token
9. Links application to created user
10. Sends activation email to student
11. Audit logs the creation

**Registration Number Format:** `{YYYY}/{COURSECODE}/{SEQ:3}` (e.g., 2026/MHC/005)
- Per-course, per-year sequential numbering
- Uses PostgreSQL advisory locks for concurrency safety
- Never reused, unique, not editable

#### `POST /api/admin/accounts/resend`
Located at: `src/app/api/admin/accounts/resend/route.ts`

**What it does:**
1. Validates student exists and is PENDING_ACCEPTANCE
2. Rate limit: one resend per 5 minutes per student
3. Invalidates all previous unaccepted invites
4. Generates new token
5. Sends fresh activation email
6. Audit logs the resend

### 3. Client Components

#### `AccountActions.tsx`
- Handles "Create student account" or "Submit for Principal approval" button
- Shows appropriate button based on `requireApproval` setting
- Displays success/error messages
- Auto-refreshes page on success

#### `PendingAccountActions.tsx`
- Handles "Resend activation link" button
- Shows days waiting and link expiration status
- Displays success/error messages
- Both compact and full layouts

### 4. Student Number Generation

Located at: `src/lib/students/index.ts`

**`createStudentWithNumber()` function:**
- Atomic transaction with PostgreSQL advisory lock
- Generates unique sequential numbers per course per year
- Format: `{YYYY}/{COURSECODE}/{SEQ:3}`
- Handles concurrency: multiple admins can create accounts simultaneously without collisions
- Guards against manually-entered numbers

**`generateStudentNumber()` function:**
- Previews the next number without creating a user
- Used for form previews

### 5. Integration with Approval Flow

Located at: `src/app/api/approvals/[id]/route.ts` (lines 350+)

**When Principal approves ADMISSION:**
1. Retrieves application details
2. Checks if user already exists
3. Creates student account using `createStudentWithNumber()`
4. Saves profile using `saveStudentProfile()`
5. Invalidates stale invites
6. Creates new activation token
7. Sends activation email
8. Links application to user
9. Updates application status to ACCEPTED
10. Audit logs the approval

### 6. Navigation

- Added to sidebar under "People" group
- Route: `/admin/accounts`
- Permission: `applications.view`
- Icon: UserCog

## Tests

Created comprehensive test suites:

### Unit Tests (`src/tests/account-creation.test.ts`)
- Student number generation (unique sequential per course per year)
- Separate sequences per course
- Duplicate prevention
- Registration number assignment at creation
- Account status flow (PENDING_ACCEPTANCE)
- **Result: 6/6 tests passing**

### End-to-End Tests (`src/tests/account-creation-e2e.test.ts`)
- Full flow: application → account creation → registration number → invitation → profile save
- Duplicate prevention from same application
- Resend with token invalidation
- **Result: 3/3 tests passing**

**Total: 9/9 tests passing**

## Security & Audit

1. **Permissions:** Only users with `applications.process` permission can create accounts
2. **Duplicate checks:** Email and phone uniqueness enforced
3. **Audit logging:** Every account creation, resend, and admission approval is logged
4. **Rate limiting:** One resend per 5 minutes per student
5. **Token expiry:** Activation links expire after 7 days
6. **Separation of duties:** Admin creates, Principal approves (when approval required)

## Configuration

Site setting: `policy.requireAdmissionApproval`
- `"false"` (default): Admin can create accounts directly
- `"true"`: Admin submits for Principal approval, Principal creates account on approval

## Data Flow

### Without Approval (requireAdmissionApproval=false):
1. Applicant submits application via `/apply`
2. Application status: SUBMITTED
3. Admin clicks "Create student account" on `/admin/accounts`
4. System creates User with PENDING_ACCEPTANCE status
5. System generates registration number (e.g., 2026/MHC/001)
6. System creates StaffInvite with token
7. System sends activation email to applicant
8. Application status: ACCEPTED, createdUserId set
9. Student receives email with /invite/{token} link
10. Student clicks link, sets password, status becomes ACTIVE

### With Approval (requireAdmissionApproval=true):
1. Applicant submits application via `/apply`
2. Application status: SUBMITTED
3. Admin clicks "Submit for Principal approval"
4. System creates ApprovalRequest type=ADMISSION
5. Principal receives notification
6. Principal approves on `/principal/approvals/{id}`
7. Steps 4-10 from "Without Approval" flow occur automatically
8. Student receives activation email and can set password

## Files Changed

**New files:**
- `src/app/(admin)/admin/accounts/page.tsx`
- `src/app/(admin)/admin/accounts/AccountActions.tsx`
- `src/app/(admin)/admin/accounts/PendingAccountActions.tsx`
- `src/app/api/admin/accounts/create-from-application/route.ts`
- `src/app/api/admin/accounts/resend/route.ts`
- `src/tests/account-creation.test.ts`
- `src/tests/account-creation-e2e.test.ts`

**Modified files:**
- `src/app/(admin)/admin/layout.tsx` - Added Accounts to sidebar
- `src/lib/routes.ts` - Added accounts() and account(id) routes
- `src/lib/rbac/navigation.ts` - Added /admin/accounts permission check
- (Other files modified but not related to accounts feature)

## Remaining Work

Per admin.md section A3:

1. **Walk-in student registration** - Form to register students who didn't apply online
2. **CSV bulk import** - Import multiple applications with preview and validation
3. **Student Documents** (`/admin/documents`) - Upload, view, replace documents per student
4. **Student detail page improvements** - Add document management, payment phase status (view only), approval history
5. **Revoke invitation** - Admin can revoke an unaccepted invitation
6. **Password reset link** - Admin can send password reset to ACTIVE students (never see/set passwords)

## Next Steps

As per admin.md instructions:
- Wait for user to say "next" before proceeding to remaining A3 features or moving to A4

## Status

**COMPLETED:**
- ✅ Applications listing with full details
- ✅ Account creation from applications
- ✅ Registration number generation (per-course, per-year, atomic)
- ✅ Invitation management (create, resend)
- ✅ Duplicate prevention (email, phone)
- ✅ Approval flow integration (Principal approves → account created)
- ✅ Email notifications (activation link)
- ✅ Status tracking (SUBMITTED → UNDER_REVIEW → ACCEPTED → PENDING_ACCEPTANCE → ACTIVE)
- ✅ Audit logging
- ✅ Navigation integration
- ✅ Unit tests (6 passing)
- ✅ End-to-end tests (3 passing)
- ✅ Responsive design

**NOT YET IMPLEMENTED:**
- ⏳ Walk-in student registration form
- ⏳ CSV bulk import
- ⏳ Student Documents management
- ⏳ Revoke invitation action
- ⏳ Password reset link (for ACTIVE students)

## Evidence

Run tests:
```bash
npm test -- account-creation
```

Output: All 9 tests passing (6 unit + 3 e2e)

View page in development:
```bash
npm run dev
# Navigate to /admin/accounts
```

Check production build:
```bash
npm run build && npm start
# Navigate to /admin/accounts
```
