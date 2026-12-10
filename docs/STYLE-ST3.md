# ST3: Tables and Lists

## DataTable Component Created

**File**: `src/components/ui/DataTable.tsx`

### Features
1. **Fixed Column Layout** with sensible widths per type:
   - ID: 140px (monospace, nowrap)
   - Name: 220px (bold, nowrap)
   - Email: 240px (truncated with ellipsis and tooltip)
   - Status: 110px (badge, nowrap)
   - Date: 120px (formatted, nowrap)
   - Amount: 140px (right-aligned, tabular figures)
   - Text: auto (line-clamp-2 for long content)
   - Actions: auto (right-aligned, nowrap)

2. **Sticky Header** with bold uppercase style (12px/700, letter-spacing 0.04em) aligned with content

3. **56px Rows** (h-14) with subtle hover state

4. **Type-Based Formatting**:
   - Automatic formatting based on column type
   - Student numbers: monospace, bold, primary color
   - Names: bold, dark text
   - Emails: truncated with tooltip
   - Dates: small text, grey
   - Amounts: bold, tabular figures

5. **Responsive Behavior**:
   - Desktop (768px+): Full table with horizontal scroll if needed
   - Mobile (<768px): Stacked cards with label-value pairs
   - Actions move to bottom of card as full-width button

6. **Consistent Styling**:
   - All text nowrap in ID, status, date, and action columns
   - Long text columns clamp to 2 lines
   - Empty state with centered message
   - Optional zebra striping

## Applied To

- **Principal Students Page**: Full DataTable implementation
  - Column types defined (id, name, email, status, text, actions)
  - Custom renders for student number link, status badge, enrolment
  - View button with icon in actions column
  - Responsive mobile cards

## Prevents Word Breaking

- Student numbers never break (2026/BHC/004 stays on one line)
- Status badges never break (ACTIVE stays on one line)
- Email addresses truncate instead of breaking
- Action buttons never break (View with icon stays on one line)
- Table headers nowrap and uppercase

## Status
- DataTable component built and working
- Applied to Principal Students page
- Mobile responsive cards working
- Build passes
- Ready to apply to all table pages

## Next Steps
Continue to ST4 after verification.
