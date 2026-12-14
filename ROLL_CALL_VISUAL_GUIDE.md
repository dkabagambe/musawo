# Roll Call Visual Guide - What You'll See

## 🎯 Quick Reference for Instructors

This guide shows you exactly what you'll see on the roll call page with the new enhancements.

---

## 📊 Main Roll Call Page

### Top Section: Summary Pills

```
╔═══════════════════════════════════════════════════════════════╗
║  Summary                                                       ║
║  ┌────────────┐ ┌────────────┐ ┌────────────┐ ┌────────────┐║
║  │ 15 present │ │ 3 absent   │ │ 12 joined  │ │ 5 checked  │║
║  │   GREEN    │ │    RED     │ │  the room  │ │     in     │║
║  └────────────┘ └────────────┘ │   BLUE     │ │  PURPLE ⭐ │║
║                                 └────────────┘ └────────────┘║
╚═══════════════════════════════════════════════════════════════╝
```

**What they mean:**
- **Green (present)**: Students marked as PRESENT/LATE
- **Red (absent)**: Students marked as ABSENT/EXCUSED
- **Blue (joined the room)**: Students tracked by heartbeat
- **Purple (checked in)** ⭐ NEW: Students who clicked "Mark attendance"

---

## 🔔 Real-Time Notification (Top-Right Corner)

When a student clicks "Mark attendance," you see:

```
                                    ┌─────────────────────────────┐
                                    │ ✓  John Doe self-checked in │
                                    │                             │
                                    │    Student marked their own │
                                    │    attendance           ✕   │
                                    └─────────────────────────────┘
                                           ↑ PURPLE BACKGROUND
                                           ↑ Slides in from right
                                           ↑ Auto-disappears in 10s
```

**Multiple notifications stack:**
```
                                    ┌─────────────────────────────┐
                                    │ ✓  Sarah Lee self-checked in│
                                    └─────────────────────────────┘
                                    ┌─────────────────────────────┐
                                    │ ✓  John Doe self-checked in │
                                    └─────────────────────────────┘
```

---

## 📢 Info Banners

### Purple Banner (Self Check-In Explanation)

```
╔═══════════════════════════════════════════════════════════════╗
║  ✓  5 students self-checked in by clicking "Mark attendance"  ║
║     button — their attendance is already saved as Present.    ║
║     No action needed from you.                                ║
║                                                  PURPLE BANNER ║
╚═══════════════════════════════════════════════════════════════╝
```

**When shown:** When at least 1 student has self-checked in

**What it means:** You don't need to mark these students manually!

---

### Blue Banner (Heartbeat Auto-Fill)

```
╔═══════════════════════════════════════════════════════════════╗
║  ℹ️  12 students joined this class — their marks have been    ║
║     pre-filled as Present. Students who did not join are      ║
║     marked Absent. Review, adjust if needed, then save.       ║
║                                                   BLUE BANNER  ║
╚═══════════════════════════════════════════════════════════════╝
```

**When shown:** When heartbeat tracking detected students

**What it means:** Marks are suggested, but you must save them

---

## 👥 Student List - Badge Combinations

### Scenario 1: Best Case (Both Self Check-In AND Heartbeat)

```
┌─────────────────────────────────────────────────────────────┐
│ John Doe  [✓ checked in]  [● joined]       [PRESENT ▼]      │
│           ↑ PURPLE         ↑ GREEN          ↑ Dropdown       │
│           Self-reported    System tracked                    │
└─────────────────────────────────────────────────────────────┘
```

**Hover on badges:**
- Purple: "Self-checked in at 10:05:23"
- Green: "Joined at 10:03:45"

**Action needed:** None! Already marked PRESENT

---

### Scenario 2: Self Check-In Only (No Heartbeat)

```
┌─────────────────────────────────────────────────────────────┐
│ Sarah Lee  [✓ checked in]                  [PRESENT ▼]      │
│            ↑ PURPLE                                          │
│            Self-reported                                     │
└─────────────────────────────────────────────────────────────┘
```

