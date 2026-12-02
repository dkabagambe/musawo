# PRINCIPAL REAL TEST REPORT

Generated: 2026-12-02T10:02:10.361Z
Target: https://www.mtc.ac.ug
Account: principal@mtc.ac.ug

## Summary

| Result  | Count |
|---------|-------|
| PASS    | 5 |
| FAIL    | 1 |
| BLOCKED | 0 |
| TOTAL   | 6 |

## Results Table

| Step | Sub-check | Result | Time | Evidence |
|------|-----------|--------|------|----------|
| A1 | sidebar vs principal.md | **FAIL** | 1954ms | RT-principal-A1-1796205655019.png |
| A2 | nav: Dashboard | **PASS** | 8551ms | RT-principal-A2-1796205668657.png |
| A2 | nav: Approvals Inbox13 | **PASS** | 7651ms | RT-principal-A2-1796205676707.png |
| A2 | nav: Approval Tracking | **PASS** | 5901ms | RT-principal-A2-1796205683304.png |
| A2 | nav: Reports and Analytics | **PASS** | 6120ms | RT-principal-A2-1796205689777.png |
| A2 | nav: Audit Logs | **PASS** | 5717ms | RT-principal-A2-1796205695744.png |

## Failures Detail

### A1 - sidebar vs principal.md
- **Expected**: Sidebar matches principal.md groups and labels with no wrong-portal links
- **Actual**: 6 items. Missing: [Students, Admissions, Instructors, User Management, Academic Programmes, Departments, Courses and Subjects, Classes and Groups, Terms, Academic Calendar, Timetable, Attendance, Examinations, Results and Grading, Certificates, Learning Materials, Discussion Forum, Finance and Fees, Equipment, Storage, Support, Announcements, Messages, Notifications, Profile and Settings]. Extra: [none]. Wrong portal: [none]. Dup URLs: [none]
- **URL**: https://www.mtc.ac.ug/principal
- **Page title**: Principal Overview | Musawo Training Center
- **Failure reason**: Sidebar does not match principal.md specification
- **Root cause**: Review sidebar component label map and route definitions
- **Console errors**: none
- **Network errors**: none
- **Evidence**: RT-principal-A1-1796205655019.png

## Blocked Items

No blocked items.

## Slowest Pages (over 1 second)

- 8551ms https://www.mtc.ac.ug/principal?tab=general
- 7651ms https://www.mtc.ac.ug/principal/approvals-inbox
- 6120ms https://www.mtc.ac.ug/principal/reports
- 5901ms https://www.mtc.ac.ug/principal/approval-tracking
- 5717ms https://www.mtc.ac.ug/principal/audit
- 1954ms https://www.mtc.ac.ug/principal

## RT- Records Created

- none

## Sidebar Items vs Destination (from A1)

| Group | Label | URL |
|-------|-------|-----|
| - |  | https://www.mtc.ac.ug/ |
| - | Dashboard | https://www.mtc.ac.ug/principal |
| - | Approvals Inbox13 | https://www.mtc.ac.ug/principal/approvals-inbox |
| - | Approval Tracking | https://www.mtc.ac.ug/principal/approval-tracking |
| - | Reports and Analytics | https://www.mtc.ac.ug/principal/reports |
| - | Audit Logs | https://www.mtc.ac.ug/principal/audit |

## Notes

- All results come from live browser interactions against https://www.mtc.ac.ug
- Video and trace recordings saved in test-results/real/
- Screenshots prefixed RT-principal-
- Do not delete test data until "fix" instruction received
- TEST_STUDENT_EMAIL: NOT SET - email delivery tests BLOCKED
