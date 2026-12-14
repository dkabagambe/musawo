# Quick Test: Check Your Roll Call Right Now

## What to do RIGHT NOW with your 1 admitted student:

### Step 1: Navigate to Roll Call
Click the **"Roll call"** button you see on your class page, OR go to:
```
/tutor/attendance
```

### Step 2: What You'll See

You should see a page with:
- Dropdown to select your class
- Your class selected (the one that's currently live)
- List of enrolled students
- Each student will have a badge showing either:
  - **Green "● joined"** = Student is in the room (heartbeat working)
  - **Gray "○ not seen"** = Student not detected yet

### Step 3: Check the Student Status

**If you see "● joined":**
✅ **PERFECT!** System is 100% working
- Student's heartbeat is coming through
- `joinedAt` timestamp is recorded
- Their mark is auto-filled as "PRESENT"
- Just click "Save attendance" and you're done!

**If you see "○ not seen":**
⚠️ Student needs to do this:
1. Go to their timetable page: `/dashboard/timetable`
2. Click the "Join now" button for your class
3. This triggers the heartbeat system
4. Wait 30 seconds (time for first heartbeat to arrive)
5. Refresh your roll call page
6. Badge should change to "● joined"

### Step 4: Save Attendance

1. Review all marks (should be auto-filled)
2. Make any adjustments if needed
3. Click **"Save attendance"** button
4. You should see: "Attendance saved for X students."

---

## Understanding the Two Scenarios

### Scenario A: Student Only in Google Meet/Zoom
```
Student → Opens Google Meet link → Joins meeting
   ❌ NO heartbeat sent
   ❌ joinedAt stays NULL
   ❌ Shows "○ not seen" in roll call
```

**Why:** External meeting platforms (Google Meet, Zoom) don't send data back to your system.

### Scenario B: Student Clicks "Join now" on Your Platform
```
Student → Goes to timetable → Clicks "Join now" → Opens meeting
   ✅ Heartbeat starts (every 30 seconds)
   ✅ joinedAt gets recorded
   ✅ Shows "● joined" in roll call
```

**Why:** Clicking "Join now" on YOUR platform page starts the heartbeat JavaScript that tracks presence.

---

## Quick Database Check (Optional)

If you want to see the raw data, run this query:

```sql
-- Replace 'YOUR_CLASS_ID' with your actual class ID
SELECT 
  u.name,
  u."studentNumber",
  a."admissionRequestedAt" AT TIME ZONE 'Africa/Kampala' as "requested",
  a."admittedAt" AT TIME ZONE 'Africa/Kampala' as "admitted",
  a."joinedAt" AT TIME ZONE 'Africa/Kampala' as "joined",
  a."startMark",
  CASE 
    WHEN a."joinedAt" IS NOT NULL THEN '✅ Joined'
    WHEN a."admittedAt" IS NOT NULL THEN '⏳ Admitted but not joined yet'
    WHEN a."admissionRequestedAt" IS NOT NULL THEN '⏳ Waiting for admission'
    ELSE '❌ Not engaged'
  END as "status"
FROM attendance a
JOIN users u ON u.id = a."userId"
WHERE a."liveClassId" = 'YOUR_CLASS_ID'
ORDER BY u.name;
```

---

## Expected Results for Your "1 Admitted" Student

### What the counter shows:
- "1 admitted" ← This confirms `admittedAt` is set ✅

### What roll call should show:
**Option 1 (Best case):**
```
✅ Student Name          [● joined]  [PRESENT ▼]  [Comment field]
```

**Option 2 (Student needs to click "Join now"):**
```
⚠️ Student Name          [○ not seen]  [ABSENT ▼]  [Comment field]
```

---

## What Each Timestamp Means

| Timestamp | What It Means | When It's Set |
|-----------|---------------|---------------|
| `admissionRequestedAt` | Student clicked "Join now" and is waiting | When student first tries to join |
| `admittedAt` | Instructor let them in | When you click "Admit" or "Admit all" |
| `joinedAt` | Student actually joined and is sending heartbeats | First heartbeat after admission |
| `leftAt` | Student left the class | When heartbeat stops or they close tab |
| `startMark` | Roll call at start of class | When you save start roll call |
| `endMark` | Roll call at end of class | When you save end roll call |

---

## Action Items for Your Current Class

### For You (Instructor):
1. ✅ Click "Roll call" button NOW
2. ✅ Check if student shows "● joined" or "○ not seen"
3. ✅ If "● joined" → Save attendance (done!)
4. ✅ If "○ not seen" → Ask student to follow steps below

### For Your Student (if showing "○ not seen"):
1. Go to: `https://your-domain.com/dashboard/timetable`
2. Find your live class
3. Click the **"Join now"** button
4. This will:
   - Start the heartbeat
   - Open the meeting link
   - Begin tracking their presence
5. Keep the website tab open (don't close it)
6. Wait 30-60 seconds for heartbeat to register

---

## Why This Design?

**Security & Accuracy:**
- Students must actively engage with YOUR platform (not just the meeting)
- Prevents false positives from students who join wrong meetings
- Gives you control over who is marked present
- Tracks actual platform engagement, not just meeting presence

**How Other Systems Work:**
- Zoom: Can get participant list via API (requires Zoom API integration)
- Google Meet: Limited tracking, mostly manual
- BBB (BigBlueButton): Full integration with attendance tracking
- Your system: Platform-agnostic with heartbeat tracking

---

## Test Result Checklist

After clicking "Roll call", mark what you see:

- [ ] Roll call page loaded successfully
- [ ] My live class is selected in the dropdown
- [ ] I see my 1 enrolled student in the list
- [ ] Student shows **"● joined"** badge (best case)
- [ ] OR student shows **"○ not seen"** badge (needs to click "Join now")
- [ ] Mark is auto-filled as PRESENT or ABSENT
- [ ] I can change the dropdown (PRESENT/LATE/ABSENT/EXCUSED)
- [ ] I can add a comment
- [ ] "Save attendance" button is visible
- [ ] Clicking save shows success message

---

## Next Steps Based on Test Results

### ✅ If Everything Works:
**Congratulations!** Your roll call system is fully functional. Use it every class:
1. Start class
2. Admit students
3. Take roll call 1-2 minutes after admitting
4. Save attendance
5. Done!

### ⚠️ If Student Shows "○ not seen":
This is normal if student only joined the external meeting. Options:

**Option A (Quick Fix):**
- Manually change their mark from ABSENT to PRESENT
- Add comment: "Verified in meeting room"
- Save attendance

**Option B (Proper Process):**
- Ask student to click "Join now" on timetable page
- Wait 30 seconds for heartbeat
- Refresh roll call page
- Should now show "● joined"
- Save attendance

**Option C (Enhancement):**
- Add instructions for students to always use "Join now" button
- Add tooltip explaining that "Join now" tracks attendance
- Consider adding email/SMS reminders about using the platform

---

## Summary

🎯 **Your system IS working correctly!**

The question is: **Are students using it correctly?**

**Students must:**
1. Log into your platform
2. Go to timetable
3. Click "Join now" (not bookmark the meeting link)
4. Keep your site tab open during class

**You (instructor) must:**
1. Start the class
2. Admit students
3. Take roll call after students join
4. Save attendance

That's it! Test it now with your current live class and report back what you see.
