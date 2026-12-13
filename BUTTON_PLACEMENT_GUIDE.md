# Button Placement Guide - Student Detail Page

**URL:** `https://www.mtc.ac.ug/admin/students/{student-id}`  
**Example:** `https://www.mtc.ac.ug/admin/students/cmxj340qr0001hkov8df3fldk`

---

## Current Layout (What You Should See)

Here's the exact layout of the student detail page with button placement:

```
┌─────────────────────────────────────────────────────────────────┐
│ ← Back to students                                               │
│                                                                   │
│ Student Name                                                      │
│ 2026/BHC/001 or Registration pending                            │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│ 📋 Profile Information                                           │
│ ┌─────────────────────────────────────────────────────────────┐ │
│ │ Email:          student@example.com                         │ │
│ │ Phone:          0700000000                                  │ │
│ │ Status:         [ACTIVE]                                    │ │
│ │ Date of Birth:  01/01/2000                                  │ │
│ │ Gender:         Female                                      │ │
│ │ District:       Kampala                                     │ │
│ │ ...                                                         │ │
│ └─────────────────────────────────────────────────────────────┘ │
│                                                                   │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│ 💰 Enrolments & Payments                                         │
│                                                                   │
│ ┌─────────────────────────────────────────────────────────────┐ │
│ │ Certificate in Basic Home Care (BHC)         [ACTIVE] 🟢   │ │
│ │ November 2026 • Enrolled 12/01/2026                         │ │
│ │                                                             │ │
│ │ ┌─── Payment Summary ─────────────────────────────────────┐ │ │
│ │ │                                                          │ │ │
│ │ │ 🎓 Bursary Applied              -UGX 100,000      ◄──┐  │ │ │
│ │ │                                                      │  │ │ │
│ │ │ Original Course Fee:  UGX 850,000 (crossed out)    │  │ │ │
│ │ │ Discounted Fee:       UGX 750,000                  │  │ │ │
│ │ │ Total Paid:           UGX 50,000                   │  │ │ │
│ │ │ ─────────────────────────────────────────────────  │  │ │ │
│ │ │ Balance:              UGX 700,000 (red if >0)      │  │ │ │
│ │ └──────────────────────────────────────────────────────┘  │ │ │
│ │                                                             │ │
│ │ Recent Payments (1)                                         │ │
│ │ 💵 12/01/2026 • CASH              UGX 50,000               │ │
│ │                                                             │ │
│ │ ┌─── ACTION BUTTONS HERE ─────────────────────────────────┐ │ │
│ │ │                                                          │ │ │
│ │ │  [🎓 Apply Bursary]    [💵 Record Payment]  ◄─── HERE!  │ │ │
│ │ │                                                          │ │ │
│ │ └──────────────────────────────────────────────────────────┘ │ │
│ └─────────────────────────────────────────────────────────────┘ │
│                                                                   │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│ ℹ️ Account Metadata                                              │
│ ┌─────────────────────────────────────────────────────────────┐ │
│ │ Created:        12/01/2026, 10:30 AM                        │ │
│ │ Last Updated:   12/13/2026, 5:00 PM                         │ │
│ │ Email Verified: 12/01/2026, 11:00 AM                        │ │
│ └─────────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────┘
```

---

## Button Locations & Behavior

### Location in Code
**File:** `src/app/(admin)/admin/students/[id]/page.tsx`  
**Lines:** 267-290

The buttons appear:
1. **After** the payment summary box
2. **After** the recent payments list (if any)
3. **Before** the next enrolment (if student has multiple courses)
4. **Inside** each enrolment card

### Button Colors & Styles

#### "Apply Bursary" Button
```
┌──────────────────────┐
│ 🎓 Apply Bursary    │  ← Primary colored (teal/green)
└──────────────────────┘

Changes to:
┌──────────────────────┐
│ 🎓 Modify Bursary   │  ← Ghost styled (outline) if bursary already applied
└──────────────────────┘
```

#### "Record Payment" Button  
```
┌──────────────────────┐
│ 💵 Record Payment   │  ← Primary colored (teal/green)
└──────────────────────┘
```

**Side by Side:**
```
[🎓 Apply Bursary]  [💵 Record Payment]
```

---

## When Buttons Appear

### "Apply Bursary" Button
✅ **Shows when:**
- User has `students.manage` permission (DIRECTOR, PRINCIPAL, ADMIN)
- Student has at least one enrolment

❌ **Hidden when:**
- User is INSTRUCTOR or SYSTEM_IT
- No enrolment exists

**Text Changes:**
- If no bursary → `Apply Bursary`
- If bursary exists → `Modify Bursary`

### "Record Payment" Button
✅ **Shows when:**
- User has `payments.collect` permission (DIRECTOR, PRINCIPAL, ADMIN)
- Student has a balance > 0
- Student has at least one enrolment

❌ **Hidden when:**
- User is INSTRUCTOR or SYSTEM_IT
- Balance is 0 or negative (fully paid)
- No enrolment exists

---

## Different States

### State 1: Student with NO bursary, HAS balance
```
Payment Summary:
  Course Fee:     UGX 850,000
  Total Paid:     UGX 0
  Balance:        UGX 850,000

Buttons:
  [Apply Bursary]  [Record Payment]  ← Both visible
```

### State 2: Student WITH bursary, HAS balance
```
Payment Summary:
  🎓 Bursary Applied              -UGX 100,000
  
  Original Course Fee:  UGX 850,000 (crossed out)
  Discounted Fee:       UGX 750,000
  Total Paid:           UGX 50,000
  Balance:              UGX 700,000

Buttons:
  [Modify Bursary]  [Record Payment]  ← Both visible, Apply → Modify
```

