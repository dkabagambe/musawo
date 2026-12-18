# Principal Dashboard Duplicate Tabs Fix

**Date:** December 18, 2026  
**Issue:** Duplicate tab navigation on principal dashboard  
**Status:** ✅ FIXED

---

## Problem

The Principal dashboard was showing duplicate tabs:
- **First set:** Rendered by AppShell (in layout.tsx)
- **Second set:** Rendered by the page component (in page.tsx)

This caused the tabs "General, Academics, Approvals, Reports" to appear twice on the page.

## Root Cause

The principal dashboard page (`src/app/(principal)/principal/page.tsx`) was manually rendering tab navigation:

```tsx
{/* Tab Navigation */}
<div className="max-w-7xl mx-auto px-8 mb-6">
  <div className="flex gap-2 flex-wrap border-b border-gray-200 dark:border-gray-800">
    {[
      { value: "general", label: "General" },
      { value: "academics", label: "Academics" },
      { value: "approvals", label: "Approvals" },
      { value: "reports", label: "Reports" },
    ].map((tabOption) => (
      <a key={tabOption.value} href={`/principal?tab=${tabOption.value}`} ...>
        {tabOption.label}
      </a>
    ))}
  </div>
</div>
```

However, the layout file (`src/app/(principal)/principal/layout.tsx`) was **already** passing tabs to AppShell:

```tsx
const TABS = ["general", "academics", "approvals", "reports"] as const;

<AppShell
  ...
  tabs={[...TABS]}
>
```

This caused both components to render the same tabs, resulting in duplication.

## The Fix

**Removed the duplicate tab navigation** from `page.tsx`, keeping only the AppShell tabs from `layout.tsx`.

### Before:
```tsx
return (
  <>
    <PageHeader ... />
    
    {/* Tab Navigation - DUPLICATE */}
    <div className="max-w-7xl mx-auto px-8 mb-6">
      <div className="flex gap-2 ...">
        {/* Tab links */}
      </div>
    </div>

    <DashboardTabBody ... />
  </>
);
```

### After:
```tsx
return (
  <>
    <PageHeader ... />

    <DashboardTabBody ... />
  </>
);
```

The tabs now render **only once** through the AppShell component.

## Verification

Checked other role dashboards to ensure they don't have the same issue:

- ✅ **Director** (`src/app/(director)/director/page.tsx`) - No duplicate tabs
- ✅ **Admin** (`src/app/(admin)/admin/page.tsx`) - No duplicate tabs
- ✅ **Tutor** (`src/app/(tutor)/tutor/page.tsx`) - No duplicate tabs
- ✅ **Student** (`src/app/(dashboard)/dashboard/page.tsx`) - No duplicate tabs

**Only the Principal dashboard** had this duplication issue.

## Pattern Established

The correct pattern for role dashboard pages with tabs:

1. **Layout file** defines tabs and passes them to AppShell:
   ```tsx
   const TABS = ["tab1", "tab2", ...] as const;
   <AppShell tabs={[...TABS]}>
   ```

2. **Page file** renders only the content, no tab navigation:
   ```tsx
   return (
     <>
       <PageHeader ... />
       <DashboardTabBody tab={tab} ... />
     </>
   );
   ```

3. **AppShell** handles rendering the tabs based on the `tabs` prop

## Files Changed

- `src/app/(principal)/principal/page.tsx` - Removed duplicate tab navigation (24 lines deleted)

## Testing

To verify the fix:
1. Log in as a Principal user (principal@mtc.ac.ug)
2. Go to `/principal` dashboard
3. Verify tabs appear **only once** at the top of the page
4. Click through tabs (General, Academics, Approvals, Reports)
5. Verify each tab loads correctly without duplicate tab bars

## Related Issues

This fix is separate from:
- Joel's dashboard layout issue (custom widget preferences)
- CSS layout regression bugs (shell overflow issues)

This was a simple duplicate rendering issue specific to the Principal role.

---

**Commit:** 194bf7c  
**Branch:** main  
**Status:** Pushed to remote
