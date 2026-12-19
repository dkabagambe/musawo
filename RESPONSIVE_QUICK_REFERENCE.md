# Responsive Design Quick Reference

## Visual Breakpoint Guide

```
┌─────────────────────────────────────────────────────────────────┐
│                     MOBILE (<640px)                              │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │ [≡] Dashboard                                           │   │
│  ├─────────────────────────────────────────────────────────┤   │
│  │                                                         │   │
│  │  ┌───────────────────────────────────────────────┐    │   │
│  │  │ Widget 1 (full width)                         │    │   │
│  │  └───────────────────────────────────────────────┘    │   │
│  │                                                         │   │
│  │  ┌───────────────────────────────────────────────┐    │   │
│  │  │ Widget 2 (full width)                         │    │   │
│  │  └───────────────────────────────────────────────┘    │   │
│  │                                                         │   │
│  │  ┌────────────┐  ┌────────────┐                      │   │
│  │  │ Course 1   │  │ Course 2   │  2 per row           │   │
│  │  └────────────┘  └────────────┘                      │   │
│  │                                                         │   │
│  └─────────────────────────────────────────────────────────┘   │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │ [⌂] [🗓] [📚] [💰] [•••]  Bottom Nav (60px)             │   │
│  └─────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────┘
   • Sidebar: Hidden (drawer)
   • Padding: 20px
   • Grid: 1 column
   • Tables: Scroll horizontally
```

```
┌─────────────────────────────────────────────────────────────────────────┐
│                        TABLET (640px - 1024px)                           │
│  ┌──┬────────────────────────────────────────────────────────────────┐  │
│  │🏠│ [≡] Dashboard                                                  │  │
│  │👤├────────────────────────────────────────────────────────────────┤  │
│  │📚│                                                                 │  │
│  │  │  ┌──────────────────────────────────────────────────────┐    │  │
│  │🗓│  │ Widget 1 (full width)                                │    │  │
│  │  │  └──────────────────────────────────────────────────────┘    │  │
│  │💰│                                                                 │  │
│  │  │  ┌──────────────────────────────────────────────────────┐    │  │
│  │⚙️│  │ Widget 2 (full width)                                │    │  │
│  │  │  └──────────────────────────────────────────────────────┘    │  │
│  │  │                                                                 │  │
│  │  │  ┌──────────────┐  ┌──────────────┐                          │  │
│  │  │  │  Course 1    │  │  Course 2    │  2 per row               │  │
│  │  │  └──────────────┘  └──────────────┘                          │  │
│  │  │                                                                 │  │
│  └──┴────────────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────────────┘
   • Sidebar: 72px icons with tooltips
   • Padding: 20px
   • Grid: 1 column
   • No bottom nav
```

```
┌────────────────────────────────────────────────────────────────────────────────┐
│                      DESKTOP (1024px - 1440px)                                  │
│  ┌────────────┬──────────────────────────────────────────────────────────────┐ │
│  │            │ [≡] Dashboard                                                 │ │
│  │  Musawo    ├──────────────────────────────────────────────────────────────┤ │
│  │  Training  │                                                               │ │
│  │            │  ┌─────────────────────────────┐  ┌──────────────────────┐  │ │
│  │ Dashboard  │  │                             │  │                      │  │ │
│  │ Profile    │  │                             │  │  Upcoming Classes    │  │ │
│  │            │  │   Widget 1 (LEFT 7fr)       │  │  ┌────────┐          │  │ │
│  │ Courses    │  │                             │  │  │Class 1 │          │  │ │
│  │ Classes    │  │  ┌────┐ ┌────┐ ┌────┐     │  │  └────────┘          │  │ │
│  │ Timetable  │  │  │Crs1│ │Crs2│ │Crs3│ 3/row  │                      │  │ │
│  │            │  │  └────┘ └────┘ └────┘     │  │                      │  │ │
│  │ Assessment │  │                             │  │  Widget (RIGHT 5fr)  │  │ │
│  │ Fees       │  │                             │  │                      │  │ │
│  │            │  └─────────────────────────────┘  └──────────────────────┘  │ │
│  │            │                 ↑ 24px gap ↑                                │ │
│  │  [👤]      │                                                               │ │
│  │  Daniel    │                                                               │ │
│  │  Student   │                                                               │ │
│  └────────────┴──────────────────────────────────────────────────────────────┘ │
└────────────────────────────────────────────────────────────────────────────────┘
   • Sidebar: Full 248px
   • Padding: 24px
   • Grid: 7fr (left) | 5fr (right), 24px gap
   • Left column: 3 course cards per row
```

