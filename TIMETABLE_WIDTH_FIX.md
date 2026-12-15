# Timetable Width Fix

## Issue Summary

The Instructor Timetable page (`/tutor/timetable`) was not utilizing available horizontal space, leaving excessive blank space on the right side of the screen, especially on larger displays.

## Root Cause

The timetable page was using `Container maxWidth="wide"` which limits content to `max-w-[1400px]` (1400px maximum width).

**Calculation on a 1920px display:**
- Sidebar: 240px
- Available space: 1920 - 240 = 1680px
- Container max-width: 1400px
- **Unused space: 280px** (appears as blank area on the right)

For timetable layouts with calendar views (week/month), this restriction prevented optimal use of screen real estate.

## Solution

Changed the Container max-width from "wide" to "full":

```tsx
// Before
<Container maxWidth="wide">  // max-w-[1400px]
  <PageHeader ... />
  <TimetableView ... />
</Container>

// After
<Container maxWidth="full">  // max-w-full
  <PageHeader ... />
  <TimetableView ... />
</Container>
```

## Container Width Options

The Container component supports four width modes:

| Mode | Max Width | Use Case |
|------|-----------|----------|
| `narrow` | 800px | Profiles, settings, single-column forms |
| `default` | 1200px | Standard content pages |
| `wide` | 1400px | Data tables, multi-column layouts |
| `full` | 100% | Calendars, timetables, dashboards |

## Spacing Breakdown

With `maxWidth="full"`:

```
Portal Layout:
├── Sidebar: 240px (fixed)
└── Portal-main: remaining width
    └── Portal-content: padding 24px (--portal-page-padding)
        └── Container: padding 24px (px-6)
            └── Timetable content
```

**Total horizontal padding:** 48px on each side
- Provides comfortable spacing from edges
- Prevents content from touching window borders
- Maintains readability on ultra-wide displays

## Impact

### Before
- Content restricted to 1400px width
- Large unused space on right (up to 280px on 1920px displays)
- Week/month calendar views cramped
- Poor use of screen real estate

### After  
- Content expands to fill available width
- Only 48px padding on each side (intentional spacing)
- Calendar views have more room to display information
- Better utilization of horizontal space
- Still responsive on smaller screens

### Responsive Behavior

The fix maintains responsive behavior:

**Large screens (1920px):**
- Sidebar: 240px
- Timetable content: ~1632px (1920 - 240 - 48)

**Desktop (1440px):**
- Sidebar: 240px
- Timetable content: ~1152px (1440 - 240 - 48)

**Tablet (768px):**
- Sidebar: collapsed to drawer
- Timetable content: ~720px (768 - 48)
- Portal-content padding reduces to 20px: ~728px

**Mobile (390px):**
- Sidebar: collapsed to drawer
- Timetable content: ~358px (390 - 32)
- Portal-content padding reduces to 16px: ~358px

## Related Components

The Container component is used throughout the portal:

**Pages using `maxWidth="narrow"` (800px):**
- Profile pages
- Notifications
- Support pages
- Settings forms

**Pages using `maxWidth="wide"` (1400px):**
- Student lists
- Exam management
- Results pages
- Reports

**Pages using `maxWidth="full"` (100%):**
- **Tutor Timetable** ← This fix
- (Future: could benefit calendar-heavy pages)

## Alternative Considered

**Option B:** Increase "wide" max-width to 1600px or 1800px

This was not chosen because:
- Would affect all pages using "wide" (students, exams, results)
- Those pages don't necessarily benefit from extra width
- "full" is more appropriate for calendar/timetable layouts
- Gives explicit control per page

## Testing

### Manual Verification

Test on multiple screen sizes:

**1920px (Full HD):**
```bash
# Timetable should expand to ~1632px usable width
# No large blank space on right
# Calendar views have ample horizontal space
```

**1440px (Laptop):**
```bash
# Timetable should expand to ~1152px usable width
# Proper spacing maintained
```

**768px (Tablet):**
```bash
# Responsive layout kicks in
# Sidebar collapses to drawer
# Content uses full width minus padding
```

**390px (Mobile):**
```bash
# Mobile layout active
# Bottom navigation visible
# Content fits screen width
```

### Visual Checklist

- [ ] No excessive blank space on right side
- [ ] Content doesn't touch window edges (48px padding maintained)
- [ ] Week view calendar has adequate cell width
- [ ] Month view grid is proportional
- [ ] List view cards span properly
- [ ] Responsive breakpoints work correctly
- [ ] No horizontal scrollbar

## Files Changed

- `src/app/(tutor)/tutor/timetable/page.tsx` - Changed Container maxWidth prop

## Code Change

```diff
  return (
-   <Container maxWidth="wide">
+   <Container maxWidth="full">
      <PageHeader
        title="Timetable"
        subtitle="View and manage your class schedule"
        count={classes.length}
        countLabel={`${classes.length} classes`}
      />
      <TimetableView
        initialClasses={serialised}
        courses={courses}
        userId={session.user.id}
      />
    </Container>
  );
```

## Design Principles

This fix aligns with these principles:

1. **Content-first**: Allow content to use available space
2. **Responsive**: Maintain proper spacing at all breakpoints
3. **Intentional constraints**: Use Container width modes purposefully
4. **User experience**: Maximize information density for data-heavy pages

## Future Enhancements

Consider using `maxWidth="full"` for other calendar/grid-heavy pages:
- Admin master timetable
- Principal calendar view
- Event calendars
- Resource scheduling pages

---

**Fixed by**: Kiro AI Agent  
**Date**: 2026-12-15  
**Type**: Layout optimization  
**Impact**: Visual improvement, better space utilization