**Why:** Student clicked "Mark attendance" but didn't stay on platform (or closed tab)

**Action needed:** None! Already marked PRESENT

---

### Scenario 3: Heartbeat Only (No Self Check-In)

```
┌─────────────────────────────────────────────────────────────┐
│ Mike Chen  [● joined]                      [PRESENT ▼]      │
│            ↑ GREEN                         ↑ Auto-filled    │
│            System tracked                                    │
└─────────────────────────────────────────────────────────────┘
```

**Why:** Student clicked "Join now" but not "Mark attendance"

**Action needed:** You must click "Save attendance" to persist this

---

### Scenario 4: No Tracking (Need Manual Mark)

```
┌─────────────────────────────────────────────────────────────┐
│ Emma Davis  [○ not seen]                   [ABSENT ▼]       │
│             ↑ GRAY                         ↑ Auto-filled    │
│             No tracking data                                 │
└─────────────────────────────────────────────────────────────┘
```

**Why:** Student didn't click any buttons or joined external meeting directly

**Action needed:** Manually change to PRESENT if you verified they're in the room

---

## 🎨 Color Coding Summary

| Badge | Color | Meaning | Action Needed |
|-------|-------|---------|---------------|
| **✓ checked in** | Purple | Self-reported | None (already saved) |
| **● joined** | Green | System tracked | Save roll call |
| **○ not seen** | Gray | No tracking | Manual verification |

| Status Pill | Color | Meaning |
|-------------|-------|---------|
| **X present** | Green | Marked as PRESENT/LATE |
| **X absent** | Red | Marked as ABSENT/EXCUSED |
| **X joined the room** | Blue | Heartbeat detected |
| **X self-checked in** ⭐ | Purple | Used "Mark attendance" button |

---

## 📝 Complete Example - Full Page View

```
╔══════════════════════════════════════════════════════════════╗
║                     CLASS ATTENDANCE                          ║
║  Mark and review attendance for your assigned courses.       ║
╠══════════════════════════════════════════════════════════════╣
║  Class: [Basics of Home-Based Care (HBC 103) · 14/12/26 ▼]  ║
╠══════════════════════════════════════════════════════════════╣
║                                                               ║
║  ✓  3 students self-checked in — already saved as Present.   ║
║     No action needed from you.                 PURPLE BANNER  ║
║                                                               ║
╠══════════════════════════════════════════════════════════════╣
║  Summary:                                                     ║
║  [15 present] [3 absent] [12 joined] [3 self-checked in]     ║
╠══════════════════════════════════════════════════════════════╣
║  Student List:                                                ║
║  ┌────────────────────────────────────────────────────────┐  ║
║  │ John Doe  [✓ checked in] [● joined]  [PRESENT ▼]      │  ║
║  ├────────────────────────────────────────────────────────┤  ║
║  │ Sarah Lee [✓ checked in]             [PRESENT ▼]      │  ║
║  ├────────────────────────────────────────────────────────┤  ║
║  │ Mike Chen [● joined]                 [PRESENT ▼]      │  ║
║  ├────────────────────────────────────────────────────────┤  ║
║  │ Emma Davis [○ not seen]              [ABSENT ▼]       │  ║
║  └────────────────────────────────────────────────────────┘  ║
║                                                               ║
║                                    [Save attendance] Button   ║
╚══════════════════════════════════════════════════════════════╝

                                    ┌───────────────────────────┐
                            POPUP → │ ✓ New check-in detected!  │
                                    │   Lisa Wong self-checked  │
                                    │   in                  ✕   │
                                    └───────────────────────────┘
```

---

## 🚦 Decision Flow for Instructors

### When You Open Roll Call Page:

```
START
  ↓
See purple banner?
  │
  ├─ YES → Some students already marked (self check-in)
  │        → No action needed for those students
  │        → Focus on others
  │
  └─ NO  → All students need manual marking
           → Review auto-filled marks
           → Adjust if needed
           → Click "Save attendance"
```

