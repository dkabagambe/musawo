# Run This on Production to Fix Issues

## 1. Fix Intake Display - All Programmes Show "Open: November 2026"

### Issue
All courses need to show "Open: November 2026" uniformly on the programmes page.

### Solution
The code has been updated and deployed, but the production database needs the November 2026 intakes created for all courses.

### Steps to Fix Production

#### Option 1: Run via SSH (if you have server access)

```bash
# SSH into production server
cd /path/to/musawo

# Run the intake creation script
npx tsx scripts/create-november-2026-intakes.ts
```

#### Option 2: Run via Vercel/Render Console

If your app is on Vercel or Render:

1. Go to your deployment dashboard
2. Open the console/shell
3. Run:
```bash
npx tsx scripts/create-november-2026-intakes.ts
```

### Verify After Running

After running the script, check:
1. Go to https://www.mtc.ac.ug/admin/programmes
2. All courses should now show "Open: November 2026"
3. Display should be uniform across all programmes

---

## 2. Fix Timetable - Show Classes on Admin Panel

### Issue
Admin timetable is empty because all classes are in the past (created Dec 12, now it's Dec 13+).

### Solution
Reschedule all classes to start from next week so they appear in the timetable.

### Steps to Fix Production

```bash
# SSH or console into production
npx tsx scripts/reschedule-classes-to-next-week.ts
```

This will:
- Move all 16 classes forward to start from next Monday
- Preserve the weekly schedule (Mon-Sun pattern)
- Make them visible in the admin timetable at https://www.mtc.ac.ug/admin/timetable

### Verify After Running

1. Go to https://www.mtc.ac.ug/admin/timetable
2. You should see all 16 classes organized by week:
   - **Monday**: 3 BHC classes (08:00, 11:00, 14:00)
   - **Tuesday**: 2 BHC classes (08:00, 11:00)
   - **Wednesday**: 1 BHC class (08:00)
   - **Thursday**: 1 BHC class (14:00)
   - **Friday**: 1 BHC class (14:00)
   - **Saturday**: 4 MHC classes (08:00, 11:00, 14:00, 16:00)
   - **Sunday**: 4 MHC classes (08:00, 11:00, 14:00, 16:00)

---

## Rollback (if needed)

### For Intakes
If something goes wrong with intakes:

```sql
DELETE FROM "Intake" WHERE label IN ('November 2026', 'March 2027', 'August 2027');
```

### For Timetable
Classes can be manually edited via the admin panel at:
https://www.mtc.ac.ug/admin/timetable

---

**Created:** December 13, 2026  
**Updated:** December 13, 2026  
**Scripts:** 
- scripts/create-november-2026-intakes.ts
- scripts/reschedule-classes-to-next-week.ts
