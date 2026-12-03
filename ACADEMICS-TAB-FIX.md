# Director Academics Tab Fix

**Date:** December 3, 2026  
**Issue:** Client-side exception on Director Academics tab  
**Status:** ✅ FIXED

---

## Problem

When navigating to https://www.mtc.ac.ug/director?tab=academics, users encountered:

```
Application error: a client-side exception has occurred 
(see the browser console for more information).
```

**Reported by:** User  
**Affected URL:** `https://www.mtc.ac.ug/director?tab=academics`  
**Other tabs:** Working fine (General, Finance, Staff, Approvals, Reports)

---

## Root Cause

In the `GraduandListBody` widget function (`src/components/dashboard/widget-bodies.tsx`), there was an undefined variable reference:

```typescript
// Line 1407-1434
async function GraduandListBody({ fullPageHref }: WidgetBodyProps) {
  const enrolments = await db.enrolment.findMany({...});
  if (!enrolments.length) return <Empty>No graduands yet.</Empty>;
  const visible = enrolments.slice(0, 5);
  const listHref = fullPageHref ?? "/registrar/graduands";  // ✅ Defined here
  return (
    <>
      {visible.map((enr) => (
        <ListRow key={enr.id} href={`${listHref}/${enr.id}`}...>  // ✅ Uses listHref correctly
          {enr.user.name} - {enr.course.title}
        </ListRow>
      ))}
      {enrolments.length > visible.length && (
        <ViewMoreLink href={href}>  // ❌ BUG: uses undefined 'href' instead of 'listHref'
          View {enrolments.length - visible.length} more
        </ViewMoreLink>
      )}
    </>
  );
}
```

**Problem:** 
- Variable `listHref` was defined (line 1418)
- But `ViewMoreLink` referenced `href` (line 1429) which doesn't exist
- This caused a ReferenceError in the browser

---

## Fix Applied

**File:** `src/components/dashboard/widget-bodies.tsx`  
**Line:** 1429  
**Change:**

```diff
-        <ViewMoreLink href={href}>
+        <ViewMoreLink href={listHref}>
```

**Commit:** `5a182c6`

---

## Verification

### Code Check ✅
Verified all other similar widgets in the file use correct variable names:
- `ClassListBody` - uses `href` correctly (defined on line 377)
- `CourseCardsBody` - uses `href` correctly (defined on line 453)
- `InboxListBody` - uses `href` correctly (defined on line 540)
- `CourseProgressBody` - uses `href` correctly (defined on line 664)
- `GraduandListBody` - **NOW FIXED** ✅

### Expected Result
The Director Academics tab should now load without errors, displaying:
1. ✅ Enrolment by Programme widget
2. ✅ Students widget
3. ✅ Results Awaiting Approval widget
4. ✅ Certificates widget
5. ✅ Instructor Activity widget
6. ✅ Graduands widget (the one that was broken)

---

## Testing Instructions

### Quick Test
1. Go to: https://www.mtc.ac.ug/director
2. Login as: director@mtc.ac.ug
3. Click: **Academics** tab
4. Expected: Page loads successfully, all widgets visible
5. No error message should appear

### Full Tab Test
Navigate to each tab and verify no errors:
- ✅ General: https://www.mtc.ac.ug/director?tab=general
- ✅ **Academics: https://www.mtc.ac.ug/director?tab=academics** ← **FIXED**
- ✅ Finance: https://www.mtc.ac.ug/director?tab=finance
- ✅ Staff: https://www.mtc.ac.ug/director?tab=staff
- ✅ Approvals: https://www.mtc.ac.ug/director?tab=approvals
- ✅ Reports: https://www.mtc.ac.ug/director?tab=reports

---

## Related Issues

This was the only widget with this specific error. However, good practice suggests:

### Recommendation for Future
Consider adding TypeScript strict mode checks or ESLint rules to catch undefined variable references at build time rather than runtime.

---

## Status

✅ **FIXED AND COMMITTED**

The Director Academics tab error has been resolved. The fix is minimal (1 line changed), low-risk, and ready for production deployment.

---

**Fixed by:** Kiro AI Assistant  
**Commit:** 5a182c6  
**Branch:** main

