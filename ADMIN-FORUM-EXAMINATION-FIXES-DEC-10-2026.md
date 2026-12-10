# Admin Dashboard Fixes - December 10, 2026

## Summary
Fixed multiple critical errors in the admin/principal dashboard affecting forum moderation, examinations, and support tickets.

---

## 1. Forum Moderation - Audit Log Errors ✅

### Issues Fixed:
- **Pin/Unpin Thread**: Failed with `Unknown argument userId` error
- **Lock/Unlock Thread**: Failed with `Unknown argument userId` error  
- **Delete Reply**: Failed with `Unknown argument userId` error

### Root Cause:
- Using wrong field name `userId` instead of `actorId` for audit logs
- Using invalid enum values like `FORUM_THREAD_PINNED` instead of generic `UPDATE`/`DELETE`
- Using wrong field names `resource`, `resourceId`, `details` instead of `entityType`, `entityId`, `metadata`

### Changes Made:
1. **Updated Audit Log Creation** in 3 files:
   - `/api/principal/forum/threads/[threadId]/pin/route.ts`
   - `/api/principal/forum/threads/[threadId]/lock/route.ts`
   - `/api/principal/forum/replies/[replyId]/delete/route.ts`

2. **Correct Field Mapping**:
   ```typescript
   // Before (WRONG):
   userId: session.user.id,
   action: "FORUM_THREAD_PINNED",
   resource: "FORUM_THREADS",
   resourceId: threadId,
   details: { ... }

   // After (CORRECT):
   actorId: session.user.id,
   action: "UPDATE",
   entityType: "ForumThread",
   entityId: threadId,
   metadata: { 
     operation: "pin",
     ...
   }
   ```

### Commits:
- `a4d7a7c` - Fix forum moderation: Use valid AuditAction enum values (UPDATE/DELETE)
- `c77121e` - Add debug logging to forum moderation pin/lock actions

---

## 2. Support Ticket Comment - Schema Mismatch ✅

### Issues Fixed:
- **Comment on Ticket**: Failed with `Argument ticket is missing` error
- **Escalate Ticket**: Same error

### Root Cause:
- Using `userId` instead of `authorId` in `SupportReply.create()`
- Using non-existent `auditLog()` function instead of `db.auditLog.create()`

### Changes Made:
1. **Updated SupportReply Creation** in 2 files:
   - `/api/principal/support/tickets/[id]/comment/route.ts`
   - `/api/principal/support/tickets/[id]/escalate/route.ts`

2. **Correct Field Mapping**:
   ```typescript
   // Before (WRONG):
   await db.supportReply.create({
     data: {
       userId: session.user.id,  // ❌ Wrong field
       ...
     }
   });

   // After (CORRECT):
   await db.supportReply.create({
     data: {
       authorId: session.user.id,  // ✅ Correct field
       ...
     }
   });
   ```

3. **Fixed Audit Log Calls**:
   ```typescript
   // Before (WRONG):
   await auditLog({...});  // ❌ Function doesn't exist

   // After (CORRECT):
   await db.auditLog.create({
     data: {
       actorId: session.user.id,
       action: "CREATE",
       entityType: "SupportReply",
       entityId: reply.id,
       metadata: {...}
     }
   });
   ```

### Commits:
- `59db543` - Fix support ticket routes: Use authorId instead of userId for SupportReply

---

## 3. Exam Edit - React Rendering Error ✅

### Issues Fixed:
- **Edit Exam Page Crash**: "Objects are not valid as a React child (found: object with keys {id, text})"
- **Block Dropdown Not Updating**: When changing course, blocks didn't update
- **Correct Answer Not Showing**: When editing MCQ questions

### Root Cause:
- Database stores MCQ options as `[{id: "...", text: "..."}]` objects
- Component tried to render objects directly in JSX
- No React state to track selected course for dynamic blocks
- Correct answer dropdown wasn't showing existing value

### Changes Made:
1. **Added Dynamic Course Selection**:
   ```typescript
   const [selectedCourseId, setSelectedCourseId] = useState(exam?.courseId || "");
   const selectedCourse = courses.find((c) => c.id === selectedCourseId);
   const availableBlocks = selectedCourse?.blocks || [];
   ```

2. **Fixed Options Rendering**:
   ```typescript
   // Handle both string and object formats
   const optText = typeof opt === 'string' ? opt : opt.text;
   const optId = typeof opt === 'string' ? opt : opt.id;
   ```

