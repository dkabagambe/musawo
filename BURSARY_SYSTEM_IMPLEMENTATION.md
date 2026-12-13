# Bursary System Implementation

**Date:** December 13, 2026  
**Status:** ✅ Complete - Ready for deployment

---

## Overview

Implemented a comprehensive bursary/discount system for the Musawo Training Center platform. The system allows administrators to apply discounts to specific students' course fees, with full tracking and audit trails.

---

## Background

Three students are on a bursary program and should pay **750,000 UGX** instead of the full course fee. They've each already paid **50,000 UGX**:

1. **Nakitende Jovia** (2026/BHC/017) - ssemwangarogers88@gmail.com
2. **Twinomugisha Macklean** (2026/BHC/016) - twinomugishamacklean02@gmail.com
3. **Nakiwuge Flavia** (2026/BHC/015) - matovurichard201@gmail.com

---

## What Was Implemented

### 1. Database Schema Changes

**New fields added to `Enrolment` model:**

```prisma
model Enrolment {
  // ... existing fields
  discountAmountUgx  Int      @default(0)      // Amount discounted from original fee
  discountReason     String?                   // e.g., "Bursary", "Scholarship"
  bursaryApplied     Boolean  @default(false)  // Flag for easy querying
  // ...
}
```

**Migration:** `prisma/migrations/20261213173029_add_bursary_tracking_fields/migration.sql`

### 2. Script to Apply Bursary

**File:** `scripts/apply-bursary-discount.ts`

This script:
- Finds the three bursary students by email
- Updates their `totalAmountUgx` to 750,000 UGX
- Sets `discountAmountUgx` to the discount amount
- Sets `discountReason` to "Bursary"
- Sets `bursaryApplied` to true
- Creates ledger entries for audit trail
- Keeps `paidAmountUgx` at 50,000 UGX

**Usage:**
```bash
npx tsx scripts/apply-bursary-discount.ts
```

### 3. Admin UI Components

#### a. Apply Bursary Form
**File:** `src/app/(admin)/admin/students/[id]/ApplyBursaryForm.tsx`

Features:
- Apply discount by fixed amount or percentage
- Select discount reason (Bursary, Scholarship, Financial Aid, etc.)
- Add internal notes
- Real-time calculation of new balance
- Validation to prevent errors
- Shows before/after comparison

#### b. Updated Student Detail Page
**File:** `src/app/(admin)/admin/students/[id]/page.tsx`

Enhanced to:
- Display bursary/discount badge if applied
- Show original fee (crossed out) vs discounted fee
- Add "Apply Bursary" / "Modify Bursary" button
- Maintain all existing payment functionality

### 4. API Endpoint

**File:** `src/app/api/admin/enrolments/apply-bursary/route.ts`

- POST endpoint for applying/modifying bursaries
- Validates discount amount
- Ensures new fee ≥ amount already paid
- Updates enrolment totals and status
- Creates ledger entry for audit trail
- Logs action in audit system
- Returns updated balance information

---

## How It Works

### Payment Calculation

The system uses a simple formula throughout:

```typescript
balance = enrolment.totalAmountUgx - enrolment.paidAmountUgx
```

**When a bursary is applied:**
1. Original course fee: 850,000 UGX (example for BHC)
2. Discount amount: 100,000 UGX
3. **New `totalAmountUgx`:** 750,000 UGX
4. Already paid: 50,000 UGX
5. **New balance:** 700,000 UGX

### Status Management

The system automatically updates enrolment status:
- If `paidAmountUgx >= totalAmountUgx` → `ACTIVE` (fully paid)
- If `paidAmountUgx > 0 && paidAmountUgx < totalAmountUgx` → `PARTIALLY_PAID`
- Otherwise → Maintains current status

### Audit Trail

Every bursary action creates:
1. **Ledger Entry** with:
   - Type: `ADJUSTMENT`
   - Amount: Negative (discount)
   - Full description of the change
   - Applied by whom

2. **Audit Log** with metadata:
   - Student information
   - Original vs new fees
   - Discount amount and reason
   - Admin who applied it

---

## Security & Validation

✅ **Permission checks:** Only admins with `students.manage` permission can apply bursaries  
✅ **Overpayment prevention:** Discount cannot exceed original fee  
✅ **Data integrity:** New total fee cannot be less than amount already paid  
✅ **Audit trail:** All changes are logged with who, what, when  
✅ **Input validation:** Zod schemas validate all API inputs

---

## Deployment Steps

### 1. Run Database Migration

```bash
# Apply the migration to add new fields
npx prisma migrate deploy
```

### 2. Apply Bursary to the 3 Students

```bash
# Run the script to update the specific students
npx tsx scripts/apply-bursary-discount.ts
```

**Expected output:**
```
🎓 Applying bursary discount to students...

Found 3 students:

📋 Nakitende Jovia (2026/BHC/017)
   Email: ssemwangarogers88@gmail.com
   Course: BHC - Certificate in Basic Home Care
   Current fee: UGX 850,000
   Already paid: UGX 50,000
   Current balance: UGX 800,000

   📊 Applying bursary discount:
   Discount amount: UGX 100,000
   New fee: UGX 750,000
   New balance: UGX 700,000
   Paid percentage: 7%
   ✅ Bursary discount applied successfully

[... similar output for other 2 students ...]

✅ Updated 3 enrolment(s)
```

