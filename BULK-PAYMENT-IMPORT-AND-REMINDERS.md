# Bulk Payment Import & Automated Reminders

**Date**: December 3, 2026  
**Status**: ✅ FULLY IMPLEMENTED

---

## 🎉 New Features Implemented

### 1. ✅ Bulk Payment Import from CSV
Upload a CSV file to record multiple student payments at once.

### 2. ✅ Automated Payment Reminders
System automatically sends email and in-app reminders to students with overdue payments.

---

## 📊 Feature 1: Bulk Payment Import from CSV

### Overview
Instead of recording payments one by one, admins can now upload a CSV file with multiple payment records and process them all at once.

### Access
**Location**: Admin Dashboard → Payments → Import from CSV

**Direct URL**: `/admin/payments/import`

**Permission Required**: `payments.collect` (Admin, Principal)

---

### How to Use

#### Step 1: Download CSV Template
1. Go to `/admin/payments/import`
2. Click **"Download CSV Template"** button
3. Opens a template file with correct column headers

#### Step 2: Fill in Payment Data
Open the CSV file and fill in student payment details:

```csv
studentNumber,amount,method,referenceNumber,bankName,notes
S2024001,100000,MTN_MOMO,TXN123456,,First installment
S2024002,150000,BANK_TRANSFER,REF789,Stanbic Bank,Full payment
S2024003,50000,AIRTEL_MONEY,AIR456,,Partial payment
```

#### Step 3: Upload CSV File
1. Click the upload area or drag & drop your CSV
2. Click **"Upload and Process"**
3. Wait for processing (shows progress)

#### Step 4: Review Results
System shows:
- ✅ **Successfully Processed**: Number of payments recorded
- ❌ **Failed**: Number of errors with details
- **Successful Payments List**: All recorded payments
- **Error List**: Rows with errors and what went wrong

---

### CSV Format

#### Required Columns:
| Column | Required | Format | Example |
|--------|----------|--------|---------|
| **studentNumber** | ✅ Yes | String | S2024001 |
| **amount** | ✅ Yes | Integer (UGX) | 100000 |
| **method** | ✅ Yes | Enum | MTN_MOMO |

#### Optional Columns:
| Column | Required | Format | Example |
|--------|----------|--------|---------|
| **referenceNumber** | ⚪ No | String | TXN123456 |
| **bankName** | ⚪ No | String | Stanbic Bank |
| **notes** | ⚪ No | String | Partial payment |

#### Valid Payment Methods:
- `MTN_MOMO` - MTN Mobile Money
- `AIRTEL_MONEY` - Airtel Money
- `BANK_TRANSFER` - Bank Transfer
- `CARD` - Card Payment
- `MANUAL` - Cash/Manual

---

### What Happens During Import

For each row in the CSV:

1. **Validates data** (student exists, amount valid, method correct)
2. **Finds student** by student number
3. **Gets active enrolment** (most recent)
4. **Calculates balance** (fees - total paid - new payment)
5. **Creates payment record** (status: COMPLETED)
6. **Updates enrolment status** (ACTIVE if fully paid, PARTIALLY_PAID if balance remains)
7. **Sends notifications** (in-app + email to student)
8. **Creates audit log** (tracks who imported and when)

---

### Error Handling

If a row has errors, it will be **skipped** and listed in the error report:

**Common Errors**:
- ❌ Student number not found
- ❌ Invalid amount (negative, zero, non-numeric)
- ❌ Invalid payment method
- ❌ Student has no active enrolments
- ❌ Amount exceeds balance

**What to do**: Fix errors in your CSV and upload again. Successfully processed rows won't be duplicated.

---

### Example Use Cases

#### Use Case 1: Bank Statement Reconciliation
You receive a bank statement with 50 student payments.
1. Export to CSV format
2. Match student numbers
3. Upload to system
4. All 50 payments recorded in seconds!

#### Use Case 2: Mobile Money Bulk Payments
Students made MTN Mobile Money payments during the week.
1. Download transaction report from MTN
2. Convert to CSV format with student numbers
3. Upload and process
4. All students notified automatically!

