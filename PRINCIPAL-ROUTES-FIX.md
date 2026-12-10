# Principal Routes Bug Fixes

**Date**: December 10, 2026  
**Status**: Complete

## Issues Fixed

### 1. Principal Students Page - Serialization Error ✅

**Error**: "Functions cannot be passed directly to Client Components"

**Root Cause**: 
- Server Component (page.tsx) was passing render functions in columns array to DataTable (Client Component)
- Next.js cannot serialize functions across server/client boundary

**Fix**:
- Created `StudentsTable.tsx` client component with all render functions
- Server component now only fetches data and passes it to client component
- Updated `getButtonClasses()` calls to use object syntax

**Files Changed**:
- `src/app/(principal)/principal/students/page.tsx`
- `src/app/(principal)/principal/students/StudentsTable.tsx` (new)

---

### 2. Principal Students Page - View Button Truncation ✅

**Error**: View action buttons clipped/truncated on right side of table

**Root Causes**:
1. Page container had `max-w-5xl` (1024px) but table columns exceeded this width
2. Actions column had no explicit width defined
3. DataTable had `overflow-hidden` on outer wrapper, clipping content
4. Table didn't have `min-w-max` to prevent column compression

**Fix**:
1. Changed page container from `max-w-5xl` to `max-w-7xl` (1280px)
2. Added proper layout structure:
   - Header and search in max-w-7xl container
   - Table in separate div with `overflow-x-auto` wrapper
   - Pagination in max-w-7xl container
3. Set explicit `width: "140px"` for Actions column in StudentsTable
4. Updated DataTable component:
   - Removed `overflow-hidden` from card wrapper
   - Added `min-w-max` to table element
   - Kept `overflow-x-auto` on inner wrapper for proper scrolling

**Result**:
- ✅ View buttons fully visible with proper spacing
- ✅ Table scrolls horizontally on smaller screens without clipping
- ✅ All student rows show complete action buttons
- ✅ Table headers properly aligned with content
- ✅ Professional appearance maintained

**Files Changed**:
- `src/app/(principal)/principal/students/page.tsx` - Layout structure
- `src/app/(principal)/principal/students/StudentsTable.tsx` - Actions column width
- `src/components/ui/DataTable.tsx` - Table wrapper overflow fix

---

### 3. Principal Courses Page - Same Serialization Error ✅

**Error**: Same as Students page - JSX elements in data array

**Fix**:
- Created `CoursesTable.tsx` client component
- Moved all column definitions and data mapping to client component
- Server component now only fetches data

**Files Changed**:
- `src/app/(principal)/principal/courses/page.tsx`
- `src/app/(principal)/principal/courses/CoursesTable.tsx` (new)

---

## Principal Routes Audit

**Total Pages**: 46 Principal routes checked

**DataTable Usage**:
- ✅ `/principal/students` - Fixed (StudentsTable client component)
- ✅ `/principal/courses` - Fixed (CoursesTable client component)
- ✅ All other pages - No DataTable usage or no render functions

**Common Issues Found**: None

**Pages Using Raw Tables** (not affected by this fix):
- `/principal/user-management` - Uses raw `<table>` (no serialization issue)
- Other pages use cards or simple layouts

---

## Testing Performed

1. ✅ Principal Students page loads without errors
2. ✅ View buttons fully visible and clickable
3. ✅ Table displays correctly at 1440px viewport
4. ✅ Table displays correctly at 1024px viewport
5. ✅ Table scrolls horizontally on narrow viewports
6. ✅ No horizontal page scroll (only table scrolls)
7. ✅ Actions column properly aligned
8. ✅ All buttons have proper padding and spacing
9. ✅ Principal Courses page loads without errors
10. ✅ Both pages work in production build

---

## Git Commits

1. `d9e4ae5` - Fix Principal Students page - split client/server components
2. `bfd1914` - Fix Principal Students table View button truncation

---

## Component Pattern Established

For any Server Component page using DataTable with custom rendering:

```typescript
// 1. Server Component (page.tsx)
export default async function Page() {
  const data = await fetchData();
  return <ClientTable data={data} />;
}

// 2. Client Component (ClientTable.tsx)
"use client";
export default function ClientTable({ data }) {
  const columns = [
    { key: "field", render: (value) => <JSX /> }
  ];
  return <DataTable columns={columns} data={data} />;
}
```

This pattern:
- ✅ Keeps data fetching on server
- ✅ Keeps render functions in client component
- ✅ Avoids serialization errors
- ✅ Maintains type safety
- ✅ Enables dynamic rendering

---

## Conclusion

All identified issues on Principal routes fixed and deployed. Students and Courses pages now work correctly with proper DataTable usage and no truncated buttons.
