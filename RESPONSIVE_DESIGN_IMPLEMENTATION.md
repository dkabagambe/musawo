# Responsive Design Implementation

## Overview
This document describes the comprehensive responsive design system implemented across all breakpoints with clean, consistent patterns.

## Breakpoint Strategy

### Mobile (<640px)
- **Sidebar**: Hidden, accessible via drawer
- **Bottom Navigation**: Visible (60px + safe-area-inset)
- **Main Padding**: 20px
- **Grid**: 1 column
- **My Courses**: 2 cards per row (on larger mobiles)
- **Tables**: Scroll horizontally inside cards
- **Forms/Inputs**: Full width

### Tablet (640px to 1024px)
- **Sidebar**: Collapsed to 72px icons only with tooltips
- **Bottom Navigation**: Hidden
- **Main Padding**: 20px
- **Grid**: 1 column
- **My Courses**: 2 cards per row
- **Upcoming Classes**: 2 cards per row if space allows
- **Pattern**: Clean, consistent icon-only navigation

### Desktop (1024px to 1440px)
- **Sidebar**: Full 248px visible
- **Main Padding**: 24px
- **Grid**: 2 columns (7fr left, 5fr right, gap 24px)
- **My Courses**: 3 cards per row inside left column
- **Right Column**: 1-2 card layout
- **Optimal**: Professional layout for most desktop users

### Bigger Screens (>1440px)
- **Sidebar**: 248px fixed
- **Content**: Max-width 1440px centered
- **Main Padding**: 24px + 32px horizontal padding
- **Grid**: Same as desktop (7fr/5fr, gap 24px)
- **Font Sizes**: Consistent, do not scale up
- **Cards**: Do not stretch too wide
- **Pattern**: Prevents excessive stretching on ultra-wide monitors

## General Responsive Rules

### Images & Avatars
✅ **Never distort** - `object-fit: cover` and `flex-shrink: 0` applied
✅ **Aspect ratios** - Maintained across all breakpoints
✅ **Profile avatars** - Always circular, no stretching

### Text Truncation
✅ **Long names** - `text-overflow: ellipsis` with `overflow: hidden`
✅ **Titles** - Truncate cleanly with `...`
✅ **Descriptions** - Multi-line clamp where appropriate

### Tables
✅ **Mobile** - Scroll horizontally inside card with touch scrolling
✅ **Tablet+** - Full width, no horizontal scroll
✅ **Headers** - Sticky where appropriate

### Forms & Inputs
✅ **Mobile** - Full width (100%)
✅ **Tablet+** - Appropriate max-widths
✅ **Touch targets** - Minimum 44px on mobile

### Cards & Widgets
✅ **Spacing** - Consistent gaps at each breakpoint
✅ **Padding** - Adapts to screen size (24px mobile, 28px desktop, 32px large)
✅ **Shadows** - Subtle, enhance on hover
✅ **No overflow** - Content contained properly

### Buttons
✅ **Touch targets** - 44px minimum on mobile
✅ **Labels** - Truncate or stack appropriately
✅ **Icons** - Consistent sizing

## Pages to Verify

### Dashboard
- [x] Widget grid layout (1/2 columns)
- [x] My Courses cards (2/3 per row)
- [x] Stat cards (2/4 per row)
- [x] Upcoming Classes
- [x] Profile widgets

### Teaching (Tutor Role)
- [ ] Course cards layout
- [ ] Student roster
- [ ] Attendance marking
- [ ] Class schedule

### Students
- [ ] Student list table
- [ ] Student profile cards
- [ ] Enrolment details
- [ ] Search and filters

### Assessment
- [ ] Assignments list
- [ ] Grade table
- [ ] Submission cards
- [ ] Results display

### Communication
- [ ] Messages layout
- [ ] Announcements cards
- [ ] Notification list
- [ ] Forum posts

## Testing Checklist

### Visual Check
- [ ] Alignment correct at all breakpoints
- [ ] Spacing consistent
- [ ] Color visibility (contrast ratios)
- [ ] Font hierarchy clear
- [ ] Active route highlighted
- [ ] Role display visible

### Interaction Check
- [ ] Button sizes appropriate
- [ ] Touch targets 44px+ on mobile
- [ ] Hover states work
- [ ] Focus states visible
- [ ] Scrolling smooth

### Responsive Check
- [ ] No horizontal overflow
- [ ] No element overlap
- [ ] Cards even height where needed
- [ ] Text readable at all sizes
- [ ] Images don't distort

### Breakpoint Testing
Test at these exact widths:
- **375px** - iPhone SE
- **640px** - Tablet portrait (boundary)
- **768px** - iPad portrait
- **1024px** - Desktop (boundary)
- **1280px** - Standard desktop
- **1440px** - Large desktop (boundary)
- **1920px** - Full HD
- **2560px** - 2K/QHD

## Implementation Details

### CSS Variables Used
```css
--portal-page-padding: 32px (desktop default)
--portal-space-section: 32px
--portal-space-widget: 24px (gap between widgets)
--portal-space-column: 24px (gap between columns)
--portal-space-card: 28px (internal padding)
--portal-space-card-gap: 16px (gap inside cards)
```

### Grid System
- **Desktop grid**: `grid-template-columns: 7fr 5fr`
- **Tablet grid**: `grid-template-columns: 1fr`
- **Mobile grid**: `grid-template-columns: minmax(0, 1fr)`
- **Card grids**: Container queries for responsive cards

### Container Queries
Used for widget-internal responsiveness:
```css
@container (min-width: 440px) {
  .dashboard-mini-grid { 
    grid-template-columns: repeat(2, minmax(0, 1fr)); 
  }
}
```

## Browser Support
- ✅ Chrome/Edge (latest)
- ✅ Firefox (latest)
- ✅ Safari (iOS 15.4+, macOS latest)
- ✅ Container queries (all modern browsers)

## Performance Considerations
- Transitions disabled for `prefers-reduced-motion`
- Hardware-accelerated transforms used
- Minimal repaints on responsive changes
- Lazy loading images where appropriate

## Future Enhancements
- [ ] Add print stylesheet
- [ ] Enhance dark mode transitions
- [ ] Add reduced-data mode
- [ ] Optimize for slow connections

## Related Files
- `/src/app/globals.css` - Main responsive styles
- `/src/components/ui/AppShell.tsx` - Layout shell component
- `/src/components/ui/DashboardWidgets.tsx` - Widget system
- `/tailwind.config.ts` - Breakpoint configuration
