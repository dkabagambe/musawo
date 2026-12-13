# Run This on Production to Fix Intake Display

## Issue
All courses need to show "Open: November 2026" uniformly on the programmes page.

## Solution
The code has been updated and deployed, but the production database needs the November 2026 intakes created for all courses.

## Steps to Fix Production

### Option 1: Run via SSH (if you have server access)

```bash
# SSH into production server
cd /path/to/musawo

# Run the intake creation script
npx tsx scripts/create-november-2026-intakes.ts
```

### Option 2: Run via Vercel/Render Console

If your app is on Vercel or Render:

1. Go to your deployment dashboard
2. Open the console/shell
3. Run:
```bash
npx tsx scripts/create-november-2026-intakes.ts
```

### Option 3: Manual Database Update (SQL)

If you have direct database access, you can run this SQL to create the intakes:

```sql
-- Get course IDs first
SELECT id, title, "courseCode" FROM "Course";

-- Then for each course, create the November 2026 intake
-- Replace 'COURSE_ID_HERE' with actual course IDs
INSERT INTO "Intake" (id, "courseId", label, "startDate", "endDate", "isOpen", seats, "createdAt", "updatedAt")
VALUES 
  (gen_random_uuid(), 'COURSE_ID_HERE', 'November 2026', '2026-11-01', '2027-02-28', true, 30, NOW(), NOW());
```

## Verify After Running

After running the script, check:
1. Go to https://www.mtc.ac.ug/admin/programmes
2. All courses should now show "Open: November 2026"
3. Display should be uniform across all programmes

## What This Script Does

The script:
- Finds all courses in the database
- Creates November 2026, March 2027, and August 2027 intakes for each course
- Skips intakes that already exist
- Marks all intakes as open (isOpen: true)
- Sets 30 seats per intake

## Rollback (if needed)

If something goes wrong, you can delete the created intakes:

```sql
DELETE FROM "Intake" WHERE label IN ('November 2026', 'March 2027', 'August 2027');
```

---

**Created:** December 13, 2026  
**Script:** scripts/create-november-2026-intakes.ts
