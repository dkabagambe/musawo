# Admin Account Creation - Emergency Contact Field Fix
**Date:** December 8, 2026  
**Issue:** Emergency Contact and Highest Qualification fields not being captured during admin-created student accounts

---

## 🔍 Issues Identified

### 1. Missing Emergency Contact Field in Application Model
**Root Cause:** The `Application` model in the database schema did NOT have an `emergencyContact` field, even though:
- The `User` model has this field
- The public application form was supposed to collect it
- Admin accounts created from applications couldn't transfer this data

### 2. Field Name Mismatch (False Alarm)
- Initially suspected field name mismatch between form fields and database columns
- **Confirmed:** Field names (`highestQualification`, `emergencyContact`) are consistent throughout
- **Real Issue:** The fields weren't being collected in the application form at all

### 3. Missing Student Invite Emails
Two specific cases identified:

#### Case A: Arinda Joan (nagathjudith@gmail.com)
- **Student Number:** 2026/BHC/001
- **Status:** PENDING_ACCEPTANCE
- **Emergency Contact:** ✅ 0774354573 (captured)
- **Highest Qualification:** ✅ S.4 (captured)
- **Invite Status:** ✅ Invite exists (created Dec 8, 2026 at 15:50)
- **Issue:** Student claims she didn't receive the email
- **Action Taken:** ✅ Email resent

#### Case B: Bridget Taaka (bridgettaaka07@gmail.com)
- **Student Number:** 2026/BHC/004
- **Status:** PENDING_ACCEPTANCE
- **Emergency Contact:** ❌ NULL (not captured)
- **Highest Qualification:** ✅ O-Level (captured)
- **Invite Status:** ❌ NO invite token existed in database
- **Issue:** Account created but no invite was ever sent
- **Action Taken:** ✅ Invite created and email sent

---

## ✅ Fixes Implemented

### 1. Database Schema Update
**File:** `prisma/schema.prisma`
```prisma
model Application {
  // ... existing fields
  highestQualification String?
  dateOfBirth          DateTime?
  gender               String?
  district             String?
  emergencyContact     String?  // ← ADDED
  howHeard             String?
  // ... rest of fields
}
```

**Migration:** `20261208230307_add_emergency_contact_to_application/migration.sql`
```sql
ALTER TABLE "applications" ADD COLUMN "emergencyContact" TEXT;
```

### 2. Public Application Form Update
**File:** `src/app/(public)/apply/ApplyForm.tsx`

**Changes:**
- Added `emergencyContact` field to form state initialization
- Added emergency contact input field (required, side-by-side with district)
- Added validation: `if (!form.emergencyContact.trim()) { setError("Please enter an emergency contact."); return; }`
- Added to API submission payload

**UI Layout:**
```tsx
{/* District + Emergency Contact */}
<div className="grid sm:grid-cols-2 gap-4">
  <div>
    <label>District / area <span>(optional)</span></label>
    <input name="district" ... />
  </div>
  <div>
    <label>Emergency contact <span className="text-danger">*</span></label>
    <input name="emergencyContact" type="tel" required ... />
  </div>
</div>
```

### 3. API Route Updates

#### File: `src/app/api/apply/route.ts`
- Added `emergencyContact` to Zod schema validation
- Added to database insert statement

```typescript
const ApplySchema = z.object({
  // ... existing fields
  highestQualification: z.string().min(1).max(80),
  emergencyContact:     z.string().min(7).max(20),  // ← ADDED
  howHeard:             z.string().max(80).optional(),
  // ...
});

// In create statement:
emergencyContact: data.emergencyContact,  // ← ADDED
```

#### File: `src/app/api/admin/accounts/create-from-application/route.ts`
- Added `emergencyContact` to `saveStudentProfile()` call

```typescript
await saveStudentProfile(student.id, {
  professionalTitle: application.professionalTitle,
  registrationNumber: application.registrationNumber,
  dateOfBirth: application.dateOfBirth,
  gender: application.gender,
  district: application.district,
  highestQualification: application.highestQualification,
  emergencyContact: application.emergencyContact,  // ← ADDED
});
```

