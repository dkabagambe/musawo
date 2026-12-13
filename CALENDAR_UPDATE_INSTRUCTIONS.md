# Calendar Update Instructions

## Official MTC School Program

The calendar should reflect the official **MTC SCHOOL PROGRAM plus timetables.pdf** located in `docs/`.

## Academic Programme: 2026/2027 - November Intake
**Duration**: 30 November 2026 to 14 March 2027

### Schedule:

| Activity | Dates | Duration |
|----------|-------|----------|
| **Orientation Week** | Mon 30 Nov - Sun 6 Dec 2026 | 1 week |
| **Theory Block 1** | Mon 7 Dec - Wed 23 Dec 2026 | 2.5 weeks |
| **Christmas Break** | Thu 24 Dec - Sun 27 Dec 2026 | 4 days |
| **Theory Block 1 (Continued)** | Mon 28 Dec - Thu 31 Dec 2026 | 4 days |
| **Theory Block 1 (Final)** | Mon 4 Jan - Sun 24 Jan 2027 | 4 weeks |
| **Clinical Placement** | Mon 25 Jan - Sun 21 Feb 2027 | 4 weeks |
| **Post-Placement Debriefs & Revision** | Mon 22 Feb - Sat 27 Feb 2027 | 6 days |
| **Exam Briefing** | Sun 28 Feb 2027 | 1 day |
| **End of Semester Examinations** | Mon 1 Mar - Sun 7 Mar 2027 | 1 week |
| **Marking, Results & Closure** | Mon 8 Mar - Sun 14 Mar 2027 | 1 week |

## Orientation Week Details

**Week of November 30 - December 6, 2026**

- **Monday 30/11**: Reporting Day (08:00-17:00)
- **Tuesday 01/12**: School Tour (08:00-13:00)
- **Wednesday 02/12**: ICT Session with Daniel (08:00-17:00)
- **Friday 04/12**: Overview of Courses (14:00-17:00)
  - Why home-based care & Future Opportunities
  - Program Delivery & Teaching Modalities
  - School Rules & Welfare
  - Ethics & Professionalism
  - Communication Channels

## To Update Production Calendar

Run this script on the production database:

```bash
DATABASE_URL="postgresql://neondb_owner:npg_UbN5Edvj1DKP@ep-purple-pond-bc8ow353-pooler.c-16.us-east-1.aws.neon.tech/neondb?sslmode=require" npx tsx scripts/update-calendar-from-official-program.ts
```

This will:
1. Clear all existing calendar events
2. Create 10 new calendar events based on the official MTC School Program
3. Display a summary of created events

## To Update Production Timetable

Run this script on the production database:

```bash
DATABASE_URL="postgresql://neondb_owner:npg_UbN5Edvj1DKP@ep-purple-pond-bc8ow353-pooler.c-16.us-east-1.aws.neon.tech/neondb?sslmode=require" npx tsx scripts/update-timetable-from-official.ts
```

This will:
1. Clear all existing timetable classes
2. Create classes for Theory Block 1 (Dec 7-23, 2026) based on official timetables
3. Basic Home Care: Monday-Friday classes
4. Medical Home Care: Saturday-Sunday classes
5. Display a summary of created classes

## Class Timetables

### Basic Home Care (BHC)
- **Monday-Friday**: Various courses
- Times: 08:00-10:00, 11:00-13:00, 14:00-16:00
- Mix of Physical and Online delivery

### Medical Home Care (MHC)
- **Saturday-Sunday**: Intensive weekend classes
- Times: 08:00-10:00, 11:00-13:00, 14:00-16:00, 16:00-18:00
- Mix of Physical and Online delivery

---

**Source**: `docs/MTC SCHOOL PROGRAM plus timetables.pdf`  
**Updated**: December 14, 2026