```
┌─────────────────────────────────────────────────────────────────────────────────────────┐
│                        LARGE SCREENS (>1440px)                                           │
│                                                                                           │
│    ┌────────────┬───────────────────────────────────────────────────────────┐           │
│    │            │ [≡] Dashboard                                              │           │
│    │  Musawo    ├───────────────────────────────────────────────────────────┤           │
│    │  Training  │  Content max-width 1440px, centered                       │           │
│    │            │  ┌──────────────────────┐  ┌─────────────────────┐       │           │
│    │ Dashboard  │  │                      │  │                     │       │           │
│    │ Profile    │  │  Widget 1 (7fr)      │  │  Widget 2 (5fr)     │       │           │
│    │ Courses    │  │  ┌────┐ ┌────┐ ┌────┐ │  │                     │       │           │
│    │ Classes    │  │  │Crs1│ │Crs2│ │Crs3││ │  │  Still 3 per row   │       │           │
│    │            │  │  └────┘ └────┘ └────┘│  │  (not 4 or 5)        │       │           │
│    │  [👤]      │  │                      │  │                     │       │           │
│    │  Daniel    │  └──────────────────────┘  └─────────────────────┘       │           │
│    └────────────┴───────────────────────────────────────────────────────────┘           │
│    ↑ 248px     ↑ 32px side padding ↑         ↑ 32px side padding ↑                    │
│                                                                                           │
└─────────────────────────────────────────────────────────────────────────────────────────┘
   • Sidebar: 248px fixed
   • Content: Max 1440px centered
   • Padding: 24px + 32px horizontal
   • Same grid/spacing as desktop
   • Font sizes stay consistent
```

## Breakpoint Summary Table

| Breakpoint | Range | Sidebar | Padding | Grid | Courses/Row | Gap |
|------------|-------|---------|---------|------|-------------|-----|
| **Mobile** | <640px | Hidden (drawer) | 20px | 1 col | 1-2 | 20px |
| **Tablet** | 640-1024px | 72px icons | 20px | 1 col | 2 | 20px |
| **Desktop** | 1024-1440px | 248px full | 24px | 7fr/5fr | 3 (left) | 24px |
| **Large** | >1440px | 248px fixed | 24px+32px | 7fr/5fr | 3 (left) | 24px |

## Sidebar States

### Full (248px) - Desktop & Large
```
┌──────────────────────┐
│  [🏠] [>]            │  Logo + Collapse button
│                      │
│  📊 Overview         │  Group header
│    Dashboard         │  Items expanded
│    My Profile        │
│                      │
│  📚 Learning         │  Group header
│    My Courses        │  Items expanded
│    Materials         │
│    Assignments       │
│                      │
│  [👤] Daniel Kabaga  │  User block
│       Student        │  Role badge
└──────────────────────┘
```

### Collapsed (72px) - Tablet
```
┌────┐
│[🏠]│  Logo only
│    │
│ 📊 │  Icon with tooltip
│ 👤 │  "Dashboard"
│ 📚 │
│ 🗓 │  Icons centered
│ 💰 │  Hover shows tooltip
│ ⚙️ │
│    │
│[👤]│  Avatar only
└────┘
```

### Hidden - Mobile
```
Accessible via:
- Hamburger button [≡]
- Slides in from left
- Overlay dims background
- Shows full sidebar
```

## Component Responsive Rules

### Cards

#### My Courses Cards
```
Mobile:    [Card] [Card]        (2 per row if width allows)
Tablet:    [Card] [Card]        (2 per row)
Desktop:   [Card] [Card] [Card] (3 per row in left column)
Large:     [Card] [Card] [Card] (3 per row, doesn't increase)
```

#### Stat Cards
```
Mobile:    [Stat] [Stat]                 (2 per row)
Tablet:    [Stat] [Stat] [Stat] [Stat]  (4 per row at 440px+)
Desktop:   [Stat] [Stat] [Stat] [Stat]  (4 per row)
Large:     [Stat] [Stat] [Stat] [Stat]  (4 per row)
```

### Tables

#### Mobile
```
┌──────────────────────┐
│ Table Header         │
├──────────────────────┤
│ ← scrollable →       │  Scrolls horizontally
│ [data] [data] [data] │  Inside card container
│ [data] [data] [data] │
└──────────────────────┘
```

#### Tablet & Desktop
```
┌────────────────────────────────────┐
│ Name      | Course    | Status     │  Full width
│ ─────────────────────────────────  │  No horizontal scroll
│ Student 1 | Math 101  | Active     │
│ Student 2 | Eng 201   | Active     │
└────────────────────────────────────┘
```

### Forms

#### Mobile
```
┌──────────────────────┐
│ Label                │
│ [Input full width  ] │  100% width
│                      │
│ Label                │
│ [Select full width▼] │  100% width
│                      │
│ [Submit Button     ] │  Full width
└──────────────────────┘
```

#### Tablet & Desktop
```
┌────────────────────────────┐
│ Label         Label        │
│ [Input 50%  ] [Input 50% ] │  Side by side
│                            │
│ Label                      │
│ [Select 50%             ▼] │  Constrained
│                            │
│ [Submit Button]            │  Auto width
└────────────────────────────┘
```

### Images & Avatars

