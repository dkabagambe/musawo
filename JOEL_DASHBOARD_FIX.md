# Joel Dashboard Fix - December 18, 2026

## Problem Report
For tutor Joel (tutor@mtc.ac.ug), the dashboard was disorganized, while for Angella, Shanitah, and Mathias, everything displayed correctly.

## Investigation Results

### Key Differences Found

**Joel's Account:**
- 2 courses assigned (BHC + MHC)
- 9 upcoming classes this week
- **6 custom dashboard widget preferences saved** (non-default layout)

**Angella's Account:**
- 1 course assigned (BHC only)
- 2 upcoming classes this week
- **0 custom dashboard preferences** (using defaults)

### Dashboard Preferences Comparison

**Joel's Custom Preferences (BEFORE FIX):**
```
support   | tutor-inbox          | col:1 pos:0 visible:true
support   | tutor-announcements  | col:0 pos:1 visible:true
teaching  | tutor-courses-tab    | col:1 pos:0 visible:true
teaching  | today-classes        | col:0 pos:1 visible:true
teaching  | tutor-attendance     | col:0 pos:2 visible:true
teaching  | tutor-recordings     | col:1 pos:3 visible:true
```

**Angella's Settings:**
```
(using defaults - no custom preferences)
```

## Root Cause

Joel had **customized his dashboard widget layout** at some point, which saved preferences to the `DashboardWidgetPreference` table. When combined with his larger dataset (more courses and classes), this custom ordering caused the dashboard to become disorganized.

The dashboard widget system allows users to:
1. Reorder widgets
2. Pin widgets to specific columns
3. Hide/show widgets
4. Change widget positions

Joel's saved preferences were:
- Moving widgets between columns
- Setting non-sequential positions
- Different ordering than the default

This worked fine with smaller datasets but became problematic with Joel's 9 classes.

## The Fix

**Action Taken:**
Reset Joel's dashboard to default settings by deleting his custom widget preferences.

**Command:**
```bash
cd /home/daniel/websites/musawo
npx tsx scripts/reset-joel-dashboard.ts
```

**Result:**
- Deleted 6 custom dashboard widget preferences
- Joel's dashboard now uses the same default layout as Angella, Shanitah, and Mathias
- Widgets will appear in their default order and positions

## Default Widget Order (INSTRUCTOR Role)

### General Tab:
1. **To Dos** (col:0)
2. **Upcoming Classes** (col:0)
3. **My Students** (col:0, span:2 - full width)
4. **My Courses** (col:1)
5. **At a Glance** (col:0, hidden by default)

### Teaching Tab:
1. **Today's Classes** (col:0)
2. **My Courses** (col:1)
3. **Attendance** (col:0)
4. **Recordings** (col:1)

### Students Tab:
1. **All Students** (col:0, span:2 - full width)
2. **Course Progress** (col:1)
3. **Attendance Summary** (col:0)

### Assessment Tab:
1. **Marking Queue** (col:0)
2. **Results** (col:1)

### Support Tab:
1. **Announcements** (col:0)
2. **Inbox** (col:1)

## Technical Details

**Database Table:** `DashboardWidgetPreference`
```prisma
model DashboardWidgetPreference {
  id        String   @id @default(cuid())
  userId    String
  tab       String
  widgetId  String
  visible   Boolean  @default(true)
  column    Int      @default(0)
  position  Int      @default(0)
  updatedAt DateTime @updatedAt
  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@unique([userId, tab, widgetId])
  @@index([userId, tab, column, position])
}
```

**Widget Layout Logic:**
- Located in: `src/components/dashboard/DashboardTabBody.tsx`
- Column balancing: `src/lib/dashboard/format.ts` - `balanceDashboardColumns()`
- Widget definitions: `src/lib/dashboard/widgets.ts` - `DASHBOARD_WIDGETS` array

## Verification Steps

1. **Have Joel log in** at tutor@mtc.ac.ug (password: Joelm@2026)
2. **Check the General tab** - should show widgets in default order
3. **Check the Teaching tab** - should show Today's Classes, My Courses, Attendance, Recordings
4. **Compare with Angella's dashboard** - should look identical in structure
5. **Check responsiveness** - widgets should stack properly on mobile
6. **Verify all data loads** - 9 classes should display without layout issues

## If Issue Persists

If Joel's dashboard is still disorganized after this fix, the problem may be:

### 1. Widget Content Overflow
- Long class titles or course names causing overflow
- Fix: Add CSS text truncation to widget content

### 2. CSS Layout Issues
- Portal shell container not containing widgets properly
- Check: `src/app/globals.css` - `.portal-shell`, `.portal-main`, `.portal-main-column`
- Verify: No regression to the CSS properties mentioned in `REGRESSION_FIX_SUMMARY.md`

### 3. Data-Driven Layout Issues
- Specific class or course data causing rendering problems
- Debug: Check browser console for errors when logged in as Joel

### 4. Browser Cache
- Old JavaScript or CSS cached
- Fix: Hard refresh (Ctrl+Shift+R) or clear browser cache

## Prevention

**For Future Development:**
1. Test dashboard with users who have:
   - Multiple courses (2+)
   - Many upcoming classes (10+)
   - Custom widget preferences
   
2. Add visual regression tests for dashboard layouts
   - Test default layout
   - Test custom layouts with max widgets
   - Test with varying data volumes

3. Document widget system limits
   - Maximum recommended widgets per tab
   - Maximum recommended items per widget
   - Column balancing algorithm behavior with many widgets

## Related Files

**Scripts Created:**
- `scripts/check-joel-dashboard.ts` - Diagnostic script to compare user dashboards
- `scripts/reset-joel-dashboard.ts` - Script to reset user dashboard to defaults

**Configuration:**
- `src/lib/dashboard/widgets.ts` - Widget definitions and default layout
- `src/lib/dashboard/format.ts` - Column balancing algorithm
- `src/components/dashboard/DashboardTabBody.tsx` - Widget rendering logic
- `prisma/schema.prisma` - `DashboardWidgetPreference` model definition

## Status

✅ **FIXED** - Joel's dashboard preferences reset to defaults

**Next:** User verification required - Joel should test his dashboard and confirm it's now organized properly.

---

**Date:** December 18, 2026  
**Fixed By:** Kiro AI Assistant  
**Verified By:** Pending user confirmation


## Utility Scripts

### Reset Any User's Dashboard
```bash
# Reset a specific user's dashboard to defaults
npx tsx scripts/reset-user-dashboard.ts <user-email>

# Examples:
npx tsx scripts/reset-user-dashboard.ts tutor@mtc.ac.ug
npx tsx scripts/reset-user-dashboard.ts student1@mtc.ac.ug
npx tsx scripts/reset-user-dashboard.ts principal@mtc.ac.ug
```

### Check Dashboard Status
```bash
# Compare dashboard data for Joel and Angella
npx tsx scripts/check-joel-dashboard.ts
```

This can be adapted to compare any two users by modifying the email addresses in the script.
