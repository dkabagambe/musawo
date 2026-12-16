# Admin Live Classes Widget Implementation

## Summary
Implemented live class display functionality for the Admin dashboard to show today's scheduled and live classes, matching the existing Principal functionality.

## Changes Made

### File Modified
- `src/components/dashboard/widget-bodies.tsx`

### Function Updated
- `AdminTodayBody` (lines ~2086-2131)

## Implementation Details

### Before
The widget was just a placeholder showing hardcoded text:
```typescript
async function AdminTodayBody({ fullPageHref }: WidgetBodyProps) {
  return (
    <>
      <ListRow href={routes.admin.timetable()} icon={<Calendar size={16} />}>
        Placeholder: Today's classes
      </ListRow>
      <ViewMoreLink href={fullPageHref ?? routes.admin.timetable()}>View timetable</ViewMoreLink>
    </>
  );
}
```

### After
Now queries the database and displays actual live and scheduled classes:
```typescript
async function AdminTodayBody({ fullPageHref }: WidgetBodyProps) {
  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0);
  const todayEnd = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59);
  
  const classes = await db.liveClass.findMany({
    where: {
      scheduledAt: { gte: todayStart, lte: todayEnd },
      status: { in: ["SCHEDULED", "LIVE"] },
    },
    include: {
      tutor:  { select: { name: true } },
      course: { select: { title: true } },
    },
    orderBy: { scheduledAt: "asc" },
    take: 5,
  });
  
  const href = fullPageHref ?? routes.admin.timetable();
  if (!classes.length) {
    return <p className="dashboard-widget-empty">No classes scheduled today</p>;
  }
  
  return (
    <>
      {classes.map((cls) => {
        const isLive = cls.status === "LIVE";
        const displayText = isLive 
          ? `🔴 ${cls.course?.title ?? "Untitled"} - ${cls.tutor?.name ?? "No instructor"}`
          : `${cls.course?.title ?? "Untitled"} - ${cls.tutor?.name ?? "No instructor"}`;
        
        return (
          <ListRow
            key={cls.id}
            href={href}
            icon={<Calendar size={16} />}
            date={fmtTime(cls.scheduledAt)}
          >
            {displayText}
          </ListRow>
        );
      })}
      <ViewMoreLink href={href}>View timetable</ViewMoreLink>
    </>
  );
}
```

## Features

1. **Database Query**: Queries the `liveClass` table for today's classes
2. **Status Filter**: Shows only `SCHEDULED` or `LIVE` classes
3. **Live Indicator**: Classes currently live are prefixed with a 🔴 red dot emoji
4. **Time Display**: Shows the scheduled time for each class
5. **Course & Instructor**: Displays course title and instructor name
6. **Limit**: Shows up to 5 classes, ordered by scheduled time
7. **Empty State**: Shows "No classes scheduled today" when there are no classes
8. **Link**: All items link to the admin timetable page

## Widget Location
- **Dashboard Tab**: General (admin dashboard)
- **Widget Title**: "Today"
- **Position**: Column 0 (left column)

## Database Schema Used
```prisma
model LiveClass {
  id          String
  scheduledAt DateTime
  status      LiveClassStatus  // SCHEDULED | LIVE | COMPLETED | CANCELLED
  course      Course
  tutor       User
  ...
}
```

## Comparison with Principal Widget
The implementation matches the Principal's `PrincipalLiveClassesBody` widget with one enhancement:
- **Principal**: Shows all classes the same way
- **Admin**: Adds 🔴 emoji prefix for live classes to make them stand out visually

## Testing Recommendations
1. Test with no classes scheduled today
2. Test with only scheduled classes
3. Test with one or more LIVE classes
4. Test with more than 5 classes (should show only the first 5)
5. Verify the time display uses correct timezone (Africa/Kampala)
6. Verify clicking the items navigates to admin timetable

## Date: 
December 16, 2026
