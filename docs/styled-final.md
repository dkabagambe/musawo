# MTC Management System --- UI Modernisation & Role-by-Role Delivery Plan

**Document:** `styled-final.md`\
**Date:** 17 December 2026\
**Purpose:** A controlled, role-by-role visual modernisation plan for
the existing MTC Management System.

------------------------------------------------------------------------

## 1. Non-negotiable working rules

This is a **UI/UX styling project, not a codebase rewrite**.
MIND FOR RESPONSIVENESS,MIND ABOUT TABLET,MOBILE AND DESKTOP FOR ALL ON WHAT YOU DO

1.  Do not change application logic, business rules, database schemas,
    migrations, API contracts, authentication, authorisation,
    permissions, routes, data fetching, validation rules, or existing
    workflows.
2.  Do not remove, rename, replace, or disable existing features,
    buttons, fields, tabs, filters, actions, or navigation items.
3.  Do not restructure working components or refactor unrelated code
    just to make styling easier.
4.  Preserve the current technology stack and installed dependencies.
    Inspect the project before proposing any package. Do not install a
    new UI library unless it is genuinely necessary and explicitly
    approved.
5.  Prefer existing components, design tokens, CSS variables, utility
    classes and styling conventions. Make narrowly scoped styling
    changes.
6.  Do not use mock data to make a page look populated. Preserve the
    real data and all current loading, empty, error and success states.
7.  Do not make a change to a shared component if it will
    unintentionally alter roles that have not yet been approved. Scope
    shared styling carefully and regression-test every role affected.
8.  Do not push broken, incomplete or unverified work. Never force-push,
    rewrite Git history, or overwrite unrelated work.
9.  Work on **one role at a time**. Complete every page belonging to
    that role, test it, report the result, and push that role's approved
    changes before moving to the next role.
10. At the end of each role, stop and wait for the project owner's
    instruction before starting another role.

### Important first instruction

**The first task is documentation and inspection only. Do not edit
application source code, stylesheets, configuration, dependencies or
assets yet.** Inspect the repository and this plan, then create/update
`styled-final.md` in the project root with the implementation checklist
and the actual routes/files discovered. Report the proposed first-role
scope and wait for approval to begin implementation.

------------------------------------------------------------------------

## 2. Delivery sequence

Follow this order, one complete role per delivery:

1.  **Admin** --- first implementation role, because the supplied visual
    references show the Admin dashboard and Admin pages.
2.  **Tutor / Instructor**
3.  **Student**
4.  **Principal**
5.  **Director**
6.  **System Admin**

Do not start the next role automatically after a push. Stop, provide a
concise completion report and wait for approval.

### Definition of "one role complete"

A role is complete only when:

-   Its dashboard and every page listed for that role have been reviewed
    and styled.
-   Navigation, page headers, tables, cards, forms, dialogs, drawers,
    calendars, charts, feedback states and responsive layouts are
    consistent.
-   All existing controls still work and retain their original
    behaviour.
-   No new console errors, broken routes, TypeScript/build/lint errors
    or visual overflow have been introduced.
-   Relevant existing tests pass; add or update visual/component tests
    only where the project already has an appropriate testing setup and
    this can be done without changing application behaviour.
-   Desktop, tablet and mobile layouts have been checked.
-   A production build succeeds.
-   The changes are reviewed in the browser at the actual role's routes.
-   A Git commit is created and pushed to the existing intended branch,
    after confirming the branch and remote. Do not push secrets,
    environment files, generated build output or unrelated changes.
-   The owner receives a summary of pages changed, checks run, commit
    hash and any remaining issues.

If any check fails, fix it before pushing. If a failure is unrelated or
cannot safely be fixed without changing functionality, stop and report
it rather than hiding or bypassing it.

------------------------------------------------------------------------

## 3. Design direction

Create a polished, calm, modern **Education SaaS / institutional
portal**. It should feel like a well-designed university administration
platform and LMS: clear information hierarchy, excellent readability,
purposeful whitespace, restrained colour, predictable interactions and
accessible controls.

Use the supplied screenshots as the initial visual reference for the
existing MTC identity and layout. Improve consistency and usability
rather than copying another product.

