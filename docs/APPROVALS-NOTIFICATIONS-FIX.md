# Approval & Notification System Fix

## ROOT CAUSES IDENTIFIED

### 1. Different Status Enums
- **Widget**: Uses `["SUBMITTED", "IN_REVIEW"]` (hardcoded)
- **Page**: Uses `["SUBMITTED", "IN_REVIEW"]` (hardcoded, different location)
- **Sidebar badge**: Uses `["SUBMITTED", "IN_REVIEW"]` (hardcoded, yet another location)
- **Solution**: Single source ACTIONABLE_STATUSES in src/lib/data/approvals.ts

### 2. Different Type Allowlists
- **Director widget (OLD)**: Excluded "STAFF_ACCOUNT_ROLE_CHANGE" and "INSTITUTION_ANNOUNCEMENT"
- **Director page (OLD)**: Included "STAFF_ACCOUNT_ROLE_CHANGE" and "INSTITUTION_ANNOUNCEMENT"
- **Result**: Widget showed "No pending approvals" while page showed 4 items
- **Solution**: Single APPROVAL_POLICY map per role in src/lib/data/approvals.ts

### 3. No Cache Invalidation
- Pages use `dynamic = "force-dynamic"` but widgets may be cached
- No revalidateTag on approval mutations
- **Solution**: All queries use force-dynamic, explicit cache:no-store, revalidateTag on mutations

### 4. Notifications Not Wired to Approvals
- Opening notification doesn't mark approval as "seen"
- No entityType/entityId link
- Bell count is notification-only, doesn't reflect approval status
- **Solution**: Enhanced notification schema + wiring logic

### 5. Widgets vs Pages Query Mismatch
- Each builds its own query
- **Solution**: All use getPendingFor(), countPendingFor(), getRecentDecisions()

## IMPLEMENTATION STATUS

### ✅ COMPLETED
1. Created src/lib/data/approvals.ts - single source of truth
2. Updated director/approvals/page.tsx to use data layer
3. Updated approval widget to use data layer  
4. Updated director layout sidebar badge to use data layer

### 🔄 IN PROGRESS
5. Enhanced notification schema (migration needed)
6. Notification-to-approval wiring
7. Principal and other role implementations
8. Recent Decisions widget
9. Backfill script for missing notifications

### ⏳ TODO
10. Mark as seen functionality
11. Real-time refresh (polling/SSE)
12. Acceptance tests
13. Dashboard contract tests
14. Display fixes (readable field names, before/after tables)
15. Policy mismatch documentation

## ENHANCED NOTIFICATION SCHEMA

```prisma
model Notification {
  id          String    @id @default(cuid())
  userId      String
  user        User      @relation(fields: [userId], references: [id], onDelete: Cascade)
  type        NotificationType
  subject     String?
  body        String
  channel     NotificationChannel @default(IN_APP)
  
  // NEW: Link to the actual entity
  entityType  String?   // "APPROVAL_REQUEST", "ASSIGNMENT", "EXAM", etc.
  entityId    String?   // The actual approval/assignment/exam ID
  href        String?   // Direct link to the item
  
  // NEW: Status tracking
  status      NotificationStatus @default(UNREAD)  // UNREAD, READ, RESOLVED
  
  metadata    Json?
  createdAt   DateTime  @default(now())
  readAt      DateTime?
  resolvedAt  DateTime? // NEW: When the underlying issue was resolved
  
  @@index([userId, channel, status])
  @@index([userId, entityType, entityId])
  @@index([entityType, entityId]) // For bulk resolution
}

enum NotificationStatus {
  UNREAD
  READ
  RESOLVED
}
```

## DATA FLOW

### Creating an Approval
1. Create ApprovalRequest
2. Determine eligible approvers (by type → role mapping)
3. Create one Notification per approver:
   - entityType: "APPROVAL_REQUEST"
   - entityId: approval.id
   - href: `/[role]/approvals/${approval.id}`
   - status: UNREAD

### Opening a Notification
1. Mark notification READ (readAt = now)
2. If entityType === "APPROVAL_REQUEST":
   - Create or update ApprovalView record (approval, user, viewedAt)
   - Approval now shows "Seen by Dr. X, 9:42"
