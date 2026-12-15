# Orientation Week Programme

## November 30 - December 4, 2026

## Schedule

### Monday, November 30, 2026
**Reporting Day**
- **Time:** 08:00am - 05:00pm
- **Activity:** Student reporting and registration
- **In Charge:** Administrator
- **Description:** All new students report and complete registration

---

### Tuesday, December 1, 2026
**School Tour**
- **Time:** 08:00am - 01:00pm
- **Activity:** Campus tour and facilities orientation
- **In Charge:** Administrator
- **Description:** Comprehensive tour of campus facilities and learning spaces

---

### Wednesday, December 2, 2026
**ICT Session**
- **Time:** 08:00am - 05:00pm
- **Activity:** ICT and Digital Tools Training
- **In Charge:** Daniel (Administrator)
- **Description:** 
  - Online learning platform setup
  - Email and communication tools
  - Digital resources access
  - LMS orientation

---

### Friday, December 4, 2026
**Overview of Courses**
- **Time:** 02:00pm - 05:00pm
- **In Charge:** Principal, Directors, and Senior Faculty

**Programme Breakdown:**

1. **Why BHC (Basic Home Care) & Future Opportunities**
   - Presenter: Dr Joel Mirembe
   - Overview of career paths and opportunities

2. **Program Delivery and Teaching Modalities**
   - Presenter: Ms Nankya Shanitah
   - Online and physical teaching methods
   - Student expectations and participation

3. **School Rules and Welfare**
   - Presenter: Administrator
   - Code of conduct
   - Student support services
   - Welfare facilities

4. **Ethics and Professionalism**
   - Presenters: Dr Joel Mirembe & Ms Shanitah
   - Professional standards in basic home care
   - Ethical guidelines
   - Patient confidentiality

5. **Communication Channels and Final Remarks**
   - Presenter: Dr Mathius Senyondo
   - Communication protocols
   - Reporting structures
   - Final orientation remarks about Musawo Training Center

---

## Implementation

This orientation programme has been added to the calendar system using `CalendarEvent` entries.

### To Add to Database:

```bash
npx tsx scripts/add-orientation-week.ts
```

### Where It Appears:

- **Principal Calendar:** `/principal/calendar`
- **Admin Dashboard:** Visible in calendar widgets
- **Reports:** Included in event listings

### Event Type:

All events are marked as `ORIENTATION` type for easy filtering and reporting.

---

## Notes

- Orientation Week runs before Theory Block 1 begins (Dec 7)
- All events are campus-based (not online)
- Attendance is mandatory for new students
- ICT session is full-day to ensure all students are equipped with digital skills
- Friday overview session involves multiple senior faculty members

---

## Status

✅ Script created: `scripts/add-orientation-week.ts`  
✅ Events defined for Nov 30 - Dec 4, 2026  
✅ All key personnel assigned  
✅ Ready to populate calendar