### 3.1 Existing MTC design tokens to preserve as the starting point

  Token                  Existing reference
  ---------------------- --------------------------------------------------
  Primary green/teal     `#0b6b5d`
  Primary dark           `#094f45`
  Primary light          `#e8f4f1`
  Accent amber           `#e8971a`
  Main text              `#1a2332`
  Muted text             `#6b7280`
  Card border            `#e5e7eb`
  Heading font           Plus Jakarta Sans or Inter, if already available
  Body font              Inter, if already available
  Page title             24px, semibold
  Section/widget title   15px, semibold
  Body                   14px, regular
  Supporting text        12px, regular
  Spacing rhythm         8px base
  Card radius            12px
  Button/input radius    8px

Treat these as the current reference, not permission to replace the
existing theme. Inspect the actual CSS and preserve the MTC brand. If a
token needs adjustment for contrast or consistency, document the reason
and keep the change restrained.

### 3.2 Global visual standards

-   Use one consistent typography scale. Avoid oversized headings, tiny
    labels, inconsistent weights or long lines of text.
-   Establish a predictable page structure: page title and description,
    primary actions, optional filters/summary, then the main content.
-   Align content to a consistent container and grid. Avoid arbitrary
    widths, large empty spaces, cramped cards and horizontal page
    overflow.
-   Use subtle borders and restrained shadows. Do not put shadows on
    every nested element.
-   Use consistent card padding, radii, gaps and section spacing.
-   Use the MTC green for primary actions and selected states. Reserve
    amber for meaningful highlights, not decoration.
-   Use semantic status colours consistently: green/success,
    amber/warning, red/danger, blue/info, grey/neutral. Never rely on
    colour alone; include text or an icon.
-   Use the existing icon library where possible. Keep icon size, stroke
    and alignment consistent; do not mix random icon styles or use emoji
    as interface icons.
-   Provide visible hover, focus, active, disabled and loading states.
-   Keep animations subtle and short. Respect reduced-motion
    preferences.
-   Ensure readable contrast, keyboard accessibility, visible focus
    indicators, sensible labels and usable touch targets.
-   Make empty, loading, error, success and permission-denied states
    look intentional and consistent.
-   Use skeletons only where data is genuinely loading; do not show fake
    loading animations after data is ready.

------------------------------------------------------------------------

## 4. Component-by-component styling specification

Use the appropriate pattern for each page type. Do not force every page
into the same card layout.

### 4.1 Application shell and navigation

**Use:** A consistent institutional AppShell.

-   Refine the existing sidebar width, padding, logo placement,
    navigation group spacing and active item.
-   Make active navigation obvious using a restrained green
    background/indicator and readable text.
-   Keep nested navigation indentation and expand/collapse behaviour
    consistent.
-   Keep the top bar aligned, uncluttered and consistent across pages.
-   Align user profile, notifications, messages, theme and settings
    controls.
-   Ensure long navigation menus scroll within the sidebar without
    clipping.
-   On tablet/mobile, use the existing responsive/collapsible navigation
    pattern; ensure overlays, close controls and page content behave
    correctly.
-   Do not change role permissions or which navigation items each role
    can see.

### 4.2 Page headers and breadcrumbs

**Use:** A standard PageHeader pattern.

-   Page title, concise description, optional breadcrumb, count/status
    badge and page actions.
-   Align primary actions to the right on wide screens and stack cleanly
    on narrow screens.
-   Do not repeat the same title in multiple oversized headings.
-   Preserve all existing actions and their handlers.

### 4.3 Student, staff, account, payment and report tables

**Use:** A modern enterprise data-table pattern, inspired by TanStack
Table and Shadcn-style data-table interfaces, but use the project's
existing implementation unless approved otherwise.

-   Table toolbar: search, relevant filters, column controls only if
    already supported, and page actions.
-   Clear column headers, consistent row height, readable cell spacing
    and subtle row separators.
-   Keep long names, emails and identifiers readable. Use wrapping or a
    deliberate truncation treatment with a way to inspect the full
    value; do not silently hide important data.
-   Status badges should be compact, consistent and text-labelled.
-   Row actions should be grouped in a clear action menu or aligned
    buttons, preserving all existing actions.
-   Provide selected-row styling if selection already exists.
-   Pagination should show current page, total pages/records and usable
    previous/next controls.
-   On smaller screens, use the project's existing responsive strategy:
    controlled horizontal table scrolling, priority columns or a
    deliberate stacked row/card presentation. Never cause the entire
    page to overflow.
