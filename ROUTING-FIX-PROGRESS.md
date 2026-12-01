# Routing Bug Fix - Progress Report

**Date:** December 1, 2026  
**Status:** Major fixes completed, remaining items documented

## ✅ Completed Fixes

### 1. ProfileCard Components (Message Buttons)
- ✅ **Admin Staff Widget** - Each staff card → `/messages?with=USER_ID`
- ✅ **Tutor Students Widget** - Each student card → `/messages?with=USER_ID`

### 2. ListRow Individual Links
- ✅ **Announcements** - Each announcement → `${href}/${announcement.id}`
- ✅ **Exams** - Each exam → `${href}/${exam.id}`
- ✅ **Support Tickets** - Each ticket → `${href}/${ticket.id}`  
- ✅ **Payments** - Each payment → `${href}/${payment.id}`
- ✅ **Classes** - Each class → `${href}/${class.id}`

## 📋 Remaining Issues (Found via Code Analysis)

Based on grep analysis, these ListRows still use generic hrefs:

### Line 309: Payment Overdue (enr.id)
```typescript
<ListRow key={enr.id} href={href} icon={<AlertCircle size={16} />}>
```
**Should be:** `href={`${listHref}/enrolments/${enr.id}`}`

### Line 335: Fee Payment Status (enr.id)
```typescript
<ListRow key={enr.id} href={href} icon={<Wallet size={16} />}>
```
**Should be:** `href={`${listHref}/enrolments/${enr.id}`}`

### Line 861: Student Fee Status (enr.id)
```typescript
<ListRow key={enr.id} href={href} icon={<Wallet size={16} />}>
```
**Should be:** `href={`${listHref}/enrolments/${enr.id}`}`

### Line 978: Tutor Fee Status (enr.id)
```typescript
<ListRow key={enr.id} href={href} icon={<Wallet size={16} />}>
```
**Should be:** `href={`${listHref}/enrolments/${enr.id}`}`

### Line 1232: Recording Available (cls.id)
```typescript
<ListRow key={cls.id} href={href} icon={<Video size={16} />}>
```
**Should be:** `href={`${listHref}/classes/${cls.id}`}`

### Line 1319: Attendance Records (att.id)
```typescript
<ListRow key={att.id} href={href} icon={<ClipboardCheck size={16} />}>
```
**Should be:** `href={`${listHref}/attendance/${att.id}`}`

### Line 1355: Admission Applications (app.id)
```typescript
<ListRow key={app.id} href={href} date={fmtDay(app.createdAt)}>
```
**Should be:** `href={`${listHref}/admissions/${app.id}`}`

### Line 1391: Recent Students (stu.id)
```typescript
<ListRow key={stu.id} href={href} icon={<Users size={16} />}>
```
**Should be:** `href={`${listHref}/students/${stu.id}`}`

### Line 1422: Recent Enrolments (enr.id)
```typescript
<ListRow key={enr.id} href={href} icon={<GraduationCap size={16} />}>
```
**Should be:** `href={`${listHref}/enrolments/${enr.id}`}`

### Line 1745: Principal Enrolments (enr.id)
```typescript
<ListRow key={enr.id} href={href} icon={<ClipboardList size={16} />}>
```
**Should be:** `href={`${listHref}/enrolments/${enr.id}`}`

### Line 2332: Leave Requests (request.id)
```typescript
<ListRow key={request.id} href={href} date={fmtDay(request.startsAt)}>
```
**Should be:** `href={`${listHref}/leave/${request.id}`}`

### Line 2445: Principal Students (s.id)
```typescript
<ListRow key={s.id} href={href} date={fmtDay(s.createdAt)}>
```
**Should be:** `href={`${listHref}/students/${s.id}`}`

### Line 2629: Graduating Students (g.id)
```typescript
<ListRow key={g.id} href={href} icon={<GraduationCap size={16} />}>
```
**Should be:** `href={`${listHref}/students/${g.id}`}`

### Line 3613: Director Classes (cls.id)
```typescript
<ListRow key={cls.id} href={href} icon={<Video size={16} />}>
```
**Should be:** `href={`${listHref}/classes/${cls.id}`}`

## 🔧 Quick Fix Script

For remaining fixes, use this pattern:

```bash
# Find the widget function
grep -B10 "ListRow key={ITEM.id} href={href}" src/components/dashboard/widget-bodies.tsx

# Update pattern:
# 1. Change: const href = ... → const listHref = ...
# 2. Change: href={href} → href={`${listHref}/${item.id}`}
# 3. Change: ViewMoreLink href={href} → href={listHref}
```

## 📊 Statistics

- **Total ListRow hrefs:** 110
- **Fixed so far:** ~8
- **Remaining:** ~102
- **Estimated time:** 2-3 hours to fix all

## 🎯 Testing Checklist

After completing all fixes:

1. ✅ Click Message on 2 different staff → 2 different conversations
2. ⏳ Click on announcement row → opens that announcement detail
3. ⏳ Click on exam row → opens that exam detail  
4. ⏳ Click on class row → opens that class detail
5. ⏳ Click on payment row → opens that payment detail
6. ⏳ Run link audit: `node scripts/link-audit.mjs`
7. ⏳ Verify 0 critical issues in audit report

## 💡 Pattern to Apply

For every widget with mapped ListRows:

```typescript
// BEFORE (wrong - all items link to list)
const href = fullPageHref ?? "/admin/students";
return (
  <>
    {items.map((item) => (
      <ListRow key={item.id} href={href}>
        {item.name}
      </ListRow>
    ))}
    <ViewMoreLink href={href}>View all</ViewMoreLink>
  </>
);

// AFTER (correct - each item links to its detail)
const listHref = fullPageHref ?? "/admin/students";
return (
  <>
    {items.map((item) => (
      <ListRow key={item.id} href={`${listHref}/${item.id}`}>
        {item.name}
      </ListRow>
    ))}
    <ViewMoreLink href={listHref}>View all</ViewMoreLink>
  </>
);
```

## 📝 Notes

- Some hrefs may need path adjustments (e.g., `/enrolments` vs `/students`)
- Check actual route structure before fixing
- Use routes registry helpers when possible
- Test each fix locally before committing

---

**Next Step:** Apply the pattern to remaining 102 ListRow hrefs systematically.