#### Always Circular
```
✅ Correct:  ●  ●  ●   (object-fit: cover)
❌ Wrong:    ⬭  ⬮  ⬯   (stretched/squished)
```

#### Profile Cards
```
Mobile/Tablet:
┌────────────────────┐
│ ● Student Name     │  Avatar + name on one row
│   student@mtc.ug   │  Email below
└────────────────────┘

Desktop:
┌────────────────────┐
│ ●  Student Name    │  Larger avatar
│    Course: Math    │  More details
│    Status: Active  │  Badge
└────────────────────┘
```

### Text Truncation

```
✅ Correct truncation:
"Dr. Mathias Senyond..."    (with ellipsis)
"Introduction to Compu..."   (clean cut)

❌ Wrong:
"Dr. Mathias SenyondoBBBB"  (overflow)
"Introduction to Computer"  (cut mid-word)
```

## Testing Quick Commands

### Browser DevTools

#### Chrome/Edge
```
1. F12 or Cmd+Option+I
2. Cmd+Shift+M (Toggle device toolbar)
3. Select device or enter custom width
4. Test at: 375, 640, 768, 1024, 1280, 1440, 1920
```

#### Firefox
```
1. F12 or Cmd+Option+I
2. Cmd+Shift+M (Responsive Design Mode)
3. Select device or custom dimensions
```

#### Safari
```
1. Cmd+Option+I
2. Develop > Enter Responsive Design Mode
3. Choose device or custom size
```

### Key Widths to Test
```
375px  → iPhone SE (smallest common phone)
640px  → Tablet boundary (new!)
768px  → iPad portrait
1024px → Desktop boundary
1280px → Standard laptop
1440px → Large desktop boundary
1920px → Full HD monitor
2560px → 2K/QHD monitor
```

## Common Issues & Fixes

### Issue: Sidebar not collapsing on tablet
```
Check: Media query @media (min-width: 640px) and (max-width: 1023px)
Fix: Clear browser cache, hard refresh
```

### Issue: Cards too wide on large screens
```
Check: Content has max-width: 1440px
Fix: Content should be centered with side margins
```

### Issue: Images stretched
```
Check: img, .portal-avatar, .dashboard-profile-avatar
Fix: Should have object-fit: cover and flex-shrink: 0
```

### Issue: Text overflowing cards
```
Check: overflow: hidden; text-overflow: ellipsis; white-space: nowrap
Fix: Apply to .dashboard-list-label, .dashboard-profile-copy strong
```

### Issue: Tables breaking layout
```
Check: Mobile should have overflow-x: auto on table
Fix: Tables should scroll inside card, not stretch viewport
```

## Spacing Reference

### CSS Variables
```css
/* Mobile/Tablet */
--portal-page-padding: 20px
--portal-space-widget: 20px
--portal-space-column: 20px
--portal-space-card: 24px

/* Desktop/Large */
--portal-page-padding: 24px
--portal-space-widget: 24px
--portal-space-column: 24px
--portal-space-card: 24px
```

### Touch Targets
```
Mobile buttons:  44px × 44px minimum
Nav items:       44px minimum height
Form inputs:     ≥44px height
Bottom nav:      60px + safe-area-inset
```

## Browser Support

| Browser | Version | Container Queries | Grid | Notes |
|---------|---------|-------------------|------|-------|
| Chrome | 105+ | ✅ | ✅ | Full support |
| Edge | 105+ | ✅ | ✅ | Full support |
| Firefox | 110+ | ✅ | ✅ | Full support |
| Safari | 16+ | ✅ | ✅ | iOS 16.4+ |

## Performance Tips

1. **Use DevTools Performance tab** to check frame rates
2. **Throttle CPU** (6x slowdown) to test on slower devices
3. **Throttle network** (Fast 3G) to test image loading
4. **Enable paint flashing** to see repaints
5. **Check memory usage** during scrolling

## Accessibility Checks

- [ ] All text ≥14px on mobile, ≥15px on desktop
- [ ] Touch targets ≥44×44px on mobile
- [ ] Focus states visible (2px teal outline)
- [ ] Keyboard navigation works (Tab, Shift+Tab)
- [ ] Screen reader announces navigation changes
- [ ] Contrast ratio ≥4.5:1 for body text
- [ ] Contrast ratio ≥3:1 for large text
- [ ] Reduced motion respected

## Documentation Files

- `RESPONSIVE_DESIGN_IMPLEMENTATION.md` - Full technical specification
- `RESPONSIVE_CHANGES_SUMMARY.md` - Detailed changelog
- `RESPONSIVE_TESTING_CHECKLIST.md` - Comprehensive test guide
- `RESPONSIVE_QUICK_REFERENCE.md` - This file (quick guide)

## Need Help?

1. Check browser console for CSS errors
2. Use DevTools responsive mode
3. Verify viewport width
4. Test with fresh incognito/private window
5. Clear browser cache
6. Check container query support: https://caniuse.com/css-container-queries
