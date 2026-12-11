# IT Admin Portal Improvement Plan
**Date:** December 11, 2026  
**Status:** Ready for implementation

---

## PROBLEMS IDENTIFIED

### 1. **Design Inconsistency**
The IT Admin portal uses a completely different shell (`ITAdminShell.tsx`) instead of the shared `AppShell` component that all other roles use. This means:
- Different sidebar design and behavior
- Different header/mobile menu
- No dashboard widget system
- No consistent navigation patterns
- Feels like a different application

### 2. **Missing Dashboard**
- `/system` redirects directly to `/system/health` instead of having a proper dashboard
- No dashboard widgets showing:
  - Open support tickets count
  - Recent security events
  - System alerts summary
  - Recent failed logins
  - Backup status at a glance
  - Database size / storage usage

### 3. **Incomplete Features**
Several navigation items are marked "Coming soon" but should work:
- Releases / Deployments page
- Runbook page
  
### 4. **Styling Issues**
- Some pages use basic HTML without proper card styling
- Settings page is functional but visually plain
- No stat cards or quick-action buttons like other portals

### 5. **Missing Quick Actions**
Other role dashboards have quick-action buttons prominently. IT Admin should have:
- "Unlock Account" quick button
- "View Latest Alerts" button
- "Check Backup Status" button
- "View Support Queue" button

---

## SOLUTION: ALIGN IT ADMIN WITH OTHER PORTALS

### PHASE 1: Convert to AppShell (match other portals)

**What to do:**
1. Delete `ITAdminShell.tsx` and `ITAdminSidebar.tsx`
2. Update `src/app/(system)/system/layout.tsx` to use the shared `AppShell` component
3. Create proper navigation items using the existing nav system
4. Keep the same permissions and routes, just change the UI wrapper

**Benefits:**
- Consistent look and feel
- Automatic mobile menu
- Theme toggle in the same place
- Same user dropdown
- Maintenance effort reduced (one shell to update, not two)

---

### PHASE 2: Create a Real Dashboard

**File:** `src/app/(system)/system/page.tsx`

**Replace the redirect with an actual dashboard showing:**

**Row 1: Status Cards (4 cards)**
- **System Status** (green/amber/red badge + text)
- **Open Support Tickets** (count + "View all" link)
- **Open Alerts** (count + "View all" link)
- **Last Backup** (timestamp + status badge)

**Row 2: Quick Actions (4 buttons)**
- **Unlock Account** → opens modal or goes to `/system/accounts`
- **Reset Password** → opens modal with email input
- **View Security Events** → `/system/security-events`
- **Check Backup Now** → runs manual backup check

**Row 3: Recent Activity (2 columns)**
- **Recent Support Tickets** (table: 5 latest, columns: Ticket, User, Status, Time)
- **Recent Security Events** (table: 5 latest, columns: Event, User, IP, Time)

**Row 4: System Health Snapshot (3 cards)**
- **Database** (size, connections, health icon)
- **Redis** (status, memory usage)
- **Storage** (used / total, percentage bar)

---

### PHASE 3: Polish Existing Pages

#### **Support Tickets Page** (`/system/support/page.tsx`)
- Add filter tabs: All, Open, In Progress, Resolved
- Add status badges with colors
- Add "Reply" button inline in the table
- Add priority badges (High = red, Normal = gray, Low = blue)

#### **Account Support Page** (`/system/accounts/page.tsx`)
- Add recent account actions log at the bottom
- Add "Locked Accounts" count card at the top
- Add "Users online now" card
- Improve the action button styling (use consistent btn-primary, btn-danger classes)

#### **Settings Page** (`/system/settings/page.tsx`)
- Group settings visually with section cards
- Add a "Save all" button at the top
- Add validation feedback (green checkmark when saved, red X on error)
- Add a "Restore defaults" button per section

#### **Health Page** (`/system/health/page.tsx`)
- Already good, just add:
  - "Export report" button (downloads JSON or PDF)
  - "Run health check now" button
  - Collapsible sections for each service

---

### PHASE 4: Add Missing Pages

#### **Deployments Page** (`/system/releases/page.tsx`)
Create a page showing:
- Current deployment version
- Git commit hash
- Deployment date
- Environment (production/staging/development)
- Node.js version
- Previous 5 deployments (table: Version, Date, Commit, Deployed by)

