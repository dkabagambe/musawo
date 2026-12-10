# 2FA Removal and Fixes - December 10, 2026

## Summary
Removed all 2FA (Two-Factor Authentication) references from the system as it's not currently in use, fixed theme persistence across navigation, removed unnecessary access control warning, fixed staff suspension request 404 error, and fixed audit log text visibility in dark mode.

## Changes Made

### 1. ✅ 2FA Removal

#### Profile Pages - Removed 2FA Sections
- **Director Profile** (`src/app/(director)/director/profile/ProfileEditForm.tsx`)
  - Removed 2FA section from profile form
  - Removed `totpEnabled` prop and related imports
  - Updated `src/app/(director)/director/profile/page.tsx` to not fetch or pass `totpEnabled`

- **Principal Profile** (`src/app/(principal)/principal/profile/ProfileEditForm.tsx`)
  - Removed 2FA section from profile form
  - Removed `totpEnabled` prop and related imports
  - Updated `src/app/(principal)/principal/profile/page.tsx` to not fetch or pass `totpEnabled`

- **Admin Profile** (`src/app/(admin)/admin/profile/ProfileEditForm.tsx`)
  - Removed 2FA section from profile form
  - Removed `totpEnabled` prop and related imports
  - Updated `src/app/(admin)/admin/profile/page.tsx` to not fetch or pass `totpEnabled`

- **System/IT Profile** (`src/app/(system)/system/profile/page.tsx`)
  - Removed `TwoFactorSetup` component usage
  - Removed `totpEnabled` from database query
  - Updated `ProfileEditForm.tsx` to remove `totpEnabled` prop

#### Staff Accounts Page
- **File**: `src/app/(director)/director/staff/page.tsx`
  - ✅ Removed "2FA" column from staff table
  - ✅ Removed `totpEnabled` from database query
  - ✅ Removed Reset2FA button imports and usage
  - ✅ Removed access control warning message

#### Approval Detail Page
- **File**: `src/app/(director)/director/approvals/[id]/page.tsx`
  - ✅ Removed high-risk 2FA warning message that appeared on approval requests

### 2. ✅ Fixed Staff Suspension 404 Error

**Problem**: Clicking "Request suspend" for staff resulted in 404 error because `/director/approvals/new` page didn't exist.

**Solution**: 
- Created `src/app/(director)/director/staff/SuspendRequestButton.tsx` - client component that:
  - Prompts for suspension reason
  - Calls `/api/approvals` POST endpoint directly
  - Creates `STAFF_ACCOUNT_SUSPEND` approval request
  - Redirects to approvals inbox on success
- Updated `src/app/(director)/director/staff/page.tsx` to use the new button component

### 3. ✅ Fixed Theme Persistence Issue

**Problem**: Theme would revert to dark mode when navigating between tabs, even after selecting light mode.

**Solution**:
- Updated `src/components/ui/ThemeSync.tsx`:
  - Now checks if current theme differs from DB theme and updates accordingly
  - Keeps theme synced across component lifecycles

- Updated all profile forms to reload page after theme change:
  - `src/app/(director)/director/profile/ProfileEditForm.tsx`
  - `src/app/(principal)/principal/profile/ProfileEditForm.tsx`
  - `src/app/(admin)/admin/profile/ProfileEditForm.tsx`
  - Now calls `window.location.reload()` after successful theme update

**Verification**: Theme only affects authenticated pages (dashboard layouts). Public pages remain unaffected as they don't use `AuthenticatedThemeProvider`.

### 4. ✅ Fixed Audit Log Text Visibility in Dark Mode

**Problem**: "What happened" column text in audit logs was using `text-gray-800` which is not visible on dark backgrounds.

**Solution**:
- Updated `src/app/(director)/director/audit/page.tsx`
- Changed text color from `text-gray-800` to `text-foreground`
- Text now adapts to current theme (dark text on light, light text on dark)

### 5. ✅ Removed Unnecessary Access Control Warning

**Problem**: Staff accounts page displayed warning: "Access control: Creating, suspending, or changing roles for staff accounts requires a formal approval request. Director accounts can only be created via the seed script or CLI."

**Solution**:
- Removed the entire warning card from `src/app/(director)/director/staff/page.tsx`

## Files Modified

1. `src/app/(director)/director/approvals/[id]/page.tsx` - Removed 2FA warning
2. `src/app/(director)/director/audit/page.tsx` - Fixed text visibility
3. `src/app/(director)/director/staff/page.tsx` - Removed 2FA column, warning, and fixed suspension
4. `src/app/(director)/director/staff/SuspendRequestButton.tsx` - **NEW FILE** - Suspension request component
5. `src/app/(director)/director/profile/ProfileEditForm.tsx` - Removed 2FA, fixed theme
6. `src/app/(director)/director/profile/page.tsx` - Removed totpEnabled
7. `src/app/(principal)/principal/profile/ProfileEditForm.tsx` - Removed 2FA, fixed theme
8. `src/app/(principal)/principal/profile/page.tsx` - Removed totpEnabled
9. `src/app/(admin)/admin/profile/ProfileEditForm.tsx` - Removed 2FA, fixed theme
10. `src/app/(admin)/admin/profile/page.tsx` - Removed totpEnabled
11. `src/app/(system)/system/profile/page.tsx` - Removed TwoFactorSetup usage
12. `src/app/(system)/system/profile/ProfileEditForm.tsx` - Removed totpEnabled prop
13. `src/components/ui/ThemeSync.tsx` - Fixed theme persistence

## Testing Recommendations

### 2FA Removal
- [ ] Verify no 2FA sections appear in any profile pages (Director, Principal, Admin, System IT)
- [ ] Verify no 2FA column in staff accounts table
- [ ] Verify no 2FA warning on approval detail pages

### Theme Persistence
- [ ] Login as Director, change theme to "light"
- [ ] Navigate between different tabs (Dashboard, Approvals, Students, etc.)
- [ ] Verify theme stays as "light" across all navigations
- [ ] Repeat for "dark" and "system" themes
- [ ] Test with Principal, Admin roles

### Staff Suspension
- [ ] Go to Director > Staff Accounts
- [ ] Click "Request suspend" on any non-director staff
- [ ] Enter suspension reason (min 10 characters)
- [ ] Verify approval request is created successfully
- [ ] Verify redirect to approvals inbox

### Audit Logs Dark Mode
- [ ] Switch to dark theme
- [ ] Navigate to Director > Audit Logs
- [ ] Verify "What happened" column text is clearly visible

### Access Control Warning
- [ ] Navigate to Director > Staff Accounts
- [ ] Verify no yellow warning box appears at the top

## Notes

- 2FA functionality is still present in the codebase (database schema, API routes, etc.) but hidden from UI
- Can be re-enabled in the future by reverting these UI changes
- Theme changes now require a page reload to fully apply, ensuring consistent behavior
- Public pages (login, landing, etc.) are unaffected by theme settings
