# Attendance Tracking - Quick Reference Guide

## 🎯 Three Ways Students Can Be Marked Present

### 1️⃣ Student Clicks "Mark Attendance" (Self Check-In)
```
✅ AUTOMATIC - No instructor action needed
✅ Saves immediately to database
✅ Works within time window (15 min before to 30 min after start)
```

**What happens:**
- Database: `startMark = 'PRESENT'` (saved instantly)
- Database: `selfCheckedInAt = timestamp`
- Student sees: "Checked in ✓"
- Instructor sees: Already marked PRESENT in roll call

---

### 2️⃣ Student Clicks "Join Now" (Heartbeat Tracking)
```
✅ AUTOMATIC tracking while on platform
⏳ Requires instructor to save roll call
✅ Tracks continuous presence
```

**What happens:**
- Database: `joinedAt = timestamp` (from heartbeat)
- Heartbeat sent every 30 seconds
- Instructor sees: "● joined" badge (green)
- Roll call: Auto-filled as PRESENT (but not saved yet)
- Instructor must: Click "Save attendance"

---

### 3️⃣ Instructor Manually Marks (Traditional Roll Call)
```
✅ Full control by instructor
✅ Works anytime (no window restriction)
✅ Can mark LATE, ABSENT, EXCUSED
✅ Can add comments
```

**What happens:**
- Instructor opens roll call page
- Selects status for each student
- Clicks "Save attendance"
- Database: `startMark = selected status`

---

## 📊 Student Actions Comparison

| What Student Does | `joinedAt` | `selfCheckedInAt` | `startMark` | Auto-Saved? |
|-------------------|------------|-------------------|-------------|-------------|
| ❌ Nothing | NULL | NULL | NULL | No |
| ⚠️ Only joins Google Meet | NULL | NULL | NULL | No |
| 🟡 Clicks "Join now" | ✅ | NULL | NULL* | No* |
| 🟢 Clicks "Mark attendance" | NULL | ✅ | ✅ PRESENT | **YES** |
| ⭐ Both buttons | ✅ | ✅ | ✅ PRESENT | **YES** |

*Auto-filled as PRESENT in UI, but not saved to database until instructor clicks "Save attendance"

---

## 🎓 Recommended Student Workflow

**Tell students to do BOTH:**

1. **Click "Join now"** on timetable page
   - Opens meeting link
   - Starts heartbeat tracking
   - Proves they were on platform

2. **Click "Mark attendance"** button
   - Records their attendance immediately
   - No waiting for instructor
   - Guaranteed to be marked present

**Benefits of doing both:**
- ✅ Double verification (heartbeat + self-report)
- ✅ Attendance recorded even if instructor forgets roll call
- ✅ Student has proof they checked in
- ✅ Instructor sees both indicators

---

## 👨‍🏫 Instructor Roll Call Workflow

### Option A: Students Use Self Check-In (Easiest)
```
1. Start class → Admit students
2. Students click "Mark attendance" themselves
3. You open roll call page → Already marked PRESENT ✓
4. Click "Save attendance" to finalize
5. Done!
```

### Option B: Manual Roll Call (Traditional)
```
1. Start class → Admit students
2. Wait 1-2 minutes for heartbeats
3. Click "Roll call" button
4. Review auto-filled marks (from heartbeat)
5. Adjust if needed
6. Click "Save attendance"
7. Done!
```

### Option C: Hybrid (Most Accurate)
```
1. Start class → Admit students
2. Students click "Mark attendance" (auto-marks PRESENT)
3. You open roll call page
4. See mix of:
   - Already marked PRESENT (self check-in)
   - Auto-filled PRESENT (heartbeat)
   - ABSENT (didn't do either)
5. Manually verify ABSENT students (maybe they're in room)
6. Click "Save attendance"
7. Done!
```

---

## 🕐 Self Check-In Time Window

**Default settings when creating class with `selfCheckIn: true`:**

```
scheduledAt = 10:00 AM

selfCheckInOpensAt  = 09:45 AM  (15 min before)
selfCheckInClosesAt = 10:30 AM  (30 min after start)
```

**What students see:**