### 4. Database Performance Index Fix
**File:** `prisma/migrations/add_performance_indexes/migration.sql`

Fixed column name inconsistencies (snake_case → camelCase to match Prisma naming):
- `tutor_id` → `"tutorId"`
- `course_id` → `"courseId"`
- `start_time` → `"scheduledAt"`
- `user_id` → `"userId"`
- `live_class_id` → `"liveClassId"`
- And many more...

This fixed a migration error that was blocking database updates.

---

## 📧 Student Invite Actions Taken

### Bridget Taaka (bridgettaaka07@gmail.com)
```
✅ Invite created: cmxf4srw90001xped1pi8wsjt
✅ Email sent to: bridgettaaka07@gmail.com
📧 Invite URL: http://localhost:3000/invite/df030740215f9b9a6cf17e6c05bb935de6df627c3bb6488483371fcabe2fab67
```
**Action Required:** Student should check her email and click the link to activate her account.

### Arinda Joan (nagathjudith@gmail.com)
```
✅ Email RESENT to: nagathjudith@gmail.com
📧 Invite URL: http://localhost:3000/invite/9d4c2c4eb82e9162bd4ad0949de0c8d77ee1edfe8a2d22828307c8aecefa79d6
📅 Original invite created: 2026-12-08T15:50:42.923Z
⏰ Invite expires: 2026-12-15T15:50:42.921Z
```
**Action Required:** 
1. Student should check spam/junk folder
2. If still not received, contact email provider
3. Link expires on December 15, 2026

---

## 🔄 Data Flow Summary

### Before Fix
```
Application Form (no emergency contact field)
  ↓
Application Model (no emergencyContact column)
  ↓
Admin creates account
  ↓
User created with emergencyContact = NULL ❌
```

### After Fix
```
Application Form (includes emergency contact field)
  ↓
Application Model (has emergencyContact column)
  ↓
Admin creates account from application
  ↓
saveStudentProfile() transfers emergencyContact
  ↓
User created with emergencyContact populated ✅
```

---

## 🧪 Testing Checklist

- [x] Database migration applied successfully
- [x] Emergency contact field added to Application model
- [x] Public application form updated with emergency contact field
- [x] Form validation includes emergency contact
- [x] API route validates and saves emergency contact
- [x] Account creation transfers emergency contact from application to user
- [x] Bridget Taaka's invite created and email sent
- [x] Arinda Joan's invite resent
- [ ] **TODO:** Test full flow: submit application → create account → verify data transfer
- [ ] **TODO:** Verify emails are being received (check email service logs)

---

## 📝 Notes

1. **Why Emergency Contact is Important:**
   - Required for student safety and welfare
   - Needed in case of medical emergencies during practical training
   - Part of institutional record-keeping requirements

2. **Email Delivery Issues:**
   - Bridget's case: Invite was never created (system issue)
   - Joan's case: Invite created but email possibly not delivered (email service issue)
   - **Recommendation:** Check Resend API logs for delivery status

3. **Data Quality:**
   - Existing applications created before this fix will NOT have emergency contact
   - Admin will need to manually collect and update these records
   - Consider adding a data migration script to flag incomplete records

4. **Future Improvements:**
   - Add emergency contact to student import CSV template
   - Add validation in admin student creation form
   - Create a report of students with missing emergency contacts

---

## 🚨 Immediate Action Items

1. ✅ Bridget Taaka - Check if she received the new invite email
2. ✅ Arinda Joan - Check if she received the resent email (check spam folder)
3. ⏳ Monitor email delivery through Resend dashboard
4. ⏳ Update existing student records with missing emergency contacts
5. ⏳ Test the complete application flow with the new emergency contact field

---

**Status:** ✅ Code changes complete, database migrated, invites sent  
**Next Steps:** Monitor email delivery and test full application flow
