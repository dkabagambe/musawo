# Bursary Payments Recorded

## Summary
Successfully recorded initial payments of 50,000 UGX for each of the 3 bursary students.

## Date
December 13, 2026

## Students and Payment Status

### 1. Nakitende Jovia (2026/BHC/005)
- **Email**: ssemwangarogers88@gmail.com
- **Total Fee**: UGX 750,000 (reduced from 1,800,000)
- **Discount**: UGX 1,050,000
- **Bursary Applied**: Yes
- **Amount Paid**: UGX 50,000
- **Balance Remaining**: UGX 700,000
- **Payment ID**: cmxm0m4zy0001urvpw80yqxuc

### 2. Twinomugisha Macklean (2026/BHC/004)
- **Email**: twinomugishamacklean02@gmail.com
- **Total Fee**: UGX 750,000 (reduced from 1,800,000)
- **Discount**: UGX 1,050,000
- **Bursary Applied**: Yes
- **Amount Paid**: UGX 50,000
- **Balance Remaining**: UGX 700,000
- **Payment ID**: cmxm0m6hl0003urvpex7zp01f

### 3. Nakiwuge Flavia (2026/BHC/003)
- **Email**: matovurichard201@gmail.com
- **Total Fee**: UGX 750,000 (reduced from 1,800,000)
- **Discount**: UGX 1,050,000
- **Bursary Applied**: Yes
- **Amount Paid**: UGX 50,000
- **Balance Remaining**: UGX 700,000
- **Payment ID**: cmxm0m7k60005urvpiuiyuoym

## Payment Details
- **Payment Method**: MANUAL
- **Payment Gateway**: MANUAL
- **Payment Status**: COMPLETED
- **Notes**: "Initial bursary student payment"
- **Payment Date**: December 13, 2026

## Database Updates Completed
1. ✅ Bursary discount applied to all 3 students (1,050,000 UGX discount each)
2. ✅ Total fees reduced from 1,800,000 to 750,000 UGX
3. ✅ Initial payment of 50,000 UGX recorded for each student
4. ✅ Payment records created and linked to enrolments
5. ✅ paidAmountUgx updated from 0 to 50,000 for each enrolment

## Outstanding Issue
**Production Deployment**: The database changes are complete and correct, but the production website (https://www.mtc.ac.ug) has not yet picked up the new code with the bursary UI components. The latest commits (1591446, 26ec425) are waiting for the hosting platform to redeploy.

### Expected Production UI Features (once deployed):
- "Apply Bursary" button on student detail pages (for users with students.manage permission)
- Bursary badge/indicator showing discount information
- Updated fee display showing reduced amount (750,000 instead of 1,800,000)
- Proper visibility of "Record Payment" button (for users with payments.collect permission)

## Script Used
`scripts/record-bursary-student-payments.ts`

## Verification Query
Database verified with Prisma query showing correct values for all 3 students.
