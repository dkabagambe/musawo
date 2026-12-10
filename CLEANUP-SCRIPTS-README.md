# Cleanup Scripts - Usage Guide

This document explains how to use the cleanup scripts to fix data inconsistencies.

## 1. Fix Approval Request Statuses

### Problem
Some approval requests have `decidedById` set (meaning they were approved/rejected) but their status is still "SUBMITTED" or "IN_REVIEW". This causes the approval badge count to be incorrect.

### Solution

**Option A: TypeScript Script (Recommended)**
```bash
npm run fix:approvals
```
Or directly:
```bash
npx tsx scripts/fix-approval-status.ts
```

**What it does:**
- Finds all approval requests with `decidedById` set but status is SUBMITTED/IN_REVIEW
- Checks the `decisionNote` to determine if it was approved or rejected
- Updates status to APPROVED or REJECTED accordingly
- Shows summary of changes

**Option B: Direct SQL**
```bash
# For production database
psql $DATABASE_URL -f scripts/fix-approval-status.sql

# Or connect to your database and run the SQL queries manually
```

---

## 2. Fix Theme Defaults

### Problem
Users created before the theme default change have "system" theme, which shows dark mode if the OS is in dark mode. The new default should be "light".

### Solution

**TypeScript Script:**
```bash
npm run fix:theme
```
Or directly:
```bash
npx tsx scripts/set-default-theme.ts
```

**What it does:**
- Finds all users with `themePreference` = NULL or "system"
- Updates them to "light"
- Shows count of updated users

**SQL Alternative:**
```bash
psql $DATABASE_URL -f scripts/update-theme-default.sql
```

---

## When to Run These Scripts

### Fix Approvals
Run this if you notice:
- Approval badge count doesn't match the number of pending items
- Items show as "In review" but don't appear in the inbox
- Discrepancy between badge number and actual pending count

### Fix Theme
Run this once after deployment if:
- Users are seeing dark theme by default (should be light)
- Theme preference was "system" before the update
- New users should start with light theme

---

## Verification

### After fixing approvals:
1. Login as Principal
2. Check the approval badge number
3. Go to Approvals Inbox
4. Count should match the number of pending items shown

### After fixing theme:
1. Login as any user
2. Should see light theme by default
3. Each user can still change to dark/system in their profile
4. Theme persists across navigation

---

## Production Deployment Checklist

After deploying the latest code:

1. ✅ Wait for Vercel deployment to complete
2. ✅ Run theme fix: `npm run fix:theme`
3. ✅ Run approval fix: `npm run fix:approvals`
4. ✅ Test as different users (Director, Principal, Admin)
5. ✅ Verify badge counts update correctly
6. ✅ Verify theme stays light by default

---

## Troubleshooting

**"Module not found" error:**
```bash
# Make sure tsx is installed
npm install -D tsx

# Or use ts-node
npx ts-node scripts/fix-approval-status.ts
```

**Database connection error:**
```bash
# Check your .env file has DATABASE_URL set
cat .env | grep DATABASE_URL

# Or set it temporarily
DATABASE_URL="your-connection-string" npm run fix:approvals
```

**Permission denied:**
```bash
# Make scripts executable
chmod +x scripts/*.ts
chmod +x scripts/*.sql
```

---

## Script Locations

- `scripts/fix-approval-status.ts` - TypeScript cleanup for approvals
- `scripts/fix-approval-status.sql` - SQL version for approvals
- `scripts/set-default-theme.ts` - TypeScript cleanup for themes
- `scripts/update-theme-default.sql` - SQL version for themes

All scripts are safe to run multiple times - they only update records that need fixing.
