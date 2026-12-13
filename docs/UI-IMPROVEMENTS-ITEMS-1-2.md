# UI Improvements - Tables and Programme Cards (Items 1-2)

**Date:** December 13, 2026  
**Completed:** Items 1-2 of 6  
**Status:** ✅ Code complete, deployed, ready for screenshot verification

---

## ITEM 1: Tables Must Fit (Admin Courses)

### Problems Fixed:
1. ❌ Horizontal scrollbar due to table overflow
2. ❌ Actions column cut off at right edge
3. ❌ Long titles truncated with ellipsis ("Basic Certificate in Care of Older Persons a...")
4. ❌ No sticky header
5. ❌ No mobile card view below 768px

### Solutions Implemented:

#### Desktop Table (768px+):
- **Column Widths:** Sensible fixed widths
  - Title: 280px (wraps to 2 lines with `line-clamp-2`)
  - Tutor: 160px
  - Status: 110px (centered)
  - Blocks/Lessons/Enrolled: 80-90px (centered, tabular nums)
  - Actions: 160px (sticky right)

- **Sticky Actions Column:**
  ```typescript
  sticky right-0 bg-white z-10 shadow-[-8px_0_8px_-8px_rgba(0,0,0,0.1)]
  ```
  Actions always visible even when scrolling horizontally

- **Sticky Header:**
  ```typescript
  sticky top-0 z-20
  ```
  Header stays in view when scrolling vertically

- **Typography:**
  - Header: 12px uppercase bold (gray-700)
  - Title: Bold with 2-line wrap
  - Numbers: Semibold, tabular-nums

#### Mobile Cards (<768px):
- Stacked cards with 24px padding
- Label-value pairs
- Actions in footer with border-top
- Clear visual hierarchy

### Files Changed:
- `src/components/ui/DataTable.tsx` - Added sticky columns, improved mobile
- `src/app/(admin)/admin/courses/page.tsx` - Updated column config

---

## ITEM 2: Programme and Course Cards

### Problems Fixed:
1. ❌ Inconsistent heights
2. ❌ Status pill inline with title (causes wrapping issues)
3. ❌ Tiny grey meta text fails AA contrast
4. ❌ No clear visual hierarchy
5. ❌ Fee and button not in proper footer
6. ❌ Insufficient padding and gaps

### Solutions Implemented:

#### New ProgrammeCard Component:

**Structure:**
```
┌─────────────────────────────────┐
│ [Status Badge]                  │ <-- Right aligned, 6px gap below
│                                  │
│ Title (18px/700, 2 lines max)   │ <-- Full width, bold
│ CODE (12px mono, gray-500)      │ <-- Course code if available
│                                  │
│ Description (14px, 2 lines max) │ <-- Line-clamp-2
│                                  │
│ [Icon] Tutor Name               │ <-- 14px, gray-700, icons
│ [Icon] 42 enrolled              │
│ [Icon] Open: March 2027         │
│                                  │
│ ───────────────────────────────│ <-- Border-top
│ [$ Icon] UGX 1,800,000          │ <-- Left aligned
│               [View details →]  │ <-- Right aligned button
└─────────────────────────────────┘
```

**Specifications:**
- **Card:** `flex flex-col h-full` for equal heights
- **Padding:** 24px all sides (`p-6`)
- **Gaps:** 24px between sections (`gap-6`)
- **Title:** 18px/700 (text-lg font-bold)
- **Meta Text:** 14px with good contrast (text-gray-700 dark:text-gray-300)
- **Icons:** 16px (w-4 h-4), gray-500/gray-400
- **Status Badge:** Positioned above title with `justify-end`
- **Footer:** Border-top, flex justify-between

**Icons Used:**
- 🎓 GraduationCap - Tutor
- 📚 BookOpen - Enrolled count
- 📅 Calendar - Intake/opens
- 💰 DollarSign - Fee

**Contrast:**
- Primary text: gray-900 (dark mode: gray-100) - AAA
- Meta text: gray-700 (dark mode: gray-300) - AA
- Icons: gray-500 (dark mode: gray-400) - AA

### Files Changed:
- `src/components/ui/ProgrammeCard.tsx` - New reusable component
- `src/app/(admin)/admin/programmes/page.tsx` - Use ProgrammeCard
- `src/app/(principal)/principal/programmes/ProgrammesClient.tsx` - Use ProgrammeCard

---

## Supporting Changes

