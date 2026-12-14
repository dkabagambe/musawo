# Principal Styling Pass - Step 2: Learning Materials

## Materials Page Beautified
- **Navigation**: Breadcrumb (Assessment / Learning Materials)
- **Header**: PageHeader with Upload Material button
- **Toolbar**: Search bar + 3 filters (Course, Type, Status) all equal height (44px)
- **Clear Filters**: Shows when filters active
- **Result Count**: "X materials" display
- **DataTable**: Replaced cards with clean table
  - Type column: Icon + badge (Video, Notes, Quiz, Link)
  - Title column: Bold title + block name under it
  - Course column: Course code + title
  - Visibility: Badges (Free Preview/Public/Enrolled Only)
  - Views: Progress count
  - Uploaded: Date in "d MMM yyyy" format
  - Actions: Icon buttons with tooltips (Preview, Edit, Archive)

## Accessibility
- All icon buttons have aria-label
- Table responsive, no horizontal scroll
- Tooltips on hover for icon actions

## Empty State
- Icon, title, description
- Context-aware action (Upload or Clear filters)

## Status
- Archive functionality (no delete)
- Archived count shown in filter "(12)"
