# Principal Styling Pass - Step 1: Shell & Timetable

## Shell Improvements
- Sidebar group renamed: "Teaching and Assessment" → "Assessment"
- Avatar initials display working (uses getInitials function)
- Max content width: 1200px with 32px padding

## Timetable Page Beautified
- **Navigation**: Breadcrumb added (Academics / Timetable)
- **Header**: Clean PageHeader with title, subtitle, and "Schedule class" button
- **Controls**: SegmentedControl (Week/List/Month), Today button, week navigation with arrows
- **Week View**: 7-column grid, today highlighted with ring, classes as cards with time/venue
- **List View**: Grouped by date, sticky headers, time range display (08:00 to 10:00), duration badges
- **Details Drawer**: Side panel with full class info, instructor avatar, attendance count
- **Empty State**: Friendly message when no classes scheduled
- **Date Format**: Consistent "d MMM yyyy" (14 Dec 2026)

## New Shared Components
- Breadcrumb, SegmentedControl, Drawer, EmptyState
- Button styles: btn-danger, btn-danger-ghost

## Data Fixes
- End time calculation: start + duration (fixes "08:00 to 08:00" bug)
- Instructor filtering: INSTRUCTOR role only
