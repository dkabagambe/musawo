# Mobile Drawer - Testing Checklist (375px iPhone SE)

## Test Device Setup
- **Viewport**: 375x667 (iPhone SE)
- **Browser**: Chrome/Safari mobile view
- **User**: Mirembe Joel (Instructor role)

## Test 1: Profile Footer Layout
### Open drawer and check profile section at bottom

#### Expected Results:
- [ ] Avatar visible (36x36 circle)
- [ ] Name "Mirembe Joel" on first line (white text, 14px, bold)
- [ ] Role "Instructor" on second line below name (semi-transparent white, 12px)
- [ ] Chevron icon on right side
- [ ] No text touching or overlapping "MirembJoelInstructor"
- [ ] Profile sticky at bottom with safe area padding
- [ ] White background menu above profile (if menu is open)

#### CSS Applied:
```css
.portal-mobile-drawer .portal-user-copy {
  display: flex;
  flex-direction: column;  /* Stacks children vertically */
  gap: 2px;
}

.portal-mobile-drawer .portal-user-copy strong {
  display: block;  /* Forces new line */
  width: 100%;
}

.portal-mobile-drawer .portal-user-copy small {
  display: block;  /* Forces new line */
  width: 100%;
}
```

## Test 2: Bottom Navigation Hiding
### Open and close drawer, watch bottom nav behavior

#### Expected Results:
- [ ] When drawer is CLOSED: Bottom nav visible (Home, Classes, Messages, More buttons)
- [ ] When drawer OPENS: Bottom nav smoothly fades out (250ms transition)
- [ ] While drawer is OPEN: Bottom nav invisible and non-clickable
- [ ] When drawer CLOSES: Bottom nav smoothly fades back in (250ms transition)
- [ ] No z-index fighting or flickering

#### CSS Applied:
```css
.portal-bottom-nav {
  z-index: 45;
  transition: opacity 250ms, visibility 250ms;
}

.portal-bottom-nav.drawer-open {
  opacity: 0;
  visibility: hidden;
  pointer-events: none;
}
```

#### JavaScript Applied:
- BottomNav component receives `drawerOpen` prop
- Applies `drawer-open` class when drawer is open

## Test 3: Floating Widget (WhatsApp FAB) Hiding
### Open and close drawer, watch floating widget behavior

#### Expected Results:
- [ ] When drawer is CLOSED: Floating widget visible (bottom right, green WhatsApp button)
- [ ] When drawer OPENS: Floating widget disappears immediately
- [ ] While drawer is OPEN: Floating widget not visible
- [ ] When drawer CLOSES: Floating widget reappears immediately
- [ ] No widget overlapping drawer or overlay

#### CSS Applied:
```css
body.drawer-overlay-open .floating-widget {
  display: none !important;
}
```

#### JavaScript Applied:
- AppShell useEffect adds/removes `drawer-overlay-open` class on body
- Cleanup in both return paths ensures class is removed

## Test 4: Overlay and Drawer Interaction
### Complete drawer open/close flow

#### Expected Results:
- [ ] Click "More" button in bottom nav → drawer slides in from left
- [ ] Overlay appears covering entire viewport (semi-transparent black)
- [ ] Drawer width: 280px (or 85vw if narrower)
- [ ] Drawer height: Full viewport height (100dvh)
- [ ] Click overlay → drawer closes, all elements restore
- [ ] Press Escape key → drawer closes
- [ ] Tab focus trapped within drawer when open

## Test 5: Responsive Layout Integrity
### Check overall layout at 375px

#### Expected Results:
- [ ] No horizontal scrolling
- [ ] All text readable and properly sized
- [ ] Touch targets minimum 44px
- [ ] Safe area insets respected (iOS notch/home indicator)
- [ ] Navigation menu items in drawer scrollable if needed
- [ ] Profile footer always visible at bottom

## Z-Index Stack (from bottom to top)
1. **Page content**: default
2. **Bottom nav**: z-index 45 (hidden via opacity when drawer open)
3. **Floating widget**: default (hidden via display:none when drawer open)
4. **Drawer overlay**: z-index 999
5. **Drawer panel**: z-index 1000

## Debugging Tips

### If profile name/role still inline:
1. Inspect `.portal-user-copy` → should have `flex-direction: column`
2. Inspect `strong` and `small` → both should have `display: block`
3. Check for conflicting CSS overriding these rules
4. Verify media query `@media (max-width: 1023px)` is active

### If bottom nav still visible:
1. Inspect `.portal-bottom-nav` → should have `drawer-open` class when drawer is open
2. Check `opacity` and `visibility` values
3. Verify `drawerOpen` prop is passed to BottomNav component
4. Check React DevTools for prop value

### If floating widget still visible:
1. Inspect `<body>` → should have `drawer-overlay-open` class when drawer is open
2. Check `.floating-widget` element exists
3. Verify CSS rule `body.drawer-overlay-open .floating-widget` is applied
4. Check useEffect cleanup is running on drawer close

## Browser DevTools Quick Checks

### Chrome DevTools (F12)
1. Device toolbar → iPhone SE (375x667)
2. Elements tab → Find `.portal-mobile-drawer`
3. Check computed styles for `.portal-user-copy strong` and `small`
4. Toggle `drawer-open` class on `.portal-bottom-nav` to test
5. Toggle `drawer-overlay-open` class on `body` to test

### Expected Computed Values
```css
/* Profile name */
.portal-mobile-drawer .portal-user-copy strong {
  display: block;        ← Should be "block" not "inline"
  font-size: 14px;
  font-weight: 600;
  color: rgb(255,255,255);
  width: 100%;
}

/* Profile role */
.portal-mobile-drawer .portal-user-copy small {
  display: block;        ← Should be "block" not "inline"
  font-size: 12px;
  color: rgb(255,255,255,0.7);
  width: 100%;
}

/* Bottom nav when drawer open */
.portal-bottom-nav.drawer-open {
  opacity: 0;            ← Should be 0
  visibility: hidden;    ← Should be "hidden"
  pointer-events: none;  ← Should be "none"
}

/* Floating widget when drawer open */
body.drawer-overlay-open .floating-widget {
  display: none;         ← Should be "none"
}
```

## Status
🎯 **ALL FIXES IMPLEMENTED** - Ready for user testing at 375px viewport

## Files Changed
1. `src/app/globals.css` - 3 CSS rule updates
2. `src/components/ui/AppShell.tsx` - 4 code changes
3. `MOBILE_DRAWER_FIXES_COMPLETE.md` - Documentation created
4. `MOBILE_DRAWER_TEST_CHECKLIST.md` - This checklist
