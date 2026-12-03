# Notifications System - Now Fully Dynamic

## Summary of Changes (December 3, 2026)

All hardcoded/seed notifications have been removed from the codebase. The system now creates notifications **only** through real event-driven triggers.

## Changes Made

### 1. Removed Hardcoded Notifications from Seed Scripts

**File:** `prisma/seed-topup.ts`

**Before:**
- Created 15+ fake notifications for students, tutors, admin, and principal
- Included subjects like "9 approvals pending", "Live class starts in 30 minutes", etc.
- These were always created on seed, cluttering the database with test data

**After:**
- Removed all hardcoded notification creation
- Added clear comment explaining notifications are event-driven
- Shows count of existing notifications (from real events only)

### 2. Updated Cleanup Script

**File:** `scripts/clear-seed-notifications.ts`

**Updated to include new patterns:**
- Added seed patterns from seed-topup.ts that were removed
- Now catches all previously hardcoded notification subjects
- Helps clean existing databases that had seed notifications

## How Notifications Work Now

### Event-Driven Notification Creation

Notifications are created automatically when real events occur in the system:

#### 1. **Payment Events**
- **When:** Payment is confirmed by admin/bursar
- **Created in:** Payment confirmation API routes
- **Recipients:** Student who made the payment
- **Type:** `PAYMENT_CONFIRMED`

#### 2. **Exam Results**
- **When:** Tutor marks an exam attempt
- **Created in:** `src/app/api/tutor/exams/mark/route.ts`
- **Recipients:** Student who took the exam
- **Type:** `EXAM_RESULT`

#### 3. **Live Class Updates**
- **When:** Class is created, rescheduled, or cancelled
- **Created in:** `src/app/api/tutor/classes/route.ts`
- **Recipients:** All enrolled students in the course
- **Types:** `CLASS_REMINDER`, `CLASS_RESCHEDULED`, `CLASS_CANCELLED`
- **Functions:** `notifyEnrolledStudents()` from `/lib/notifications.ts`

#### 4. **Approval Decisions**
- **When:** Director/Principal approves or rejects a request
- **Created in:** `src/app/api/approvals/[id]/route.ts`
- **Recipients:** 
  - Request initiator (staff who created the request)
  - Affected student (for grade adjustments, refunds, etc.)
- **Types:** `APPROVAL_APPROVED`, `APPROVAL_REJECTED`

#### 5. **Assignment Submissions**
- **When:** Student submits an assignment
- **Created in:** Assignment submission API
- **Recipients:** Course tutor
- **Type:** `ASSIGNMENT_SUBMITTED`

#### 6. **Announcements**
- **When:** Admin/Principal creates an announcement
- **Created in:** 
  - `src/app/api/announcements/route.ts`
  - `src/app/api/admin/announcements/route.ts`
- **Recipients:** All users or course-specific users
- **Type:** `ANNOUNCEMENT`

#### 7. **Support Tickets**
- **When:** 
  - New ticket is created
  - Staff replies to a ticket
  - Ticket status changes
- **Created in:** `src/app/api/support/route.ts`
- **Recipients:** 
  - Support managers (on new ticket)
  - Ticket creator (on reply/status change)
- **Types:** `SUPPORT_TICKET_CREATED`, `SUPPORT_TICKET_REPLY`, `SUPPORT_TICKET_RESOLVED`

#### 8. **Direct Messages**
- **When:** Director/Principal sends a direct message to staff/student
- **Created in:** Direct message API
- **Recipients:** Specified recipient
- **Type:** `DIRECT_MESSAGE`

#### 9. **Payment Reminders** (Automated)
- **When:** Cron job runs and finds overdue instalments
- **Created in:** `src/app/api/cron/payment-reminders/route.ts`
- **Recipients:** Students with overdue payments
- **Type:** `PAYMENT_REMINDER`

#### 10. **Application Updates**
- **When:** Admin processes a course application
- **Created in:** Application processing API
- **Recipients:** Applicant
- **Types:** `APPLICATION_APPROVED`, `APPLICATION_REJECTED`

## Notification Utility Functions

### Core Library: `src/lib/notifications.ts`

```typescript
// Create single notification
await createNotification({
  userId: "user-id",
  type: "NOTIFICATION_TYPE",
  subject: "Subject line",
  body: "Full message body",
  metadata: { /* optional JSON data */ }
});

// Notify all enrolled students in a course
await notifyEnrolledStudents({
  courseId: "course-id",
  type: "CLASS_CANCELLED",
  subject: "Class Cancelled: First Aid",
  body: "Your class has been cancelled...",
  metadata: { liveClassId: "class-id" }
});

// Notify about class cancellation (helper)
await notifyClassCancellation({
  liveClassId: "class-id",
  courseId: "course-id",
  classTitle: "First Aid Basics",
  cancelReason: "Tutor unavailable"
});

// Notify about class reschedule (helper)
await notifyClassReschedule({
  liveClassId: "class-id",
  courseId: "course-id",
  classTitle: "First Aid Basics",
  originalScheduledAt: oldDate,
  newScheduledAt: newDate,
  rescheduleReason: "Room conflict"
});
```

