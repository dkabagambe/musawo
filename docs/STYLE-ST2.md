# ST2: Buttons, Badges, Inputs

## Components Created

1. **Button Component** (`src/components/ui/Button.tsx`)
   - Variants: primary (amber), secondary (teal outline), ghost, danger
   - Sizes: small (32px), medium (40px), large (48px) with 44px minimum tap area
   - Bold 600 label, centered, icon left or right with 8px gap
   - Minimum width 84px for table actions, whitespace nowrap
   - Visible hover, pressed, disabled, loading and focus states
   - `getButtonClasses()` helper for use with Link components

2. **Badge Component** (`src/components/ui/Badge.tsx`)
   - Single line, 12px/600, 24px high, nowrap
   - Consistent colors with AA contrast: active (teal), pending (amber), rejected (red), completed (green), neutral (grey)
   - `StatusBadge` helper for common status values
   - Border for better contrast in both light and dark modes

3. **Input Component** (`src/components/ui/Input.tsx`)
   - 44px height with label above in 14px/600
   - Consistent borders and focus ring (2px primary with offset)
   - Support for left/right icons, error states, helper text
   - Disabled state styling

4. **Select Component** (`src/components/ui/Select.tsx`)
   - Same styling as Input (44px, label, focus ring)
   - Custom dropdown arrow
   - Error and helper text support

## Applied To

- **Principal Students Page**: All buttons, badges, search field updated
  - PageHeader action button (primary variant)
  - Search button (secondary variant)
  - Clear button (ghost variant)
  - View action buttons (secondary with right arrow)
  - Pagination buttons (small size)
  - Status badges using StatusBadge component

## Features

- All buttons have 44px minimum tap area for accessibility
- Search field and button share same 44px height and baseline
- Status badges never wrap (whitespace-nowrap)
- View button perfectly aligned at right edge with consistent styling
- Focus states visible with 2px teal ring

## Status
- Components built and working
- Applied to Principal Students page as example
- Build passes
- Ready to apply across all pages in ST3

## Next Steps
Continue to ST3 after verification.
