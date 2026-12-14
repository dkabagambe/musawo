# "Mark Attendance" Button - Complete Explanation

## 🎯 What Happens When Student Clicks "Mark Attendance"

### The Button Location
Students see this button on their timetable page when a class is LIVE and they've been admitted:

```
┌─────────────────────────────┐
│  [Join now]  ← Opens meeting│
│  [Mark attendance] ← This!  │
└─────────────────────────────┘
```

---

## ✅ What Happens When Student CLICKS "Mark Attendance"

### Step-by-Step Flow:

```
1. Student clicks "Mark attendance" button
              ↓
2. POST request sent to: /api/live-classes/{classId}/join
   Body: { action: "self_checkin" }
              ↓
3. System checks self-check-in window:
   - Is current time >= selfCheckInOpensAt?
   - Is current time <= selfCheckInClosesAt?
              ↓
4. If within window, database UPDATE runs:
   
   UPDATE attendance SET 
     selfCheckedInAt = COALESCE(selfCheckedInAt, NOW()),
     startMark = COALESCE(startMark, 'PRESENT')
   WHERE liveClassId = {classId} 
     AND userId = {studentId}
              ↓
5. Student sees button change:
   "Mark attendance" → "Checked in ✓"
              ↓
6. RESULT: Student is marked PRESENT in roll call!
```

### Database Changes:
When student clicks "Mark attendance":
- ✅ `selfCheckedInAt` = Current timestamp (when they clicked)
- ✅ `startMark` = `'PRESENT'` (automatically set!)
- ✅ This mark WILL appear when instructor opens roll call page

---

## ❌ What Happens When Student DOESN'T Click "Mark Attendance"

### Scenario 1: Student Only Joins Meeting (Doesn't Click Button)

```
Student joins Google Meet/Zoom directly
              ↓
No "Mark attendance" clicked
              ↓
Database state:
  - admittedAt: Set (instructor admitted them)
  - joinedAt: NULL or SET (depends on heartbeat)
  - selfCheckedInAt: NULL ❌
  - startMark: NULL ❌
              ↓
When instructor opens roll call:
  - If joinedAt exists: Auto-filled as PRESENT (from heartbeat)
  - If joinedAt is NULL: Auto-filled as ABSENT
  - Instructor must manually save roll call
```

### Scenario 2: Student Clicks "Mark Attendance" ✅

```
Student clicks "Mark attendance" button
              ↓
Database state:
  - admittedAt: Set
  - joinedAt: May or may not be set (heartbeat)
  - selfCheckedInAt: NOW() ✅
  - startMark: 'PRESENT' ✅
              ↓
When instructor opens roll call:
  - Student shows as PRESENT (already saved!)
  - Instructor doesn't need to manually mark them
  - Roll call is pre-filled correctly
```

---

## 🎓 Key Differences: Heartbeat vs Self Check-In

| Feature | Heartbeat (`joinedAt`) | Self Check-In (`selfCheckedInAt`) |
|---------|------------------------|-----------------------------------|
| **Triggered by** | Automatic (every 30s while on page) | Manual (student clicks button) |
| **Purpose** | Track student presence on platform | Student self-reports attendance |
| **Sets startMark?** | No (only shows in auto-fill) | Yes! Sets `startMark = 'PRESENT'` |
| **Requires instructor action?** | Yes (must save roll call) | No (already saved in database) |
| **Can be overridden?** | Yes (instructor can change mark) | Yes (instructor can change mark) |
| **Student must keep tab open?** | Yes (heartbeat stops if closed) | No (one-time click is enough) |

---

## 🕐 Self Check-In Window (Time Restriction)

The "Mark attendance" button only works within a specific time window:

### Default Window Settings:
```javascript
// When creating a class with selfCheckIn: true
selfCheckInOpensAt = scheduledAt - 15 minutes
selfCheckInClosesAt = scheduledAt + 30 minutes
```

**Example:**
- Class scheduled: 10:00 AM
- Window opens: 9:45 AM (15 min before)
- Window closes: 10:30 AM (30 min after start)

### What Happens Outside Window:

**Before 9:45 AM:**
- Button is disabled or hidden
- If student tries: Error "Self check-in window not open yet"

**Between 9:45 AM - 10:30 AM:**
- ✅ Button is active
- Student can click and mark attendance

**After 10:30 AM:**
- Button is disabled or hidden
- If student tries: Error "The self check-in window is closed."

---

## 🔍 How Instructor Sees This

### When Student Clicks "Mark Attendance":

**In Roll Call Page:**
```
Student Name    [● joined]  [PRESENT ▼]  [Comment field]
                 ↑          ↑
            From heartbeat   Already set by self check-in!
```