-   Do not invent sorting, filters, bulk actions or export functionality
    if they do not already exist.

### 4.4 Student and staff profile/detail pages

**Use:** A clear profile overview with grouped information sections.

-   Identity area with avatar/initials, full name, role/programme and
    status.
-   Group related details into readable sections.
-   Use consistent labels and values, not an unstructured wall of text.
-   Use tabs only where the page already has distinct sections.
-   Preserve edit permissions and existing actions.

### 4.5 Dashboard and KPI widgets

**Use:** A balanced responsive dashboard grid.

-   KPI cards with a clear number, concise label, optional icon and
    trend only where real trend data exists.
-   Consistent card heights where practical, without clipping content.
-   Charts should have readable labels, legends, tooltips and responsive
    sizing.
-   Activity feeds, announcements, pending tasks and upcoming events
    should have clear hierarchy.
-   Keep widget edit/customisation behaviour intact.
-   Do not invent metrics, trends or chart data.

### 4.6 Academic programmes, courses and class catalogue

**Use:** A consistent catalogue/card-grid pattern.

-   Use a responsive 1/2/3-column grid according to available width.
-   Keep card heights and internal alignment consistent.
-   Put programme/course name, code/category, short description,
    instructor, enrolment, availability and price/status in a
    predictable hierarchy where those fields exist.
-   Clamp long descriptions neatly but retain a way to read the full
    description.
-   Keep status badges and primary actions in consistent positions.
-   Provide list/grid switching only if it already exists or is
    separately approved.

### 4.7 Timetable and class scheduling

**Use:** A purpose-built scheduling interface, not just generic cards.

-   Retain the existing schedule data and workflows.
-   Provide clear day/week/list or calendar views where those views
    already exist.
-   Use a readable time grid, clear day/date headings and well-spaced
    class event blocks.
-   Each class block should make the course/class, time, instructor and
    venue easy to identify where data is available.
-   Use restrained event colours with sufficient contrast and a
    consistent legend.
-   Make conflicts visually distinct and explain the conflict in text.
-   Keep date navigation, filters, create/edit actions and class details
    accessible.
-   Prevent event overlap, clipped text and horizontal overflow.
-   If a full calendar library is not already installed, do not add one
    during styling without approval. Improve the existing calendar
    implementation first.

### 4.8 Academic calendar and events

**Use:** A calendar with month/week/agenda patterns where supported.

-   Clear date navigation and current-date indication.
-   Consistent event chips/cards and event categories.
-   A readable agenda/upcoming-events panel.
-   Event detail popovers/dialogs should not be clipped by the viewport.
-   Preserve existing create/edit/delete permissions and event
    workflows.

### 4.9 Learning Management System (LMS)

**Use:** A focused learning workspace, distinct from the administration
interface.

-   Course overview with progress indicators based only on real learning
    data.
-   Clear lesson/module navigation and active lesson state.
-   Readable learning-material lists with file type, title, date and
    download/open actions.
-   Assignment cards with due date, submission state and feedback state.
-   Video/content area should use available space without awkward
    dimensions.
-   Announcements and discussion threads should have clear author, date
    and content hierarchy.
-   Keep student and instructor learning actions unchanged.

### 4.10 Attendance

**Use:** A focused class selector plus attendance workspace, where that
pattern already exists.

-   Make the selected class/date obvious.
-   Use clear attendance status labels and compact badges.
-   Keep student identity and attendance action aligned.
-   Distinguish summary statistics from the actual register.
-   Preserve all mark/update attendance operations and permissions.

### 4.11 Examinations, assignments, marks and results

**Use:** Structured assessment tables and clear assessment cards.

-   Show assessment title, course/class, date, deadline, status and
    available action in a consistent hierarchy.
-   Use clear states such as draft, scheduled, open, submitted, marked,
    published or overdue only where the application already uses them.
-   Keep grade entry fields aligned and easy to scan.
-   Distinguish editable fields from read-only results.
-   Use charts only when supported by actual data.
-   Preserve grading calculations, result publication and approval
    rules.

### 4.12 Finance and payments

**Use:** A financial overview plus a transaction table.

-   Separate balance/summary cards from transaction history.
-   Format UGX amounts consistently and align monetary values for easy
    scanning.
