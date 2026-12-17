# MTC Management System - Complete Role Structure & Components Reference

**Document Date:** December 17, 2026  
**Purpose:** Complete reference of all account roles, navigation tabs, pages, and UI components used throughout the system

---

## Table of Contents
1. [Student Role](#student-role)
2. [Tutor/Instructor Role](#tutor-instructor-role)
3. [Admin Role](#admin-role)
4. [Principal Role](#principal-role)
5. [Director Role](#director-role)
6. [System Admin Role](#system-admin-role)
7. [Common UI Components](#common-ui-components)

---

## Student Role

**Dashboard URL:** `/dashboard`

### Dashboard Tabs
1. **General** - Overview tab
2. **Studies** - Academic content and learning materials
3. **Finance** - Fee payments and financial information
4. **Classes** - Live classes and recordings

### Navigation Groups & Pages

#### General Group
- **Dashboard** (`/dashboard`)
  - Components: Dashboard widgets, stats cards, announcements feed
  - Layout: Widget grid system with customizable layout
  
- **My Profile** (`/dashboard/profile`)
  - Components: Profile form, avatar upload, personal information fields
  - Layout: Single column form layout

#### Learning Group
- **My Programmes** (`/dashboard/enrolled`)
  - Components: Programme cards with enrollment details
  - Layout: Grid of cards
  
- **My Courses** (`/dashboard/courses`)
  - Components: Course cards, progress indicators
  - Layout: Grid layout with course cards
  
- **Learning Materials** (`/dashboard/materials`)
  - Components: File list, download buttons, material cards
  - Layout: List/table view with file metadata
  
- **Assignments** (`/dashboard/assignments`)
  - Components: Assignment cards, submission forms, deadline badges
  - Layout: List view with status indicators
  
- **Discussion Forum** (`/dashboard/forum`)
  - Components: Thread list, post cards, reply forms
  - Layout: Forum thread layout

#### Classes Group
- **My Timetable** (`/dashboard/timetable`)
  - Components: Calendar view, schedule cards, time slots
  - Layout: Calendar grid or list view
  
- **Live Classes** (`/dashboard/classes`)
  - Components: Class cards, join buttons, status badges
  - Layout: List of upcoming and past classes
  
- **Class Replays** (`/dashboard/recordings`)
  - Components: Video player, recording cards, metadata
  - Layout: Grid of video cards
  
- **Attendance** (`/dashboard/attendance`)
  - Components: Attendance table, status badges, date filters
  - Layout: Table view with filters

#### Assessment Group
- **Examinations** (`/dashboard/exams`)
  - Components: Exam cards, schedule info, instructions
  - Layout: List view with exam details
  
- **My Results** (`/dashboard/results`)
  - Components: Results table, grade cards, charts
  - Layout: Table/card layout with filters
  
- **Certificates** (`/dashboard/certificates`)
  - Components: Certificate cards, download buttons
  - Layout: Grid of certificate cards

#### Finance Group
- **My Fees** (`/dashboard/payments`)
  - Components: Payment history table, balance cards, payment buttons
  - Layout: Stats cards + transaction table

#### Communication Group
- **Messages** (`/dashboard/messages`)
  - Components: Message list, conversation view, compose form
  - Layout: Two-column inbox layout
  
- **Announcements** (`/dashboard/announcements`)
  - Components: Announcement cards, filters, search
  - Layout: Feed/list layout
  
- **Notifications** (`/dashboard/notifications`)
  - Components: Notification list, action buttons
  - Layout: List view
  
- **Support** (`/dashboard/support`)
  - Components: Ticket form, ticket list, status badges
  - Layout: Form + list layout

---

## Tutor (Instructor) Role

**Dashboard URL:** `/tutor`

### Dashboard Tabs
1. **General** - Overview tab
2. **Teaching** - Course and class management
3. **Students** - Student management and tracking
4. **Assessment** - Exams, results, and grading
5. **Support** - Communication and help

### Navigation Groups & Pages

#### General Group
- **Dashboard** (`/tutor`)
  - Components: Dashboard widgets, upcoming classes, student stats
  - Layout: Widget grid system

#### Teaching Group
- **My Courses** (`/tutor/courses`)
  - Components: Course cards, enrollment numbers, management buttons
  - Layout: Grid of course cards
  
- **My Classes** (`/tutor/classes`)
  - Components: Class cards, start/schedule buttons, status indicators
  - Layout: List/grid of classes
  
- **Timetable** (`/tutor/timetable`)
  - Components: Calendar view, schedule cards
  - Layout: Calendar/list view
  
- **Learning Materials** (`/tutor/materials`)
  - Components: File upload forms, material cards, edit/delete buttons
  - Layout: List view with actions

#### Students Group
- **Students** (`/tutor/students`)
  - Components: Student table, filters, detail cards
  - Layout: Data table with search and filters
  
- **Attendance** (`/tutor/attendance`)
  - Components: Class selector, attendance table, mark present/absent buttons
  - Layout: Sidebar + table layout

#### Assessment Group
- **Assignments** (`/tutor/assignments`)
  - Components: Assignment cards, submission status, grading forms
  - Layout: List with detail views
  
- **Examinations** (`/tutor/exams`)
  - Components: Exam cards, schedule forms, instructions
  - Layout: List/grid view
  
- **Marks & Results** (`/tutor/results`)
  - Components: Grade entry forms, results tables, export buttons
  - Layout: Table with inline editing
  
- **Reports** (`/tutor/reports`)
  - Components: Report filters, charts, export buttons
  - Layout: Dashboard with charts and tables

#### Communication Group
- **Announcements** (`/tutor/announcements`)
  - Components: Announcement form, preview, target selectors
  - Layout: Form + list layout
  
- **Messages** (`/tutor/messages`)
  - Components: Message inbox, compose form
  - Layout: Two-column inbox
  
- **Discussion Forum** (`/tutor/forum`)
  - Components: Thread management, moderation tools
  - Layout: Forum thread layout
  
- **Notifications** (`/tutor/notifications`)
  - Components: Notification list
  - Layout: List view
  
- **Profile** (`/tutor/profile`)
  - Components: Profile form, settings
  - Layout: Single column form
  
- **Support** (`/tutor/support`)
  - Components: Support ticket form
  - Layout: Form + tickets list

---

## Admin Role

**Dashboard URL:** `/admin`

### Dashboard Tabs
1. **General** - Overview tab
2. **Students** - Student-focused view
3. **Timetable** - Schedule management
4. **Finance** - Financial overview

### Navigation Groups & Pages

#### Overview Group
- **Dashboard** (`/admin`)
  - Components: Dashboard widgets, stats cards, activity feed
  - Layout: Customizable widget grid

#### People Group
- **Students** (`/admin/students`)
  - Components: Student table, filters, search, pagination, action buttons
  - Layout: **Data Table** with header, filters row, and pagination
  - **STYLING UPDATED:** Modern portal design with rounded cards, consistent spacing
  
- **Admissions** (`/admin/admissions`)
  - Components: Application table, review forms, status badges
  - Layout: Table with inline actions
  
- **Accounts** (`/admin/accounts`)
  - Components: User account table, edit forms
  - Layout: Table with modal forms
  
- **Instructors** (`/admin/tutors`)
  - Components: Instructor cards with stats, contact info, course badges
  - Layout: **Card Grid** with avatar, details, and action buttons
  - **STYLING UPDATED:** Enhanced cards with modern styling and stats
  
- **Student Documents** (`/admin/documents`)
  - Components: Document table, upload forms, approval buttons
  - Layout: Table with file previews

#### Academics Group
- **Academic Programmes** (`/admin/programmes`)
  - Components: Programme cards, enrollment stats, intake info
  - Layout: **Grid of Cards** with programme details
  - **STYLING UPDATED:** Clean card layout with consistent styling
  
- **Courses** (`/admin/courses`)
  - Components: Course table, edit forms, status toggles
  - Layout: Table with actions
  
- **Classes and Groups** (`/admin/classes`)
  - Components: Class cards, group management forms
  - Layout: Grid/list view
  
- **Terms** (`/admin/intakes`)
  - Components: Intake cards, date forms, status indicators
  - Layout: List view with cards

#### Teaching Group
- **Timetable** (`/admin/timetable`)
  - Components: Schedule cards, conflict alerts, stats cards, quick actions
  - Layout: **Week-based List** with expandable details
  - **STYLING UPDATED:** Professional styling with conflict detection UI
  
- **Attendance** (`/admin/attendance`)
  - Components: Class selector sidebar, attendance table, stats cards
  - Layout: **Two-column layout** (sidebar + main content)
  - **STYLING UPDATED:** Enhanced sidebar and table styling
  
- **Examinations** (`/admin/examinations`)
  - Components: Exam table, schedule forms
  - Layout: Table with forms
  
- **Results and Grading** (`/admin/results`)
  - Components: Results table, filters, export buttons
  - Layout: Table with filters
  
- **Certificate Lists** (`/admin/certificates`)
  - Components: Certificate table, generation buttons
  - Layout: Table with actions

#### Finance Group
- **Payments** (`/admin/payments`)
  - Components: Payment table, filters, stats cards
  - Layout: Stats + table layout
  
- **Record Payment** (`/admin/payments/record`)
  - Components: Payment form, student selector
  - Layout: Form layout
  
- **Upload Receipts** (`/admin/payments/import`)
  - Components: File upload, CSV import
  - Layout: Upload form
  
- **Payment Reminders** (`/admin/payments/reminders`)
  - Components: Reminder form, target selectors
  - Layout: Form layout

#### Operations Group
- **Equipment** (`/admin/equipment`)
  - Components: Equipment table, booking forms
  - Layout: Table with forms

#### Communication Group
- **Announcements** (`/admin/announcements`)
  - Components: Announcement form, target selectors, preview
  - Layout: **Form + List** layout
  - **STYLING UPDATED:** Clean header with portal tokens
  
- **Messages** (`/admin/messages`)
  - Components: Message inbox, compose
  - Layout: Inbox layout
  
- **Notifications** (`/admin/notifications`)
  - Components: Notification management
  - Layout: List view

#### Reports Group
- **Reports** (`/admin/reports`)
  - Components: Report filters, charts, tables
  - Layout: Dashboard layout

#### Support and Account Group
- **Support** (`/admin/support`)
  - Components: Ticket list, support forms
  - Layout: Form + list
  
- **Profile** (`/admin/profile`)
  - Components: Profile form, settings
  - Layout: Single column form

---

## Principal Role

**Dashboard URL:** `/principal`

### Dashboard Tabs
1. **General** - Overview tab
2. **Academics** - Academic management
3. **Approvals** - Approval workflows
4. **Reports** - Analytics and reporting

### Navigation Groups & Pages

#### Overview Group
- **Dashboard** (`/principal`)
  - Components: Executive dashboard widgets, approval alerts, key metrics
  - Layout: Widget grid
  
- **Approvals Inbox** (`/principal/approvals-inbox`)
  - Components: Approval cards, decision forms, priority indicators
  - Layout: List with action cards
  
- **Approval Tracking** (`/principal/approval-tracking`)
  - Components: Status table, timeline view, filters
  - Layout: Table with status indicators
  
- **Reports and Analytics** (`/principal/reports`)
  - Components: Charts, KPI cards, export tools
  - Layout: Dashboard with analytics
  
- **Audit Logs** (`/principal/audit`)
  - Components: Log table, filters, search
  - Layout: Table with detailed filters

#### People Group
- **Students** (`/principal/students`)
  - Components: Student table, stats, filters
  - Layout: Table with overview cards
  
- **Admissions** (`/principal/admissions`)
  - Components: Application review, approval forms
  - Layout: Table with review workflow
  
- **Instructors** (`/principal/instructors`)
  - Components: Instructor cards, performance metrics
  - Layout: Card grid
  
- **User Management** (`/principal/user-management`)
  - Components: User table, role assignment, account forms
  - Layout: Table with modal forms

#### Academics Group
- **Academic Programmes** (`/principal/programmes`)
  - Components: Programme cards, approval status
  - Layout: Grid layout
  
- **Departments** (`/principal/departments`)
  - Components: Department cards, management forms
  - Layout: Card grid
  
- **Courses and Subjects** (`/principal/courses`)
  - Components: Course table, approval workflow
  - Layout: Table with approval actions
  
- **Classes and Groups** (`/principal/classes`)
  - Components: Class management table
  - Layout: Table layout
  
- **Terms** (`/principal/semesters`)
  - Components: Term cards, date management
  - Layout: List/card view
  
- **Academic Calendar** (`/principal/calendar`)
  - Components: Calendar view, event management
  - Layout: Calendar layout
  
- **Timetable** (`/principal/timetable`)
  - Components: Schedule overview, conflict detection
  - Layout: Calendar/list view

#### Assessment Group
- **Attendance** (`/principal/attendance`)
  - Components: Attendance reports, analytics
  - Layout: Dashboard with tables
  
- **Examinations** (`/principal/examinations`)
  - Components: Exam oversight, approval workflows
  - Layout: Table with approval
  
- **Results and Grading** (`/principal/results`)
  - Components: Results overview, approval forms
  - Layout: Table with approval workflow
  
- **Certificates** (`/principal/certificates`)
  - Components: Certificate approval, generation
  - Layout: Table with approval actions
  
- **Learning Materials** (`/principal/materials`)
  - Components: Material approval, review forms
  - Layout: Table with preview
  
- **Discussion Forum** (`/principal/forum`)
  - Components: Forum oversight, moderation
  - Layout: Thread view with moderation

#### Operations Group
- **Finance and Fees** (`/principal/finance`)
  - Components: Financial dashboard, approval forms
  - Layout: Dashboard with approval workflow
  
- **Equipment** (`/principal/equipment`)
  - Components: Equipment requests, approval
  - Layout: Table with approval
  
- **Support** (`/principal/support`)
  - Components: Support ticket oversight
  - Layout: Ticket dashboard

#### Communication Group
- **Announcements** (`/principal/announcements`)
  - Components: Announcement approval, publishing
  - Layout: Approval workflow
  
- **Messages** (`/principal/messages`)
  - Components: Message management
  - Layout: Inbox layout
  
- **Notifications** (`/principal/notifications`)
  - Components: Notification management
  - Layout: List view

#### Account Group
- **Profile and Settings** (`/principal/profile`)
  - Components: Profile form, institutional settings
  - Layout: Form layout with tabs

---

## Director Role

**Dashboard URL:** `/director`

### Dashboard Tabs
1. **General** - Overview tab
2. **Academics** - Academic oversight
3. **Finance** - Financial management
4. **Staff** - Staff management
5. **Approvals** - Final approvals
6. **Reports** - Executive reporting

### Navigation Groups & Pages

#### Overview Group
- **Dashboard** (`/director`)
  - Components: Executive dashboard, KPI cards, alerts
  - Layout: Widget grid
  
- **Approvals** (`/director/approvals`)
  - Components: High-level approval forms, decision tracking
  - Layout: Approval workflow with priority
  
- **Reports & Analytics** (`/director/reports`)
  - Components: Executive reports, charts, trends
  - Layout: Analytics dashboard
  
- **Audit Logs** (`/director/audit`)
  - Components: Comprehensive audit log, security events
  - Layout: Advanced table with filters

#### Academics Group
- **Students** (`/director/students`)
  - Components: Student overview, enrollment trends
  - Layout: Dashboard + table
  
- **Instructors** (`/director/instructors`)
  - Components: Instructor performance, management
  - Layout: Card grid with metrics
  
- **Academic Programmes** (`/director/programmes`)
  - Components: Programme approval, strategic overview
  - Layout: Card grid with approval
  
- **Courses** (`/director/courses`)
  - Components: Course approval, quality oversight
  - Layout: Table with approval
  
- **Examinations & Results** (`/director/examinations`)
  - Components: Results approval, quality assurance
  - Layout: Approval workflow
  
- **Certificates** (`/director/certificates`)
  - Components: Certificate signing, approval
  - Layout: Table with signature workflow
  
- **Graduates** (`/director/graduates`)
  - Components: Graduate list, ceremony planning
  - Layout: Table with graduation data

#### Finance Group
- **Finance** (`/director/finance`)
  - Components: Financial overview, budgets, approvals
  - Layout: Financial dashboard with approval

#### Governance Group
- **Staff Accounts** (`/director/staff`)
  - Components: Staff management, role assignment
  - Layout: Table with management tools
  
- **Roles & Permissions** (`/director/roles`)
  - Components: Role editor, permission matrix
  - Layout: Matrix/table view
  
- **Access Review** (`/director/access-review`)
  - Components: Access audit, review forms
  - Layout: Review workflow

#### Communication Group
- **Announcements** (`/director/announcements`)
  - Components: Institutional announcements
  - Layout: Form + approval
  
- **Messages** (`/director/messages`)
  - Components: Message management
  - Layout: Inbox
  
- **Notifications** (`/director/notifications`)
  - Components: System notifications
  - Layout: List view

#### Account Group
- **Profile & Settings** (`/director/profile`)
  - Components: Profile, system settings
  - Layout: Form with settings tabs

---

## System Admin Role

**Dashboard URL:** `/system`

### Dashboard Tabs
1. **System** - System health and monitoring
2. **Logs** - System logs and debugging

### Navigation Groups & Pages

#### Overview Group
- **Dashboard** (`/system`)
  - Components: System health dashboard, metrics
  - Layout: Monitoring dashboard
  
- **System Health** (`/system/health`)
  - Components: Health checks, status indicators
  - Layout: Status dashboard
  
- **Performance** (`/system/performance`)
  - Components: Performance metrics, charts
  - Layout: Metrics dashboard
  
- **Alerts** (`/system/alerts`)
  - Components: System alerts, incident tracking
  - Layout: Alert list with priorities

#### Operations Group
- **Support Tickets** (`/system/support`)
  - Components: Technical support queue
  - Layout: Ticket management
  
- **Scheduled Jobs** (`/system/jobs`)
  - Components: Cron job management, logs
  - Layout: Job list with controls
  
- **Email and SMS Queue** (`/system/email-sms-queue`)
  - Components: Message queue, retry controls
  - Layout: Queue dashboard

#### System Group
- **Backups** (`/system/backups`)
  - Components: Backup status, restore tools
  - Layout: Backup management
  
- **Database** (`/system/database`)
  - Components: Database tools, queries
  - Layout: Database admin panel
  
- **Storage** (`/system/storage`)
  - Components: Storage metrics, file management
  - Layout: Storage dashboard

#### Audit Group
- **Security Events** (`/system/security-events`)
  - Components: Security log, threat detection
  - Layout: Security dashboard

---

## Common UI Components

### Layout Components
1. **AppShell** - Main authenticated layout wrapper
   - Sidebar navigation
   - Top bar with theme toggle
   - User menu
   - Bottom navigation (mobile)
   - Tab system for dashboards

2. **Container** - Content container with consistent padding
3. **PageHeader** - Page title and actions
   - Title (H1)
   - Subtitle/description
   - Action buttons
   - Count badges

### Data Display Components
1. **DataTable** - Sortable, filterable table
   - Column configuration
   - Pagination
   - Row actions
   - Search/filters
   
2. **Card** - Content card wrapper
   - Standard padding
   - Border and shadow
   - Hover states
   
3. **StatCard** - Dashboard statistic card
   - Large number
   - Label
   - Icon
   - Trend indicator (optional)

### Form Components
1. **Input** - Text input field
2. **Select** - Dropdown select
3. **Textarea** - Multi-line text input
4. **Checkbox** - Checkbox input
5. **Radio** - Radio button
6. **FileUpload** - File upload component
7. **DatePicker** - Date selection
8. **FormError** - Error message display

### Feedback Components
1. **Badge** - Status badge
   - Success (green)
   - Warning (yellow)
   - Danger (red)
   - Info (blue)
   - Neutral (gray)
   
2. **Alert** - Alert message box
   - Error alert
   - Success alert
   - Warning alert
   - Info alert
   
3. **Toast** - Notification toast
4. **Spinner** - Loading spinner

### Action Components
1. **Button** - Standard button
   - Primary (teal background)
   - Secondary (white with border)
   - Danger (red)
   - Ghost (transparent)
   
2. **IconButton** - Button with icon only
3. **ActionButton** - Small action button for tables/cards

### Navigation Components
1. **Tabs** - Tab navigation
2. **Breadcrumbs** - Breadcrumb navigation
3. **Pagination** - Page navigation

### Modal Components
1. **Modal** - Modal dialog
2. **ConfirmDialog** - Confirmation dialog
3. **Drawer** - Side drawer

---

## Design System Tokens

### Colors
- **Portal Primary:** `#0b6b5d` (teal)
- **Portal Primary Dark:** `#094f45`
- **Portal Primary Light:** `#e8f4f1`
- **Portal Accent:** `#e8971a` (amber)
- **Portal Text:** `#1a2332` (dark gray)
- **Portal Muted:** `#6b7280` (medium gray)
- **Portal Card Border:** `#e5e7eb` (light gray)

### Typography
- **Heading Font:** Plus Jakarta Sans / Inter
- **Body Font:** Inter
- **H1 (Page Title):** 24px / 2xl, semibold (600)
- **H2 (Widget Title):** 15px, semibold (600)
- **Body Text:** 14px / sm, regular (400)
- **Small Text:** 12px / xs, regular (400)

### Spacing Scale (8px base)
- **xs:** 8px
- **sm:** 12px
- **md:** 16px
- **lg:** 24px
- **xl:** 32px
- **2xl:** 48px

### Border Radius
- **Card:** 12px (rounded-xl)
- **Button:** 8px (rounded-lg)
- **Input:** 8px (rounded-lg)

### Shadows
- **Card:** Subtle shadow
- **Card Hover:** Medium shadow

---

## Page Layout Patterns

### 1. Dashboard Layout (Widget Grid)
Used by: All dashboard pages
```
- Dashboard header with tabs
- Customizable widget grid (2 columns)
- Widgets with headers, content, and optional actions
```

### 2. Table List Layout
Used by: Students, Payments, Reports, etc.
```
- Page header with title + action buttons
- Filter row (optional)
- Data table
- Pagination
```

### 3. Card Grid Layout
Used by: Programmes, Instructors, Courses
```
- Page header
- Filter/search bar (optional)
- Grid of cards (2-3 columns)
- Each card has image/icon, title, metadata, action
```

### 4. Two-Column Layout (Sidebar + Main)
Used by: Attendance, Messages
```
- Sidebar (list/navigation)
- Main content area
- Responsive (stacks on mobile)
```

### 5. Form Layout
Used by: Profile, Settings, Create/Edit pages
```
- Page header
- Form sections
- Form fields
- Action buttons at bottom
```

### 6. Approval Workflow Layout
Used by: Approvals pages
```
- Item details card
- Approval history timeline
- Decision form
- Action buttons
```

---

## Responsive Breakpoints
- **Mobile:** < 768px (single column, bottom nav)
- **Tablet:** 768px - 1023px (collapsed sidebar)
- **Desktop:** ≥ 1024px (full sidebar)

---

**End of Document**
