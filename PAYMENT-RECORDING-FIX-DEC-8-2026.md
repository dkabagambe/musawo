# Payment Recording Fix - December 8, 2026

## 🐛 Issue

Admin could not record payments through the **Admin → Payments → Record Payment** page.

### Error Message
```
ZodError: [
  {
    "code": "invalid_type",
    "expected": "number",
    "received": "string",
    "path": ["amount"],
    "message": "Expected number, received string"
  }
]
```

### Root Cause
The API endpoint `/api/admin/payments/record` expects `amount` to be a **number** type (defined in Zod schema as `z.number().int().min(1000)`), but the form was sending it as a **string** because HTML input elements always return string values.

---

## ✅ Solution

### File Fixed
`src/app/(admin)/admin/payments/record/RecordPaymentForm.tsx`

### Change Made
```typescript
// BEFORE (incorrect - sends string)
body: JSON.stringify(formData),

// AFTER (correct - converts to number)
body: JSON.stringify({
  ...formData,
  amount: parseInt(formData.amount, 10),
}),
```

---

## 📋 Technical Details

### API Schema (route.ts)
```typescript
const recordPaymentSchema = z.object({
  studentId: z.string().cuid(),
  enrolmentId: z.string().cuid(),
  amount: z.number().int().min(1000),  // ← Requires NUMBER
  method: z.enum(["MTN_MOMO", "AIRTEL_MONEY", "CASH"]),
  reference: z.string().max(50).optional(),
  paidBy: z.string().max(100).optional(),
  notes: z.string().max(500).optional(),
});
```

### Form Data Type
```typescript
const [formData, setFormData] = useState({
  studentId: "",
  enrolmentId: "",
  amount: "",           // ← String from input element
  method: "MTN_MOMO",
  reference: "",
  paidBy: "",
  notes: "",
  receiptFile: null,
});
```

### Why This Happens
HTML `<input type="number">` elements return their values as **strings**, not numbers. JavaScript's `JSON.stringify()` preserves this type, so without explicit conversion, the API receives a string when it expects a number.

---

## 🧪 Testing

### How to Test
1. Login as Admin (admin@mtc.ac.ug)
2. Go to **Admin → Payments → Record Payment**
3. Select a student with an active enrolment
4. Enter an amount (e.g., 30000)
5. Select payment method (MTN Mobile Money, Airtel Money, or Cash)
6. Click **Record Payment**
7. ✅ Payment should now be recorded successfully

### Expected Result
- ✅ No validation errors
- ✅ Payment recorded in database
- ✅ Student's balance updated
- ✅ Receipt number generated
- ✅ Ledger entry created
- ✅ Success message displayed
- ✅ Redirects to payments list

---

## 📝 Notes

### Other Payment Recording Forms
There's another payment recording form at:
- **Path:** `src/app/(admin)/admin/students/[id]/RecordPaymentForm.tsx`
- **Status:** ✅ Already converts to number correctly
- **Code:** Uses `parseInt(e.target.value)` in onChange handler

### Related Files
- API Route: `src/app/api/admin/payments/record/route.ts`
- Form Page: `src/app/(admin)/admin/payments/record/page.tsx`
- Form Component: `src/app/(admin)/admin/payments/record/RecordPaymentForm.tsx`

### Payment Methods Supported
- MTN Mobile Money (MTN_MOMO)
- Airtel Money (AIRTEL_MONEY)
- Cash (CASH)

**Note:** Bank transfers are handled through a different flow (Upload Receipts page) where proofs are submitted for approval.

---

## 🚀 Deployment

**Status:** ✅ Fixed and deployed
**Commit:** b68e568
**Branch:** main
**Date:** December 8, 2026

---

## ✅ Verification Checklist

- [x] Fixed form submission to convert amount to number
- [x] Tested API validation passes
- [x] Committed and pushed to GitHub
- [ ] **TODO:** Test on production after deployment
- [ ] **TODO:** Verify student receives notification email/SMS
- [ ] **TODO:** Verify receipt generation works correctly

---

**Issue Resolved:** Admin can now successfully record manual payments! 💰