-   Use clear payment states and dates.
-   Make filters and receipt/document actions easy to locate.
-   Style payment forms with grouped fields, clear validation and a
    visible submit action.
-   Do not change calculations, payment processing, imports, reminders
    or financial permissions.

### 4.13 Messages, discussion forums and announcements

**Use:** A modern communication workspace.

-   Inbox: clear two-column layout on desktop, responsive stacked layout
    on mobile.
-   Distinguish selected, unread and read conversations.
-   Keep sender, subject, preview and time aligned.
-   Message thread: readable conversation bubbles/panels, composer and
    attachment actions.
-   Forum: thread title, author, date, reply count and moderation
    actions.
-   Announcements: clear compose form, audience/target details and
    preview.
-   Preserve existing messaging, publishing and moderation behaviour.

### 4.14 Forms, modals and drawers

**Use:** Consistent form sections and accessible dialogs.

-   Group related fields and use consistent labels, help text and
    validation messages.
-   Use appropriate input widths; avoid stretching short fields across
    the entire page.
-   Align actions consistently, with primary action visually clear and
    cancel/secondary action distinct.
-   Dialogs must fit within the viewport and scroll internally when
    needed.
-   Drawers must have a clear heading, close control and sensible
    content spacing.
-   Confirm destructive actions with the existing confirmation pattern.
-   Do not change validation rules, field names, submitted payloads or
    handlers.

### 4.15 Reports, charts and audit logs

**Use:** An analytics dashboard plus filterable tables.

-   Keep filter controls together and make the selected reporting period
    visible.
-   Use chart types appropriate to the existing data.
-   Use readable axes, labels, legends and tooltips.
-   Avoid decorative charts or invented trends.
-   Audit logs should prioritise timestamp, actor, action, target and
    outcome, with readable detail expansion if already supported.

### 4.16 System administration

**Use:** A technical operations console with restrained, high-clarity
status presentation.

-   System health and performance: clear status indicators, metrics and
    time ranges.
-   Alerts: priority, status, timestamp and affected service should be
    easy to scan.
-   Jobs and queues: clear execution state and existing retry/control
    actions.
-   Backups, database and storage: readable status panels and tables.
-   Security events: searchable, filterable audit-style presentation.
-   Keep technical actions and permissions unchanged; avoid styling that
    makes dangerous actions easy to trigger accidentally.

------------------------------------------------------------------------

## 5. Role inventory and route checklist

Use the role inventory below as the coverage checklist. Confirm each
route against the actual repository before implementation. The route
list is based on the supplied MTC role reference; if the code differs,
document the discrepancy and do not invent or create routes.

### Role 1 --- Admin (`/admin`) --- IMPLEMENT FIRST

**Dashboard tabs:** General, Students, Timetable, Finance.

  Navigation group      Page                  Route
  --------------------- --------------------- -----------------------------
  Overview              Dashboard             `/admin`
  People                Students              `/admin/students`
  People                Admissions            `/admin/admissions`
  People                Accounts              `/admin/accounts`
  People                Instructors           `/admin/tutors`
  People                Student Documents     `/admin/documents`
  Academics             Academic Programmes   `/admin/programmes`
  Academics             Courses               `/admin/courses`
  Academics             Classes and Groups    `/admin/classes`
  Academics             Terms                 `/admin/intakes`
  Teaching              Timetable             `/admin/timetable`
  Teaching              Attendance            `/admin/attendance`
  Teaching              Examinations          `/admin/examinations`
  Teaching              Results and Grading   `/admin/results`
  Teaching              Certificate Lists     `/admin/certificates`
  Finance               Payments              `/admin/payments`
  Finance               Record Payment        `/admin/payments/record`
  Finance               Upload Receipts       `/admin/payments/import`
  Finance               Payment Reminders     `/admin/payments/reminders`
  Operations            Equipment             `/admin/equipment`
  Communication         Announcements         `/admin/announcements`
  Communication         Messages              `/admin/messages`
  Communication         Notifications         `/admin/notifications`
  Reports               Reports               `/admin/reports`
  Support and Account   Support               `/admin/support`
  Support and Account   Profile               `/admin/profile`

Admin styling priorities: 1. Dashboard widget grid and dashboard tabs.
2. Students and other people tables. 3. Academic programme/course
catalogue cards. 4. Timetable and attendance. 5. Finance summary and
payment tables/forms. 6. Announcements, messages, reports, support and
profile. 7. Every remaining Admin route in the checklist.

