# Run This on Production to Fix Issues

## 1. Fix Intake Display - All Programmes Show "Open: November 2026"

### Issue
All courses need to show "Open: November 2026" uniformly on the programmes page, and the intake must be marked as OPEN for student applications.

### Solution
Run the script to ensure all courses have November 2026 intakes that are marked as open.

### Steps to Fix Production

#### Using the production database:

```bash
# Set the production DATABASE_URL and run the fix script
DATABASE_URL="postgresql://neondb_owner:npg_UbN5Edvj1DKP@ep-purple-pond-bc8ow353-pooler.c-16.us-east-1.aws.neon.tech/neondb?sslmode=require&connection_limit=5&pool_timeout=10&connect_timeout=10" npx tsx scripts/ensure-november-intakes-open.ts
```

This script will:
- Check all courses for November 2026 intakes
- Create the intake if it doesn't exist
- Reopen the intake if it was closed
- Report which courses were updated

### Alternative: Create Multiple Intakes

If you need to create November 2026, March 2027, and August 2027 intakes:

```bash
DATABASE_URL="postgresql://neondb_owner:npg_UbN5Edvj1DKP@ep-purple-pond-bc8ow353-pooler.c-16.us-east-1.aws.neon.tech/neondb?sslmode=require&connection_limit=5&pool_timeout=10&connect_timeout=10" npx tsx scripts/create-november-2026-intakes.ts
```

### Verify After Running

After running the script, check:
1. Go to https://www.mtc.ac.ug/principal/programmes
2. All courses should now show "Open: November 2026"
3. The green calendar icon and text should display uniformly across all programmes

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