### PageHeader Component:
Added `description` and `actions` props:
```typescript
<PageHeader 
  title="Academic Programmes" 
  description="View-only. Programme changes require Director approval."
  actions={<Button>+ Create Programme</Button>}
/>
```

**Typography:**
- H1: 28px/700 (font-bold)
- Description: 14px (text-gray-600)
- Count badge: 12px semibold

### Container Component:
Already good:
- Max-width: 1200px
- Padding: 24px (px-6)
- Centered: mx-auto

---

## Testing Checklist

### Admin Courses Table (1440px):
- [ ] Table fits without horizontal scroll
- [ ] Actions column visible at all times
- [ ] Long titles wrap to 2 lines max
- [ ] Sticky header works on scroll
- [ ] Numbers are tabular (aligned)

### Admin Courses Table (390px):
- [ ] Shows stacked cards
- [ ] 24px padding
- [ ] Labels bold uppercase
- [ ] Actions in footer

### Admin Programmes Cards (1440px):
- [ ] 3-column grid (lg:grid-cols-3)
- [ ] Equal heights
- [ ] 24px gaps
- [ ] All cards same height
- [ ] Icons visible and aligned

### Admin Programmes Cards (390px):
- [ ] Single column
- [ ] Cards maintain structure
- [ ] All content visible
- [ ] Touch targets adequate

### Principal Programmes (1440px):
- [ ] Same as Admin but with edit buttons
- [ ] Filter dropdown works
- [ ] Create button visible

### Dark Mode (All Screens):
- [ ] Text contrast passes AA
- [ ] Cards have proper background
- [ ] Borders visible
- [ ] Icons readable

---

## Before vs After

### Admin Courses Table

**Before:**
```
┌─────────────────────────────────────────┐
│ Title (truncated...)  | Tutor | Status  │→ [scrollbar]
│ Actions cut off →                       │
└─────────────────────────────────────────┘
```

**After:**
```
┌──────────────────────────────────────────────┐
│ Title wrapped to         | Tutor  | Status  |│
│ two lines max            | Name   | Badge   |│
│ ──────────────────────────────────────────│→│
│                                    [Actions]│← Sticky
└──────────────────────────────────────────────┘
```

### Programme Cards

**Before:**
```
┌───────────────────────┐
│ Title [Badge]         │← Badge squishes title
│ Description...        │← Faint grey (fails AA)
│ Tutor: Name          │← No icons
│ 42 enrolled          │← Too small
│ UGX 1,800,000        │← Mixed with other info
└───────────────────────┘
```

**After:**
```
┌───────────────────────┐
│          [Badge]      │← Badge above, right
│                       │
│ Title (18px bold)     │← Full width, 2 lines
│ CODE                  │← Course code
│                       │
│ Description (14px)    │← Good contrast
│                       │
│ 🎓 Tutor Name         │← Icons + labels
│ 📚 42 enrolled        │← Clear hierarchy
│ 📅 Open: March 2027   │
│                       │
│ ─────────────────────│
│ 💰 UGX 1,800,000      │← Footer row
│      [View details →] │
└───────────────────────┘
```

---

## Remaining Items (3-6)

**Not included in this commit:**
3. Empty States (Student Materials, Instructor Reports)
4. Sidebar (Truncated labels, group icons, accordion behavior)
5. Page Header & Container (Breadcrumbs, consistent max-width)
6. Typography & Spacing (Bolder headings, AA contrast, 8px scale, button weights)

These will be addressed in a follow-up commit.

---

## Screenshots Required

**Admin Role @ 1440px Light:**
1. Admin > Courses (table with sticky actions)
2. Admin > Programmes (cards in 3-column grid)

**Admin Role @ 390px Light:**
3. Admin > Courses (mobile cards)
4. Admin > Programmes (mobile single column)

**Principal Role @ 1440px Light:**
5. Principal > Academic Programmes

**Admin Role @ 1440px Dark:**
6. Admin > Courses (dark mode table)
7. Admin > Programmes (dark mode cards)

**Admin Role @ 390px Dark:**
8. Admin > Courses (mobile dark)
9. Admin > Programmes (mobile dark)

---

## Data Issues Found

See `docs/UI-DATA-ISSUES.md` for complete list:

1. Main BHC course has `courseCode: null` (should be "BHC")
2. Some courses missing `shortDescription` (falls back to long text)
3. Empty courses with no blocks/lessons need better empty states
4. Test data needed for comprehensive UI testing

---

**Status:** ✅ Items 1-2 Complete  
**Next:** Verify screenshots, then proceed with items 3-6

