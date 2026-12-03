# Payment Installment Rule Fixes

## Issue Summary
The system had inconsistencies with the 50/25/25 payment installment rule. Some parts of the code were using a 25% threshold incorrectly.

## Correct Payment Rule (50/25/25)

### Payment Structure
Students pay tuition in **THREE phases**:

1. **1st Installment = 50%** of total tuition
   - Must be paid BEFORE reporting/starting the course
   - Unlocks: Block 1 content (lessons, materials, live classes)
   - Status: PARTIALLY_PAID
   
2. **2nd Installment = 25%** of total tuition (reaches 75% total paid)
   - Unlocks: Blocks 2-3, practical booking, Block 1 exam
   - Status: PARTIALLY_PAID
   
3. **3rd Installment = 25%** of total tuition (reaches 100% total paid)
   - Unlocks: Final exam, certificate eligibility
   - Status: ACTIVE

### Full Payment Option
Students can also pay 100% at once if they prefer.

## Files Fixed

### 1. `/src/lib/payments/index.ts`
**Line 283 - Status determination after payment reversal:**
- ❌ OLD: `newStatus = "PARTIALLY_PAID"` when `newPct >= 25`
- ✅ NEW: `newStatus = "PARTIALLY_PAID"` when `newPct >= 50`
- **Impact**: Prevents students from accessing content with less than 50% paid

**Lines 10-16 - Block unlock calculation:**
- ❌ OLD: `if (pct >= 25) return 1;` (unlocked Block 1 at 25%)
- ✅ NEW: Removed this line, returns 0 if less than 50%
- **Impact**: Block 1 only unlocks when student pays at least 50%

### 2. `/src/lib/enrolment/access.ts`
**Line 395 - Progress stepper state:**
- ❌ OLD: `learning: pct >= 25 && hasCompletedLessons ? "done" : pct >= 25 ? "active" : "locked"`
- ✅ NEW: `learning: pct >= 50 && hasCompletedLessons ? "done" : pct >= 50 ? "active" : "locked"`
- **Impact**: Dashboard progress stepper correctly shows "learning" phase as locked until 50% paid

### 3. `/src/app/(principal)/principal/results/page.tsx`
**Line 102 - Approval request relation:**
- ❌ OLD: `requestedBy: { select: { name: true } }`
- ✅ NEW: `initiator: { select: { name: true } }`
- **Impact**: Fixed Prisma validation error on results page

### 4. `/src/app/(principal)/principal/certificates/page.tsx`
**Line 86 - User attendance relation:**
- ❌ OLD: `attendances: { ... }`
- ✅ NEW: `attendance: { ... }`
- **Impact**: Fixed Prisma validation error on certificates page

**Line 165 - Reference to attendance:**
- ❌ OLD: `student.attendances.filter(...)`
- ✅ NEW: `student.attendance.filter(...)`

**Line 234 - Approval request relation:**
- ❌ OLD: `requestedBy: { select: { name: true } }`
- ✅ NEW: `initiator: { select: { name: true } }`

### 5. `/src/app/(principal)/principal/support/page.tsx`
**Line 51 - Support reply author relation:**
- ❌ OLD: `user: { select: { name: true } }`
- ✅ NEW: `author: { select: { name: true } }`
- **Impact**: Fixed Prisma validation error on support page

**Line 71 - Reply mapping:**
- ❌ OLD: `author: { name: r.user.name }`
- ✅ NEW: `author: { name: r.author.name }`

## Verified Correct Implementations

The following files already implement the 50/25/25 rule correctly:

✅ `/src/app/api/payments/route.ts` - Lines 74-77
   - First installment calculation: `Math.round(totalAmount * 0.5)`
   - Comment: "50/25/25 payment plan"

✅ `/src/lib/enrolment/access.ts` - Lines 46-50
   - DEFAULT_ACCESS_THRESHOLDS correctly set:
     - block1: 50
     - block2: 75
     - block3: 75
     - final: 100

✅ `/src/app/(dashboard)/dashboard/courses/[slug]/CoursePlayerClient.tsx`
   - Lines 10-13: Thresholds match (50, 75, 100)
   - Lines 26-30: Lock messages correct
   - Lines 133-135: Payment phase labels correct

✅ `/src/components/dashboard/widget-bodies.tsx`
   - Lines 332-334: Phase labels correct
   - Lines 976-977: Payment phase display correct

✅ `.kiro/specs/remarks.md` - Line 148
   - Documentation states: "installments :50% tutuion be4 reporting,then 25% and lastly 25%"

## Testing Recommendations

1. **Test with 0% paid (PENDING_PAYMENT)**
   - Should NOT access any Block 1 content
   - Should see "Pay 50% to start your course"

2. **Test with 50% paid (PARTIALLY_PAID)**
   - Should access Block 1 lessons
   - Should NOT access Blocks 2-3
   - Should see "Pay 25% more to unlock Block 2"

3. **Test with 75% paid (PARTIALLY_PAID)**
   - Should access Blocks 1-3
   - Should access practical booking
   - Should NOT access final exam
   - Should see "Pay 25% more to unlock final exam"

4. **Test with 100% paid (ACTIVE)**
   - Should access all content including final exam

5. **Test payment reversal**
   - If reversed from 50% to 25%, should lose all content access
   - Status should change back to PENDING_PAYMENT

## Principal Dashboard Errors - FIXED

All three Prisma validation errors reported have been resolved:

✅ **Results page** - Fixed `requestedBy` → `initiator`
✅ **Certificates page** - Fixed `attendances` → `attendance`
✅ **Support page** - Fixed `user` → `author` in replies

## Commits

1. Commit `40847cc`: Fix Prisma field validation errors in principal dashboard
2. Commit `1caefac`: Enforce 50/25/25 payment rule throughout the system

Both commits have been pushed to GitHub (main branch).

---

**Date**: December 3, 2026
**Status**: ✅ All fixes completed and pushed
