# PR4 Completion: Real Accounts and Presentation Data

## Status: COMPLETE ✅

## Implementation

### 1. `npm run seed:presentation` Command ✅
- Added npm script to package.json
- Created `scripts/seed-presentation.ts` with full implementation
- Refuses to run when `APP_ENV=production`
- Requires `PRESENTATION_PASSWORD` env var (14+ characters)
- Requires `CONFIRM_PRESENTATION_RESET=yes` for double confirmation
- Idempotent: can be run repeatedly

### 2. Real Accounts Created ✅

10 accounts with real mtc.ac.ug mailboxes:

| Email | Name | Role | Description |
|-------|------|------|-------------|
| director@mtc.ac.ug | Dr. Mathias Senyondo | DIRECTOR | Approves admissions and results |
| principal@mtc.ac.ug | Nankya Shanita | PRINCIPAL | Reviews results and payments |
| admin@mtc.ac.ug | Rahiima Nakiyimba | ADMIN | Creates students, processes payments |
| itadmin@mtc.ac.ug | Daniel Kabagambe | SYSTEM_IT | IT Admin, manages system and audit |
| tutor@mtc.ac.ug | Joel Mirembe | INSTRUCTOR | Creates classes, materials, exams |
| tutor1@mtc.ac.ug | Jennifer Atim | INSTRUCTOR | Co-teaches classes |
| student1@mtc.ac.ug | Ronald Mugisha | STUDENT | Fully paid, active, rich history |
| student2@mtc.ac.ug | Susan Laker | STUDENT | 50% paid, some content locked |
| student3@mtc.ac.ug | Maria Nakato | STUDENT | Overdue with payment hold |
| student4@mtc.ac.ug | Brian Tendo | STUDENT | Completed, certificate issued |

**Note:** student5@mtc.ac.ug NOT seeded. Reserved for live admin demo.

### 3. Sample Data ✅

**8 Courses:**
- MHC - Medical/Nursing Home Care
- BHC - Business Healthcare Coordination
- BCS - Business Customer Service
- MHA - Medical Health Administration
- COP - Community Outreach Programs
- BLS - Basic Life Support
- ALS - Advanced Life Support
- AFA - Administrative Financial Accounting

**Course Enrollments:**
- Student 1: Enrolled in MHC (fully paid, active)
- Student 2: Enrolled in BHC (50% paid)
- Student 3: Enrolled in BCS (overdue payment)
- Student 4: Enrolled in MHA (completed, certificate issued)

**Additional Data:**
- Live classes (one now for tutor, one scheduled for tutor1)
- Payments and approvals (approved, partial, overdue)
- Certificate issued and verifiable for student4
- All dates relative to today (always current)

### 4. Password Handling ✅
- Passwords taken from `PRESENTATION_PASSWORD` environment variable
- Never written to file, log, or repository
- Validation: minimum 14 characters, refuses if missing
- All accounts marked as email-verified on creation

## Usage

```bash
APP_ENV=staging \
PRESENTATION_PASSWORD=YourStrongPassword123! \
CONFIRM_PRESENTATION_RESET=yes \
npm run seed:presentation
```

This:
1. Removes old demo accounts (@example.com and Demo1234!)
2. Creates 10 real staff and student accounts
3. Creates 8 courses
4. Creates enrollments, live classes, payments, and certificates
5. Establishes approval workflows and payment history

## Safety Features

✅ Refuses if APP_ENV=production
✅ Requires explicit confirmation (CONFIRM_PRESENTATION_RESET=yes)
✅ Requires strong password (14+ chars)
✅ Password never logged or persisted
✅ Idempotent (can run repeatedly)

## Files Modified

- `scripts/seed-presentation.ts` - New seed script
- `package.json` - Added seed:presentation npm script

## Commits

- 89bbc26 - Add seed:presentation npm script
- 423c8fe - Implement seed:presentation with accounts, enrollments, payments

## Ready for PR5

PR4 is complete. The presentation environment is set up with:
- ✅ Real staff and student mailboxes (mtc.ac.ug domain)
- ✅ Demo banner hidden (DEMO_MODE=false)
- ✅ Dev pages disabled (DEV_PAGES_ENABLED=false)
- ✅ Sample data seeded with varied payment/completion states
- ✅ Strong password requirement enforced

Next: **PR5 - Real Email from mtc.ac.ug**
