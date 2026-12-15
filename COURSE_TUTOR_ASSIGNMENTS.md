# Course and Tutor Assignments Summary

**Date:** December 15, 2026  
**Status:** Completed

---

## Overview

All courses have been assigned to appropriate tutors. Courses without students are assigned to "Tutor Three" (dummy tutor) to keep them in the database without cluttering active teaching rosters.

---

## ✅ Active Courses (With Students)

### Certificate in Basic Home Care (BHC)
- **Main Tutor:** Angella Namwanje
- **Students Enrolled:** 8
- **Status:** Active - Classes scheduled in timetable
- **Timetable:** Mon-Fri (Dec 16-18, 2026)

### Certificate in Medical Home Care (MHC)
- **Main Tutor:** Nankya Shanita
- **Students Enrolled:** 0
- **Status:** Active - Classes scheduled in timetable
- **Timetable:** Fri-Sun (Dec 20-22, 2026)
- **Note:** No students enrolled yet, but has active classes with multiple tutors

---

## 📦 Inactive Courses (No Students)

All courses below are assigned to **Tutor Three** (dummy tutor) to keep them in the database:

1. **ALS** - Certificate in Advanced Life Support
2. **BCSM** - Basic Certificate in Babysitting, childcare, and Safety management
3. **BLS** - Certificate in Basic Life Support
4. **COPD** - Basic Certificate in Care of Older Persons and Persons with Disability (Geriatric)
5. **FA** - Certificate in First Aid
6. **MHSA** - Certificate in Mental Health Support and Advocacy

---

## 📊 Summary Statistics

```
Total Courses: 8
├── Active (with students): 1 (BHC)
├── Active (no students yet): 1 (MHC - has timetable classes)
└── Inactive (assigned to Tutor Three): 6

Total Students: 9
├── Enrolled in BHC: 8
└── Not enrolled: 1 (Shimran Nanyonga)
```

---

## 👨‍🏫 Tutor Assignments

### Active Teaching Tutors (BHC & MHC):
- **Angella Namwanje** - Main tutor for BHC
- **Nankya Shanita** - Main tutor for MHC, teaches BHC classes
- **Mirembe Joel** - Teaches BHC and MHC classes
- **Mathias Senyondo** - Teaches MHC classes

### Placeholder Tutor:
- **Tutor Three** - Assigned to 6 inactive courses (ALS, BCSM, BLS, COPD, FA, MHSA)

---

## Student Enrollments

### Enrolled in BHC (8 students):
1. Taaka Bridget
2. Kabagambe Dylan
3. Arinda Joan
4. Lucky Prossy
5. Twinomugisha Macklean
6. Nakiwuge Flavia
7. Nakitende Jovia
8. Nakalema Christine

### Not Enrolled (1 student):
- Shimran Nanyonga

---

## Implementation Notes

1. **Empty courses remain in database** - Assigned to Tutor Three so they don't appear in active teaching rosters
2. **MHC is special** - No students enrolled yet, but has active timetable classes with real tutors
3. **BHC is fully active** - All enrolled students are in this course
4. **Future enrollment ready** - Inactive courses can be activated by:
   - Enrolling students
   - Assigning a real tutor (replacing Tutor Three)
   - Creating timetable classes

---

## Scripts Used

- `scripts/assign-empty-courses-to-tutor3.ts` - Assigns empty courses to dummy tutor
- Manual update for MHC - Assigned to Nankya Shanita (most MHC classes)

---

**Last Updated:** December 15, 2026  
**Configuration Status:** ✅ Complete and production-ready

