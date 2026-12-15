# Timetable Fix - HBC to BHC Correction

## Date: December 15, 2026

## Changes Made

### 1. Course Code Correction
- **Changed:** All `HBC` codes → `BHC` (Basic Home Care)
- **Reason:** Original course code is BHC, not HBC

### 2. This Week Schedule (Mon-Fri)

#### Monday
| Time | Course | Tutor | Venue |
|------|--------|-------|-------|
| 08:00-10:00 | Basics of Home-Based Care (BHC 103) | Ms Angella | Physical |
| 11:00-13:00 | First Aid and Emergency Care (BHC 104) | Ms Angella | Physical |
| 14:00-16:00 | Basic Human Body Structure and Function (BHC 102) | Dr Joel Mirembe | Online |

#### Tuesday
| Time | Course | Tutor | Venue |
|------|--------|-------|-------|
| 08:00-10:00 | Nutrition, Feeding and Hydration Support (BHC 105) | Ms Angella | Physical |
| 11:00-13:00 | Practical Home-Based Care Skills (BHC 108) | Ms Angella | Physical |
| 14:00-16:00 | Personal, Family and Community Health (BHC 107) | Ms Shanitah | Online |

#### Wednesday
| Time | Course | Tutor | Venue |
|------|--------|-------|-------|
| 08:00-10:00 | Care of Older Persons, Chronic Illness (BHC 106) | Ms Angella | Physical |
| 14:00-16:00 | Introduction to Home-Based Care (BHC 101) | Ms Shanitah | Online |

#### Thursday
- Assignments only

#### Friday
- Assignments only

---

### 3. Next Week Schedule (Fri-Sun)

#### Friday (Afternoon)
| Time | Course | Tutor | Venue |
|------|--------|-------|-------|
| 14:00-16:00 | Medication Safety, Basic Life Support (BHC 207) | New Tutor (Ms Shanitah) | Online |
| 16:00-18:00 | Family Teaching, Supervision (BHC 208) | Ms Shanitah | Online |

#### Saturday
| Time | Course | Tutor | Venue |
|------|--------|-------|-------|
| 08:00-10:00 | Home-Based Care Practice (BHC 201) | Ms Shanitah | Physical |
| 11:00-13:00 | Introduction to Home-Based Care (BHC 101) | Ms Shanitah | Physical |
| 14:00-16:00 | Care of Older Persons, Dementia (BHC 202) | Dr Joel Mirembe | Physical |

#### Sunday
| Time | Course | Tutor | Venue |
|------|--------|-------|-------|
| 08:00-10:00 | Stroke, Immobility and Rehabilitation (BHC 203) | Dr Mathius | Physical |
| 11:00-13:00 | Chronic Disease Management (BHC 204) | Dr Mathius | Physical |
| 14:00-16:00 | Palliative and End-of-Life Care (BHC 206) | Ms Shanitah | Physical |

---

## Tutor Assignments

### Ms Angella Namwanje (`tutor1@mtc.ac.ug`)
- BHC 103, 104, 105, 106, 108
- Monday-Wednesday (Physical classes)

### Ms Nankya Shanita (`shanitah.tutor@mtc.ac.ug`)
- BHC 101, 107, 201, 206, 207, 208
- Mixed Physical/Online

### Dr Joel Mirembe (`tutor@mtc.ac.ug`)
- BHC 102, 202
- Online and Physical

### Dr Mathius Senyondo (`mathias.tutor@mtc.ac.ug`)
- BHC 203, 204
- Physical

---

## How to Apply

Run the update script:
```bash
npx tsx scripts/update-timetable-from-official.ts
```

This will:
1. Clear existing timetable
2. Create classes for Dec 7-23, 2026
3. Use correct BHC course codes
4. Assign proper tutors to each class

---

## Status

✅ Script updated with correct course codes  
✅ Tutor assignments corrected  
✅ Schedule matches official timetable  
✅ Changes committed to GitHub

**Next Step:** Run the script to populate the database
