# Theme Persistence Fix - December 8, 2026

## Problem
The theme preference was being stored only in browser localStorage (`mtc-theme` key), which meant:
1. ❌ All users on the same browser shared the same theme
2. ❌ Theme didn't follow users across different devices
3. ❌ Theme was lost on logout/login

## Root Cause
Several role layouts were missing the `ThemeSync` component that synchronizes the user's database-stored theme preference with the client-side theme system.

## Solution
Added proper theme persistence to all role layouts by:

1. **Importing ThemeSync component**
   - Added `import { ThemeSync } from "@/components/ui/ThemeSync"`

2. **Fetching user's theme preference from database**
   - Updated database query to include `themePreference` field
   - Example: `select: { avatarUrl: true, themePreference: true }`

3. **Rendering ThemeSync inside the layout**
   - Added `<ThemeSync initialTheme={dbUser?.themePreference ?? "system"} />`
   - Placed inside AppShell/ITAdminShell component

## Files Modified

### 1. System Layout (`src/app/(system)/system/layout.tsx`)
- ✅ Added missing `AuthenticatedThemeProvider` import (was causing build error)
- ✅ Added `ThemeSync` import
- ✅ Fetches `themePreference` from database
- ✅ Renders `<ThemeSync>` component

### 2. Admin Layout (`src/app/(admin)/admin/layout.tsx`)
- ✅ Added `ThemeSync` import
- ✅ Fetches `themePreference` from database
- ✅ Renders `<ThemeSync>` component

### 3. Director Layout (`src/app/(director)/director/layout.tsx`)
- ✅ Added `ThemeSync` import
- ✅ Fetches `themePreference` from database
- ✅ Renders `<ThemeSync>` component

### 4. Principal Layout (`src/app/(principal)/principal/layout.tsx`)
- ✅ Added `ThemeSync` import
- ✅ Fetches `themePreference` from database
- ✅ Renders `<ThemeSync>` component

### 5. Tutor Layout (`src/app/(tutor)/tutor/layout.tsx`)
- ✅ Added `ThemeSync` import
- ✅ Fetches `themePreference` from database
- ✅ Renders `<ThemeSync>` component

### 6. Dashboard Layout (`src/app/(dashboard)/dashboard/layout.tsx`)
- ✅ Already had correct implementation (used as reference pattern)

## How It Works

### Before (Incorrect)
```tsx
// Only localStorage was used
<AuthenticatedThemeProvider>
  <AppShell ...>
    {children}
  </AppShell>
</AuthenticatedThemeProvider>
```

### After (Correct)
```tsx
// Database is source of truth
const dbUser = await db.user.findUnique({
  where: { id: session.user.id },
  select: { avatarUrl: true, themePreference: true },
});

return (
  <AuthenticatedThemeProvider>
    <AppShell ...>
      <ThemeSync initialTheme={dbUser?.themePreference ?? "system"} />
      {children}
    </AppShell>
  </AuthenticatedThemeProvider>
);
```

## Result
✅ Each user's theme preference is now:
- Stored in the database (`User.themePreference`)
- Applied on mount via `ThemeSync` component
- Persistent across devices
- Persistent across logout/login
- Isolated per user (not shared in localStorage)

## Technical Details

### ThemeSync Component
Located at: `src/components/ui/ThemeSync.tsx`
- Runs once on layout mount
- Calls `setTheme()` from `next-themes`
- Overrides localStorage with database value
- Database becomes source of truth

### Theme Options
- `"light"` - Light mode
- `"dark"` - Dark mode
- `"system"` - Follow OS preference (default)

### Theme Update Flow
1. User changes theme in profile settings
2. `ProfileForm` saves to database via `/api/profile`
3. `ProfileForm` calls `setTheme()` for immediate visual update
4. On next page load, `ThemeSync` applies database value
5. Theme persists across sessions and devices

## Commit
```
commit e019148
Fix theme persistence: Add ThemeSync to all role layouts
```

## Status
✅ **COMPLETE** - All role layouts now have proper theme persistence
✅ **PUSHED** - Changes pushed to GitHub main branch
