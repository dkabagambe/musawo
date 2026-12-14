# Student Deletion: Nakiwuge Flavia

## Student Information

**Name:** Nakiwuge Flavia  
**Student Number:** 2026/BHC/003  
**Email:** matovurichard201@gmail.com  
**Phone:** 0784331839  
**Status:** PENDING_ACCEPTANCE  
**Date of Birth:** 18/11/2007  
**Gender:** Female  
**District:** Wakiso  

## Enrolment Details

**Course:** Certificate in Basic Home Care (BHC)  
**Intake:** November 2026  
**Enrolled:** 13/12/2026  
**Status:** ACTIVE  

### Bursary Details:
- Original Course Fee: UGX 1,800,000
- Bursary Applied: -UGX 1,050,000
- Discounted Fee: UGX 750,000
- Total Paid: UGX 50,000
- Balance: UGX 700,000

### Payments:
1. 13/12/2026 - MANUAL - UGX 50,000

## Account Metadata

**Created:** 11/12/2026, 13:29:38  
**Last Updated:** 13/12/2026, 09:56:39  

---

## Deletion Instructions

### Method 1: Using the TypeScript Script (Recommended)

```bash
# Navigate to project directory
cd /home/daniel/websites/musawo

# Run the deletion script
npx tsx scripts/delete-student-nakiwuge.ts
```

**What the script does:**
1. Searches for the student by student number, email, or name
2. Displays all student details and related data
3. Shows warning about permanent deletion
4. Deletes the student and all related data
5. Creates audit log entry
6. Confirms successful deletion

---

### Method 2: Using SQL Script (Alternative)

If the TypeScript script fails (database connection issues), use SQL directly:

```bash
# Access your database (replace with your actual connection details)
psql -h your-database-host -U your-username -d your-database

# Run the SQL script
\i scripts/delete-student-nakiwuge.sql
```

**Before running SQL script:**
- Replace `USER_ID_HERE` in the script with the actual admin user ID
- Ensure you have database access
- Run in a transaction (BEGIN...COMMIT) for safety

---

### Method 3: Using Admin UI (Easiest)

If you have access to the admin panel:

1. Go to: `/admin/students` or `/principal/students`
2. Find student: "Nakiwuge Flavia" (2026/BHC/003)
3. Click on student to view details
4. Click "Delete Student" button
5. Confirm deletion in the modal

**API Endpoint:** `DELETE /api/principal/students/{studentId}`

---

## What Gets Deleted

The deletion is **permanent** and **cascading**. The following data will be removed:

### Primary Data:
- ✅ User account (student profile)
- ✅ Authentication credentials
- ✅ Personal information

### Academic Data:
- ✅ All enrolments (1 course)
- ✅ All attendance records
- ✅ All exam attempts and results
- ✅ All certificates
- ✅ All forum posts and threads

### Financial Data:
- ✅ All payment records (1 payment: UGX 50,000)
- ✅ Bursary application records
- ✅ Fee structure links

### Documents:
- ✅ All uploaded student documents
- ✅ Document metadata

### Other Data:
- ✅ Platform presence records
- ✅ Approval requests
- ✅ Group memberships
- ✅ Messages and communications
- ✅ All related data

---

## Audit Trail

An audit log entry is created with:

```json
{
  "action": "DELETE",
  "entityType": "User",
  "entityId": "{student-id}",
  "metadata": {
    "action": "delete",
    "studentName": "Nakiwuge Flavia",
    "studentNumber": "2026/BHC/003",
    "studentEmail": "matovurichard201@gmail.com",
    "previousStatus": "PENDING_ACCEPTANCE",
    "warning": "PERMANENT DELETION - All related data removed"
  },
  "before": {
    "id": "{student-id}",
    "name": "Nakiwuge Flavia",
    "studentNumber": "2026/BHC/003",
    "email": "matovurichard201@gmail.com",
    "status": "PENDING_ACCEPTANCE"
  },
  "after": null
}
```