| Time | Button State | What Happens If Clicked |
|------|--------------|-------------------------|
| Before 9:45 AM | Disabled/Hidden | Error: "Window not open yet" |
| 9:45 AM - 10:30 AM | ✅ Active | ✅ Marks PRESENT immediately |
| After 10:30 AM | Disabled/Hidden | Error: "Window closed" |

---

## 🔍 How to Check If It's Working

### For Your Current Live Class:

**Step 1: Check the class settings**
```sql
SELECT 
  title,
  "selfCheckInOpensAt",
  "selfCheckInClosesAt"
FROM live_classes
WHERE id = 'YOUR_CLASS_ID';
```

**Result should show:**
- `selfCheckInOpensAt`: Should be ~15 min before scheduledAt
- `selfCheckInClosesAt`: Should be ~30 min after scheduledAt

**Step 2: Ask student to click "Mark attendance"**
- Student should see button on timetable page
- After clicking: Button changes to "Checked in ✓"

**Step 3: Check database**
```sql
SELECT 
  u.name,
  a."selfCheckedInAt",
  a."startMark",
  a."joinedAt"
FROM attendance a
JOIN users u ON u.id = a."userId"
WHERE a."liveClassId" = 'YOUR_CLASS_ID';
```

**Expected result if student clicked button:**
```
name: "Student Name"
selfCheckedInAt: "2026-12-14 10:05:23.456"  ← Has timestamp ✓
startMark: "PRESENT"                         ← Set to PRESENT ✓
joinedAt: May or may not have timestamp (depends on heartbeat)
```

**Step 4: Check roll call page**
- Click "Roll call" button
- Find student
- Should show dropdown already set to "PRESENT"
- Badge may show "● joined" (if heartbeat also working)

---

## ⚠️ Troubleshooting

### Problem: Student Clicks "Mark Attendance" But Nothing Happens

**Possible causes:**

1. **Outside time window**
   - Check: Is current time between `selfCheckInOpensAt` and `selfCheckInClosesAt`?
   - Fix: Adjust time window or tell student to wait

2. **Student not admitted yet**
   - Check: Has instructor clicked "Admit" or "Admit all"?
   - Fix: Instructor must admit student first

3. **Class not live**
   - Check: Is class status = "LIVE"?
   - Fix: Instructor must start the class first

4. **Network error**
   - Check: Browser console for errors
   - Fix: Refresh page and try again

### Problem: Instructor Doesn't See Student Marked Present

**Possible causes:**

1. **Student clicked but database not updated**
   - Check: Query database directly (SQL above)
   - If NULL: Button didn't work (see causes above)
   - If set: Refresh roll call page

2. **Wrong class selected**
   - Check: Is correct class selected in dropdown?
   - Fix: Select the live class

3. **Roll call page cached**
   - Fix: Refresh the page (Ctrl+F5 or Cmd+Shift+R)

---

## 📋 Summary Checklist

### For System to Work:
- [ ] Class is LIVE (instructor clicked "Start class")
- [ ] Self check-in enabled when creating class (`selfCheckIn: true`)
- [ ] Time window configured (auto-set when enabling self check-in)
- [ ] Student has been admitted (instructor clicked "Admit")
- [ ] Current time is within check-in window

### For Best Results:
- [ ] Students click "Join now" (starts heartbeat)
- [ ] Students click "Mark attendance" (self check-in)
- [ ] Instructor opens roll call after 1-2 minutes
- [ ] Instructor reviews and saves attendance
- [ ] Instructor can manually override if needed

---

## 🎯 Bottom Line

### Does "Mark Attendance" Button Work?
**YES! ✅ It immediately saves `startMark = 'PRESENT'` to the database.**

### Does It Reflect That Student Attended?
**YES! ✅ Instructor will see them marked PRESENT in roll call.**

### What If Student Doesn't Click It?
**They rely on:**
1. Heartbeat tracking (if they clicked "Join now")
2. OR instructor manually marking them

**Best practice:** Use both heartbeat AND self check-in for maximum accuracy.

---

## 🚀 Test It Right Now

1. **Check if your class has self check-in enabled**
2. **Ask your admitted student to look for "Mark attendance" button**
3. **Student clicks it**
4. **You click "Roll call"**
5. **Verify student shows as PRESENT**

That's it! Your system is fully functional and ready to use. 🎉
