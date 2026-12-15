# Clear Cache and Test Timetable Width Fix

## Issue
Changes may not be reflected due to Next.js build cache.

## Steps to Apply Fix

### 1. Stop the dev server
```bash
# Press Ctrl+C in the terminal running npm run dev
```

### 2. Clear Next.js build cache
```bash
cd /home/daniel/websites/musawo
rm -rf .next
```

### 3. Clear browser cache (optional but recommended)
- In Chrome/Edge: Ctrl+Shift+Delete → Clear cached images and files
- Or open DevTools (F12) → Network tab → Check "Disable cache"

### 4. Restart dev server
```bash
npm run dev
```

### 5. Test the timetable page
1. Go to http://localhost:3000/login
2. Login with:
   - Email: `tutor@mtc.ac.ug`
   - Password: `Joelm@2026`
3. Navigate to Timetable
4. Check if content now fills the width

## What Was Changed

**File:** `src/app/(tutor)/tutor/timetable/page.tsx`

```tsx
// Now uses explicit inline style
<div className="w-full" style={{ maxWidth: 'none' }}>
  <PageHeader ... />
  <TimetableView ... />
</div>
```

This ensures:
- `w-full` class (width: 100%)
- Inline style overrides any conflicting max-width
- No Container component adding extra constraints

## Expected Result

**On 1920px screen:**
- Content should extend to near right edge
- Only 24px padding from portal-content visible
- No large empty space on right
- Content using ~1632px width (97% of available 1680px)

## If Still Not Working

Check in browser DevTools:

```javascript
// Open Console (F12)
const content = document.querySelector('.portal-content');
const wrapper = content.querySelector('div');

console.log('Portal-content width:', content.offsetWidth);
console.log('Wrapper width:', wrapper.offsetWidth);
console.log('Wrapper computed style:', window.getComputedStyle(wrapper).width);
console.log('Wrapper max-width:', window.getComputedStyle(wrapper).maxWidth);
```

Expected output:
- Portal-content width: 1680px
- Wrapper width: 1680px
- Wrapper computed style: 1680px (or similar)
- Wrapper max-width: none

If wrapper width is significantly less than portal-content width, there's still a constraint somewhere.

## Debug Further

Take a screenshot and inspect:
```bash
node scripts/check-width-now.mjs
```

This will:
- Take a screenshot: `timetable-width-current.png`
- Analyze all element widths
- Show exactly what's restricting the width

---

**Note:** The fix has been pushed to GitHub (commit `8ccca8f`).
After clearing cache and restarting, the timetable should use full width.
