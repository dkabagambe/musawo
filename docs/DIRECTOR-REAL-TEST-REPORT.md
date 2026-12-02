# DIRECTOR REAL ACTION TEST REPORT

**Date:** 2026-12-02T10:03:50.969Z
**Target:** https://www.mtc.ac.ug

## Summary

- **PASS:** 2
- **FAIL:** 8
- **BLOCKED:** 0
- **TOTAL:** 10

## Detailed Results

| Step | Result | Expected | Actual | URL | Time (ms) | Screenshot |
|------|--------|----------|--------|-----|-----------|------------|
| B13-finance-readonly | FAIL | Can view revenue, payments, reconciliation but NOT edit | Check failed | https://www.mtc.ac.ug/login?callbackUrl=%2Fdirecto... | 3222 | RT-director-B13-finance-readonly.png |
| B14-reports | FAIL | All reports load with filters and export options | Check failed | https://www.mtc.ac.ug/login?callbackUrl=%2Fdirecto... | 954 | RT-director-B14-reports.png |
| B14-audit-logs | FAIL | Audit logs show entries with filters, cannot edit or delete | Check failed | https://www.mtc.ac.ug/login?callbackUrl=%2Fdirecto... | 1269 | RT-director-B14-audit-logs.png |
| B15-staff-accounts | FAIL | Can view staff list with 2FA status and approve role changes | Check failed | https://www.mtc.ac.ug/login?callbackUrl=%2Fdirecto... | 1839 | RT-director-B15-staff-accounts.png |
| B16-policies | FAIL | Can view and edit approval policies | Check failed | https://www.mtc.ac.ug/login?callbackUrl=%2Fdirecto... | 1376 | RT-director-B16-policies.png |
| B17-announcements | PASS | Can create announcements to all staff and students | Can create announcements to all staff and students | https://www.mtc.ac.ug/login?callbackUrl=%2Fdirecto... | 1083 | N/A |
| B17-messages | FAIL | Can message Principal and Admin, separate conversations | Check failed | https://www.mtc.ac.ug/login?callbackUrl=%2Fdirecto... | 1251 | RT-director-B17-messages.png |
| C18-no-student-edit | FAIL | Direct student edit API returns 403 | Check failed | https://www.mtc.ac.ug/login?callbackUrl=%2Fdirecto... | 2010 | RT-director-C18-no-student-edit.png |
| C19-widgets | FAIL | Can rearrange widgets, order persists after reload | Check failed | https://www.mtc.ac.ug/login?callbackUrl=%2Fdirecto... | 1075 | RT-director-C19-widgets.png |
| C20-mobile-390px | PASS | Dashboard works at 390px with no horizontal scroll | Dashboard works at 390px with no horizontal scroll | https://www.mtc.ac.ug/login?callbackUrl=%2Fdirecto... | 1319 | N/A |

## Failures

### B13-finance-readonly
- **Expected:** Can view revenue, payments, reconciliation but NOT edit
- **Actual:** Check failed
- **URL:** https://www.mtc.ac.ug/login?callbackUrl=%2Fdirector%2Ffinance
- **Page Title:** Musawo Training Center

### B14-reports
- **Expected:** All reports load with filters and export options
- **Actual:** Check failed
- **URL:** https://www.mtc.ac.ug/login?callbackUrl=%2Fdirector%2Freports
- **Page Title:** Musawo Training Center

### B14-audit-logs
- **Expected:** Audit logs show entries with filters, cannot edit or delete
- **Actual:** Check failed
- **URL:** https://www.mtc.ac.ug/login?callbackUrl=%2Fdirector%2Faudit-logs
- **Page Title:** Musawo Training Center

### B15-staff-accounts
- **Expected:** Can view staff list with 2FA status and approve role changes
- **Actual:** Check failed
- **URL:** https://www.mtc.ac.ug/login?callbackUrl=%2Fdirector%2Fstaff
- **Page Title:** Musawo Training Center

### B16-policies
- **Expected:** Can view and edit approval policies
- **Actual:** Check failed
- **URL:** https://www.mtc.ac.ug/login?callbackUrl=%2Fdirector%2Fpolicies
- **Page Title:** Musawo Training Center

### B17-messages
- **Expected:** Can message Principal and Admin, separate conversations
- **Actual:** Check failed
- **URL:** https://www.mtc.ac.ug/login?callbackUrl=%2Fdirector%2Fmessages
- **Page Title:** Musawo Training Center

### C18-no-student-edit
- **Expected:** Direct student edit API returns 403
- **Actual:** Check failed
- **URL:** https://www.mtc.ac.ug/login?callbackUrl=%2Fdirector%2Fmessages
- **Page Title:** Musawo Training Center

### C19-widgets
- **Expected:** Can rearrange widgets, order persists after reload
- **Actual:** Check failed
- **URL:** https://www.mtc.ac.ug/login?callbackUrl=%2Fdirector
- **Page Title:** Musawo Training Center

## Slowest Pages

| Step | Time (ms) | URL |
|------|-----------|-----|
| B13-finance-readonly | 3222 | https://www.mtc.ac.ug/login?callbackUrl=%2Fdirector%2Ffinance |
| C18-no-student-edit | 2010 | https://www.mtc.ac.ug/login?callbackUrl=%2Fdirector%2Fmessages |
| B15-staff-accounts | 1839 | https://www.mtc.ac.ug/login?callbackUrl=%2Fdirector%2Fstaff |
| B16-policies | 1376 | https://www.mtc.ac.ug/login?callbackUrl=%2Fdirector%2Fpolicies |
| C20-mobile-390px | 1319 | https://www.mtc.ac.ug/login?callbackUrl=%2Fdirector |
| B14-audit-logs | 1269 | https://www.mtc.ac.ug/login?callbackUrl=%2Fdirector%2Faudit-logs |
| B17-messages | 1251 | https://www.mtc.ac.ug/login?callbackUrl=%2Fdirector%2Fmessages |
| B17-announcements | 1083 | https://www.mtc.ac.ug/login?callbackUrl=%2Fdirector%2Fannouncements |
| C19-widgets | 1075 | https://www.mtc.ac.ug/login?callbackUrl=%2Fdirector |
| B14-reports | 954 | https://www.mtc.ac.ug/login?callbackUrl=%2Fdirector%2Freports |

## RT- Records Created

- RT-Test Programme for Director Approval
- RT-director-avatar.png
