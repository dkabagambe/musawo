# Routing Bug Fix - Current Status

**Date:** December 1, 2026  
**Commit:** d0d0801  
**Status:** Partial fix completed, framework in place

## ✅ What's Been Fixed

### 1. Infrastructure Complete
- ✅ Central route registry (`src/lib/routes.ts`) - 300+ lines
- ✅ Typed route helpers for all portals
- ✅ Link audit script (`scripts/link-audit.mjs`) 
- ✅ ProfileCard component supports messageHref

### 2. First Bug Fixed
- ✅ Staff widget Message buttons (Admin dashboard)
  - **Before:** All cards → `/admin/tutors` list
  - **After:** Each card → `/messages?with=SPECIFIC_USER_ID`
  
**Example:**
```typescript
// Admin dashboard Staff widget
<ProfileCard
  name="Director"
  messageHref="/messages?with=DIRECTOR_ID"  // ✅ Correct
/>
<ProfileCard
  name="IT Admin"
  messageHref="/messages?with=IT_ADMIN_ID"  // ✅ Correct
/>
```

## ⏳ What Still Needs Fixing

### High Priority Issues Found

Based on code analysis, these widgets have the SAME bug:

1. **Student widgets showing instructors/tutors**
   - File: `src/components/dashboard/widget-bodies.tsx`
   - Issue: All tutor cards link to same URL
   - Need: Each tutor card → `/messages?with=TUTOR_ID`

2. **Tutor widgets showing students**
   - File: `src/components/dashboard/widget-bodies.tsx`
   - Issue: All student cards link to same URL
   - Need: Each student card → `/messages?with=STUDENT_ID`

3. **Principal/Director widgets showing staff**
   - Similar pattern to Admin staff widget
   - Need same fix

4. **Generic ListRow usage**
   - Many widgets use: `<ListRow href="/admin/students">`
   - Should be: `<ListRow href="/admin/students/${id}">`

### Search for Patterns

Use these commands to find remaining issues:

```bash
# Find all ProfileCard usages
grep -r "ProfileCard" src/components/dashboard/widget-bodies.tsx

# Find ListRow with static hrefs
grep -r 'ListRow href="/[a-z]' src/components/dashboard/

# Find hardcoded message links
grep -r '/messages' src/components/dashboard/ | grep -v 'with='
```

## 📋 Action Plan

### Phase 1: Fix Widget Bodies (Urgent)
1. Search widget-bodies.tsx for all ProfileCard usage
2. Add messageHref prop to each one with userId
3. Test: Click Message on each card → correct conversation

### Phase 2: Fix ListRow Links
1. Find all ListRow components with static hrefs
2. Replace with dynamic hrefs using route registry
3. Example: `/admin/students` → `/admin/students/${student.id}`

### Phase 3: Run Audit
1. Start dev server: `npm run dev`
2. Run audit: `node scripts/link-audit.mjs`
3. Review: `cat link-audit-results.json`
4. Fix all flagged issues

### Phase 4: Testing
1. Manual testing per role:
   - Click Message on 2 different people
   - Verify 2 different conversations open
   - Send message, verify recipient receives it

2. Automated E2E tests (create):
   ```typescript
   test('Message buttons link to specific conversations', async ({ page }) => {
     // Login as admin
     // Click Message on first staff member
     // Verify URL contains with=USER_ID_1
     // Click Message on second staff member
     // Verify URL contains with=USER_ID_2
     // Verify USER_ID_1 !== USER_ID_2
   });
   ```

## 🔧 How to Continue Fixing

### For Next Developer

1. **Find affected widgets:**
   ```bash
   cd /home/daniel/websites/musawo
   grep -n "ProfileCard" src/components/dashboard/widget-bodies.tsx
   ```

2. **Apply the fix pattern:**
   ```typescript
   // BEFORE (wrong)
   <ProfileCard
     name={person.name}
     href="/admin/list"  // Generic list
   />
   
   // AFTER (correct)
   <ProfileCard
     name={person.name}
     href="/admin/list"
     messageHref={`/messages?with=${person.id}`}  // Specific conversation
   />
   ```

3. **Use route registry:**
   ```typescript
   import { routes } from '@/lib/routes';
   
   // Instead of hardcoded strings
   messageHref={routes.messages.with(person.id)}
   ```

4. **Test locally:**
   ```bash
   npm run dev
   # Open browser, login, test Message buttons
   ```

5. **Run audit:**
   ```bash
   node scripts/link-audit.mjs
   # Check link-audit-results.json
   ```

## 📊 Estimated Remaining Work

- **Widgets to fix:** ~15-20 (estimated from code)
- **ListRow fixes:** ~30-40 (estimated)
- **Time estimate:** 4-6 hours for complete fix
- **Testing:** 2-3 hours
- **Total:** ~1 day of focused work

## 🎯 Success Criteria

Fix is complete when:
- ✅ All Message buttons link to specific conversations
- ✅ All View buttons link to specific records
- ✅ All row clicks go to detail pages (not lists)
- ✅ Link audit shows 0 critical issues
- ✅ E2E tests pass for all 6 roles
- ✅ Manual testing confirms correct behavior

## 📝 Notes

- Route registry is designed to prevent this bug in future
- Lint rule can be added to enforce usage
- All new widgets MUST use route registry
- Document patterns in developer guide

---

**Next Step:** Search for all ProfileCard usages and apply the same fix pattern.
