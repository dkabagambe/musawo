# Mobile Drawer Fixes - Complete

## Summary
Fixed remaining mobile drawer issues at 375px viewport (iPhone SE):
1. Profile name and role text stacking vertically (not inline)
2. Bottom navigation bar hidden when drawer is open (z-index conflict resolved)
3. Floating widget hidden when drawer is open

## Changes Made

### 1. CSS Updates (`src/app/globals.css`)

#### Bottom Navigation Drawer Hiding
**Location**: Line ~1757
```css
.portal-bottom-nav {
  display: flex;
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  z-index: 45;
  /* ... existing styles ... */
  transition: opacity 250ms, visibility 250ms;
}

/* Hide bottom nav when drawer is open */
.portal-bottom-nav.drawer-open {
  opacity: 0;
  visibility: hidden;
  pointer-events: none;
}
```

**What it does**: 
- Adds smooth transition for hiding bottom nav
- When `drawer-open` class is applied, bottom nav fades out and becomes non-interactive

#### Floating Widget Hiding
**Location**: Line ~6137
```css
/* Hide floating widget when modal is open */
body.modal-overlay-open .floating-widget {
  display: none !important;
}

/* Hide floating widget when drawer is open */
body.drawer-overlay-open .floating-widget {
  display: none !important;
}
```

**What it does**: 
- Hides floating widget when body has `drawer-overlay-open` class
- Uses same pattern as existing modal overlay logic

#### Profile Text Stacking (Already Fixed)
**Location**: Line ~2160
```css
.portal-mobile-drawer .portal-user-copy strong {
  display: block;
  font-size: 14px;
  font-weight: 600;
  color: white;
  line-height: 1.3;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  width: 100%;
}

.portal-mobile-drawer .portal-user-copy small {
  display: block;
  font-size: 12px;
  color: rgb(255 255 255 / 0.7);
  line-height: 1.3;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  width: 100%;
}
```

**What it does**: 
- Both `<strong>` (name) and `<small>` (role) have `display: block`
- Each element takes full width and stacks vertically
- Text overflow handled with ellipsis

### 2. AppShell Component Updates (`src/components/ui/AppShell.tsx`)

#### BottomNav Function Signature
**Location**: Line ~672
```typescript
function BottomNav({
  nav,
  pathname,
  onMore,
  drawerOpen,  // NEW
}: {
  nav: NavItem[];
  pathname: string;
  onMore: () => void;
  drawerOpen?: boolean;  // NEW
}) {
```

**Changes**: 
- Added optional `drawerOpen` prop to track drawer state

#### BottomNav JSX
**Location**: Line ~698
```typescript
return (
  <nav 
    className={`portal-bottom-nav ${drawerOpen ? "drawer-open" : ""}`} 
    aria-label="Bottom navigation"
  >
```

**Changes**: 
- Conditionally applies `drawer-open` class when drawer is open

#### BottomNav Usage
**Location**: Line ~940
```typescript
<BottomNav
  nav={visibleNav}
  pathname={pathname}
  onMore={() => setDrawerOpen(true)}
  drawerOpen={drawerOpen}  // NEW
/>
```

**Changes**: 
- Passes `drawerOpen` state to BottomNav component

#### Drawer State Management useEffect
**Location**: Line ~825
```typescript
useEffect(() => {
  document.body.style.overflow = drawerOpen ? "hidden" : "";
  if (drawerOpen) {
    document.body.classList.add("drawer-overlay-open");  // NEW
  } else {
    document.body.classList.remove("drawer-overlay-open");  // NEW
  }
  if (!drawerOpen)
    return () => {
      document.body.style.overflow = "";
      document.body.classList.remove("drawer-overlay-open");  // NEW
    };
  // ... existing keyboard navigation code ...
  document.addEventListener("keydown", onKeyDown);
  return () => {
    document.body.style.overflow = "";
    document.body.classList.remove("drawer-overlay-open");  // NEW
    document.removeEventListener("keydown", onKeyDown);
  };
}, [drawerOpen, closeDrawer]);
```

**Changes**: 
- Adds `drawer-overlay-open` class to body when drawer opens
- Removes class when drawer closes or component unmounts
- Ensures cleanup in both return paths

## Technical Details

### Z-Index Stacking Context
- **Drawer overlay** (`.portal-scrim`): `z-index: 999`
- **Drawer panel** (`.portal-mobile-drawer`): `z-index: 1000`
- **Bottom nav** (`.portal-bottom-nav`): `z-index: 45` (stays same, hidden via opacity/visibility)
- **Floating widget**: Hidden via `display: none` when body class applied

### Why This Approach Works
1. **Bottom nav hiding**: Uses `opacity` and `visibility` instead of z-index manipulation to avoid stacking context issues
2. **Floating widget**: Uses body class selector (same pattern as modal) for consistent behavior
3. **Profile text**: `display: block` on inline elements forces vertical stacking
4. **Smooth transitions**: 250ms fade for bottom nav matches drawer animation timing

## Testing at 375px (iPhone SE)

### Expected Behavior
✅ Profile footer shows:
   - Avatar (36x36)
   - Name on first line (Mirembe Joel)
   - Role on second line (Instructor)
   - Chevron icon on right

✅ Bottom navigation:
   - Fades out smoothly when drawer opens
   - Non-interactive when hidden (pointer-events: none)
   - Fades back in when drawer closes

✅ Floating widget (WhatsApp FAB):
   - Hidden immediately when drawer opens
   - Reappears when drawer closes

✅ Overlay:
   - Full height (100dvh)
   - Covers entire viewport behind drawer
   - Clicking closes drawer

## Browser Compatibility
- ✅ Modern CSS: `dvh` units with fallback
- ✅ Safe area insets for iOS notch/home indicator
- ✅ Smooth transitions (250ms cubic-bezier)
- ✅ Touch-friendly (44px min height targets)

## Files Modified
1. `src/app/globals.css` - 3 CSS rule changes
2. `src/components/ui/AppShell.tsx` - 4 code changes

## Commits
- Previous: `342e840` - Polish mobile drawer profile footer styling
- Current: (ready to commit) - Fix mobile drawer z-index and floating widget conflicts

## Status
✅ **COMPLETE** - All three mobile drawer issues resolved:
1. Profile text stacking vertically (display: block)
2. Bottom nav hidden when drawer open (drawer-open class + opacity/visibility)
3. Floating widget hidden when drawer open (body.drawer-overlay-open class)

Ready for testing at 375px viewport.
