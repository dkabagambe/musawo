# Troubleshooting: "Accounts" Tab Not Visible in Admin Sidebar

## Issue
The "Accounts" link is not visible in the admin sidebar under the "People" section.

## Quick Checks

### 1. Verify You're Logged In as ADMIN Role

**Expected user:**
- **Name:** Rahiima Nakiyimba
- **Email:** admin@mtc.ac.ug
- **Role:** ADMIN

**How to check:**
1. Look at the top-right corner of the sidebar
2. Should show "R" or "RN" avatar initials
3. Should show "Admin" as the role label

**If you see a different role:**
- Log out and log back in as `admin@mtc.ac.ug`
- The dev login page shows all users - click on "Rahiima Nakiyimba"

### 2. Check the Sidebar Structure

The "Accounts" link should appear in the **People** group:

```
People
├── Students
├── Admissions
├── Accounts          ← Should be here
├── Instructors
└── Student Documents
```

### 3. Restart the Dev Server

If you recently pulled changes or the files were just created:

```bash
# Stop the server (Ctrl+C)
# Start it again
npm run dev
```

### 4. Clear Browser Cache

The sidebar navigation may be cached:

1. Open DevTools (F12)
2. Right-click the refresh button
3. Select "Empty Cache and Hard Reload"

OR

1. Try in an incognito/private window

### 5. Check if Page Works Directly

Even if the link isn't showing, try accessing the page directly:

```
http://localhost:3000/admin/accounts
```

If the page loads, the issue is just the sidebar link visibility.

### 6. Check Console for Errors

1. Open browser DevTools (F12)
2. Go to Console tab
3. Look for any JavaScript errors
4. Check Network tab for failed requests

### 7. Verify the File Exists

```bash
cd /home/daniel/websites/musawo
ls -la src/app/\(admin\)/admin/accounts/
```

Should show:
- `page.tsx`
- `AccountActions.tsx`
- `PendingAccountActions.tsx`

### 8. Check the Layout File

```bash
grep "Accounts" src/app/\(admin\)/admin/layout.tsx
```

Should show:
```typescript
label: "Accounts",
```

## Common Causes

### Cause 1: Wrong User Role
**Symptom:** Sidebar shows different structure, different tabs  
**Solution:** Log in as `admin@mtc.ac.ug`

### Cause 2: Dev Server Not Restarted
**Symptom:** New files not recognized  
**Solution:** Restart with `npm run dev`

### Cause 3: Browser Cache
**Symptom:** Old version of sidebar showing  
**Solution:** Hard refresh or incognito window

### Cause 4: Build Issues
**Symptom:** Page doesn't load, TypeScript errors  
**Solution:** 
```bash
# Check for errors
npx tsc --noEmit

# If errors, rebuild
npm run build
```

## Diagnostic Commands

Run these to verify everything is in place:

```bash
cd /home/daniel/websites/musawo

# 1. Check files exist
ls -la src/app/\(admin\)/admin/accounts/

# 2. Check layout has Accounts link
grep -A 5 "Accounts" src/app/\(admin\)/admin/layout.tsx

# 3. Check permissions
grep "applications.view\|applications.process" src/lib/rbac/index.ts | grep -A 1 "ADMIN:"

# 4. Test the page directly
npm run dev
# Then visit: http://localhost:3000/admin/accounts
```

## Expected Results

When working correctly:

1. **Sidebar shows "Accounts"** under People group
2. **Clicking Accounts** navigates to `/admin/accounts`
3. **Page shows two tabs:** "Applications" and "Awaiting acceptance"
4. **Applications tab** lists submissions from /apply
5. **No errors** in browser console

## Still Not Working?

If none of the above helps, please provide:

1. **What role are you logged in as?** (check top-right of sidebar)
2. **What do you see in the sidebar?** (take a screenshot)
3. **Any console errors?** (F12 → Console tab)
4. **Does direct URL work?** (http://localhost:3000/admin/accounts)
5. **What does this command show?**
   ```bash
   grep "Accounts" src/app/\(admin\)/admin/layout.tsx
   ```

## Quick Fix Script

If you just want to verify everything is correct:

```bash
cd /home/daniel/websites/musawo

# Run all checks
echo "=== Checking files ===" &&   ls -la src/app/\(admin\)/admin/accounts/ &&   echo "" &&   echo "=== Checking layout ===" &&   grep -C 2 "Accounts" src/app/\(admin\)/admin/layout.tsx &&   echo "" &&   echo "=== Checking ADMIN permissions ===" &&   grep -A 20 "ADMIN: \[" src/lib/rbac/index.ts | grep "applications" &&   echo "" &&   echo "=== Running tests ===" &&   npm test -- account-creation --run 2>&1 | tail -20
```

This will show you if files, permissions, and tests are all working.
