# PRINCIPAL REAL TEST REPORT

Generated: 2026-12-01T23:15:26.663Z
Target: https://www.mtc.ac.ug
Account: principal@mtc.ac.ug

## Summary

| Result  | Count |
|---------|-------|
| PASS    | 57 |
| FAIL    | 9 |
| BLOCKED | 6 |
| TOTAL   | 72 |

## Results Table

| Step | Sub-check | Result | Time | Evidence |
|------|-----------|--------|------|----------|
| A1 | sidebar vs principal.md | **FAIL** | 1370ms | RT-principal-A1-1796165836187.png |
| A2 | nav: Dashboard | **PASS** | 6254ms | RT-principal-A2-1796165849491.png |
| A2 | nav: Approvals Inbox9 | **FAIL** | 20025ms | RT-principal-A2-1796165869991.png |
| A2 | nav: Approval Tracking | **PASS** | 4457ms | RT-principal-A2-1796165874715.png |
| A2 | nav: Reports and Analytics | **PASS** | 4400ms | RT-principal-A2-1796165879322.png |
| A2 | nav: Audit Logs | **FAIL** | 20082ms | RT-principal-A2-1796165899671.png |
| A3 | approval count consistency | **FAIL** | 132416ms | RT-principal-A3-1796166035949.png |
| B4a | initials=NS role=Principal | **FAIL** | 61013ms | RT-principal-B4a-1796166100421.png |
| B4b | photo upload and nav persistence | **PASS** | 8603ms | RT-principal-B4b-1796166113202.png |
| B4c | phone and theme change | **PASS** | 1135ms | RT-principal-B4c-1796166118302.png |
| B4d | email+name locked | **PASS** | 11749ms | RT-principal-B4d-1796166151581.png |
| B4e | password requires current | **BLOCKED** | 1030ms | RT-principal-B4e-1796166156550.png |
| B4f | 2FA section and director reset | **PASS** | 1931ms | RT-principal-B4f-1796166161928.png |
| B5 | admissions workflow | **BLOCKED** | 0ms | RT-principal-B5-1796166166144.png |
| B6 | students CRUD | **PASS** | 7081ms | RT-principal-B6-1796166177127.png |
| B7 | instructors management | **FAIL** | 783ms | RT-principal-B7-1796166182758.png |
| B8 | user management | **PASS** | 1032ms | RT-principal-B8-1796166187278.png |
| B9a | programme draft and director | **PASS** | 65322ms | RT-principal-B9a-1796166257044.png |
| B9b-dept | Departments page | **PASS** | 958ms | RT-principal-B9b-dept-1796166264654.png |
| B9b-courses | Courses page | **PASS** | 921ms | RT-principal-B9b-courses-1796166265807.png |
| B9b-classes | Classes page | **PASS** | 1031ms | RT-principal-B9b-classes-1796166267080.png |
| B9b-terms | Terms page | **PASS** | 1069ms | RT-principal-B9b-terms-1796166268650.png |
| B9b-calendar | Calendar page | **PASS** | 1157ms | RT-principal-B9b-calendar-1796166270049.png |
| B9b-timetable | Timetable page | **PASS** | 1056ms | RT-principal-B9b-timetable-1796166272216.png |
| B9c | timetable session | **BLOCKED** | 1170ms | RT-principal-B9c-1796166278133.png |
| B10a | attendance page | **FAIL** | 944ms | RT-principal-B10a-1796166283365.png |
| B10b | class monitor | **BLOCKED** | 2021ms | RT-principal-B10b-1796166289256.png |
| B11a | exam create button disabled | **FAIL** | 35555ms | RT-principal-B11a-1796166328871.png |
| B11b | results page | **PASS** | 1025ms | RT-principal-B11b-1796166334975.png |
| B12a | certificates page | **PASS** | 941ms | RT-principal-B12a-1796166339829.png |
| B12b | student4 cert verify | **BLOCKED** | 30814ms | RT-principal-B12b-1796166374406.png |
| B12c | learning materials | **PASS** | 901ms | RT-principal-B12c-1796166379497.png |
| B12d | forum moderation | **PASS** | 1227ms | RT-principal-B12d-1796166385036.png |
| B13a | finance and fees | **PASS** | 1029ms | RT-principal-B13a-1796166390451.png |
| B13b | payment proof chain | **BLOCKED** | 30861ms | RT-principal-B13b-1796166425412.png |
| B13c | cannot approve payment | **PASS** | 301ms | RT-principal-B13c-1796166430231.png |
| B13d | equipment | **PASS** | 977ms | RT-principal-B13d-1796166434891.png |
| B13e | storage | **PASS** | 901ms | RT-principal-B13e-1796166440632.png |
| B13f | support | **PASS** | 986ms | RT-principal-B13f-1796166445945.png |
| B15a | announcements | **FAIL** | 897ms | RT-principal-B15a-1796166450931.png |
| B15b | messages | **PASS** | 1064ms | RT-principal-B15b-1796166456461.png |
| B15c | notifications | **PASS** | 32466ms | RT-principal-B15c-1796166494223.png |
| B16a | reports page | **PASS** | 969ms | RT-principal-B16a-1796166500426.png |
| B16b | audit logs append-only | **PASS** | 1945ms | RT-principal-B16b-1796166506797.png |
| C17a | cannot approve payment | **PASS** | 332ms | RT-principal-C17a-1796166512491.png |
| C17a | cannot approve results | **PASS** | 263ms | RT-principal-C17a-1796166513639.png |
| C17a | cannot approve certificate | **PASS** | 253ms | RT-principal-C17a-1796166514617.png |
| C17a | cannot approve fee change | **PASS** | 270ms | RT-principal-C17a-1796166515436.png |
| C17b | admin blocked from /principal | **PASS** | 5289ms | RT-principal-C17b-1796166526713.png |
| C17b | admin blocked from /principal/students | **PASS** | 5317ms | RT-principal-C17b-1796166532557.png |
| C17b | admin blocked from /principal/results | **PASS** | 4960ms | RT-principal-C17b-1796166538023.png |
| C17b | admin blocked from /principal/finance | **PASS** | 4935ms | RT-principal-C17b-1796166543424.png |
| C17b | tutor blocked from /principal | **PASS** | 4203ms | RT-principal-C17b-1796166548085.png |
| C17b | tutor blocked from /principal/students | **PASS** | 4620ms | RT-principal-C17b-1796166553135.png |
| C17b | tutor blocked from /principal/results | **PASS** | 4166ms | RT-principal-C17b-1796166557706.png |
| C17b | tutor blocked from /principal/finance | **PASS** | 4427ms | RT-principal-C17b-1796166562532.png |
| C17b | student2 blocked from /principal | **PASS** | 4568ms | RT-principal-C17b-1796166567478.png |
| C17b | student2 blocked from /principal/students | **PASS** | 4636ms | RT-principal-C17b-1796166572494.png |
| C17b | student2 blocked from /principal/results | **PASS** | 4931ms | RT-principal-C17b-1796166577828.png |
| C17b | student2 blocked from /principal/finance | **PASS** | 5308ms | RT-principal-C17b-1796166583527.png |
| C17c | hard-delete student | **PASS** | 326ms | RT-principal-C17c-1796166589448.png |
| C17c | hard-delete result | **PASS** | 250ms | RT-principal-C17c-1796166591083.png |
| C17c | hard-delete payment | **PASS** | 255ms | RT-principal-C17c-1796166592002.png |
| C17c | hard-delete certificate | **PASS** | 289ms | RT-principal-C17c-1796166592850.png |
| C18 | General widget order persists | **PASS** | 67858ms | RT-principal-C18-1796166666707.png |
| C18 | Academics widget order persists | **PASS** | 67192ms | RT-principal-C18-1796166734268.png |
| C18 | Approvals widget order persists | **PASS** | 67225ms | RT-principal-C18-1796166801779.png |
| C18 | Reports widget order persists | **PASS** | 67555ms | RT-principal-C18-1796166869575.png |
| C19 | mobile 390px: /principal | **PASS** | 11034ms | RT-principal-C19-1796166889075.png |
| C19 | mobile 390px: /principal/approvals-inbox | **PASS** | 10832ms | RT-principal-C19-1796166900205.png |
| C19 | mobile 390px: /principal/students | **PASS** | 10829ms | RT-principal-C19-1796166911123.png |
| C19 | mobile 390px: /principal/reports | **PASS** | 10686ms | RT-principal-C19-1796166922184.png |

