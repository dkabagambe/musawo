# Director Pages Styling Pass - Status

## Objective
Complete styling pass on all Director pages with consistent presentation: shared components (Button, Badge, DataTable, Select, PageHeader, EmptyState), proper date formatting (8 Dec 2026), no word breaks, sensible table column widths, normal case status labels, and 44px form input heights.

## Completed Pages

### ✅ Core Components
- **Badge.tsx**: Added `flex-shrink-0`, `formatStatusText()` helper for normal case formatting
- **Button.tsx**: Added `flex-shrink-0`, added `danger-ghost` variant
- **Select.tsx**: Created with consistent 44px height styling
- **DataTable.tsx**: Already exists with proper column widths and responsive design
- **PageHeader.tsx**: Already exists with count badge and action support
- **EmptyState.tsx**: Already exists
- **Breadcrumb.tsx**: Already exists

### ✅ /director/courses
- Added Breadcrumb and PageHeader
- DataTable with column widths: Code 90px, Status 120px, numbers 110px right-aligned
- Status badges in normal case ("Published" not "PUBLISHED")
- Single-row toolbar with consistent 44px heights
- Select component for status filter
- Full container width (1200px max)
- formatDate() for all dates

### ✅ /director/instructors
- Added Breadcrumb and PageHeader
- Card layout with:
  - Bold dark names (text-gray-900, not teal)
  - Readable meta text
  - Status badges in normal case
  - Course chips in a row with flex-shrink-0
  - "No classes held yet" in muted text
  - Avatar fallback with initials from getInitials()
  - formatDate() for "Joined 8 Dec 2026"

### ✅ /director/staff
- Added Breadcrumb and PageHeader
- DataTable with proper column layout
- Role badges in normal case ("Director" not "DIRECTOR")
- Proper danger-ghost Suspend button with modal confirmation dialog
- Last review shows formatDate() or "Never"
- Director slots info moved to small chip in header

### ✅ /director/students
- Added Breadcrumb and PageHeader (previous session)
- Updated to use Badge component with formatStatusText
- Updated to use Select component
- formatDate() for all dates
- Removed redundant STATUS_STYLE constants

### ✅ /director/programmes
- Added Breadcrumb and PageHeader
- ProgrammesTable client component
- DataTable with proper column widths
- Status badges in normal case
- Select component for filters
- Full 1200px container width

### ✅ /director/graduates
- Added Breadcrumb and PageHeader
- Select component for filters
- formatDate() for all dates
- Improved year filter chips
- Proper table styling with consistent spacing
- Export button in header

## Remaining Pages

### High Priority (User-Facing)
- [ ] /director/approvals - Approval requests with status badges and dates
- [ ] /director/examinations - Exams and results
- [ ] /director/certificates - Certificate issuance
- [ ] /director/finance - Financial overview and payments
- [ ] /director/reports - Reporting dashboard

### Medium Priority (Administrative)
- [ ] /director/audit - Audit logs with dates
- [ ] /director/storage - File storage management
- [ ] /director/roles - Role management
- [ ] /director/access-review - Access review records
- [ ] /director/policies - Policy documents

### Lower Priority (Communication)
- [ ] /director/announcements - Announcements management
- [ ] /director/messages - Messaging interface
- [ ] /director/notifications - Notification settings
- [ ] /director/profile - User profile

### Special (Dashboard)
- [ ] /director (dashboard) - Widget-based, complex system

## Pattern for Remaining Pages

```typescript
// Imports
import { auth } from "@/lib/auth/server";
import { redirect } from "next/navigation";
import { can } from "@/lib/rbac";
import { db } from "@/lib/db";
import Link from "next/link";
import PageHeader from "@/components/ui/PageHeader";
import Breadcrumb from "@/components/ui/Breadcrumb";
import Badge, { formatStatusText } from "@/components/ui/Badge";
import Button, { getButtonClasses } from "@/components/ui/Button";
import Select from "@/components/ui/Select";
import DataTable, { Column } from "@/components/ui/DataTable";
import EmptyState from "@/components/ui/EmptyState";
import { formatDate, getInitials } from "@/lib/format";

// Layout structure
<div className="max-w-[1200px] mx-auto px-8 py-6">
  <Breadcrumb items={[...]} className="mb-4" />
  <PageHeader title="..." subtitle="..." count={...} action={...} />
  
  {/* Filters - 44px height */}
  <form className="flex gap-3 items-end mb-6">
    <input className="h-11 min-h-[44px] px-4 ..." />
    <Select>...</Select>
    <Button variant="secondary" size="medium">Filter</Button>
  </form>
  
  {/* Content */}
  <DataTable columns={...} data={...} />
  
  {/* or Card layout */}
  <div className="bg-white dark:bg-gray-800 rounded-lg border border-border p-6">
    ...
  </div>
</div>
```

## Checklist for Each Page

### Visual Requirements
- [ ] One H1 (via PageHeader component)
- [ ] Breadcrumb navigation
- [ ] All status badges in normal case ("Active" not "ACTIVE")
- [ ] All dates formatted as "8 Dec 2026" (not "17/12/2024")
- [ ] Form inputs consistent 44px height
- [ ] No word breaks on buttons, badges, tabs, table headers (whitespace-nowrap, flex-shrink-0)
- [ ] Table columns: code 90px, status 120px, numbers 110px right-aligned, actions right-aligned
- [ ] Avatar fallback with initials
- [ ] Sidebar labels not cut off
- [ ] Max width 1200px with px-8 py-6 padding

### Technical Requirements
- [ ] Use shared components (Button, Badge, DataTable, Select, PageHeader, EmptyState)
- [ ] No inline badge/button/select styling
- [ ] formatDate() for all dates
- [ ] formatStatusText() for all status displays
- [ ] getInitials() for avatar fallbacks

### Testing (Playwright)
- [ ] No horizontal scroll at 1440px
- [ ] No horizontal scroll at 390px
- [ ] No text under 13px
- [ ] No wrapped button/badge/tab/header text
- [ ] All interactive elements have accessible names
- [ ] No numeric day/month dates (17/12/2024)

## Data Issues Documented
See `docs/UI-DATA-ISSUES.md` for:
- Instructor naming conflicts (mathias.tutor@, shanitah.tutor@, "Tutor Three")
- Class statistics contradictions ("17 classes total, no classes held yet")

## Next Steps
1. Continue with high-priority pages (approvals, programmes, examinations, etc.)
2. Apply consistent pattern to each page
3. Run Playwright tests on all Director pages
4. Take screenshots at 1440px and 390px
5. Fix any test failures
6. Final commit and push

## Notes
- The dashboard page uses a widget system that is more complex to update uniformly
- Some pages may require custom layouts beyond the standard pattern
- Focus on consistency over perfection - match the pattern established in courses/instructors/staff/students