### Role 2 --- Tutor / Instructor (`/tutor`)

**Dashboard tabs:** General, Teaching, Students, Assessment, Support.

  Navigation group   Page                 Route
  ------------------ -------------------- ------------------------
  General            Dashboard            `/tutor`
  Teaching           My Courses           `/tutor/courses`
  Teaching           My Classes           `/tutor/classes`
  Teaching           Timetable            `/tutor/timetable`
  Teaching           Learning Materials   `/tutor/materials`
  Students           Students             `/tutor/students`
  Students           Attendance           `/tutor/attendance`
  Assessment         Assignments          `/tutor/assignments`
  Assessment         Examinations         `/tutor/exams`
  Assessment         Marks & Results      `/tutor/results`
  Assessment         Reports              `/tutor/reports`
  Communication      Announcements        `/tutor/announcements`
  Communication      Messages             `/tutor/messages`
  Communication      Discussion Forum     `/tutor/forum`
  Communication      Notifications        `/tutor/notifications`
  Account            Profile              `/tutor/profile`
  Support            Support              `/tutor/support`

Tutor styling priorities: teaching dashboard, course/class cards,
timetable, learning-material management, student data table, attendance
register, grading workspace, assignment/exam management and
communication tools.

### Role 3 --- Student (`/dashboard`)

**Dashboard tabs:** General, Studies, Finance, Classes.

  Navigation group   Page                 Route
  ------------------ -------------------- ----------------------------
  General            Dashboard            `/dashboard`
  General            My Profile           `/dashboard/profile`
  Learning           My Programmes        `/dashboard/enrolled`
  Learning           My Courses           `/dashboard/courses`
  Learning           Learning Materials   `/dashboard/materials`
  Learning           Assignments          `/dashboard/assignments`
  Learning           Discussion Forum     `/dashboard/forum`
  Classes            My Timetable         `/dashboard/timetable`
  Classes            Live Classes         `/dashboard/classes`
  Classes            Class Replays        `/dashboard/recordings`
  Classes            Attendance           `/dashboard/attendance`
  Assessment         Examinations         `/dashboard/exams`
  Assessment         My Results           `/dashboard/results`
  Assessment         Certificates         `/dashboard/certificates`
  Finance            My Fees              `/dashboard/payments`
  Communication      Messages             `/dashboard/messages`
  Communication      Announcements        `/dashboard/announcements`
  Communication      Notifications        `/dashboard/notifications`
  Communication      Support              `/dashboard/support`

Student styling priorities: learning dashboard, enrolled-programme and
course cards, LMS learning workspace, timetable, live classes/replays,
assignment submission, examination/results, certificates, fee history
and communication.

### Role 4 --- Principal (`/principal`)

**Dashboard tabs:** General, Academics, Approvals, Reports.

  Navigation group   Page                    Route
  ------------------ ----------------------- --------------------------------
  Overview           Dashboard               `/principal`
  Overview           Approvals Inbox         `/principal/approvals-inbox`
  Overview           Approval Tracking       `/principal/approval-tracking`
  Overview           Reports and Analytics   `/principal/reports`
  Overview           Audit Logs              `/principal/audit`
  People             Students                `/principal/students`
  People             Admissions              `/principal/admissions`
  People             Instructors             `/principal/instructors`
  People             User Management         `/principal/user-management`
  Academics          Academic Programmes     `/principal/programmes`
  Academics          Departments             `/principal/departments`
  Academics          Courses and Subjects    `/principal/courses`
  Academics          Classes and Groups      `/principal/classes`
  Academics          Terms                   `/principal/semesters`
  Academics          Academic Calendar       `/principal/calendar`
  Academics          Timetable               `/principal/timetable`
  Assessment         Attendance              `/principal/attendance`
  Assessment         Examinations            `/principal/examinations`
  Assessment         Results and Grading     `/principal/results`
  Assessment         Certificates            `/principal/certificates`
  Assessment         Learning Materials      `/principal/materials`
  Assessment         Discussion Forum        `/principal/forum`
  Operations         Finance and Fees        `/principal/finance`
  Operations         Equipment               `/principal/equipment`
  Operations         Support                 `/principal/support`
  Communication      Announcements           `/principal/announcements`
  Communication      Messages                `/principal/messages`
  Communication      Notifications           `/principal/notifications`
  Account            Profile and Settings    `/principal/profile`

