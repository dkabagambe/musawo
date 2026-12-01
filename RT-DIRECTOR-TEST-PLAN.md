# RT Director Test Implementation Plan

**Status:** STARTED - Basic structure created  
**Target:** https://www.mtc.ac.ug  
**Account:** director@mtc.ac.ug  
**Password:** From PRESENTATION_PASSWORD env variable

## Test Structure Created

✅ **File:** `e2e/real/director/RT-director-real-test.spec.ts`
✅ **Multi-context setup:** Director + Principal + Admin + Tutor + Student2
✅ **Report generation:** `docs/DIRECTOR-REAL-TEST-REPORT.md`

## Implementation Status

### Part A: Navigation (30% complete)

✅ **A1 - Sidebar structure**
- Extracts all sidebar items with groups
- Compares against director.md spec
- Expected groups:
  - Overview: Dashboard, Approvals, Reports and Analytics, Audit Logs
  - Academics: Students, Instructors, Programmes, Courses, Exams, Certificates, Graduates
  - Finance: Finance
  - Governance: Staff, Roles, Access Review, Policies, Storage
  - Communication: Announcements, Messages, Notifications
  - Account: Profile

✅ **A2 - Every nav item opens**
- Opens each sidebar link
- Checks for 404s, wrong portals, errors
- Flags slow pages (>1s)
- Records horizontal scroll issues

✅ **A3 - Known defects**
- Greeting: "Hello Mathias!" (not "Hello Dr.!")
- Avatar initials: "MS"
- Role label: "Director"
- Approval counts consistency
- Revenue not zero

### Part B: Real Actions (10% complete)

🔲 **B4 - Profile and Security**
- [ ] Photo upload and persistence
- [ ] Phone and theme change
- [ ] Password requires current password
- [ ] Email/name locked (UI + API)
- [ ] 2FA enrollment (local build only - DO NOT touch live director@)
- [ ] Director resets Principal's 2FA
- [ ] Re-auth for high-risk approvals

🔲 **B5-6 - Approvals Core**
- [ ] List shows only Director-level items
- [ ] Filters: type, age, requester, amount, status
- [ ] Aging colors: >3 days amber, >7 days red
- [ ] Detail page with chain, diff, comments
- [ ] Approve/Reject/Send back actions
- [ ] Programme approval flow
- [ ] Course change approval flow
- [ ] Cannot approve own items
- [ ] Cannot approve admissions (never appear)

🔲 **B7 - Results Publication**
- [ ] Tutor submits → Principal reviews → Director approves
- [ ] Summary statistics, pass rate, distribution
- [ ] Cannot edit marks
- [ ] Student sees results only after approval
- [ ] Rejection flow

🔲 **B8 - Certificates**
- [ ] Eligibility checklist per student
- [ ] Single and batch approval
- [ ] Unique numbers and QR codes generated
- [ ] Student downloads certificate
- [ ] Public verification page works
- [ ] Revocation through approval

🔲 **B9 - Payment Proof Chain**
- [ ] Admin collects → Principal forwards → Director approves
- [ ] View proof image
- [ ] Automatic checks: duplicate txn ID, duplicate image, amount match, time window
- [ ] Student content unlocks after approval
- [ ] Duplicate transaction flagged
- [ ] Rejection with reason

🔲 **B10 - Fee Changes, Waivers, Refunds**
- [ ] Principal prepares → Director approves
- [ ] View amounts and effect
- [ ] Nothing applies before approval
- [ ] Equipment requests flow

🔲 **B11 - Role Assignments**
- [ ] Principal role change requires Director approval
- [ ] Re-authentication required
- [ ] Audit logged
- [ ] Notifications sent

🔲 **B12 - Academics (Read Only)**
- [ ] Students: search, filters, pagination, detail
- [ ] NO edit/archive/delete buttons
- [ ] Export creates audit entry
- [ ] Direct write returns 403
- [ ] Instructors: performance metrics
- [ ] Programmes and Courses: status and diffs