**Database Query Result:**
```sql
SELECT 
  u.name,
  a.selfCheckedInAt,  -- Has timestamp ✓
  a.startMark,         -- Shows 'PRESENT' ✓
  a.joinedAt           -- May or may not have timestamp
FROM attendance a
JOIN users u ON u.id = a.userId
WHERE a.liveClassId = 'class_xxx'
  AND u.id = 'student_xxx';

Result:
name: "Student Name"
selfCheckedInAt: "2026-12-14 10:05:00"  ← Button was clicked!
startMark: "PRESENT"                     ← Already marked!
joinedAt: "2026-12-14 10:03:00"         ← From heartbeat
```

### When Student DOESN'T Click "Mark Attendance":

**In Roll Call Page:**
```
Student Name    [● joined]  [PRESENT ▼]  [Comment field]
                 ↑          ↑
            From heartbeat   Auto-filled (not saved yet)
```

**Database Query Result:**
```sql
SELECT 
  u.name,
  a.selfCheckedInAt,  -- NULL (didn't click button)
  a.startMark,         -- NULL (not saved yet)
  a.joinedAt           -- May or may not have timestamp
FROM attendance a
JOIN users u ON u.id = a.userId
WHERE a.liveClassId = 'class_xxx'
  AND u.id = 'student_xxx';

Result:
name: "Student Name"
selfCheckedInAt: NULL                    ← Button NOT clicked
startMark: NULL                          ← Not saved yet
joinedAt: "2026-12-14 10:03:00"         ← From heartbeat
```

**What instructor sees:**
- Roll call page AUTO-FILLS mark as PRESENT (because joinedAt exists)
- But it's NOT saved in database yet
- Instructor must click "Save attendance" to persist it

---

## 💡 Two Ways to Mark Attendance

### Method 1: Student Self Check-In (Automatic)
```
✅ Student clicks "Mark attendance" button
✅ startMark immediately set to PRESENT in database
✅ No instructor action needed
✅ Instructor sees it already marked when opening roll call
❌ Limited to self-check-in time window
```

### Method 2: Instructor Manual Roll Call (Traditional)
```
✅ Works at any time (no window restriction)
✅ Instructor has full control
✅ Can mark LATE, ABSENT, EXCUSED (not just PRESENT)
✅ Can add comments for each student
❌ Requires instructor to manually open roll call and save
```

---

## 🎯 Practical Examples

### Example 1: Student Who Clicks "Mark Attendance"

**Timeline:**
- 9:50 AM: Instructor starts class
- 9:51 AM: Instructor admits student
- 9:52 AM: Student clicks "Join now" (heartbeat starts)
- 9:53 AM: Student clicks "Mark attendance" ✅
- 10:05 AM: Instructor opens roll call

**What Instructor Sees:**
```
Student Name: 
  - Badge: "● joined" (green)
  - Mark: "PRESENT" (already selected)
  - Database: startMark = 'PRESENT' (already saved!)
```

**Result:** Student is ALREADY marked present. Instructor just needs to click "Save attendance" to finalize the entire class roster.

---

### Example 2: Student Who DOESN'T Click "Mark Attendance"

**Timeline:**
- 9:50 AM: Instructor starts class
- 9:51 AM: Instructor admits student
- 9:52 AM: Student clicks "Join now" (heartbeat starts)
- 9:53 AM: Student does NOT click "Mark attendance" ❌
- 10:05 AM: Instructor opens roll call

**What Instructor Sees:**
```
Student Name: 
  - Badge: "● joined" (green) ← From heartbeat
  - Mark: "PRESENT" (pre-filled, but not saved yet)
  - Database: startMark = NULL (not saved!)
```

**Result:** Roll call page SHOWS "PRESENT" but it's just auto-filled from the heartbeat. Instructor MUST click "Save attendance" to actually save it to database.

---

### Example 3: Student Who Does Neither (Worst Case)

**Timeline:**
- 9:50 AM: Instructor starts class
- 9:51 AM: Instructor admits student
- 9:52 AM: Student joins Google Meet directly (not through platform)
- 9:53 AM: Student does NOT click "Mark attendance" ❌
- 10:05 AM: Instructor opens roll call

**What Instructor Sees:**
```
Student Name: 
  - Badge: "○ not seen" (gray) ← No heartbeat
  - Mark: "ABSENT" (auto-filled)
  - Database: startMark = NULL, joinedAt = NULL
```

**Result:** Student shows as ABSENT. Instructor must MANUALLY change to PRESENT if they verified student was in the meeting room.

---

## 🔧 Technical Implementation

### Code Location: `src/app/api/live-classes/[id]/join/route.ts`

```typescript
// Line 70-75
else {
  // Check self check-in window
  const checkin = await db.$queryRaw<Array<{ opens: Date | null; closes: Date | null }>>`
    SELECT "selfCheckInOpensAt" AS opens, 
           "selfCheckInClosesAt" AS closes 
    FROM live_classes 
    WHERE id = ${liveClass.id}`;
  
  const window = checkin[0]; 
  const now = new Date();
  
  // Validate time window
  if (!window?.opens || !window.closes || now < window.opens || now > window.closes) {
    return NextResponse.json({ 
      error: "The self check-in window is closed." 
    }, { status: 409 });
  }
  
  // Mark attendance in database
  await db.$executeRaw`
    UPDATE attendance 
    SET "selfCheckedInAt" = COALESCE("selfCheckedInAt", NOW()), 
        "startMark" = COALESCE("startMark", 'PRESENT'::"AttendanceMark") 
    WHERE "liveClassId" = ${liveClass.id} 
      AND "userId" = ${session.user.id}`;
}
```

