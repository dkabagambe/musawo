# Announcement & Message Read Tracking Implementation

## Overview
Implementing "seen" status tracking for announcements and messages in the Principal dashboard and throughout the system.

## Current State

### Messages (DirectMessage)
✅ **Already has read tracking!**
- Uses `ConversationParticipant.lastReadAt` field
- Tracks when each participant last read messages in a conversation
- Unread count calculated by comparing `lastReadAt` with message `createdAt`

### Announcements
❌ **No read tracking currently**
- Announcements are displayed to all users in the audience
- No way to know who has seen what
- Need to add tracking

## Implementation Plan

### 1. Database Schema Changes

Add a new table to track announcement reads:

```prisma
model AnnouncementRead {
  id             String       @id @default(cuid())
  announcementId String
  userId         String
  readAt         DateTime     @default(now())
  
  announcement   Announcement @relation(fields: [announcementId], references: [id], onDelete: Cascade)
  user           User         @relation(fields: [userId], references: [id], onDelete: Cascade)
  
  @@unique([announcementId, userId])
  @@index([userId, readAt])
  @@index([announcementId])
  @@map("announcement_reads")
}
```

### 2. API Endpoints

#### Mark Announcement as Read
`POST /api/announcements/[id]/mark-read`
- Records when a user views an announcement
- Idempotent (won't create duplicates)

#### Get Read Status
- Modify announcement listing endpoints to include:
  - `isRead`: boolean for current user
  - `readCount`: total number of users who read it
  - `readBy`: array of user info (for principal/admin view)

### 3. UI Changes

#### Announcements List View
- Show "unread" indicator (dot or badge) for unread announcements
- Mark as read when user clicks/expands announcement
- Show read receipts in principal dashboard

#### Principal Dashboard - Announcements Page
For each announcement show:
```
📢 Important Update - Dec 9, 2026
   👁️ Seen by 45/120 students (37.5%)
   Recent viewers: Maria N., John K., Sarah M. +42 more
```

#### Messages (Already Working)
- Enhance existing read status display
- Show "seen" indicator like WhatsApp/Messenger
- Last seen timestamp

### 4. Files to Modify

#### Database
- `prisma/schema.prisma` - Add AnnouncementRead model
- Create migration

#### API Routes
- `src/app/api/announcements/[id]/mark-read/route.ts` - NEW
- `src/app/api/announcements/route.ts` - Add read status
- `src/app/api/principal/announcements/route.ts` - Add analytics

#### Components
- `src/app/(principal)/principal/announcements/page.tsx`
- `src/app/(student)/dashboard/announcements/*`
- `src/app/(instructor)/tutor/announcements/*`
- `src/components/announcements/*` (if exists)

#### Utilities
- `src/lib/announcements.ts` - Add read tracking helpers

### 5. Features

#### For Regular Users (Students/Instructors)
- Unread badge count in navigation
- Visual indicator for unread announcements
- Auto-mark as read when viewing

#### For Principal/Admin
- See who has read each announcement
- Read percentage and statistics
- Export read status reports
- Filter by read/unread status
- Send reminder to users who haven't read

#### For Messages
- ✅ "Seen" indicator with timestamp
- ✅ Typing indicators (if real-time)
- ✅ Delivery status
- Show "Seen by [Name] at [time]" like WhatsApp

## Implementation Steps

### Step 1: Database Migration ✅ (Ready to implement)
```bash
npx prisma migrate dev --name add_announcement_read_tracking
```

### Step 2: API Implementation
1. Create mark-read endpoint
2. Update announcement queries to include read status
3. Add read analytics for principal

### Step 3: UI Implementation
1. Add unread indicators to announcement lists
2. Auto-mark as read on view
3. Show read receipts in principal view
4. Enhance message "seen" display

### Step 4: Testing
1. Test read tracking accuracy
2. Test performance with many users
3. Test edge cases (deleted users, etc.)

## Success Criteria

✅ Users can see which announcements they haven't read
✅ Principal can see who has read each announcement
✅ Read status updates in real-time (or on refresh)
✅ Messages show "seen" status clearly
✅ No performance degradation
✅ Works across all roles (Principal, Admin, Instructor, Student)

## Next Steps

1. Get approval for schema changes
2. Implement database migration
3. Build API endpoints
4. Update UI components
5. Test thoroughly
6. Deploy

---

**Status:** Ready to implement
**Priority:** Medium-High (user requested feature)
**Estimated Time:** 4-6 hours
