# UI Regression Prevention Notes

## Timetable Layout Leak (December 18, 2026)

### Symptom
On `/tutor/attendance` and all other tutor pages, the timetable list (day headings, class cards with "Scheduled" badges) was rendered AFTER the app shell, outside the page container:
- Started at far left of window (under the sidebar)
- Spanned full width
- Had its own white background
- Window had double vertical scrollbar
- Content escaped the portal container

### Root Cause
UI/UX refinement commit on December 18, 2026 inadvertently reverted critical CSS properties that were added in commit `65ca8da` (December 15, 2026) to fix the original timetable layout bug.

**Critical properties that were reverted:**

1. **`.portal-shell`**:
   - Changed: `min-height: 100dvh` ← **WRONG** (allows growth)
   - Should be: `height: 100vh` ← **CORRECT** (fixed height)
   - Missing: `overflow: hidden` (critical for containment)

2. **`.portal-main-column`**:
   - Missing: `overflow: hidden` (prevents content escape)

3. **`.portal-main`**:
   - Changed: `overflow-y: visible` ← **WRONG** (allows overflow)
   - Should be: `overflow-y: auto` ← **CORRECT** (single scroll area)
   - Changed: `overflow-x: clip` ← **WRONG** (not sufficient)
   - Should be: `overflow-x: hidden` ← **CORRECT** (prevents horizontal scroll)

### Why the Original Fix Failed
The UI/UX refinement was done without checking git history or understanding the layout constraints that were carefully established. The changes focused on typography, spacing, and visual refinement but didn't preserve the critical overflow and height properties.

### The Correct CSS Structure

```css
/* Shell must be fixed height with hidden overflow */
.portal-shell {
  height: 100vh;              /* NOT min-height */
  width: 100%;
  padding-top: var(--banner-h, 0px);
  display: flex;
  overflow: hidden;           /* CRITICAL: prevents content escape */
  /* ... other properties ... */
}

/* Main column must hide overflow */
.portal-main-column {
  min-width: 0;
  flex: 1 1 0%;
  width: 100%;
  display: flex;
  flex-direction: column;
  overflow: hidden;           /* CRITICAL: contains children */
}

/* Main area is the ONLY scroll area */
.portal-main { 
  min-width: 0; 
  flex: 1 1 0%; 
  overflow-y: auto;           /* CRITICAL: single scroll area */
  overflow-x: hidden;         /* CRITICAL: no horizontal scroll */
  background: var(--portal-page); 
}
```

### How the Bug Manifests
1. Without `height: 100vh` on `.portal-shell`, the shell grows to accommodate content
2. Without `overflow: hidden` on `.portal-shell` and `.portal-main-column`, content can escape
3. Without `overflow-y: auto` on `.portal-main`, there's no scroll containment
4. This causes content to render outside the shell, starting at x=0 (far left)
5. Document body becomes scrollable (double scrollbar)
6. Content spans full viewport width instead of staying within main column

### Prevention Strategy

1. **Never modify shell layout CSS without understanding the constraints**
2. **Always check git history** before changing layout-critical properties:
   ```bash
   git log --oneline -30 -- src/app/globals.css
   git show <commit> -- src/app/globals.css
   ```
3. **Run layout tests** before committing visual changes:
   ```bash
   npm run test:e2e tests/layout-containment.spec.ts
   ```
4. **Document why properties exist** with comments in CSS
5. **Test on actual pages** (attendance, timetable, students) not just dashboard

### Test Coverage
Added `tests/layout-containment.spec.ts` which:
- Opens every page of every role at 1440px and 390px
- Fails if any element lies outside main container (except sidebar, topbar, portals)
- Fails if document and shell both scroll (double scrollbar)
- Fails if same class ID or day heading appears twice
- Fails if timetable list appears on non-timetable pages
- Checks CSS properties on portal-shell and portal-main
- Runs as part of standard test suite

### Commits Involved
- **Original bug introduction**: Unknown (pre-December 15, 2026)
- **First fix**: `65ca8da` - December 15, 2026 - "Fix timetable layout bug: content escaping shell"
- **Regression**: December 18, 2026 - UI/UX refinement commit
- **Second fix**: December 18, 2026 - This fix with comprehensive tests

### Lessons Learned
1. Visual refinements can break layout constraints if not careful
2. Git history is essential when modifying critical CSS
3. Comments in CSS should explain WHY properties exist, not just WHAT they do
4. Layout tests must be part of CI/CD to catch regressions immediately
5. When fixing bugs, document the constraints so future developers understand them

### Related Files
- `src/app/globals.css` - Shell layout CSS
- `src/components/ui/AppShell.tsx` - Shell component
- `tests/layout-containment.spec.ts` - Regression test
- `TIMETABLE_LAYOUT_BUG_FIX.md` - Original fix documentation

---

## Future Regression Prevention

When making CSS changes to layout-critical classes (`.portal-*`, `.dashboard-*`, container classes):

1. ✅ Check git history first: `git log --oneline -30 -- <file>`
2. ✅ Read existing documentation: `docs/UI-REGRESSION-NOTES.md`, `TIMETABLE_LAYOUT_BUG_FIX.md`
3. ✅ Run layout tests: `npm run test:e2e tests/layout-containment.spec.ts`
4. ✅ Test on multiple pages (not just dashboard)
5. ✅ Test at multiple viewports (1440px, 390px)
6. ✅ Check for double scrollbars (document + main)
7. ✅ Verify content stays within container bounds
8. ✅ Document any new constraints in this file

---

**Last updated**: December 18, 2026  
**Maintained by**: MTC Development Team
