# Approval Policy Mismatch Analysis

## Current State (As Implemented)

### Director Approval Types (from code)
The Director currently receives these approval types:
1. ✅ ACADEMIC_PROGRAMME_CHANGE - **Matches policy**
2. ✅ COURSE_CHANGE - **Matches policy**
3. ✅ RESULTS_PUBLICATION - **Matches policy**
4. ✅ CERTIFICATE_ISSUANCE - **Matches policy**
5. ✅ PAYMENT_PROOF - **Matches policy**
6. ✅ EQUIPMENT_REQUEST - **Matches policy**
7. ✅ ROLE_ASSIGNMENT - **Matches policy**
8. ✅ FEE_CHANGE - **Matches policy**
9. ✅ WAIVER - **Matches policy**
10. ✅ REFUND - **Matches policy**
11. ❌ STAFF_ACCOUNT_ROLE_CHANGE - **Policy mismatch** (called "Instructor update" in UI)
12. ❌ INSTITUTION_ANNOUNCEMENT - **Policy mismatch**

### Principal Approval Types (observed but not fully implemented)
Expected from policy:
1. ✅ INSTITUTION_ANNOUNCEMENT - Principal approves institution-wide announcements prepared by Admin
2. ✅ COURSE_ANNOUNCEMENT - Course-specific announcements
3. ✅ STAFF_ACCOUNT_CREATE - New staff accounts
4. ✅ STAFF_ACCOUNT_SUSPEND - Suspend staff access
5. ✅ MARKS_CHANGE - Grade adjustments
6. ✅ ADMISSION - Student admissions
7. ✅ STORAGE_CLEARING - Data retention/clearing
8. ✅ BULK_EXPORT - Bulk data exports

## Policy Violations Found

### 1. STAFF_ACCOUNT_ROLE_CHANGE reaching Director
**Current**: Two "Instructor update" requests visible in Director's approvals list
**Expected**: Staff role changes should follow this flow:
  - Admin prepares → Principal reviews → Principal decides
  - Director should NOT be in this approval chain

**Recommendation**: Remove STAFF_ACCOUNT_ROLE_CHANGE from Director's type list. Route these to Principal only.

**Impact**: Currently Director sees requests they shouldn't approve per institutional policy.

### 2. INSTITUTION_ANNOUNCEMENT reaching Director
**Current**: One "Institution announcement" request visible in Director's approvals list
**Expected**: Institution-wide announcements follow this flow:
  - Admin prepares → Principal approves
  - Director should NOT approve announcements

**Recommendation**: Remove INSTITUTION_ANNOUNCEMENT from Director's type list. Route these to Principal only.

**Impact**: Director is asked to approve communications that are the Principal's domain.

### 3. Duplicate Requests for Same Subject
**Current**: Two near-identical "Instructor update" requests exist for the same subject (Principal Nankya Shanita requesting to update instructor Nankya Shanita)
**Expected**: While a request for the same subject is pending, a new one should:
  - Replace the existing pending request (soft delete old, create new), OR
  - Be refused with message: "A request for [subject] is already pending approval"

**Recommendation**: Add unique constraint or validation:
```sql
CREATE UNIQUE INDEX approval_requests_pending_unique 
ON approval_requests (type, studentId, courseId, status) 
WHERE status IN ('SUBMITTED', 'IN_REVIEW');
```

**Impact**: Approvers see duplicate requests cluttering their inbox.

### 4. Self-Approval Scenario
**Current**: "Principal Nankya Shanita requests to update instructor Nankya Shanita"
**Issue**: The same person holds two roles:
  - principal@musawo.ug (PRINCIPAL role)
  - shanitah.tutor@ (TUTOR/INSTRUCTOR role)

**Expected**: A person must not:
  - Approve or reject their own requests
  - Hold two active accounts (Principal and Instructor)

**Recommendation**:
1. UI: Block submission if requester == approver for that type
2. API: Validate that initiatorId != deciderId
3. Data cleanup: Merge duplicate accounts or archive one
4. Document in docs/UI-DATA-ISSUES.md

**Impact**: Potential self-approval violates separation of duties.

## Approval Policy Matrix (Expected)

| Type                        | Preparer | Reviewer | Approver  | Director Sees? |
|-----------------------------|----------|----------|-----------|----------------|
| ACADEMIC_PROGRAMME_CHANGE   | Registrar| Principal| **Director** | ✅ |
| COURSE_CHANGE               | Instructor| Principal| **Director** | ✅ |
| RESULTS_PUBLICATION         | Instructor| Principal| **Director** | ✅ |
| CERTIFICATE_ISSUANCE        | Registrar| Principal| **Director** | ✅ |
| PAYMENT_PROOF               | Bursar   | Admin    | **Director** | ✅ |
| EQUIPMENT_REQUEST           | Any      | Admin    | **Director** | ✅ |
| ROLE_ASSIGNMENT (Director/Principal) | Admin | - | **Director** | ✅ |
| FEE_CHANGE                  | Bursar   | Admin    | **Director** | ✅ |
| WAIVER                      | Bursar   | Admin    | **Director** | ✅ |
| REFUND                      | Bursar   | Admin    | **Director** | ✅ |
| STAFF_ACCOUNT_ROLE_CHANGE   | Admin    | -        | **Principal** | ❌ |
| INSTITUTION_ANNOUNCEMENT    | Admin    | -        | **Principal** | ❌ |
| COURSE_ANNOUNCEMENT         | Instructor| -       | **Principal** | ❌ |
| STAFF_ACCOUNT_CREATE        | Admin    | -        | **Principal** | ❌ |
| STAFF_ACCOUNT_SUSPEND       | Admin    | -        | **Principal** | ❌ |
| MARKS_CHANGE                | Instructor| -       | **Principal** | ❌ |
| ADMISSION                   | Registrar| -        | **Principal** | ❌ |
| STORAGE_CLEARING            | IT Admin | -        | **IT Admin** | ❌ |
| BULK_EXPORT                 | Any      | IT Admin | **IT Admin** | ❌ |

## Recommended Actions

1. **Immediate**: Update APPROVAL_POLICY in src/lib/data/approvals.ts:
   - Remove STAFF_ACCOUNT_ROLE_CHANGE and INSTITUTION_ANNOUNCEMENT from Director
   - Confirm Principal list matches policy

2. **Short term**:
   - Add validation to prevent duplicate pending requests
   - Add self-approval check in approval submission flow
   - Document data issues in docs/UI-DATA-ISSUES.md

3. **Medium term**:
   - Add approval flow visualization in UI
   - Add approval chain audit log
   - Create admin tool to reassign misrouted approvals

4. **Testing**:
   - Create test cases for each approval type reaching correct role
   - Test rejection of duplicate pending requests
   - Test rejection of self-approvals

## Status
- ✅ Policy documented
- ✅ Mismatches identified
- ⏳ Fixes pending approval before implementation
- ⏳ Data cleanup needed (duplicate accounts, duplicate requests)

**Last Updated**: 2026-12-16
**Reviewed By**: System analysis
**Approval Status**: Pending Director/Principal review
