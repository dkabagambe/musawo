# Theme Persistence Fix - December 8, 2026

## Problem
The theme preference was being stored only in browser localStorage (`mtc-theme` key), which meant:
1. ❌ All users on the same browser shared the same theme
2. ❌ Theme didn't follow users across different devices
3. ❌ Theme was lost on logout/login
4. ❌ **Public pages were showing dark theme when users had dark mode enabled**

## Root Cause
1. Several role layouts were missing the `ThemeSync` component that synchronizes the user's database-stored theme preference with the client-side theme system.
2. Public pages were affected by the `mtc-theme` localStorage value set by authenticated users, causing public marketing pages to render in dark mode.

## Solution

### Part 1: Per-User Theme Persistence (Authenticated Pages)
Added proper theme persistence to all role layouts by:

1. **Importing ThemeSync component**
   - Added `import { ThemeSync } from "@/components/ui/ThemeSync"`

2. **Fetching user's theme preference from database**
   - Updated database query to include `themePreference` field
   - Example: `select: { avatarUrl: true, themePreference: true }`

3. **Rendering ThemeSync inside the layout**
   - Added `<ThemeSync initialTheme={dbUser?.themePreference ?? "system"} />`
   - Placed inside AppShell/ITAdminShell component

### Part 2: Force Light Theme on Public Pages
Created a solution to ensure public pages always render in light mode:

1. **Created PublicThemeForcer component** (`src/components/ui/PublicThemeForcer.tsx`)
   - Client component that runs on mount
   - Removes the `dark` class from `<html>` element
   - Sets `colorScheme` to `'light'`
   - Uses `MutationObserver` to prevent dark theme from being re-applied

2. **Added to public layout** (`src/app/(public)/layout.tsx`)
   - Renders `<PublicThemeForcer />` at the top of the layout
   - Ensures all public pages (admissions, courses, homepage, etc.) always show light theme

## Files Modified

### Part 1: Authenticated Layouts

#### 1. System Layout (`src/app/(system)/system/layout.tsx`)
- ✅ Added missing `AuthenticatedThemeProvider` import (was causing build error)
- ✅ Added `ThemeSync` import
- ✅ Fetches `themePreference` from database
- ✅ Renders `<ThemeSync>` component

#### 2. Admin Layout (`src/app/(admin)/admin/layout.tsx`)
- ✅ Added `ThemeSync` import
- ✅ Fetches `themePreference` from database
- ✅ Renders `<ThemeSync>` component

#### 3. Director Layout (`src/app/(director)/director/layout.tsx`)
- ✅ Added `ThemeSync` import
- ✅ Fetches `themePreference` from database
- ✅ Renders `<ThemeSync>` component

#### 4. Principal Layout (`src/app/(principal)/principal/layout.tsx`)
- ✅ Added `ThemeSync` import
- ✅ Fetches `themePreference` from database
- ✅ Renders `<ThemeSync>` component

#### 5. Tutor Layout (`src/app/(tutor)/tutor/layout.tsx`)
- ✅ Added `ThemeSync` import
- ✅ Fetches `themePreference` from database
- ✅ Renders `<ThemeSync>` component

#### 6. Dashboard Layout (`src/app/(dashboard)/dashboard/layout.tsx`)
- ✅ Already had correct implementation (used as reference pattern)

### Part 2: Public Pages

#### 7. Public Layout (`src/app/(public)/layout.tsx`)
- ✅ Added `PublicThemeForcer` import and component
- ✅ Forces light theme on all public pages

#### 8. PublicThemeForcer Component (`src/components/ui/PublicThemeForcer.tsx`)
- ✅ Created new client component
- ✅ Removes dark class on mount
- ✅ Monitors and prevents dark class from being re-added

## How It Works

### Authenticated Pages (Before - Incorrect)
```tsx
// Only localStorage was used
<AuthenticatedThemeProvider>
  <AppShell ...>
    {children}
  </AppShell>
</AuthenticatedThemeProvider>
```

### Authenticated Pages (After - Correct)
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

### Public Pages (After - Correct)
```tsx
export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <LazyMotion features={domAnimation} strict>
      <PublicThemeForcer />
      <div className="public-site min-h-screen flex flex-col">
        <PublicHeader />
        <main>
          {children}
        </main>
        <PublicFooter />
      </div>
    </LazyMotion>
  );
}
```

## Result
✅ Each authenticated user's theme preference is now:
- Stored in the database (`User.themePreference`)
- Applied on mount via `ThemeSync` component
- Persistent across devices
- Persistent across logout/login
- Isolated per user (not shared in localStorage)

✅ Public pages now:
- **Always render in light mode**
- Not affected by authenticated user's theme preference
- Provide consistent branding experience
- Work correctly even when user has dark mode in their dashboard

## Technical Details

### ThemeSync Component
Located at: `src/components/ui/ThemeSync.tsx`
- Runs once on layout mount
- Calls `setTheme()` from `next-themes`
- Overrides localStorage with database value
- Database becomes source of truth

### PublicThemeForcer Component
Located at: `src/components/ui/PublicThemeForcer.tsx`
- Client component with `useEffect` hook
- Removes `dark` class from `document.documentElement`
- Sets `colorScheme` style to `'light'`
- Uses `MutationObserver` to watch for and prevent dark class re-addition
- Returns `null` (render-less component)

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

## Commits
```
commit e019148
Fix theme persistence: Add ThemeSync to all role layouts

commit 9571d9f
Force light theme on public pages
```

## Status
✅ **COMPLETE** - All role layouts now have proper theme persistence
✅ **COMPLETE** - Public pages always show light theme
✅ **PUSHED** - All changes pushed to GitHub main branch

## Testing Checklist
- [ ] Log in as a student and set dark theme in profile
- [ ] Verify dark theme persists across page navigation
- [ ] Log out and visit public pages (admissions, courses, etc.)
- [ ] Verify public pages show light theme
- [ ] Log in as different user (or different browser)
- [ ] Verify each user has independent theme preference
- [ ] Test on Admin, Director, Principal, Tutor, and IT Admin dashboards
- [ ] Verify theme follows user across devices (different browser/computer)