3. Bell count drops by 1
4. Redirect to href

### Deciding an Approval
1. Update ApprovalRequest (status, decidedBy, decidedAt)
2. Find all notifications WHERE entityType="APPROVAL_REQUEST" AND entityId=approval.id
3. Update them: status=RESOLVED, resolvedAt=now
4. Create notification for requester about outcome
5. revalidateTag("approvals")

### Bell Count
- WHERE userId=X AND channel=IN_APP AND status IN (UNREAD, READ)
- Excludes RESOLVED

### Pending Count (Widgets/Badge)
- Uses countPendingFor(userId, role) from approvals data layer
- Completely independent of notifications

## ACCEPTANCE TEST PLAN

### Test 1: Admin → Principal → Director Flow
1. Admin (admin@) creates institution announcement (requires Principal approval)
2. Within 10s:
   - Principal bell shows +1
   - Principal sidebar badge shows +1
   - Principal widget shows the item
   - Principal /approvals page shows the item
   - All show SAME item ID
3. Principal forwards to Director
4. Within 10s:
   - Director counts increase
   - Principal counts decrease (WRONG if they don't)
5. Director opens notification:
   - Lands on exact approval
   - Bell drops by 1
   - "Seen by Director" shows for Principal
   - Pending count UNCHANGED
6. Director approves:
   - Pending count drops everywhere
   - Notification becomes RESOLVED
   - Recent Decisions widget shows it
   - Admin receives notification of outcome

### Test 2: Policy Compliance
- Try to create "Instructor update" reaching Director
- Document whether this matches policy
- Same for "Institution announcement"

### Test 3: Dashboard Contract
For each role and widget, compare widget IDs with destination page IDs.
Fail on any difference.

## FILES TO UPDATE

### Core Data Layer (✅ Done)
- [x] src/lib/data/approvals.ts

### Database Schema
- [ ] prisma/schema.prisma - enhance Notification model
- [ ] prisma/migrations/XXX_enhance_notifications.sql

### Approvals Pages (✅ Director done, Principal/Admin TODO)
- [x] src/app/(director)/director/approvals/page.tsx
- [ ] src/app/(principal)/principal/approvals-inbox/page.tsx
- [ ] src/app/(admin)/admin/approvals/page.tsx

### Layouts (✅ Director done, Principal/Admin TODO)
- [x] src/app/(director)/director/layout.tsx  
- [ ] src/app/(principal)/principal/layout.tsx
- [ ] src/app/(admin)/admin/layout.tsx

### Widgets (✅ Approval widget done, Recent Decisions TODO)
- [x] src/components/dashboard/widget-bodies.tsx - ApprovalListBody
- [ ] src/components/dashboard/widget-bodies.tsx - RecentDecisionsBody (NEW)
- [ ] src/lib/dashboard/widgets.ts - add Recent Decisions widget def

### Notification System
- [ ] src/lib/notifications/create.ts - wire to approval creation
- [ ] src/app/api/notifications/mark-read/route.ts - add "seen by" logic
- [ ] src/app/api/approvals/[id]/decide/route.ts - resolve notifications
- [ ] src/hooks/useUnreadNotificationCount.ts - exclude RESOLVED status

### Display Fixes
- [ ] src/app/(director)/director/approvals/[id]/page.tsx - readable field names, before/after table
- [ ] Check for duplicate requests (same subject while pending)
- [ ] Block self-approval

### Documentation
- [ ] docs/APPROVALS-POLICY-MISMATCH.md
- [ ] docs/UI-DATA-ISSUES.md - self-approval cases

### Tests
- [ ] tests/acceptance/approvals-flow.spec.ts
- [ ] tests/contract/dashboard-widgets.spec.ts

### Scripts
- [ ] scripts/backfill-approval-notifications.ts

## CURRENT STATUS: Ready to implement enhanced notification schema and wiring

Next steps:
1. Update Prisma schema
2. Create migration
3. Update notification creation logic
4. Update mark-read API
5. Update decide API
6. Run tests
