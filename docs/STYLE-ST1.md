# ST1: Typography, Tokens and Formatting

**Date**: December 10, 2026
**Status**: Complete

## Changes Made

### 1. Design Tokens (Tailwind & CSS Variables)

Updated `tailwind.config.ts` and `src/app/globals.css` with ST1 tokens:

**Typography**
- H1: 28px/700 (Plus Jakarta Sans)
- H2: 22px/700 (Plus Jakarta Sans)
- H3: 18px/600 (Plus Jakarta Sans)
- Widget/Card titles: 16px/700
- Table headers: 12px/700 uppercase, letter-spacing 0.04em
- Body: 15px/400 (Inter)
- Small text: 13px/500
- Buttons: 14px/600

**Spacing (8px scale)**
- xs: 8px, sm: 16px, md: 24px, lg: 32px, xl: 40px, 2xl: 48px

**Border Radius**
- Cards: 10px, Controls/Buttons: 8px, Pills: 999px

**Focus Ring**
- 2px teal with 2px offset

### 2. Formatters (Already Implemented)

All formatters in `src/lib/format.ts` follow ST1 specs:
- `formatDate()`: "8 Dec 2026" (en-GB, Africa/Kampala)
- `formatDateTime()`: "8 Dec 2026, 14:30"
- `formatCurrency()`: "UGX 1,150,000"
- `formatNumber()`: Thousand separators
- `formatPhone()`: "+256 705 686 573"
- `formatName()`: "First Last"
- `getInitials()`: First and last name only
- `formatStudentNumber()`: Monospace formatting

### 3. PageHeader Component

Updated `src/components/ui/PageHeader.tsx`:
- H1 bold (700 weight)
- Muted subtitle with proper spacing
- Count badge beside title
- Primary action right aligned
- 24px margin below

### 4. Button Component

Updated `src/components/ui/Button.tsx`:
- All sizes use 14px/600 font
- Updated `getButtonClasses()` to accept object parameter
- Minimum widths enforced
- Proper whitespace-nowrap

### 5. Utility Classes

Added to `globals.css`:
- `.no-wrap-control`: Prevents text wrap in controls
- `.font-mono-tabular`: Monospace with tabular nums for IDs
- `.table-header-style`: Uppercase table headers
- `.line-clamp-2`: Clamp long text to 2 lines

## Files Changed

1. `tailwind.config.ts` - Added card-title font size
2. `src/app/globals.css` - Updated tokens and added utilities
3. `src/components/ui/PageHeader.tsx` - Updated font sizes and weights
4. `src/components/ui/Button.tsx` - Updated sizing and API

## Verification

Components already using the shared system:
- Principal Students page
- Admin Students, Courses, Intakes, Invites, Announcements pages
- Director Students, Announcements pages
- PageHeader in 21 pages
- DataTable in 5 pages

## Next Steps

ST2: Buttons, Badges, Inputs