Principal styling priorities: executive overview, approvals inbox and
tracking, academic oversight, calendar/timetable, academic performance
and audit/report views.

### Role 5 --- Director (`/director`)

**Dashboard tabs:** General, Academics, Finance, Staff, Approvals,
Reports.

  Navigation group   Page                     Route
  ------------------ ------------------------ ---------------------------
  Overview           Dashboard                `/director`
  Overview           Approvals                `/director/approvals`
  Overview           Reports & Analytics      `/director/reports`
  Overview           Audit Logs               `/director/audit`
  Academics          Students                 `/director/students`
  Academics          Instructors              `/director/instructors`
  Academics          Academic Programmes      `/director/programmes`
  Academics          Courses                  `/director/courses`
  Academics          Examinations & Results   `/director/examinations`
  Academics          Certificates             `/director/certificates`
  Academics          Graduates                `/director/graduates`
  Finance            Finance                  `/director/finance`
  Governance         Staff Accounts           `/director/staff`
  Governance         Roles & Permissions      `/director/roles`
  Governance         Access Review            `/director/access-review`
  Communication      Announcements            `/director/announcements`
  Communication      Messages                 `/director/messages`
  Communication      Notifications            `/director/notifications`
  Account            Profile & Settings       `/director/profile`

Director styling priorities: executive KPI dashboard, high-level
approvals, finance overview, staff/role tables, permission matrix,
access review, audit and executive reports.

### Role 6 --- System Admin (`/system`)

**Dashboard tabs:** System, Logs.

  Navigation group   Page                  Route
  ------------------ --------------------- ---------------------------
  Overview           Dashboard             `/system`
  Overview           System Health         `/system/health`
  Overview           Performance           `/system/performance`
  Overview           Alerts                `/system/alerts`
  Operations         Support Tickets       `/system/support`
  Operations         Scheduled Jobs        `/system/jobs`
  Operations         Email and SMS Queue   `/system/email-sms-queue`
  System             Backups               `/system/backups`
  System             Database              `/system/database`
  System             Storage               `/system/storage`
  Audit              Security Events       `/system/security-events`

System Admin styling priorities: system health, performance metrics,
alerts, technical support queue, scheduled jobs, message queues,
backups, database/storage and security audit views.

------------------------------------------------------------------------

## 6. Shared components and cross-role safety

The system has common UI elements: AppShell, Container, PageHeader,
DataTable, Card, StatCard, Input, Select, Textarea, Checkbox, Radio,
FileUpload, DatePicker, FormError, Badge, Alert, Toast, Spinner, Button,
IconButton, ActionButton, Tabs, Breadcrumbs, Pagination, Modal,
ConfirmDialog and Drawer.

Before styling a shared component:

1.  Find every role and route that uses it.
2.  Determine whether the change is purely visual and
    backwards-compatible.
3.  Prefer existing variants or scoped classes over a global selector
    that changes every page.
4.  If a shared change affects other roles, run a quick visual
    regression check on those roles before pushing.
5.  Do not change component props, event handlers, data contracts or
    default behaviour merely to achieve a visual effect.
6.  Keep a short list of shared files touched in each role's delivery
    report.

A shared design token can be consistent across the product, but
role-specific layouts and page content must remain scoped and must not
expose another role's functionality.

------------------------------------------------------------------------

## 7. Browser research and reference quality

Before implementing each page type, inspect current official component
documentation and credible live examples for the relevant pattern. Use
references to guide visual conventions, not to copy a complete product
or replace MTC workflows.

Suggested references:

-   Shadcn UI components and data-table patterns: https://ui.shadcn.com/
-   TanStack Table documentation:
    https://tanstack.com/table/latest/docs/introduction
-   FullCalendar documentation and examples:
    https://fullcalendar.io/docs
-   Recharts documentation: https://recharts.org/en-US/
-   WAI-ARIA Authoring Practices: https://www.w3.org/WAI/ARIA/apg/
-   WCAG accessibility guidance:
    https://www.w3.org/WAI/standards-guidelines/wcag/

