# Quick Start: Payment Recording System

## 🎯 For Admin: Record a Payment in 30 Seconds

### Step-by-Step:

1. **Login** → Admin Dashboard
2. **Click** "Students" in menu
3. **Click** any student's name
4. **Scroll down** to "Enrolments & Payments"
5. **Click** "Record Payment" button ⭐
6. **Fill the form**:
   ```
   Amount:         [100000]
   Method:         [MTN Mobile Money ▼]
   Reference:      [TXN123456]
   Bank Name:      (optional)
   Notes:          (optional)
   ```
7. **Click** "Record Payment"
8. **Done!** ✅

### What Happens Automatically:
- ✅ Payment saved to database
- ✅ Balance recalculated
- ✅ Student notified (in-app + email)
- ✅ Enrolment status updated
- ✅ Audit log created

---

## 👨‍🎓 For Student: View Your Payment

### Step-by-Step:

1. **Login** → Student Dashboard
2. **Click** "My Fees" in menu
3. **See instantly**:
   - 💰 Total fees, paid amount, balance
   - 📊 Progress bar (e.g., 60% paid)
   - 📝 All transactions with dates
   - 🔔 New payment notification

---

## 💡 Payment Form Fields Explained

| Field | Required | Example | Purpose |
|-------|----------|---------|---------|
| **Amount** | ✅ Yes | 100000 | How much student paid (in UGX) |
| **Method** | ✅ Yes | MTN MoMo | How they paid |
| **Reference** | ⚪ Optional | TXN123456 | Transaction ID or receipt number |
| **Bank Name** | ⚪ Optional | Stanbic Bank | Only for bank transfers |
| **Notes** | ⚪ Optional | Partial payment | Internal notes (student won't see) |

---

## 🎨 Payment Methods Available

```
┌─────────────────────────────┐
│  Select Payment Method:     │
├─────────────────────────────┤
│  🏦 Bank Transfer           │
│  📱 MTN Mobile Money        │
│  📱 Airtel Money            │
│  💳 Card Payment            │
│  💵 Cash/Manual             │
└─────────────────────────────┘
```

---

## ✅ Quick Verification

After recording payment, check:

**On Admin Side:**
- [ ] Success message appeared
- [ ] Balance updated on page
- [ ] Payment in transaction list

**On Student Side:**
- [ ] Bell icon shows notification
- [ ] Balance is correct
- [ ] Payment appears in history
- [ ] Progress bar updated

---

## 🔥 Pro Tips

### For Admins:
1. **Always enter reference number** (helps with reconciliation)
2. **Use notes field** for internal tracking
3. **Check student email** is correct before recording
4. **Verify amount** before submitting (can't undo!)

### For Students:
1. **Check notifications** after payment
2. **Download receipts** for records
3. **Monitor balance** to avoid holds
4. **Report issues** immediately if payment not showing

---

## 📞 Common Questions

**Q: Can I edit a payment after recording?**  
A: No, payments are immutable for audit compliance. Contact Director for corrections.

**Q: How long until student sees payment?**  
A: Instantly! Real-time updates across the system.

**Q: What if student doesn't receive email?**  
A: Check spam folder. In-app notification always works.

**Q: Can I record partial payments?**  
A: Yes! System supports 3-phase payments (50%, 25%, 25%).

**Q: What happens when fully paid?**  
A: Enrolment status automatically changes to "ACTIVE" and student gets full course access.

---

## 🚨 Important Notes

⚠️ **Cannot record payment exceeding balance**  
⚠️ **Student must have an active enrolment**  
⚠️ **Admin needs "payments.collect" permission**  
⚠️ **All payments are logged in audit trail**  

---

## 📱 Mobile Access

The payment recording system is **fully responsive**:
- ✅ Works on tablets
- ✅ Works on mobile phones
- ✅ Touch-friendly buttons
- ✅ Optimized forms

---

## 🎉 You're Ready!

The payment recording system is **simple, fast, and reliable**. 

Start recording payments in seconds! 🚀
