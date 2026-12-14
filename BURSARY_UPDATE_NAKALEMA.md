# Bursary Status Update - Nakalema Christine

**Date:** December 14, 2026  
**Action:** Update bursary scheme status  
**Performed by:** Principal

## Student Details

- **Name:** Nakalema Christine
- **Student Number:** 2026/BHC/008
- **Email:** nakalemac089@gmail.com
- **Phone:** 0754137332
- **Status:** ACTIVE

## Enrolment Details

- **Course:** Certificate in Basic Home Care (BHC)
- **Intake:** November 2026
- **Status:** PENDING_PAYMENT

## Financial Information

- **Total Fee:** UGX 1,800,000
- **Paid Amount:** UGX 0
- **Outstanding Balance:** UGX 1,800,000
- **Discount Applied:** UGX 0
- **Number of Payments:** 0

## Bursary Status Update

### Before
- **Bursary Applied:** ❌ NO

### After
- **Bursary Applied:** ✅ YES

## Changes Made

1. ✅ Updated `enrolments.bursaryApplied` from `false` to `true`
2. ✅ Student is now flagged as being on bursary scheme
3. ✅ This flag helps track students receiving financial assistance

## Implementation

### Script Used
- `scripts/update-bursary-nakalema.ts` - Bursary status updater

### Database Changes
```sql
UPDATE enrolments
SET bursaryApplied = true,
    updatedAt = NOW()
WHERE userId = '<student-id>'
  AND courseId = '<bhc-course-id>'
  AND intakeId = '<november-2026-intake-id>';
```

## Usage Instructions

### For Future Bursary Updates

To update bursary status for other students, modify the script:

```typescript
const studentEmail = "student@email.com";
const studentNumber = "2026/XXX/000";
```

Then run:
```bash
npx tsx scripts/update-bursary-nakalema.ts
```

Or use the admin panel to update bursary status directly.

## Notes

- The `bursaryApplied` field is a boolean flag that indicates whether a student is on a bursary scheme
- This field is used for:
  - Tracking students receiving financial assistance
  - Reporting purposes
  - Payment plan adjustments
  - Financial aid management
- Setting this flag does NOT automatically apply discounts or modify payment amounts
- Payment terms and discount amounts should be managed separately through the payment system

## Related Students on Bursary

Previous bursary updates:
- See `BURSARY_SYSTEM_IMPLEMENTATION.md` for overall bursary system documentation
- See `BURSARY_PAYMENTS_RECORDED.md` for payment tracking

## Verification

You can verify the bursary status through:

1. **Admin Panel:**
   - Navigate to Students → View Student Details
   - Check the "Bursary Applied" field in enrolment section

2. **Database Query:**
   ```sql
   SELECT u.name, u.studentNumber, e.bursaryApplied, c.title
   FROM users u
   JOIN enrolments e ON e.userId = u.id
   JOIN courses c ON c.id = e.courseId
   WHERE u.studentNumber = '2026/BHC/008';
   ```

3. **Script:**
   ```bash
   npx tsx scripts/update-bursary-nakalema.ts
   ```

## Next Steps

1. ✅ Bursary flag updated successfully
2. Monitor student's payment progress
3. Apply appropriate payment terms per bursary policy
4. Record any bursary-related payments or waivers
5. Update financial reports to include bursary tracking

## Support

If you need to:
- Remove bursary status: Set `bursaryApplied = false`
- Apply discount: Use payment/discount management system
- Track bursary payments: See payment recording system
- Generate bursary reports: Query enrolments where `bursaryApplied = true`

---

**Status:** ✅ COMPLETED  
**Nakalema Christine is now marked as being on the bursary scheme.**