#### Use Case 3: Cash Payments at Office
Admin collects cash from 20 students in one day.
1. Record details in spreadsheet
2. Export as CSV
3. Upload at end of day
4. All payments processed, students notified!

---

## 🔔 Feature 2: Automated Payment Reminders

### Overview
System automatically identifies students with overdue payments and sends them reminder notifications via email and in-app messages.

### Access
**Location**: Admin Dashboard → Payments → Reminders

**Direct URL**: `/admin/payments/reminders`

**Permission Required**: `payments.view` (Admin, Principal, Director)

---

### Automatic Reminders (Daily Cron Job)

#### How It Works
- **Runs automatically** every day at 9:00 AM
- **Finds all students** with overdue payment instalments
- **Sends reminders** via email and in-app notification
- **Avoids spam** by limiting frequency

#### Reminder Frequency:
- **First 3 days overdue**: Reminder every 3 days (Gentle)
- **4-7 days overdue**: Reminder every 3 days (Standard)
- **7+ days overdue**: Reminder every 7 days (Urgent)

#### Urgency Levels:

**🟢 Gentle Reminder (1-3 days overdue)**
> "Hi! This is a friendly reminder that Phase 1 payment of UGX 250,000 for Certificate in Business Management is now due. Your current balance is UGX 500,000. Please submit your payment to continue enjoying uninterrupted access to your course."

**🟡 Standard Reminder (4-7 days overdue)**
> "Your Phase 1 payment for Certificate in Business Management is 5 days overdue. Amount due: UGX 250,000. Total balance: UGX 500,000. Please settle your payment as soon as possible to maintain your course access."

**🔴 Urgent Reminder (7+ days overdue)**
> "URGENT: Your payment for Certificate in Business Management is 10 days overdue. Your course access may be suspended if payment is not received soon. Amount due: UGX 250,000. Total balance: UGX 500,000. Please contact the finance office immediately if you're experiencing difficulties."

---

### Manual Reminders (On-Demand)

#### Access the Reminders Page
1. Go to Admin → Payments → Reminders
2. See list of all students with overdue payments

#### Dashboard View
Shows three urgency groups:
- **🔴 Urgent** (7+ days overdue)
- **🟡 Standard** (4-7 days overdue)
- **🟢 Gentle** (1-3 days overdue)

#### Send Manual Reminders
1. **Select students** (use checkboxes)
   - Or click "Select All" to choose everyone
2. **Click "Send Reminders"** button
3. **Wait for confirmation** (shows how many sent)
4. Students receive notifications immediately

#### Student Information Display
For each student, you see:
- Name and student number
- Email address
- Course and intake
- Balance amount
- Days overdue
- Urgency level

---

### Notification Content

#### In-App Notification
```
🔔 Payment Reminder: Certificate in Business Management

Your Phase 1 payment is 5 days overdue. Amount due: UGX 250,000. 
Total balance: UGX 500,000. Please settle your payment as soon 
as possible to maintain your course access.

[View Payment Details] button
```

#### Email Notification
```
Subject: Payment Reminder - Certificate in Business Management - Musawo Training Center

Hi [Student Name],

This is a reminder about your outstanding payment.

Course: Certificate in Business Management
Days Overdue: 5 days
Instalment: Phase 1
Amount Due: UGX 250,000
Total Balance: UGX 500,000

Please submit your payment as soon as possible to maintain 
uninterrupted access to your course.

[Pay Now] button → Links to /dashboard/payments

If you're experiencing difficulties, please contact our finance 
office at support@musawo.ug

Best regards,
Musawo Training Center Finance Team
```

---

### Configuration

#### Environment Variables

Add to your `.env` file:

```bash
# Cron job authentication
CRON_SECRET="your-secure-random-string-here"

# Support contact
SUPPORT_EMAIL="support@musawo.ug"

# Site URL
NEXT_PUBLIC_SITE_URL="https://www.musawo.ug"
```

#### Vercel Cron Setup

The `vercel.json` file is already configured:

```json
{
  "crons": [
    {
      "path": "/api/cron/payment-reminders",
      "schedule": "0 9 * * *"
    }
  ]
}
```

