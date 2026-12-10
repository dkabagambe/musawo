# ST2: Buttons, Badges, Inputs

**Date**: December 10, 2026
**Status**: Complete

## Changes Made

### 1. Button Component (src/components/ui/Button.tsx)

**Variants** (all working):
- Primary: Amber background (accent color)
- Secondary: Teal outline (border-primary)
- Ghost: Transparent with teal hover
- Danger: Red background

**Sizes** (44px minimum tap area):
- Small: 32px height (h-8), 44px min-height for touch
- Medium: 40px height (h-10), 44px min-height
- Large: 48px height (h-12)

**Features**:
- Bold 600 label (14px), centered
- Icon left or right with 8px gap
- Min-width (84px table actions, 100px large)
- Whitespace-nowrap
- Visible hover, pressed, disabled, loading states
- Focus ring: 2px teal with 2px offset

### 2. Badge Component (src/components/ui/Badge.tsx)

Already correct per ST2 specs:
- Single line, 12px/600
- 24px height (h-6)
- Consistent colors with AA contrast:
  - Active: teal (primary)
  - Pending: amber
  - Rejected: red
  - Completed: green
  - Neutral: grey
- Whitespace-nowrap
- StatusBadge helper for common statuses

### 3. Input Component (src/components/ui/Input.tsx)

**Updated**:
- 44px height (h-11, min-h-[44px])
- Label: 14px/600 (font-semibold)
- Border radius: 8px
- Focus ring: 2px teal with 2px offset
- Text size: 15px
- Consistent borders and padding
- Error and helper text states
- Left/right icon support

### 4. Select Component (src/components/ui/Select.tsx)

**Updated**:
- 44px height (h-11, min-h-[44px])
- Label: 14px/600 (font-semibold)
- Border radius: 8px
- Focus ring: 2px teal with 2px offset
- Text size: 15px
- Custom dropdown arrow
- Disabled states

### 5. SearchBar Component (src/components/ui/SearchBar.tsx)

**New component**:
- Search field and button on one row
- Equal heights (44px)
- Equal gaps (gap-3)
- Search icon inside input (left)
- Secondary button for submit
- Optional clear link
- Consistent focus rings

## Files Changed

1. `src/components/ui/Button.tsx` - Focus ring update
2. `src/components/ui/Input.tsx` - Label size, focus ring, border radius
3. `src/components/ui/Select.tsx` - Label size, focus ring, border radius
4. `src/components/ui/SearchBar.tsx` - New component

## Verification

All buttons, badges, and inputs now follow ST2 specs. Ready to verify on pages:
- Principal Students and User Management
- Admin Payment Proofs form
- Student Assignments page
