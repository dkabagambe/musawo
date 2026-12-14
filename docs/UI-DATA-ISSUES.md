# UI & Data Issues

This document tracks presentation and data inconsistencies found during the styling pass that require attention but should not be automatically fixed by styling updates.

## Data Quality Issues

### Instructor Naming Conflicts

**Issue**: Some instructors have names that conflict with administrative roles.

**Examples**:
- `mathias.tutor@` - Instructor account named similar to Director
- `shanitah.tutor@` - Instructor account named similar to Principal
- "Tutor Three" - Generic placeholder name

**Impact**: May cause confusion when viewing instructor lists or course assignments.

**Recommendation**: Rename these accounts to use real or more realistic names (e.g., "John Doe", "Jane Smith").

---

### Class Statistics Contradiction

**Issue**: Some instructors show contradictory class statistics.

**Example**: "17 classes total, no classes held yet"

**Root Cause**: Likely a discrepancy between:
- `liveClass` table showing scheduled classes (count = 17)
- `lastActiveDates` query showing no classes with status "LIVE" or "COMPLETED"

**Impact**: Confusing display that undermines trust in the data.

**Recommendation**: 
1. Verify the query logic in `/director/instructors/page.tsx`
2. Ensure "classes total" only counts classes that have been held or are in progress
3. Consider showing "17 classes scheduled" vs "0 classes held" if the distinction matters

---

## To Be Investigated

- Verify that all date fields are properly displaying in "8 Dec 2026" format (not numeric day/month)
- Check for any text under 13px in final rendered pages
- Confirm no horizontal scroll on any Director pages at 1440px and 390px viewports
- Ensure all interactive elements have accessible names

---

**Last Updated**: [Current date will be filled by agent]
**Updated By**: Styling pass for Director pages
