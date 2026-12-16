# Announcement Delete - Notifications Cleanup Fix

## Issue
When an admin deleted an announcement, the announcement record was removed from the database, but the notifications sent to users remained in their inboxes. This created:

1. **Orphaned notifications** - Users had notifications referencing non-existent announcements
2. **Broken links** - Clicking the notification would result in errors
3. **Data inconsistency** - The notification claimed content existed when it didn't

## Root Cause

### How Announcements Work
1. Admin creates an announcement
2. System creates the announcement record in `announcements` table
3. System creates notifications for all recipients in `notifications` table
4. Each notification has `metadata: { announcementId: "..." }`

### Previous Delete Behavior
```typescript
// Only deleted the announcement
await db.announcement.delete({ where: { id: params.id } });
```

This left orphaned notification records in the database.

## Solution

Updated the delete endpoint to also remove all related notifications:

```typescript
await db.announcement.delete({ where: { id: params.id } });

// Also delete all notifications sent for this announcement
await db.notification.deleteMany({
  where: {
    type: "ANNOUNCEMENT",
    metadata: {
      path: ["announcementId"],
      equals: params.id,
    },
  },
});
```

## Impact

**Before:**
- Delete announcement → Users still see notification in inbox → Click leads to error

**After:**
- Delete announcement → Announcement AND all its notifications are removed → Users don't see it anymore

## Technical Details

### Database Schema
```prisma
model Notification {
  id        String   @id @default(cuid())
  userId    String
  channel   NotificationChannel
  type      String
  subject   String?
  body      String
  metadata  Json?    // Contains { announcementId: "..." }
  readAt    DateTime?
  createdAt DateTime @default(now())
  user      User     @relation(...)
}
```

### Query Explanation
```typescript
metadata: {
  path: ["announcementId"],  // Navigate to metadata.announcementId
  equals: params.id,          // Match the deleted announcement's ID
}
```

This uses Prisma's JSON filter to find all notifications where `metadata.announcementId` equals the deleted announcement's ID.

## Files Modified

- `src/app/api/announcements/[id]/route.ts` - Added notification cleanup to DELETE handler

## Testing

To verify this works:

1. **Create an announcement** that sends to multiple users
2. **Verify notifications appear** in recipients' notification lists
3. **Delete the announcement** as admin
4. **Verify notifications disappear** from all recipients' lists
5. **Check database** to confirm no orphaned notification records remain

Expected SQL check:
```sql
-- Should return 0 rows after announcement deletion
SELECT * FROM notifications 
WHERE type = 'ANNOUNCEMENT' 
AND metadata->>'announcementId' = '<deleted-announcement-id>';
```

## Related Issues

### AnnouncementRead Records
There's also an `announcement_reads` table that tracks which users have read which announcements. These records **also become orphaned** when an announcement is deleted.

**Recommendation for future improvement:**
Add cascade delete to the schema:

```prisma
model AnnouncementRead {
  id             String       @id @default(cuid())
  announcementId String
  userId         String
  readAt         DateTime     @default(now())
  announcement   Announcement @relation(fields: [announcementId], references: [id], onDelete: Cascade)
  
  @@unique([announcementId, userId])
}
```

This would require a migration and schema update.

## Commit

Changes committed and pushed with message:
"Delete related notifications when announcement is deleted"
