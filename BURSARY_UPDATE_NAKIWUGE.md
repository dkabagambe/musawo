# Bursary Status Verification - Nakiwuge Flavia

**Date:** December 14, 2026  
**Action:** Verify bursary scheme status  
**Performed by:** Principal

## Student Details

- **Name:** Nakiwuge Flavia
- **Student Number:** 2026/BHC/003
- **Email:** matovurichard201@gmail.com
- **Phone:** 0784331839
- **Status:** ACTIVE

## Enrolment Details

- **Course:** Certificate in Basic Home Care (BHC)
- **Intake:** November 2026
- **Status:** ACTIVE

## Financial Information

- **Total Fee:** UGX 750,000
- **Paid Amount:** UGX 50,000
- **Outstanding Balance:** UGX 700,000
- **Discount Applied:** UGX 1,050,000
- **Number of Payments:** 1

## Bursary Status

### Current Status
- **Bursary Applied:** ✅ YES (Already applied)

## Verification Result

✅ **No action needed** - This student already has the bursary flag set to `true`.

The bursary status was likely set during a previous update or when recording payments. The student is properly flagged as being on the bursary scheme.

## Implementation

### Script Used
- `scripts/update-bursary-nakiwuge.ts` - Bursary status verification script

### Verification Query
```sql
SELECT 
  u.name, 
  u.studentNumber, 
  u.email,
  e.bursaryApplied, 
  e.totalAmountUgx,
  e.paidAmountUgx,
  e.discountAmountUgx,
  c.title
FROM users u
JOIN enrolments e ON e.userId = u.id
JOIN courses c ON c.id = e.courseId
WHERE u.studentNumber = '2026/BHC/003';
```

## Payment History

- **1 Payment Recorded:** UGX 50,000 (paid)
- **Discount Applied:** UGX 1,050,000
  - This appears to be a bursary-related discount
  - Total original fee may have been UGX 1,800,000
  - Reduced to UGX 750,000 with bursary assistance

## Notes

- This student was recently activated (see `STUDENT_ACTIVATION_NAKIWUGE.md`)
- Password set to: Flavia@2026
- Account status: ACTIVE
- 30-day provisional access granted
- Bursary discount already applied to reduce total fee

## Related Documentation

- `STUDENT_ACTIVATION_NAKIWUGE.md` - Account activation record
- `BURSARY_SYSTEM_IMPLEMENTATION.md` - Overall bursary system
- `BURSARY_PAYMENTS_RECORDED.md` - Payment tracking
- `BURSARY_UPDATE_NAKALEMA.md` - Similar bursary update for another student

## Comparison with Other Bursary Students

| Student | Student Number | Total Fee | Paid | Balance | Bursary Applied |
|---------|---------------|-----------|------|---------|-----------------|
| Nakiwuge Flavia | 2026/BHC/003 | UGX 750,000 | UGX 50,000 | UGX 700,000 | ✅ YES |
| Nakalema Christine | 2026/BHC/008 | UGX 1,800,000 | UGX 0 | UGX 1,800,000 | ✅ YES |

## Next Steps

1. ✅ Bursary status confirmed as already applied
2. Continue monitoring payment progress
3. Apply appropriate payment terms per bursary policy
4. Track any additional bursary-related payments
5. Include in bursary reports and financial tracking

## Support

If you need to:
- View bursary students: Query `enrolments WHERE bursaryApplied = true`
- Remove bursary status: Set `bursaryApplied = false` (not recommended after discounts applied)
- Apply additional discount: Use payment/discount management system
- Track bursary payments: See payment recording system
- Generate bursary reports: Filter by `bursaryApplied` flag

---

**Status:** ✅ VERIFIED  
**Nakiwuge Flavia is already properly marked as being on the bursary scheme.**