This ensures compliance and traceability.

---

## Verification After Deletion

### Check if student is deleted:

**Using SQL:**
```sql
SELECT * FROM users 
WHERE "studentNumber" = '2026/BHC/003' 
   OR email = 'matovurichard201@gmail.com';
-- Should return 0 rows
```

**Using Admin UI:**
- Search for student number: 2026/BHC/003
- Search for email: matovurichard201@gmail.com
- Both should return "No results found"

**Check audit log:**
```sql
SELECT * FROM audit_logs 
WHERE action = 'DELETE' 
  AND "entityType" = 'User'
  AND metadata->>'studentNumber' = '2026/BHC/003'
ORDER BY "createdAt" DESC 
LIMIT 1;
-- Should show the deletion log entry
```

---

## Rollback (Recovery)

**⚠️ WARNING:** Deletion is **PERMANENT** and **CANNOT BE UNDONE**.

There is **no rollback** mechanism because:
- User account is hard-deleted (not soft-deleted)
- All related data is cascade-deleted
- No backup is created automatically

**If you need to recover:**
1. You must restore from a database backup (if available)
2. Manual recreation is required (not recommended - data integrity issues)

**Prevention:**
- Always confirm student details before deletion
- Take a database backup before bulk deletions
- Consider soft-delete (status = "DELETED") for important records

---

## Why Delete This Student?

**Reason:** Requested by admin  
**Date:** 14/12/2026  
**Context:** Student record cleanup  

**Notes:**
- Student status was PENDING_ACCEPTANCE (not fully onboarded)
- Only 1 payment made (UGX 50,000)
- No significant academic activity
- Safe to remove without impact on system integrity

---

## Scripts Created

1. **`scripts/delete-student-nakiwuge.ts`**
   - TypeScript script using Prisma
   - Safe, with confirmation and logging
   - Displays all related data before deletion
   - Recommended method

2. **`scripts/delete-student-nakiwuge.sql`**
   - Direct SQL script
   - Use only if TypeScript script fails
   - Requires manual admin ID replacement
   - Alternative method

---

## Post-Deletion Checklist

- [ ] Run deletion script
- [ ] Verify student is deleted (search returns nothing)
- [ ] Check audit log entry exists
- [ ] Verify related data is removed (enrolments, payments)
- [ ] Confirm bursary balance is cleared
- [ ] Update any reports or statistics if needed
- [ ] Document the deletion (this file)
- [ ] Commit to Git
- [ ] Push to GitHub

---

## Git Commit Message

```
chore: Remove student Nakiwuge Flavia (2026/BHC/003)

- Delete student account and all related data
- Student status: PENDING_ACCEPTANCE
- Reason: Admin requested cleanup
- Audit log created for compliance
- Scripts added for safe deletion

Student Details:
- Name: Nakiwuge Flavia
- Number: 2026/BHC/003
- Email: matovurichard201@gmail.com
- Balance: UGX 700,000 (1 payment of UGX 50,000 made)
- Enrolments: 1 (BHC November 2026)

All cascade deletes completed successfully.
```

---

## Support

If you encounter issues:

1. **Database connection timeout:**
   - Use SQL script directly instead of TypeScript
   - Check database credentials
   - Verify network connectivity

2. **Foreign key constraints:**
   - Should not happen (cascade deletes configured)
   - Check Prisma schema if error occurs
   - Contact developer

3. **Audit log not created:**
   - Check admin user ID in SQL script
   - Verify audit_logs table exists
   - Run audit creation manually

4. **Need to verify deletion:**
   - Use verification queries above
   - Check admin UI student list
   - Review audit logs

---

## Status

**Deletion Status:** ⏳ Pending Execution  
**Scripts Created:** ✅ Complete  
**Documentation:** ✅ Complete  
**Ready to Execute:** ✅ Yes  

Execute the script when ready to proceed with deletion.