Use the project's existing stack first. These references do not
authorise installing packages, changing architecture or replacing
working components. If a suggested pattern cannot be implemented safely
with the current stack, use the closest compatible existing component
and document the limitation.

------------------------------------------------------------------------

## 8. Testing and acceptance checklist

Run this checklist for **every role**, not just once for the whole
application.

### Functional preservation

-   [ ] Role login and role-specific landing page still work.
-   [ ] Every existing route opens.
-   [ ] Navigation links and active states work.
-   [ ] Tabs, filters, search and pagination work as before.
-   [ ] Forms retain their existing fields, validation and submission
    behaviour.
-   [ ] Create, view, edit, delete, approve, reject, upload, download
    and export actions still work wherever they existed.
-   [ ] Role permissions and visibility are unchanged.
-   [ ] Real data still loads and displays correctly.
-   [ ] Loading, empty, error and success states still work.

### Visual quality

-   [ ] Typography is consistent and readable.
-   [ ] Headings and descriptions have a clear hierarchy.
-   [ ] Spacing and alignment are consistent.
-   [ ] Cards and tables have consistent borders, radii and padding.
-   [ ] Buttons, badges, inputs and icons are consistent.
-   [ ] Long text and email addresses do not break layouts.
-   [ ] No clipped buttons, hidden content or overlapping elements.
-   [ ] No unintended horizontal page scrollbar.
-   [ ] Dialogs, menus, popovers and drawers remain within the viewport.
-   [ ] Mobile and tablet layouts are usable.
-   [ ] Contrast and keyboard focus are adequate.

### Engineering and Git

-   [ ] Browser console has no new errors.
-   [ ] Existing lint/type checks pass where configured.
-   [ ] Relevant tests pass.
-   [ ] Production build succeeds.
-   [ ] Git diff contains only intended role-scoped styling changes and
    approved documentation.
-   [ ] No secrets, `.env` files or build artefacts are staged.
-   [ ] Correct branch and remote are confirmed.
-   [ ] Commit and push succeed without force-pushing.
-   [ ] Commit hash and changed files are reported.

### Required completion report

After each role, report:

-   Role completed.
-   Pages/routes reviewed and styled.
-   Main UI patterns/components improved.
-   Files changed.
-   Tests, checks and build results.
-   Any known issues or routes that could not be verified.
-   Git branch, commit hash and push status.
-   Confirmation that no application logic or workflows were
    intentionally changed.

Then **stop and wait for approval** before proceeding to the next role.

------------------------------------------------------------------------

## 9. Exact execution instruction to Kiro

You are working on the existing MTC Management System. Read this entire
`styled-final.md` and inspect the repository structure and current
implementation.

**PHASE 0 --- NOW: INSPECT AND DOCUMENT ONLY**

-   Do not modify application code, stylesheets, configuration,
    dependencies, assets or routes.
-   Verify the six role entry points and actual route/page files against
    this document.
-   Identify the styling framework, component library, icon library,
    current design tokens, shared layouts and existing tests/build
    commands.
-   Identify which existing pages already have styling improvements and
    which are inconsistent.
-   Update `styled-final.md` only if repository discoveries require
    correcting its implementation checklist. Do not silently change the
    role inventory.
-   Report the exact Admin route/file scope, shared-component risks,
    verification commands and proposed implementation sequence.
-   Stop and wait for approval.

**PHASE 1 --- AFTER APPROVAL: ADMIN ONLY**

Complete the Admin role from `/admin` and every Admin route in Section
5. Use the component patterns in Sections 3--7. Make visual/styling
changes only. Do not begin Tutor, Student, Principal, Director or System
Admin.

Test every Admin page and all existing functionality. Check responsive
layouts, console, lint/type checks, tests and production build. Review
the Git diff. If all checks pass, commit and push the Admin-only changes
to the confirmed intended branch. If any check fails, fix it or stop and
report the blocker. Do not push broken work.

After the push, provide the completion report from Section 8 and wait
for the owner's explicit approval.

**PHASE 2 ONWARD --- ONE ROLE AT A TIME**

Only after approval, repeat the same process for Tutor, then Student,
Principal, Director and System Admin in the order listed. Do not combine
roles into one large styling change. Preserve completed roles and avoid
regressions when shared components are touched.

**Final rule: Do not change application code during Phase 0. During
implementation phases, change styling/presentation only. Never sacrifice
existing functionality for appearance.**