### Key SQL Logic:

```sql
-- COALESCE ensures it only sets the value ONCE (doesn't overwrite)
selfCheckedInAt = COALESCE(selfCheckedInAt, NOW())
  -- If NULL: Set to NOW()
  -- If already set: Keep existing timestamp

startMark = COALESCE(startMark, 'PRESENT')
  -- If NULL: Set to PRESENT
  -- If already set: Keep existing mark (instructor may have changed it)
```

---

## 📊 Comparison Table: What Gets Saved?

| Student Action | `joinedAt` | `selfCheckedInAt` | `startMark` | Instructor Must Save? |
|----------------|------------|-------------------|-------------|----------------------|
| Does nothing | NULL | NULL | NULL | Yes - manual mark |
| Joins external meeting only | NULL | NULL | NULL | Yes - manual mark |
| Clicks "Join now" only | ✅ Set | NULL | NULL | Yes - but auto-filled |
| Clicks "Mark attendance" only | NULL | ✅ Set | ✅ PRESENT | No - already saved |
| Clicks both "Join now" + "Mark attendance" | ✅ Set | ✅ Set | ✅ PRESENT | No - already saved |

---

## ✅ Summary: Does "Mark Attendance" Work?

### YES! It Works Perfectly ✓

**When student clicks "Mark attendance":**
1. ✅ Database immediately updates `startMark = 'PRESENT'`
2. ✅ Timestamp saved in `selfCheckedInAt`
3. ✅ Student sees "Checked in ✓" confirmation
4. ✅ Instructor sees student already marked PRESENT in roll call
5. ✅ No additional instructor action needed (already in database)

**When student DOESN'T click "Mark attendance":**
1. ⏳ Student must rely on heartbeat (if they clicked "Join now")
2. ⏳ OR rely on instructor manually marking them present
3. ⏳ `startMark` stays NULL until instructor saves roll call
4. ⏳ Attendance not recorded until instructor takes action

---

## 🎯 Best Practice Recommendation

### Tell Students to Do BOTH:

1. **Click "Join now"** (starts heartbeat tracking)
2. **Click "Mark attendance"** (self-reports presence)

This creates a double-verification system:
- Heartbeat proves they were on the platform
- Self check-in proves they took attendance seriously
- Instructor has both data points when reviewing roll call

### Time Window Recommendation:

Current default is good:
- Opens: 15 minutes before class
- Closes: 30 minutes after start

This allows:
- Early arrivals to check in
- Late arrivals (up to 30 min) to still check in
- Prevents students from checking in long after class

---

## 🔍 How to Verify It's Working

### Test with Your Current Live Class:

1. **Ask your admitted student to:**
   - Look for "Mark attendance" button on timetable
   - Click it
   - Confirm they see "Checked in ✓"

2. **Then YOU check roll call:**
   - Click "Roll call" button
   - Find that student
   - Should see: `[PRESENT ▼]` already selected
   - Database query should show `startMark = 'PRESENT'`

3. **Verify in database** (optional):
```sql
SELECT 
  u.name,
  a."selfCheckedInAt",
  a."startMark",
  a."joinedAt"
FROM attendance a
JOIN users u ON u.id = a."userId"
WHERE a."liveClassId" = 'YOUR_CLASS_ID'
  AND a."selfCheckedInAt" IS NOT NULL;
```

If you see a row returned, the button worked! ✅

---

## 🚀 Final Answer to Your Question

> "When a student clicks mark attendance, does it reflect that he has attended?"

**YES!** ✅
- It immediately sets `startMark = 'PRESENT'` in the database
- Instructor will see them marked PRESENT when opening roll call
- No additional action needed from instructor

> "If he doesn't click that mark attendance what happens?"

**Depends on what else they do:**
- If they click "Join now": Heartbeat tracks them → Auto-filled as PRESENT (but not saved until instructor saves)
- If they don't click anything: Shows as ABSENT → Instructor must manually mark them

**Best practice:** Students should click BOTH "Join now" AND "Mark attendance" for complete tracking.

---

## 💡 Enhancement Ideas

If you want to make this clearer for students, consider:

1. **Add tooltip on button:** "Click to record your attendance"
2. **Show countdown:** "Self check-in closes in 15 minutes"
3. **Email/SMS reminder:** "Class started - click 'Mark attendance' now"
4. **Dashboard notification:** "You have 1 class waiting for check-in"

Let me know if you want any of these added!