#### **Runbook Page** (`/system/runbook/page.tsx`)
Create a simple markdown-style documentation page with common procedures:
- How to unlock a user account
- How to reset a user's password
- How to check if the database is healthy
- How to manually trigger a backup
- How to check email queue status
- How to restart a stuck job
- Emergency contacts (Director, Principal phone/email)

---

### PHASE 5: Add IT Admin Widgets

Create widgets for the IT Admin dashboard (following the same pattern as student/instructor dashboards):

**Widgets to create:**
1. `SystemStatusWidget` — green/amber/red overall status badge
2. `OpenTicketsWidget` — count + list of 3 most recent
3. `OpenAlertsWidget` — count + severity breakdown
4. `BackupStatusWidget` — last backup time + status
5. `OnlineUsersWidget` — count + "View details" link
6. `StorageUsageWidget` — pie chart or progress bar
7. `RecentSecurityEventsWidget` — 5 latest events
8. `DatabaseHealthWidget` — connection count, size, slow queries count

---

## IMPLEMENTATION STEPS

### Step 1: Convert to AppShell (30 minutes)
- Update `/src/app/(system)/system/layout.tsx`
- Delete `ITAdminShell.tsx` and `ITAdminSidebar.tsx`
- Test that navigation still works

### Step 2: Create Dashboard Page (45 minutes)
- Replace `/src/app/(system)/system/page.tsx` redirect with actual dashboard
- Add 4 stat cards (status, tickets, alerts, backup)
- Add quick action buttons
- Add recent activity tables

### Step 3: Create Widgets (1 hour)
- Create `/src/components/widgets/system/` folder
- Implement 8 widgets listed above
- Wire them into the dashboard page

### Step 4: Polish Existing Pages (45 minutes)
- Add filters to support tickets
- Improve account support page cards
- Polish settings page styling

### Step 5: Add Missing Pages (30 minutes)
- Create deployments page
- Create runbook page
- Update sidebar to remove "Coming soon" labels

### Step 6: Final Testing (15 minutes)
- Test all navigation links
- Test mobile responsiveness
- Verify no broken links
- Check that permissions still work

**Total estimated time:** ~3.5 hours

---

## DESIGN REFERENCE

IT Admin should match:
- **Student dashboard:** Clean widget layout, stat cards, recent activity
- **Instructor dashboard:** Quick actions prominently displayed
- **Principal dashboard:** Consistent card styling, tables with actions

**Color scheme for IT Admin:**
- Primary accent: Blue (#2563eb) — matches technical/system theme
- Success: Green (#10b981) — for healthy statuses
- Warning: Amber (#f59e0b) — for degraded/warning
- Danger: Red (#ef4444) — for errors/critical
- Neutral: Gray (#6b7280) — for inactive/disabled

---

## FILES TO CREATE

```
src/app/(system)/system/page.tsx                     (new dashboard)
src/app/(system)/system/releases/page.tsx            (deployments)
src/app/(system)/system/runbook/page.tsx             (documentation)
src/components/widgets/system/SystemStatusWidget.tsx
src/components/widgets/system/OpenTicketsWidget.tsx
src/components/widgets/system/OpenAlertsWidget.tsx
src/components/widgets/system/BackupStatusWidget.tsx
src/components/widgets/system/OnlineUsersWidget.tsx
src/components/widgets/system/StorageUsageWidget.tsx
src/components/widgets/system/RecentSecurityEventsWidget.tsx
src/components/widgets/system/DatabaseHealthWidget.tsx
```

## FILES TO DELETE

```
src/app/(system)/system/ITAdminShell.tsx
src/app/(system)/system/ITAdminSidebar.tsx
```

## FILES TO MODIFY

```
src/app/(system)/system/layout.tsx                   (use AppShell)
src/app/(system)/system/support/page.tsx             (add filters)
src/app/(system)/system/accounts/page.tsx            (add cards)
src/app/(system)/system/settings/page.tsx            (improve styling)
src/app/(system)/system/health/page.tsx              (add export button)
```

---

## AFTER IMPLEMENTATION

The IT Admin portal will:
✅ Look and feel like the rest of the application  
✅ Have a proper dashboard with at-a-glance information  
✅ Have all navigation items functional (no "Coming soon")  
✅ Have consistent styling with cards, badges, and buttons  
✅ Have quick actions prominently displayed  
✅ Be mobile-responsive (via AppShell)  
✅ Have the same theme toggle behavior as other roles  

**This will make IT Admin feel like a first-class citizen in the system.**

---

*Document prepared for Musawo Training Center — December 2026*