## Failures Detail

### A1 - sidebar vs principal.md
- **Expected**: Sidebar matches principal.md groups and labels with no wrong-portal links
- **Actual**: 6 items. Missing: [Students, Admissions, Instructors, User Management, Academic Programmes, Departments, Courses and Subjects, Classes and Groups, Terms, Academic Calendar, Timetable, Attendance, Examinations, Results and Grading, Certificates, Learning Materials, Discussion Forum, Finance and Fees, Equipment, Storage, Support, Announcements, Messages, Notifications, Profile and Settings]. Extra: [none]. Wrong portal: [none]. Dup URLs: [none]
- **URL**: https://www.mtc.ac.ug/principal?tab=general
- **Page title**: Principal Overview | Musawo Training Center
- **Failure reason**: Sidebar does not match principal.md specification
- **Root cause**: Review sidebar component label map and route definitions
- **Console errors**: none
- **Network errors**: none
- **Evidence**: RT-principal-A1-1796165836187.png

### A2 - nav: Approvals Inbox9
- **Expected**: Approvals Inbox9 opens without error
- **Actual**: Error: page.goto: Timeout 20000ms exceeded.
Call log:
[2m  - navigating to "https://www.mtc.ac.ug/principal/approvals-inbox", waiting until "networkidle"[22m

- **URL**: https://www.mtc.ac.ug/principal/approvals-inbox
- **Page title**: 
- **Failure reason**: page.goto: Timeout 20000ms exceeded.
Call log:
[2m  - navigating to "https://www.mtc.ac.ug/principal/approvals-inbox", waiting until "networkidle"[22m

- **Root cause**: Route may not exist: https://www.mtc.ac.ug/principal/approvals-inbox
- **Console errors**: Error: An error occurred in the Server Components render. The specific message is omitted in production builds to avoid leaking sensitive details. A digest property is included on this error instance which may provide additional details about the nature of the error.
- **Network errors**: none
- **Evidence**: RT-principal-A2-1796165869991.png

### A2 - nav: Audit Logs
- **Expected**: Audit Logs opens without error
- **Actual**: Error: page.goto: Timeout 20000ms exceeded.
Call log:
[2m  - navigating to "https://www.mtc.ac.ug/principal/audit", waiting until "networkidle"[22m

- **URL**: https://www.mtc.ac.ug/principal/audit
- **Page title**: Audit Log - Principal | Musawo Training Center
- **Failure reason**: page.goto: Timeout 20000ms exceeded.
Call log:
[2m  - navigating to "https://www.mtc.ac.ug/principal/audit", waiting until "networkidle"[22m

- **Root cause**: Route may not exist: https://www.mtc.ac.ug/principal/audit
- **Console errors**: none
- **Network errors**: none
- **Evidence**: RT-principal-A2-1796165899671.png

### A3 - approval count consistency
- **Expected**: Badge = widget = inbox; director count is its own query
- **Actual**: Principal badge=0 widget=0 inbox=?; Director badge=N/A
- **URL**: https://www.mtc.ac.ug/principal/approvals-inbox
- **Page title**: 
- **Failure reason**: Counts differ - shared query or stale cache
- **Root cause**: Review approval count API and dashboard widget query
- **Console errors**: Failed to load resource: the server responded with a status of 404 (); Failed to load resource: the server responded with a status of 404 (); Failed to load resource: the server responded with a status of 404 (); Failed to load resource: the server responded with a status of 404 (); Failed to load resource: the server responded with a status of 404 (); Failed to load resource: the server responded with a status of 404 (); Failed to load resource: the server responded with a status of 404 (); Error: An error occurred in the Server Components render. The specific message is omitted in production builds to avoid leaking sensitive details. A digest property is included on this error instance which may provide additional details about the nature of the error.
- **Network errors**: GET https://www.mtc.ac.ug/principal/admissions/cmx0mabpx006aip4hs26zkrpm?_rsc=d2uri - 404; GET https://www.mtc.ac.ug/principal/admissions/cmx0m89wd007893blgxcgi8hk?_rsc=d2uri - 404; GET https://www.mtc.ac.ug/principal/results/cmx0m8cnq007k93blv0l3arvg?_rsc=d2uri - 404; GET https://www.mtc.ac.ug/principal/admissions/cmx0maafx0063ip4hgmz03t8r?_rsc=d2uri - 404; GET https://www.mtc.ac.ug/principal/admissions/cmx0ma956005wip4hjrxhn20c?_rsc=d2uri - 404; GET https://www.mtc.ac.ug/principal/admissions/cmx0ma7sd005pip4hzxu5z9le?_rsc=d2uri - 404; GET https://www.mtc.ac.ug/principal/admissions/cmx0ma6hr005iip4hrm76yzzo?_rsc=d2uri - 404
- **Evidence**: RT-principal-A3-1796166035949.png

### B4a - initials=NS role=Principal
- **Expected**: Initials=NS (first+last only), role label=Principal (title-case)
- **Actual**: initials="" roleLabel=""
- **URL**: https://www.mtc.ac.ug/principal?tab=general
- **Page title**: Principal Overview | Musawo Training Center
- **Failure reason**: initials wrong=true role wrong=true
- **Root cause**: Title (Dr./Nurse) must be excluded from initials; role label must be title-case
- **Console errors**: Failed to load resource: the server responded with a status of 404 (); Failed to load resource: the server responded with a status of 404 (); Failed to load resource: the server responded with a status of 404 (); Failed to load resource: the server responded with a status of 404 (); Failed to load resource: the server responded with a status of 404 (); Failed to load resource: the server responded with a status of 404 (); Failed to load resource: the server responded with a status of 404 ()
- **Network errors**: GET https://www.mtc.ac.ug/principal/admissions/cmx0mabpx006aip4hs26zkrpm?_rsc=d2uri - 404; GET https://www.mtc.ac.ug/principal/admissions/cmx0m89wd007893blgxcgi8hk?_rsc=d2uri - 404; GET https://www.mtc.ac.ug/principal/results/cmx0m8cnq007k93blv0l3arvg?_rsc=d2uri - 404; GET https://www.mtc.ac.ug/principal/admissions/cmx0maafx0063ip4hgmz03t8r?_rsc=d2uri - 404; GET https://www.mtc.ac.ug/principal/admissions/cmx0ma956005wip4hjrxhn20c?_rsc=d2uri - 404; GET https://www.mtc.ac.ug/principal/admissions/cmx0ma7sd005pip4hzxu5z9le?_rsc=d2uri - 404; GET https://www.mtc.ac.ug/principal/admissions/cmx0ma6hr005iip4hrm76yzzo?_rsc=d2uri - 404
- **Evidence**: RT-principal-B4a-1796166100421.png

### B7 - instructors management
- **Expected**: Invite instructor and performance view available
- **Actual**: inviteFound=false, perfView=false
- **URL**: https://www.mtc.ac.ug/principal/instructors
- **Page title**: Instructors - Principal | Musawo Training Center
- **Failure reason**: Invite button not found
- **Root cause**: Check /principal/instructors page
- **Console errors**: none
- **Network errors**: none
- **Evidence**: RT-principal-B7-1796166182758.png

### B10a - attendance page
- **Expected**: Attendance page with filters, table, export
- **Actual**: is404=false, filter=false, table=false, export=true
- **URL**: https://www.mtc.ac.ug/principal/attendance
- **Page title**: Attendance - Principal | Musawo Training Center
- **Failure reason**: No data table
- **Root cause**: N/A
- **Console errors**: none
- **Network errors**: none
- **Evidence**: RT-principal-B10a-1796166283365.png

### B11a - exam create button disabled
- **Expected**: Create Exam submit button enabled after filling title+duration
- **Actual**: Submit button is disabled - additional required fields not filled (course/class assignment needed)
- **URL**: https://www.mtc.ac.ug/principal/examinations/create
- **Page title**: Create Exam - Principal | Musawo Training Center
- **Failure reason**: Create Exam button remains disabled after title+duration filled
- **Root cause**: Check /principal/examinations/create for required field validation - course/class must be selected before submit enables
- **Console errors**: none
- **Network errors**: none
- **Evidence**: RT-principal-B11a-1796166328871.png

### B15a - announcements
- **Expected**: Announcements page with create for all/course/class
- **Actual**: is404=false, createBtn=false
- **URL**: https://www.mtc.ac.ug/principal/announcements
- **Page title**: Announcements - Principal | Musawo Training Center
- **Failure reason**: N/A
- **Root cause**: N/A
- **Console errors**: none
- **Network errors**: none
- **Evidence**: RT-principal-B15a-1796166450931.png

## Blocked Items

- **B4e - password requires current**: Field not found. Password section missing current field
- **B5 - admissions workflow**: TEST_STUDENT_EMAIL not set. Cannot verify email delivery without TEST_STUDENT_EMAIL
- **B9c - timetable session**: Not found. 
- **B10b - class monitor**: liveLinkOnDash=false, observeBtn=false. No live class running or no observer button
- **B12b - student4 cert verify**: hasCert=false, verifyLink=none. No cert for student4
- **B13b - payment proof chain**: No payment proofs in inbox. None seeded or pending

## Slowest Pages (over 1 second)

- 132416ms https://www.mtc.ac.ug/principal/approvals-inbox
- 67858ms https://www.mtc.ac.ug/principal?tab=general
- 67555ms https://www.mtc.ac.ug/principal?tab=reports
- 67225ms https://www.mtc.ac.ug/principal?tab=approvals
- 67192ms https://www.mtc.ac.ug/principal?tab=academics
- 65322ms https://www.mtc.ac.ug/principal/programmes
- 61013ms https://www.mtc.ac.ug/principal?tab=general
- 35555ms https://www.mtc.ac.ug/principal/examinations/create
- 32466ms https://www.mtc.ac.ug/principal/notifications
- 30861ms https://www.mtc.ac.ug/principal/approvals-inbox

## RT- Records Created

- RT-Test Programme 2026 (RT-TP1) - draft submitted

## Sidebar Items vs Destination (from A1)

| Group | Label | URL |
|-------|-------|-----|
| - |  | https://www.mtc.ac.ug/ |
| - | Dashboard | https://www.mtc.ac.ug/principal |
| - | Approvals Inbox9 | https://www.mtc.ac.ug/principal/approvals-inbox |
| - | Approval Tracking | https://www.mtc.ac.ug/principal/approval-tracking |
| - | Reports and Analytics | https://www.mtc.ac.ug/principal/reports |
| - | Audit Logs | https://www.mtc.ac.ug/principal/audit |

## Notes

- All results come from live browser interactions against https://www.mtc.ac.ug
- Video and trace recordings saved in test-results/real/
- Screenshots prefixed RT-principal-
- Do not delete test data until "fix" instruction received
- TEST_STUDENT_EMAIL: NOT SET - email delivery tests BLOCKED
