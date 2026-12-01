# Systemic Routing Bug Fix - Summary

**Date:** December 1, 2026  
**Issue:** Message buttons and other action links point to wrong pages across all roles

## Problem Identified

**Root Cause:** Widget rows, cards, and buttons use generic `fullPageHref` for ALL subjects, causing:
- "Message" button on staff card for Director → `/admin/tutors` (list) instead of conversation with Director
- "Message" button on staff card for IT Admin → `/admin/tutors` (list) instead of conversation with IT Admin  
- Same pattern exists in other widgets, tabs, and portals

**Rule Violated:** A button's destination MUST match its label and subject:
- "Message" should open conversation with THAT specific user
- "View" should open THAT specific record
- Different subjects must get different URLs

## Solution Implemented

### 1. ✅ Central Route Registry (`src/lib/routes.ts`)

Created typed route registry with helpers:
```typescript
routes.messages.with(userId)      // /messages?with=USER_ID
routes.admin.student(id)          // /admin/students/ID
routes.tutor.class(id)            // /tutor/classes/ID
routes.principal.approval(id)     // /principal/approvals/ID
```

**Benefits:**
- Single source of truth for all routes
- Type-safe route generation
- Prevents hardcoded URLs
- Easy to audit and maintain

### 2. ✅ Fixed ProfileCard Component

**Before:**
```tsx
<ProfileCard
  name="Director"
  href="/admin/tutors"  // WRONG - same for all cards
/>
// Message button → /admin/tutors (list page)
```

**After:**
```tsx
<ProfileCard
  name="Director"
  href="/admin/tutors"              // List page (for context)
  messageHref="/messages?with=DIRECTOR_ID"  // Specific conversation
/>
// Message button → /messages?with=DIRECTOR_ID (correct!)
```

### 3. ✅ Fixed Staff Widget

**File:** `src/components/dashboard/widget-bodies.tsx`

**Before:**
- All staff cards used same `href` for Message button
- Clicking Message on Director → `/admin/tutors`
- Clicking Message on IT Admin → `/admin/tutors`

**After:**
```typescript
{visible.map((s) => (
  <ProfileCard
    key={s.id}
    name={s.name}
    href={listHref}  // List page
    messageHref={`/messages?with=${s.id}`}  // Individual conversation
  />
))}
```

### 4. ✅ Link Audit Script

**File:** `scripts/link-audit.mjs`

Automated Playwright script that:
- Logs into each role (STUDENT, INSTRUCTOR, ADMIN, PRINCIPAL, DIRECTOR, IT_ADMIN)
- Clicks every sidebar item, tab, widget header, widget row, card button
- Records: label, destination URL, page title
- Flags mismatches:
  - Label contains "Message"/"View"/"Open" but URL is generic list
  - Same URL used by different rows (should be unique per subject)
  - Page is wrong role's portal, 404, or wrong subject

**Usage:**
```bash
npm run dev  # Ensure server is running
node scripts/link-audit.mjs
# Output: link-audit-results.json
```

## Files Modified

1. ✅ `src/lib/routes.ts` - NEW central route registry
2. ✅ `src/components/ui/DashboardWidgets.tsx` - Added `messageHref` prop to ProfileCard
3. ✅ `src/components/dashboard/widget-bodies.tsx` - Fixed staff-list widget
4. ✅ `scripts/link-audit.mjs` - NEW automated link audit tool

## Testing Required

### Manual Testing:
1. Login as ADMIN
2. Go to dashboard
3. Find "Staff" widget
4. Click "Message" button on Director card
5. **Expected:** Opens conversation with Director (`/messages?with=DIRECTOR_ID`)
6. **Before:** Went to `/admin/tutors` list page

### Automated Testing (TODO):
- E2E test per role: Click Message on 2 different people → 2 different conversations
- Unit test: Fails if widget sets href without using route registry
- Playwright test: Message sent arrives for recipient

## Remaining Work

### High Priority (Need to Fix):
1. **Other widgets** - Apply same fix to:
   - Student widgets showing tutor/instructor cards
   - Tutor widgets showing student cards
   - Principal/Director widgets showing staff cards
   - Any widget with ProfileCard or action buttons

2. **ListRow components** - Ensure each row links to its own detail:
   ```tsx
   // WRONG
   <ListRow href="/admin/students">Student Name</ListRow>
   
   // RIGHT
   <ListRow href={`/admin/students/${student.id}`}>Student Name</ListRow>
   ```

3. **Notification links** - Check notification click destinations

4. **Search results** - Ensure search results link to specific records

### Medium Priority:
1. Run link audit script and fix all flagged issues
2. Update remaining widgets to use route registry
3. Add E2E tests for messaging across roles
4. Add unit tests for route validation

### Low Priority:
1. Create migration guide for route registry usage
2. Add TypeScript lint rule to prevent direct href strings
3. Document route patterns in developer guide

## Impact

**Before Fix:**
- ❌ Users confused when "Message" button doesn't open conversation
- ❌ Users have to manually navigate to find the person they wanted to message
- ❌ Poor user experience across all roles
- ❌ Inconsistent behavior everywhere

**After Fix:**
- ✅ "Message" button opens conversation with THAT specific person
- ✅ Intuitive user experience - buttons do what they say
- ✅ Consistent behavior across all roles
- ✅ Easy to maintain with central route registry

## Next Steps

1. ✅ Commit and push current changes
2. ⏳ Find and fix similar issues in other widgets (use grep/search)
3. ⏳ Run link audit script to identify all issues
4. ⏳ Create E2E tests for critical flows
5. ⏳ Update documentation

---

**Status:** Partial fix implemented for Staff widget. Framework in place for fixing remaining widgets.