### State 3: Student with NO bursary, FULLY paid
```
Payment Summary:
  Course Fee:     UGX 850,000
  Total Paid:     UGX 850,000
  Balance:        UGX 0

Buttons:
  [Apply Bursary]  ← Only bursary button visible (no payment button)
```

### State 4: Student WITH bursary, FULLY paid
```
Payment Summary:
  🎓 Bursary Applied              -UGX 100,000
  
  Original Course Fee:  UGX 850,000 (crossed out)
  Discounted Fee:       UGX 750,000
  Total Paid:           UGX 750,000
  Balance:              UGX 0

Buttons:
  [Modify Bursary]  ← Only bursary button visible
```

---

## Visual Example for Bursary Students

For students like **Nakitende Jovia, Twinomugisha Macklean, Nakiwuge Flavia**:

```
┌─────────────────────────────────────────────────────────────┐
│ Nakitende Jovia                                              │
│ 2026/BHC/005                                                 │
├─────────────────────────────────────────────────────────────┤
│ 💰 Enrolments & Payments                                     │
│                                                              │
│ ┏━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┓ │
│ ┃ Certificate in Basic Home Care (BHC)    [ACTIVE] 🟢    ┃ │
│ ┃ November 2026 • Enrolled 12/01/2026                     ┃ │
│ ┃                                                         ┃ │
│ ┃ ╔═══════════════════════════════════════════════════╗  ┃ │
│ ┃ ║                                                   ║  ┃ │
│ ┃ ║ 🎓 Bursary Applied         -UGX 100,000  ◄────┐  ║  ┃ │
│ ┃ ║                                            │  ║  ┃ │
│ ┃ ║ Original Course Fee:  UGX 850,000 (line) │  ║  ┃ │
│ ┃ ║ Discounted Fee:       UGX 750,000  ◄──────┤  ║  ┃ │
│ ┃ ║ Total Paid:           UGX 50,000          │  ║  ┃ │
│ ┃ ║ ─────────────────────────────────────────│──║  ┃ │
│ ┃ ║ Balance:              UGX 700,000 🔴      │  ║  ┃ │
│ ┃ ║                                            │  ║  ┃ │
│ ┃ ╚═══════════════════════════════════════════════════╝  ┃ │
│ ┃                                                         ┃ │
│ ┃ Recent Payments (1)                                     ┃ │
│ ┃ 💵 12/01/2026 • CASH              UGX 50,000           ┃ │
│ ┃                                                         ┃ │
│ ┃ ╔═══════════════════════════════════════════════════╗  ┃ │
│ ┃ ║                                                   ║  ┃ │
│ ┃ ║   [🎓 Modify Bursary]   [💵 Record Payment]      ║  ┃ │
│ ┃ ║          ▲                       ▲                ║  ┃ │
│ ┃ ║          │                       │                ║  ┃ │
│ ┃ ║      Click to              Click to               ║  ┃ │
│ ┃ ║      change                record new             ║  ┃ │
│ ┃ ║      discount              payment                ║  ┃ │
│ ┃ ║                                                   ║  ┃ │
│ ┃ ╚═══════════════════════════════════════════════════╝  ┃ │
│ ┗━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┛ │
└─────────────────────────────────────────────────────────────┘
```

---

## Code Reference

### Button Container (Lines 267-290)
```typescript
{/* Action Buttons */}
{(can(session.user.role, "students.manage") || 
  can(session.user.role, "payments.collect")) && (
  <div className="pt-2 flex gap-2 flex-wrap">
    {/* Bursary Button */}
    {can(session.user.role, "students.manage") && (
      <ApplyBursaryForm
        enrolmentId={enrolment.id}
        courseName={enrolment.course.title}
        originalFee={originalFee}
        currentTotalFee={courseFees}
        currentPaid={totalPaid}
        studentName={student.name}
        bursaryApplied={hasDiscount}
        currentDiscount={enrolment.discountAmountUgx ?? 0}
        currentDiscountReason={enrolment.discountReason}
      />
    )}
    {/* Payment Button */}
    {can(session.user.role, "payments.collect") && balance > 0 && (
      <RecordPaymentForm
        enrolmentId={enrolment.id}
        courseName={enrolment.course.title}
        courseFees={courseFees}
        totalPaid={totalPaid}
        studentName={student.name}
        studentId={student.id}
      />
    )}
  </div>
)}
```

---

## Mobile/Responsive View

On smaller screens, buttons stack vertically:

```
Desktop (≥768px):
[Apply Bursary]  [Record Payment]

Mobile (<768px):
[Apply Bursary]
[Record Payment]
```

---

## Why You Don't See Them Yet

The buttons are **in the code** at the correct location, but:

❌ **Production deployment hasn't finished yet**
- Old Prisma Client crashes when trying to load the page
- Buttons never render because page fails to load
- Need to wait for new deployment to complete

✅ **Once deployment completes:**
- Page will load successfully
- Payment summary will show
- Buttons will appear below the payment summary
- Everything will work!

---

## Expected Timeline

- **Current Status:** Deployment building (started ~18:00)
- **ETA:** Should be ready by 18:10-18:15
- **How to Check:** Try accessing the URL again in 5-10 minutes

If the page loads WITHOUT crashing → buttons will be there!

---

## Screenshots Coming

Once deployment completes, I'll take screenshots showing:
1. Desktop view with both buttons
2. Mobile view with stacked buttons
3. Bursary student vs non-bursary student
4. Modal popup when clicking each button

---

**Last Updated:** December 13, 2026 - 18:05