🔲 **B13 - Finance**
- [ ] Revenue by month chart
- [ ] Collected vs outstanding by phase/course
- [ ] Payments by method
- [ ] Figures match database
- [ ] Figures update after approval
- [ ] Export audited

🔲 **B14 - Reports, Audit, Storage**
- [ ] Every report with filters
- [ ] Numbers match dashboard
- [ ] CSV/PDF export
- [ ] Audit log: plain sentences, filters, search
- [ ] Cannot edit/delete logs
- [ ] Storage: used/total, clearing preview

### Part C: Permission Rules (0% complete)

🔲 **C17 - Permission Enforcement**
- [ ] Cannot approve own items
- [ ] Admissions never appear in Director's list
- [ ] Cannot approve admissions via API
- [ ] Cannot edit students (403)
- [ ] Cannot edit marks (403)
- [ ] Cannot edit payments (403)
- [ ] Cannot hard delete (403)
- [ ] Other roles get 403 on Director URLs

🔲 **C18 - Widget Persistence**
- [ ] Edit widgets on each tab
- [ ] Move to top/up/down/bottom
- [ ] Hide/show/reset
- [ ] Order persists after reload
- [ ] Works at 390px

🔲 **C19 - Mobile 390px**
- [ ] Dashboard opens
- [ ] Approvals inbox navigable
- [ ] No horizontal scroll
- [ ] All actions reachable

## Test Execution Commands

```bash
# Run Director RT tests
npx playwright test --config=playwright.real.config.ts e2e/real/director/

# Run with headed mode to watch
npx playwright test --config=playwright.real.config.ts e2e/real/director/ --headed

# Run specific test
npx playwright test --config=playwright.real.config.ts -g "A1 - Sidebar"
```

## Expected Outputs

1. **Report:** `docs/DIRECTOR-REAL-TEST-REPORT.md`
   - Summary table: PASS/FAIL/BLOCKED counts
   - Detailed results for each step
   - Failure analysis with root causes
   - Screenshots: `RT-director-*.png`
   - Slowest pages list
   - Sidebar structure table

2. **Artifacts:** `test-results/real/`
   - Videos of test execution
   - Traces for debugging
   - Screenshots for each step

3. **Test Data:**
   - All created items prefixed with "RT-"
   - Easy cleanup when done

## Key Differences vs Principal Test

1. **Multi-role flows**: Director tests require more contexts (Admin prepares, Principal reviews, Director approves)
2. **Read-only enforcement**: Many pages should have NO edit buttons
3. **Approval policy**: Only specific types reach Director
4. **High-risk re-auth**: Payment proofs >threshold, role changes, fee changes require fresh 2FA
5. **Known defects**: Greeting, avatar, revenue=0, counts mismatch
6. **2FA caution**: DO NOT touch live director@/principal@ 2FA - use local build or accept BLOCKED

## Critical Test Cases

### Must Verify (High Priority)

1. **Greeting shows "Hello Mathias!" not "Hello Dr.!"**
2. **Avatar initials = "MS"**  
3. **Approval counts match across badge/widget/list**
4. **Revenue is not UGX 0**
5. **Payment proof chain works end-to-end**
6. **Student sees results only after Director approval**
7. **Certificate gets unique number after approval**
8. **Cannot approve own items**
9. **Admissions never appear in Director's list**
10. **Read-only pages return 403 on write attempts**

## Next Steps

1. **Complete Part A** (navigation tests) - 2 more tests
2. **Implement Part B** (real actions) - 40+ tests
3. **Implement Part C** (permissions) - 10+ tests
4. **Run against live site**
5. **Generate report**
6. **Commit without fixing**
7. **Wait for "fix" instruction**

## Estimated Scope

- **Total tests:** ~70 test steps
- **Sub-checks:** ~100-120 individual assertions
- **Execution time:** ~30-40 minutes against live site
- **Code size:** ~3000-4000 lines (following Principal pattern)

## Notes

- Based on presentation.md line 162+ (Director spec)
- Following same pattern as RT-principal-real-test.spec.ts
- DO NOT FIX ANYTHING - only test, record, report
- All test data must have "RT-" prefix
- Multi-context pattern allows checking both sides of approval flows