### 3. Verify in Admin Panel

1. Log in as admin
2. Go to **Admin → Students**
3. Click on each of the three students
4. Verify:
   - Bursary badge shows
   - Original fee is crossed out
   - New fee is 750,000 UGX
   - Balance is 700,000 UGX
   - "Modify Bursary" button appears

### 4. Test Future Bursary Applications

1. Navigate to any student's detail page
2. Click "Apply Bursary"
3. Try different discount types (fixed amount vs percentage)
4. Verify calculations are correct
5. Apply a test bursary
6. Confirm ledger entry was created
7. Verify student's balance updated correctly

---

## Usage Guide for Admins

### Applying a Bursary to a New Student

1. Navigate to **Admin → Students**
2. Click on the student's name
3. In the enrolment section, click **"Apply Bursary"**
4. Choose discount type:
   - **Fixed Amount:** Enter exact discount (e.g., 100,000 UGX)
   - **Percentage:** Enter percentage (e.g., 25% = 212,500 UGX discount)
5. Select reason from dropdown or choose "Other"
6. Add internal notes (optional)
7. Review the "After Discount" summary
8. Click **"Apply Bursary"**

### Modifying an Existing Bursary

1. Go to the student's detail page
2. Click **"Modify Bursary"** (shown for students with existing bursaries)
3. Adjust the discount amount or reason
4. Save changes

**Note:** The system prevents you from setting a fee lower than what the student has already paid.

---

## Reporting & Tracking

### Query Students with Bursaries

```sql
-- Get all students with bursaries
SELECT 
  u.name,
  u.student_number,
  u.email,
  c.title as course,
  e.discount_amount_ugx,
  e.discount_reason,
  e.total_amount_ugx as discounted_fee,
  e.paid_amount_ugx as paid,
  (e.total_amount_ugx - e.paid_amount_ugx) as balance
FROM enrolments e
JOIN users u ON e.user_id = u.id
JOIN courses c ON e.course_id = c.id
WHERE e.bursary_applied = true
ORDER BY u.name;
```

### Total Bursary Amount Given

```sql
SELECT 
  COUNT(*) as students_count,
  SUM(discount_amount_ugx) as total_discount_ugx
FROM enrolments
WHERE bursary_applied = true;
```

---

## Future Enhancements

Consider adding:
1. **Bursary report page** in admin panel
2. **Bulk bursary application** for multiple students at once
3. **Bursary approval workflow** (request → review → approve)
4. **Student notification** when bursary is applied
5. **Scholarship expiry dates** (time-limited discounts)
6. **Conditional bursaries** based on grades/attendance
7. **Export bursary recipients** to CSV/Excel

---

## Files Created/Modified

### New Files
- `prisma/migrations/20261213173029_add_bursary_tracking_fields/migration.sql`
- `scripts/apply-bursary-discount.ts`
- `src/app/(admin)/admin/students/[id]/ApplyBursaryForm.tsx`
- `src/app/api/admin/enrolments/apply-bursary/route.ts`
- `BURSARY_SYSTEM_IMPLEMENTATION.md` (this file)

### Modified Files
- `prisma/schema.prisma` - Added bursary fields to Enrolment model
- `src/app/(admin)/admin/students/[id]/page.tsx` - Added bursary display and UI

---

## Testing Checklist

- [ ] Migration applies successfully
- [ ] Script updates the 3 bursary students correctly
- [ ] Admin can see bursary badge on student page
- [ ] "Apply Bursary" button appears and opens modal
- [ ] Fixed amount discount calculates correctly
- [ ] Percentage discount calculates correctly
- [ ] Cannot set discount >= original fee
- [ ] Cannot set new fee < amount already paid
- [ ] Ledger entry is created with correct details
- [ ] Audit log captures the action
- [ ] "Modify Bursary" button appears for students with bursaries
- [ ] Can update existing bursary discount
- [ ] Payment recording still works correctly
- [ ] Balance displays correctly everywhere
- [ ] SQL queries for reporting work

---

## Support & Troubleshooting

### Issue: Script fails with "Student not found"

**Solution:** Verify the student emails are correct in the database:
```sql
SELECT name, email FROM users WHERE email IN (
  'ssemwangarogers88@gmail.com',
  'twinomugishamacklean02@gmail.com',
  'matovurichard201@gmail.com'
);
```

### Issue: Migration fails

**Solution:** Check if fields already exist:
```sql
SELECT column_name FROM information_schema.columns 
WHERE table_name = 'enrolments' 
AND column_name IN ('discount_amount_ugx', 'discount_reason', 'bursary_applied');
```

### Issue: Bursary button doesn't appear

**Solution:** Check user permissions - only users with `students.manage` permission can apply bursaries.

---

## Contact

For questions or issues with the bursary system:
- **IT Admin:** Daniel Kabagambe - itadmin@mtc.ac.ug
- **Phone:** 0705686573

---

**Document Version:** 1.0  
**Last Updated:** December 13, 2026