## Notification Types (Standard)

Defined notification types used across the system:

```typescript
enum NotificationType {
  // Payments
  PAYMENT_CONFIRMED = "PAYMENT_CONFIRMED",
  PAYMENT_REMINDER = "PAYMENT_REMINDER",
  
  // Classes
  CLASS_REMINDER = "CLASS_REMINDER",
  CLASS_RESCHEDULED = "CLASS_RESCHEDULED",
  CLASS_CANCELLED = "CLASS_CANCELLED",
  
  // Academics
  EXAM_RESULT = "EXAM_RESULT",
  ASSIGNMENT_SUBMITTED = "ASSIGNMENT_SUBMITTED",
  ASSIGNMENT_GRADED = "ASSIGNMENT_GRADED",
  
  // Approvals
  APPROVAL_NEEDED = "APPROVAL_NEEDED",
  APPROVAL_APPROVED = "APPROVAL_APPROVED",
  APPROVAL_REJECTED = "APPROVAL_REJECTED",
  
  // Applications
  APPLICATION_SUBMITTED = "APPLICATION_SUBMITTED",
  APPLICATION_APPROVED = "APPLICATION_APPROVED",
  APPLICATION_REJECTED = "APPLICATION_REJECTED",
  
  // Communication
  DIRECT_MESSAGE = "DIRECT_MESSAGE",
  ANNOUNCEMENT = "ANNOUNCEMENT",
  
  // Support
  SUPPORT_TICKET_CREATED = "SUPPORT_TICKET_CREATED",
  SUPPORT_TICKET_REPLY = "SUPPORT_TICKET_REPLY",
  SUPPORT_TICKET_RESOLVED = "SUPPORT_TICKET_RESOLVED",
  
  // Account
  PASSWORD_RESET_SENT = "PASSWORD_RESET_SENT",
  INVITE_RESENT = "INVITE_RESENT",
}
```

## Database Schema

```prisma
model Notification {
  id        String    @id @default(cuid())
  userId    String
  channel   String    // IN_APP | EMAIL | SMS
  type      String    // Notification type
  subject   String?   // Short title
  body      String    // Full message
  metadata  Json?     // Additional data
  readAt    DateTime?
  createdAt DateTime  @default(now())
  
  user User @relation(...)
  
  @@index([userId, readAt])
  @@map("notifications")
}
```

## Benefits of Dynamic System

✅ **No fake data** - All notifications are real and actionable
✅ **Accurate counts** - Notification badges show actual unread counts
✅ **Better testing** - Test notifications by triggering real events
✅ **Cleaner database** - No clutter from seed scripts
✅ **Traceable** - Every notification has a real source event
✅ **Maintainable** - Add new notification types by adding event triggers

## Migration Path for Existing Databases

If your database has old seed notifications, run the cleanup script:

```bash
npx tsx scripts/clear-seed-notifications.ts
```

This will:
1. Find all seed notifications by subject patterns
2. Show what will be deleted
3. Wait 5 seconds for confirmation
4. Delete all seed notifications
5. Leave only real event-driven notifications

## Adding New Notification Types

To add a new notification trigger:

1. **Choose the event location** - Find the API route where the event occurs
2. **Import notification utilities** - `import { createNotification } from "@/lib/notifications"`
3. **Create notification after the event** - After the main operation succeeds
4. **Use appropriate type** - Choose or add a new notification type constant
5. **Include metadata** - Add relevant IDs and data for routing

**Example:**

```typescript
// In your API route after a successful operation
await createNotification({
  userId: studentId,
  type: "CERTIFICATE_ISSUED",
  subject: "Your certificate is ready!",
  body: `Congratulations! Your ${courseName} certificate has been issued and is ready to download.`,
  metadata: {
    courseId,
    certificateId,
    downloadUrl: `/dashboard/certificates/${certificateId}`,
  }
});
```

## Testing Notifications

Since notifications are event-driven, test them by:

1. **Trigger the real event** - Make a payment, create a class, submit an assignment, etc.
2. **Check notification bell** - Should show unread count
3. **Visit notifications page** - Should see the notification with correct type and content
4. **Click notification** - Should route to the correct page (if metadata includes routing)
5. **Mark as read** - Should clear from unread count

## Common Issues and Solutions

### Issue: No notifications appearing
**Solution:** Check that the event is actually triggering. Add console.log before notification creation to verify the code path is reached.

### Issue: Notification created but not showing
**Solution:** Verify the userId is correct and the user exists. Check notification filtering logic in the frontend.

### Issue: Duplicate notifications
**Solution:** Add deduplication logic before creating notifications. Check if a similar notification already exists in the last hour.

### Issue: Wrong notification count
**Solution:** Ensure readAt field is properly set when marking as read. Check the notification count query filters.

---

## Summary

**Before:** Notifications were hardcoded in seed scripts, creating fake test data that cluttered the system.

**After:** Notifications are created only by real events, ensuring every notification is meaningful and actionable.

**Result:** Cleaner database, accurate counts, better user experience, easier maintenance.

---

**Date:** December 3, 2026  
**Status:** ✅ Complete  
**Impact:** All notification creation is now event-driven