### When You See a Notification:

```
Notification pops up
  ↓
"Student X self-checked in"
  ↓
You know:
  ✓ Student arrived
  ✓ Attendance already recorded
  ✓ No action needed from you
  ↓
Continue with class
```

### When Reviewing Student List:

```
For each student:

[✓ checked in] badge?
  ├─ YES → Already saved, skip them
  └─ NO  → Continue checking

[● joined] badge?
  ├─ YES → System tracked, will auto-fill
  └─ NO  → Continue checking

[○ not seen] badge?
  └─ YES → Need manual verification
           → Ask student if they're present
           → Manually change mark if needed
```

---

## 💡 Pro Tips

### 1. Trust the Purple Badge
If you see **[✓ checked in]**, that attendance is **already in the database**. You don't need to do anything!

### 2. Watch for Notifications
Notifications tell you students are arriving **in real-time**. No need to constantly refresh!

### 3. Focus on Gray Badges
Students with **[○ not seen]** are the ones that need your attention. They might be:
- In the room but didn't use the platform buttons
- Actually absent
- Having technical issues

### 4. Use Both Tracking Methods
Best scenario: Students have BOTH badges:
- **[✓ checked in]** = They self-reported
- **[● joined]** = System confirmed

This double verification means you can be 100% confident they were present.

### 5. Save Only Once
Students with **[✓ checked in]** are already saved. The "Save attendance" button is mainly for students tracked by heartbeat **[● joined]** only.

---

## 📱 Mobile View Adjustments

On smaller screens:

### Badges Stack Vertically:
```
Desktop:
John Doe  [✓ checked in]  [● joined]  [PRESENT]

Mobile:
John Doe
[✓ checked in]
[● joined]
[PRESENT ▼]
```

### Notifications May Adjust:
```
Desktop: Top-right corner
Mobile:  May move to top-center to avoid overlap
```

---

## 🎓 Training Your Students

Tell students to look for:

### Success Indicators:

**After clicking "Mark attendance":**
```
Before: [ Mark attendance ]
After:  [ Checked in ✓ ]
         ↑ Button changes!
```

**What it means:**
- ✓ Attendance recorded
- ✓ Instructor will see purple badge
- ✓ No need to tell instructor manually

### If Button Doesn't Change:

1. **Check the time** - Self check-in window may be closed
2. **Refresh the page** - Try clicking again
3. **Tell instructor** - They can mark you manually

---

## 🔄 Workflow Summary

### Your Daily Roll Call Routine:

**Step 1: Start class**
- Click "Start class" button
- Admit students (or "Admit all")

**Step 2: Watch notifications** (Optional)
- Glance at top-right corner
- See students checking in real-time
- Know who's arriving

**Step 3: Take roll call** (1-2 min after admitting)
- Click "Roll call" button
- Look at purple banner: "X students self-checked in"
- Review student list:
  - Purple badges = Already done ✓
  - Green badges = Auto-filled (need save)
  - Gray badges = Need manual check

**Step 4: Adjust and save**
- Change any incorrect marks
- Add comments if needed
- Click "Save attendance"

**Done!** ✓

---

## 🎯 Bottom Line

### Three Badge Colors = Three Levels of Confidence

1. **Purple [✓ checked in]**
   - Highest confidence
   - Student self-reported
   - Already saved in database
   - No action needed

2. **Green [● joined]**
   - High confidence
   - System tracked presence
   - Auto-filled as PRESENT
   - Needs you to save

3. **Gray [○ not seen]**
   - Low confidence
   - No tracking data
   - May need manual verification
   - You decide what to mark

### Use Notifications for Real-Time Awareness

- Purple notification = Student just checked in
- No need to refresh constantly
- Know immediately as students arrive

### Trust the System

- Purple badges are reliable (database-backed)
- Green badges are accurate (heartbeat-based)
- Gray badges need your judgment

**You're in control, but the system helps you!** 🎉