This runs the reminder job **every day at 9:00 AM UTC**.

To change the schedule, modify the cron expression:
- `0 9 * * *` = 9:00 AM daily
- `0 8 * * 1` = 8:00 AM every Monday
- `0 10 * * 1,3,5` = 10:00 AM Mon, Wed, Fri

---

### Testing

#### Test Manual Reminders:
1. Create a test student with overdue payment
2. Go to `/admin/payments/reminders`
3. Select the test student
4. Click "Send Reminders"
5. Check test student's email and notifications

#### Test Automatic Cron (Local):
```bash
# Call the cron endpoint manually
curl -X GET http://localhost:3000/api/cron/payment-reminders \
  -H "Authorization: Bearer your-cron-secret"
```

#### Test Automatic Cron (Production):
```bash
# Call the production cron endpoint
curl -X GET https://www.musawo.ug/api/cron/payment-reminders \
  -H "Authorization: Bearer your-production-cron-secret"
```

---

## 📂 Technical Implementation

### Files Created

#### Bulk Import:
1. **`src/app/(admin)/admin/payments/import/page.tsx`**
   - Import page component
2. **`src/app/(admin)/admin/payments/import/BulkPaymentImportClient.tsx`**
   - Upload form and results display
3. **`src/app/api/admin/payments/import/route.ts`**
   - CSV processing API endpoint

#### Payment Reminders:
1. **`src/app/(admin)/admin/payments/reminders/page.tsx`**
   - Reminders page component
2. **`src/app/(admin)/admin/payments/reminders/PaymentRemindersClient.tsx`**
   - Student list and manual sending UI
3. **`src/app/api/admin/payments/send-reminders/route.ts`**
   - Manual reminder API endpoint
4. **`src/app/api/cron/payment-reminders/route.ts`**
   - Automated cron job endpoint
5. **`vercel.json`**
   - Added cron configuration

---

## 🎯 Benefits

### Bulk Import Benefits:
- ⚡ **Save time**: Upload 100 payments in seconds vs hours
- ✅ **Reduce errors**: Validate before importing
- 📊 **Easy reconciliation**: Match bank statements directly
- 🔄 **Batch processing**: Handle end-of-day payments efficiently
- 📝 **Audit trail**: All imports logged with who/when

### Automated Reminders Benefits:
- 🤖 **Fully automatic**: No manual work required
- 📧 **Multi-channel**: Email + in-app notifications
- 🎯 **Smart frequency**: Avoids spam, appropriate urgency
- 💰 **Improve cash flow**: Students pay faster when reminded
- 👥 **Better experience**: Students appreciate timely reminders
- 📊 **Track engagement**: See who received reminders

---

## 🧪 Testing Checklist

### Bulk Import:
- [ ] Download CSV template
- [ ] Upload valid CSV with 3-5 test payments
- [ ] Verify all payments recorded
- [ ] Check students received notifications
- [ ] Upload CSV with intentional errors
- [ ] Verify errors are reported correctly
- [ ] Check audit log shows import

### Payment Reminders:
- [ ] Access reminders page
- [ ] See list of overdue students
- [ ] Select students and send manual reminders
- [ ] Verify students receive notifications
- [ ] Check email delivery
- [ ] Test cron endpoint manually
- [ ] Verify automated reminders work

---

## 🎊 Summary

Both features are **fully implemented and ready to use**:

### Bulk Payment Import:
✅ CSV template download  
✅ File upload interface  
✅ Batch processing with validation  
✅ Error reporting and recovery  
✅ Automatic notifications  
✅ Audit logging  

### Automated Payment Reminders:
✅ Daily automated sending (9 AM)  
✅ Manual on-demand sending  
✅ Three urgency levels  
✅ Smart frequency limiting  
✅ Email + in-app notifications  
✅ Beautiful admin dashboard  

**Start using them today!** 🚀

---

## 📞 Support

If you encounter issues:
1. Check environment variables are set
2. Verify CRON_SECRET is configured on Vercel
3. Check email service is working
4. Review logs for detailed errors
5. Test with small CSV files first

For additional features or modifications, let me know!
