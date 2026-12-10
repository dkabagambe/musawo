# ST1: Typography, Tokens and Formatting

## Changes Made

1. **Design Tokens Implemented**
   - Font families: Plus Jakarta Sans for headings, Inter for body
   - Font sizes: H1 28px/700, H2 22px/700, H3 18px/600, widget titles 16px/700, table headers 12px/700 uppercase, body 15px/400, small 13px/500, buttons 14px/600
   - Spacing: 8px scale with utility classes
   - Border radius: 10px cards, 8px controls/buttons
   - Focus ring: 2px brand teal with 2px offset
   - Tabular figures enabled for numbers

2. **Formatting Utilities Created** (`src/lib/format.ts`)
   - `formatDate()`: "8 Dec 2026" (never numeric)
   - `formatDateTime()`: "8 Dec 2026, 14:30"
   - `formatCurrency()`: "UGX 1,150,000"
   - `formatNumber()`: thousand separators
   - `formatPhone()`: "+256 705 686 573"
   - `formatName()`, `formatStudentNumber()`, `getInitials()`
   - All use Intl APIs, locale en-GB, timezone Africa/Kampala

3. **PageHeader Component** (`src/components/ui/PageHeader.tsx`)
   - Bold H1, optional muted subtitle
   - Count badge beside title
   - Primary action right-aligned
   - 24px margin below

4. **Applied to Principal Students Page**
   - Using PageHeader component
   - Student numbers nowrap with tooltip
   - Email column truncates with tooltip
   - Status badges nowrap
   - Enrolment column truncates with tooltip

## Status
- Tokens defined in Tailwind config and CSS variables
- Formatters ready for use across all pages
- PageHeader component created
- Example implementation on one page (Principal Students)
- Build passes (no TypeScript errors)

## Next Steps
Continue to ST2 after verification.
