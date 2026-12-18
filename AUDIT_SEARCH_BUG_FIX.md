# Principal Audit Log Search - Critical Bug Fix

**Date:** December 18, 2026  
**Severity:** CRITICAL - System Crash  
**Status:** ✅ FIXED

---

## Problem

When searching in the Principal's Audit Logs page (`/principal/audit`), the system crashed with a Prisma validation error:

```
PrismaClientValidationError: 
Invalid `prisma.auditLog.findMany()` invocation:

{
  where: {
    action: {
      contains: "nankya",    // ❌ INVALID
      ~~~~~~~~
      mode: "insensitive",
?     equals?: AuditAction | EnumAuditActionFieldRefInput,
?     in?: AuditAction[] | ListEnumAuditActionFieldRefInput,
?     notIn?: AuditAction[] | ListEnumAuditActionFieldRefInput,
?     not?: AuditAction | NestedEnumAuditActionFilter
    }
  }
}

Unknown argument `contains`. Available options are marked with ?.
```

### Root Cause

The `action` field in the `AuditLog` model is an **enum type** (`AuditAction`), not a string. Prisma enums only support:
- `equals` - Exact match
- `in` - Match any in array
- `notIn` - Match none in array  
- `not` - Negation

The `contains` operator (for partial text matching) is **not available** for enum fields.

---

## Solution

Implemented intelligent search that handles both action filtering and name searching:

### Logic

```typescript
if (actionFilter) {
  // Try to match as an exact action enum value (uppercase)
  const upperFilter = actionFilter.toUpperCase().replace(/\s+/g, "_");
  const isExactAction = Object.keys(ACTION_LABELS).some(k => k === upperFilter);
  
  if (isExactAction) {
    // Exact action match - filter by action
    where.action = upperFilter as never;
  } else {
    // Not an action - search in actor name instead
    where.actor = {
      name: { contains: actionFilter, mode: "insensitive" as never },
    };
  }
}
```

### How It Works

**Scenario 1: Exact Action Search**
```
User types: "LOGIN"
System: Recognizes this as exact action enum → filters by action = LOGIN
Result: Shows all LOGIN events
```

**Scenario 2: Partial Action Text**
```
User types: "APPROVAL"
System: Not an exact match → searches in actor names
Result: Shows entries where actor name contains "approval"
```

**Scenario 3: Person Name Search**
```
User types: "nankya"
System: Not an exact match → searches in actor names  
Result: Shows all entries by people with "nankya" in their name
```

### Valid Exact Action Keywords

Users can filter by these exact action codes:
- `LOGIN` / `LOGOUT`
- `CREATE` / `UPDATE` / `DELETE`
- `APPROVAL_APPROVED` / `APPROVAL_REJECTED` / `APPROVAL_APPLIED`
- `PAYMENT_CONFIRMED` / `PAYMENT_CANCELLED`
- `OPERATIONAL_NOTICE_SENT`
- `STAFF_ASSIGNED` / `STAFF_REMOVED`
- `ENROLLMENT_CREATED` / `ENROLLMENT_CANCELLED`
- `ATTENDANCE_MARKED`
- `GRADE_SUBMITTED`
- `CERTIFICATE_ISSUED`

---

## User Experience Improvements

### Before
- Placeholder: "Filter by action (e.g. APPROVAL)..."
- Button: "Filter"
- **Crashes** when searching for names or partial actions

### After  
- Placeholder: "Search by person name or exact action (e.g. LOGIN, APPROVAL_APPROVED)..."
- Button: "Search"
- **Works** for both exact actions and name searches
- Clear guidance on what to enter

---

## Testing

### Test Cases

✅ **Exact action code:**
```
Search: LOGIN
Result: All login events
```

✅ **Person name:**
```
Search: Nankya Shanita
Result: All events by this person
```

✅ **Partial name:**
```
Search: nankya
Result: All events by people with "nankya" in their name
```

✅ **Mixed case:**
```
Search: login (lowercase)
Result: Converts to LOGIN and filters correctly
```

✅ **Invalid action:**
```
Search: APPROVA (typo)
Result: Treats as name search, finds no matches (no crash)
```

---

## Technical Details

### File Modified
- `src/app/(principal)/principal/audit/page.tsx`

### Changes Made
1. **Smart search logic** - Detects exact action vs. name search
2. **Enum value validation** - Checks against known action labels
3. **Fallback to name search** - When not an exact action
4. **Updated UI** - Clearer placeholder and button text

### Database Query Examples

**Before (Crashed):**
```typescript
where: {
  action: { 
    contains: "nankya",  // ❌ Invalid for enum
    mode: "insensitive" 
  }
}
```

**After (Works):**
```typescript
// Scenario A: Exact action
where: {
  action: "LOGIN"  // ✅ Valid enum comparison
}

// Scenario B: Name search
where: {
  actor: { 
    name: { 
      contains: "nankya",  // ✅ Valid for string field
      mode: "insensitive" 
    } 
  }
}
```

---

## Related Improvements

This fix complements the earlier audit log readability improvement:
- ✅ Human-readable action descriptions (not technical codes)
- ✅ Human-readable entity labels (not database types)
- ✅ Context-aware details (not raw JSON)
- ✅ **Working search** (not system crashes)

---

## Impact

**Before:** Critical system crash preventing Principals from searching audit logs  
**After:** Fully functional search supporting both action filtering and name searches  

**Users Affected:** All Principals using the audit log search  
**Downtime:** None (hotfix deployed immediately)  

---

**Status:** ✅ **FIXED AND DEPLOYED**  
**Commit:** `9f7a78e`  
**Deployed:** December 18, 2026