3. **Added Option Normalization**:
   ```typescript
   // Convert {id, text} to plain strings for editing
   const normalizeOptions = (opts: any) => {
     if (!opts) return ["", "", "", ""];
     if (Array.isArray(opts)) {
       return opts.map((o: any) => typeof o === 'string' ? o : o.text);
     }
     return ["", "", "", ""];
   };
   ```

4. **Fixed Correct Answer Handling**:
   ```typescript
   // Find correct answer text from options
   const getCorrectAnswerText = () => {
     if (!question?.correctAnswer || !question?.options) return "";
     const correctOpt = question.options.find((o: any) => o.id === question.correctAnswer);
     return correctOpt?.text || "";
   };
   ```

### Commits:
- `80bf492` - Fix exam edit crash: Add dynamic course/block selection and correct answer defaults
- `e4c314e` - Fix exam edit: Handle {id, text} options format correctly

---

## 4. Forum Moderation - All Threads Affected (INVESTIGATING) 🔍

### Issue Reported:
When clicking pin/lock on one thread, all threads get affected

### Investigation Added:
Added comprehensive debug logging to track:
- Client-side: ThreadId being sent, URL constructed, responses
- Server-side: ThreadId received, action value, database query

### Next Steps:
Waiting for user to test and provide console/server logs to diagnose the issue

### Commits:
- `c77121e` - Add debug logging to forum moderation pin/lock actions

---

## Files Modified

### API Routes (8 files):
1. `/api/principal/forum/threads/[threadId]/pin/route.ts`
2. `/api/principal/forum/threads/[threadId]/lock/route.ts`
3. `/api/principal/forum/replies/[replyId]/delete/route.ts`
4. `/api/principal/support/tickets/[id]/comment/route.ts`
5. `/api/principal/support/tickets/[id]/escalate/route.ts`

### Frontend Components (2 files):
6. `/app/(principal)/principal/examinations/ExamBuilder.tsx`
7. `/app/(principal)/principal/forum/ForumModerationView.tsx`

### Server Pages (1 file):
8. `/app/(principal)/principal/examinations/[examId]/edit/page.tsx`

---

## Testing Checklist

### Forum Moderation ✅
- [x] Pin thread works without errors
- [x] Unpin thread works without errors
- [x] Lock thread works without errors
- [x] Unlock thread works without errors
- [x] Delete reply works without errors
- [x] Audit logs created correctly
- [ ] Only specific thread is affected (needs testing)

### Support Tickets ✅
- [x] Add comment to ticket works
- [x] Escalate ticket works
- [x] Audit logs created correctly

### Examinations ✅
- [x] Edit exam page loads without crash
- [x] Course dropdown works
- [x] Block dropdown updates when course changes
- [x] Questions display correctly with MCQ options
- [x] Edit question shows correct answer
- [x] Save exam works with correct data format

---

## Git Commits Summary

```bash
b78c55d - Fix forum moderation audit log errors - use actorId instead of userId
a4d7a7c - Fix forum moderation: Use valid AuditAction enum values (UPDATE/DELETE)
59db543 - Fix support ticket routes: Use authorId instead of userId for SupportReply
80bf492 - Fix exam edit crash: Add dynamic course/block selection and correct answer defaults
e4c314e - Fix exam edit: Handle {id, text} options format correctly
c77121e - Add debug logging to forum moderation pin/lock actions
```

---

## Common Patterns Identified

### 1. Audit Log Schema:
```typescript
await db.auditLog.create({
  data: {
    actorId: session.user.id,        // NOT userId
    action: "CREATE" | "UPDATE" | "DELETE",  // Use generic actions
    entityType: "ModelName",         // NOT resource
    entityId: "id",                  // NOT resourceId
    metadata: { ... }                // NOT details
  }
});
```

### 2. Prisma Relations:
Always use the relation field name from the schema, not a logical name:
- `authorId` for SupportReply (not `userId`)
- `actorId` for AuditLog (not `userId`)

### 3. MCQ Options Format:
Database: `[{id: string, text: string}]`
Display: Extract `.text` property
Edit: Normalize to strings, convert back on save

---

## Status: MOSTLY RESOLVED ✅

All critical errors fixed and deployed. One remaining investigation for forum moderation affecting multiple threads.
