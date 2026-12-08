# Admin Announcement JSON Error Fix - December 9, 2026

## 🐛 Issue

Admin was unable to create announcements, receiving a client-side JSON parsing error:

### Error
```
Failed to execute 'json' on 'Response': Unexpected end of JSON input
```

### Scenario
- **User:** Admin (Rahiima Nakiyimba)
- **Action:** Create Announcement → All Students
- **Subject:** "confirm accounts"
- **Message:** "All new students should pass by my office and confirm their accounts"
- **Audience:** All Students
- **Delivery:** In-platform notification
- **Result:** ❌ JSON parsing error in browser

---

## ✅ Root Cause

The API endpoint `/api/admin/announcements` (POST) was **crashing without returning a proper JSON response**.

### Technical Details

1. **Missing Error Handling**: The `sendAnnouncement()` function was called without a try-catch block
2. **Unhandled Exceptions**: When the Prisma query failed (likely in `db.notification.createMany()`), the exception was unhandled
3. **Empty Response**: Node.js/Next.js returned an empty response instead of JSON
4. **Client-Side Error**: The browser tried to parse the empty response as JSON, causing the error

### Code Flow
```
POST /api/admin/announcements
  ├─ Create announcement record ✅
  ├─ Create audit log ✅
  ├─ Call sendAnnouncement() ❌ (throws unhandled error)
  └─ Response never sent → empty body → JSON parse error
```

---

## 📋 Solution

### File Fixed
`src/app/api/admin/announcements/route.ts`

### Changes Made

#### 1. Wrapped Entire POST Handler in Try-Catch

**Before:**
```typescript
export async function POST(req: NextRequest) {
  const session = await auth();
  // ... rest of code without try-catch
}
```

**After:**
```typescript
export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    // ... rest of code
  } catch (error) {
    console.error("Error creating announcement:", error);
    return NextResponse.json(
      { 
        error: "Failed to create announcement", 
        message: error instanceof Error ? error.message : "Unknown error"
      },
      { status: 500 }
    );
  }
}
```

#### 2. Added Try-Catch Around sendAnnouncement()

**Before:**
```typescript
// Send immediately for non-institution-wide announcements
await sendAnnouncement(announcement.id, audienceType, targetCourseId, targetIntakeId, targetClassId, channel, title, body);

return NextResponse.json(
  { id: announcement.id, status: "PUBLISHED", message: "Announcement sent" },
  { status: 201 }
);
```

**After:**
```typescript
// Send immediately for non-institution-wide announcements
try {
  await sendAnnouncement(announcement.id, audienceType, targetCourseId, targetIntakeId, targetClassId, channel, title, body);
} catch (error) {
  console.error("Failed to send announcement notifications:", error);
  // Announcement is created but notifications failed
  return NextResponse.json(
    { 
      id: announcement.id, 
      status: "PUBLISHED", 
      message: "Announcement created but notifications failed to send",
      warning: error instanceof Error ? error.message : "Unknown error"
    },
    { status: 201 }
  );
}

return NextResponse.json(
  { id: announcement.id, status: "PUBLISHED", message: "Announcement sent" },
  { status: 201 }
);
```

#### 3. Enhanced Validation Error Response

Added details to validation errors:
```typescript
if (!parsed.success)
  return NextResponse.json({ error: "Invalid input", details: parsed.error.issues }, { status: 400 });
```

---

## 🎯 Benefits

### Graceful Degradation
- ✅ **Announcement is still created** even if notification delivery fails
- ✅ User gets clear feedback about what succeeded/failed
- ✅ No more cryptic "JSON parse" errors

### Better Debugging
- ✅ Actual error logged to server console
- ✅ Error message returned to client
- ✅ Can identify root cause faster

### User Experience
- ✅ User knows if announcement was created
- ✅ Clear message if notifications failed
- ✅ Can retry or investigate issue

---

## 🔍 Likely Underlying Issues

The actual Prisma error is probably one of these:

### 1. Database Schema Issue
- Missing `metadata` field on `Notification` model
- Wrong type for `metadata` (should be `Json`)

### 2. Invalid Data
- `announcementId` not properly passed
- `channel` enum mismatch
- `type` enum value doesn't match schema

### 3. Database Connection
- Connection timeout
- Too many connections
- Database lock

---

## 🧪 Testing

### How to Test (Admin)

1. **Login as Admin** (admin@mtc.ac.ug)
2. Go to **Communication → Announcements**
3. Click **New Announcement**
4. Fill in:
   - Subject: "Test Announcement"
   - Message: "This is a test message to verify the fix"
   - Audience: **All Students**
   - Delivery: In-platform notification
5. Click **Send Now**

### Expected Results

**Success Case:**
- ✅ Announcement created with status PUBLISHED
- ✅ Notifications sent to all active students
- ✅ Success message: "Announcement sent"
- ✅ Form closes and refreshes
- ✅ Announcement appears in "My Announcements" list

**Partial Success Case:**
- ✅ Announcement created with status PUBLISHED
- ⚠️ Warning message: "Announcement created but notifications failed to send"
- ✅ Error details shown with actual error message
- ✅ Announcement appears in "My Announcements" list
- 📝 Server console shows the actual Prisma/database error

**Complete Failure Case:**
- ❌ Error message: "Failed to create announcement: [specific error]"
- ✅ Proper JSON response (no more JSON parse errors)
- 📝 Server console shows the full error stack trace

---

## 🚀 Next Steps

### Immediate
1. ✅ Error handling added
2. 🔄 **Test announcement creation** (needs verification)
3. 🔍 **Check server logs** for actual underlying error

### Follow-up (If Errors Persist)

If the warning message appears, check:

1. **Notification Schema**
   ```bash
   # Check Prisma schema
   grep -A 20 "model Notification" prisma/schema.prisma
   ```

2. **Database State**
   ```sql
   -- Check if notification table exists and has correct columns
   SELECT column_name, data_type 
   FROM information_schema.columns 
   WHERE table_name = 'Notification';
   ```

3. **Migration Status**
   ```bash
   npx prisma migrate status
   ```

---

## 📝 Related Files

- **API Route:** `src/app/api/admin/announcements/route.ts` ✅ Fixed
- **Client Component:** `src/app/(admin)/admin/announcements/AnnouncementsClient.tsx`
- **Server Page:** `src/app/(admin)/admin/announcements/page.tsx`
- **Previous Fix:** `ANNOUNCEMENT-PERMISSION-FIX-DEC-8-2026.md`

---

## ✅ Verification Checklist

- [x] Added try-catch wrapper around POST handler
- [x] Added try-catch around sendAnnouncement call
- [x] Enhanced error responses with details
- [x] Server will hot-reload changes
- [ ] **TODO:** Test announcement creation as Admin
- [ ] **TODO:** Verify server logs show actual error (if any)
- [ ] **TODO:** Fix underlying Prisma/database issue (if found)
- [ ] **TODO:** Verify notifications are created correctly

---

**Status:** ✅ Error handling fixed - awaiting test results to identify underlying issue

**Date:** December 9, 2026
