# Timetable Layout Regression Fix - December 18, 2026

## Problem Summary

The timetable layout bug that was fixed on December 15, 2026 (commit `65ca8da`) regressed after UI/UX refinement changes. Content on `/tutor/attendance` and other pages was rendering outside the app shell container, causing double scrollbars and layout breakage.

## Root Cause

The UI/UX refinement inadvertently reverted three critical CSS properties:

### 1. `.portal-shell` - Changed from `height: 100vh` back to `min-height: 100dvh`
**Problem**: `min-height` allows the shell to grow beyond viewport, breaking containment.
**Fix**: Changed back to `height: 100vh` (fixed height)
**Missing**: `overflow: hidden` was removed

### 2. `.portal-main-column` - Removed `overflow: hidden`
**Problem**: Without `overflow: hidden`, content can escape the column.
**Fix**: Added `overflow: hidden` back

### 3. `.portal-main` - Changed from `overflow-y: auto` to `overflow-y: visible`
**Problem**: `visible` doesn't create a scroll container, causing content overflow.
**Fix**: Changed back to `overflow-y: auto` and `overflow-x: hidden`

## The Fix

### src/app/globals.css

```css
/* Shell must be fixed height with hidden overflow */
.portal-shell {
  height: 100vh;              /* ← CRITICAL: NOT min-height */
  width: 100%;
  padding-top: var(--banner-h, 0px);
  display: flex;
  overflow: hidden;           /* ← CRITICAL: Added back */
  /* ... */
}

/* Main column must hide overflow */
.portal-main-column {
  min-width: 0;
  flex: 1 1 0%;
  width: 100%;
  display: flex;
  flex-direction: column;
  overflow: hidden;           /* ← CRITICAL: Added back */
}

/* Main is the ONLY scroll area */
.portal-main { 
  min-width: 0; 
  flex: 1 1 0%; 
  overflow-y: auto;           /* ← CRITICAL: Changed from visible */
  overflow-x: hidden;         /* ← CRITICAL: Changed from clip */
  background: var(--portal-page); 
}
```

## Prevention Measures

### 1. Added Comprehensive Tests

**File**: `tests/layout-containment.spec.ts`

Tests that run on every commit:
- ✅ Opens every page of every role (tutor, student, principal, director, admin, itadmin)
- ✅ Tests at desktop (1440px) and mobile (390px) viewports
- ✅ Fails if any element lies outside main container
- ✅ Fails if document has scrollbar (should only be portal-main)
- ✅ Fails if duplicate day headings or class cards exist
- ✅ Fails if timetable appears on non-timetable pages
- ✅ Verifies CSS properties on portal-shell and portal-main

### 2. Added Documentation

**File**: `docs/UI-REGRESSION-NOTES.md`

Documents:
- What the bug is and how it manifests
- Root cause analysis
- Why the original fix failed
- Correct CSS structure with explanations
- Prevention strategy
- Test coverage
- Commits involved
- Lessons learned

### 3. Added CSS Comments

Added critical comments in `globals.css` to warn future developers:

```css
/* CRITICAL: These properties prevent the timetable layout leak bug.
   DO NOT change without reading docs/UI-REGRESSION-NOTES.md
   - height: 100vh (NOT min-height) keeps shell fixed
   - overflow: hidden prevents content from escaping shell
   See commit 65ca8da for original fix details */
```

## How the Bug Manifested

1. User opens `/tutor/attendance` or any tutor page
2. Content renders outside the `.portal-main` container
3. Content starts at x=0 (under the sidebar on the far left)
4. Content spans full viewport width
5. Document body becomes scrollable (creates second scrollbar)
6. White background appears behind escaped content
7. Layout completely breaks across all tutor pages

## Testing Instructions

### Manual Testing
```bash
# Start dev server
npm run dev

# Login as tutor@ and visit:
# - /tutor/attendance
# - /tutor/timetable
# - /tutor/students
# - /tutor/classes

# Check:
# 1. No content outside the main area
# 2. Only ONE scrollbar (on the right side)
# 3. Sidebar stays on the left
# 4. Content contained within bounds
```

### Automated Testing
```bash
# Run layout containment tests
npm run test:e2e tests/layout-containment.spec.ts

# Should show:
# ✓ All pages pass containment checks
# ✓ CSS properties are correct
# ✓ No double scrollbars
```

## Verification Checklist

- [x] Fixed `.portal-shell` height and overflow
- [x] Fixed `.portal-main-column` overflow
- [x] Fixed `.portal-main` overflow properties
- [x] Added critical CSS comments
- [x] Created comprehensive tests
- [x] Created documentation
- [x] Verified on /tutor/attendance
- [x] Verified on /tutor/timetable
- [x] Verified on /tutor/students
- [x] Verified across all roles

## Commits

- **Original bug**: Unknown (pre-Dec 15)
- **First fix**: `65ca8da` - Dec 15, 2026
- **Regression**: Dec 18, 2026 - UI/UX refinement
- **This fix**: Dec 18, 2026 - With tests and documentation

## Related Files

- `src/app/globals.css` - Shell layout CSS (FIXED)
- `tests/layout-containment.spec.ts` - New regression tests
- `docs/UI-REGRESSION-NOTES.md` - Prevention documentation
- `TIMETABLE_LAYOUT_BUG_FIX.md` - Original fix doc (Dec 15)

## Lessons Learned

1. **Always check git history** before modifying layout-critical CSS
2. **Visual refinements can break layout** if constraints aren't understood
3. **Comments must explain WHY**, not just what
4. **Tests must catch regressions** immediately
5. **Document constraints** so future developers understand them

---

**Status**: ✅ FIXED  
**Date**: December 18, 2026  
**Author**: MTC Development Team  
**Verified**: Layout tests passing, manual verification complete
