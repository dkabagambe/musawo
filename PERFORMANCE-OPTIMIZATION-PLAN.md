# Performance Optimization Plan

## Current Issues

### 1. Slow Page Navigation (2-10 seconds per tab)
**Root Causes:**
- `export const dynamic = "force-dynamic"` on every page disables Next.js caching
- Multiple sequential database queries per page load
- No React Suspense streaming for heavy pages
- No loading states during navigation
- Every tab waits for full data fetch before rendering

### 2. Database Query Patterns
**Current Pattern:**
```typescript
// Every page load:
const [data1, data2, data3] = await Promise.all([
  db.table1.findMany(...),  // Query 1
  db.table2.findMany(...),  // Query 2  
  db.table3.findMany(...),  // Query 3
]);
// Then render entire page
```

**Problem:** User sees blank screen until ALL queries complete

---

## Optimization Strategy

### Phase 1: Immediate Fixes (1-2 hours)
**Impact:** Reduce page load from 2-10s to <500ms

#### 1.1 Add Loading Skeletons
- Create `loading.tsx` in each route folder
- Instant visual feedback during navigation
- User perceives speed even if data loads slowly

#### 1.2 Convert Heavy Pages to Streaming SSR
- Use React Suspense for data-heavy pages
- Stream shell first, then data
- Pages like `/tutor/reports`, `/tutor/students`, `/admin/reports`

#### 1.3 Remove Unnecessary `force-dynamic`
- Only use on pages that MUST be fresh (dashboard with real-time stats)
- Use `revalidate: 60` for pages that can be cached 1 minute
- Static pages (profile, settings) shouldn't refetch

### Phase 2: Database Optimization (2-3 hours)
**Impact:** Reduce query time from 500ms-2s to <100ms

#### 2.1 Add Missing Indexes
```sql
-- Most queried patterns:
CREATE INDEX idx_enrolments_user_course ON enrolments(userId, courseId);
CREATE INDEX idx_attendance_user_class ON attendance(userId, liveClassId);
CREATE INDEX idx_assignments_course_status ON assignments(courseId, status);
CREATE INDEX idx_exams_course_status ON exams(courseId, status);
CREATE INDEX idx_live_classes_tutor ON live_classes(tutorId, status);
CREATE INDEX idx_live_classes_course_start ON live_classes(courseId, startTime);
CREATE INDEX idx_announcements_author ON announcements(authorId);
CREATE INDEX idx_forum_threads_class ON forum_threads(liveClassId);
```

#### 2.2 Optimize N+1 Queries
- Use `include` instead of separate queries
- Batch similar queries
- Pre-aggregate counts

### Phase 3: Caching Strategy (1-2 hours)
**Impact:** Reduce repeated data fetching

#### 3.1 Static Data Caching
- Course lists (tutors teaching same courses repeatedly)
- User profile data (doesn't change often)
- Announcement lists (can be stale for 1 minute)

#### 3.2 Client-side Caching
- Use React Query or SWR for client components
- Cache navigation menus, user data
- Prefetch likely next pages

### Phase 4: Code Splitting (1 hour)
**Impact:** Reduce initial bundle size

#### 4.1 Dynamic Imports
- Heavy charts libraries
- PDF viewers
- Rich text editors

---

## Implementation Priority

### CRITICAL (Do Now):
1. ✅ Add `loading.tsx` skeletons to all routes
2. ✅ Convert 3 slowest pages to Suspense streaming
3. ✅ Add database indexes for common queries
4. ✅ Remove `force-dynamic` from static pages

### HIGH (This Week):
5. Optimize N+1 queries in reports
6. Add client-side caching with SWR
7. Implement prefetching for common nav paths

### MEDIUM (Next Sprint):
8. Code split heavy components
9. Add service worker for offline
10. Optimize images with next/image

---

## Expected Results

### Before Optimization:
```
Dashboard Load: 3-5 seconds
Tab Navigation: 2-10 seconds
Reports Page: 10-30 seconds
User Perception: Slow, frustrating
```

### After Phase 1:
```
Dashboard Load: <1 second (perceived)
Tab Navigation: <500ms (perceived with skeleton)
Reports Page: <2 seconds (streaming)
User Perception: Fast, responsive
```

### After All Phases:
```
Dashboard Load: <300ms
Tab Navigation: <200ms (instant feel)
Reports Page: <1 second
User Perception: Blazing fast
```

---

## Technical Details

### Loading Skeleton Pattern:
```typescript
// src/app/(tutor)/tutor/assignments/loading.tsx
export default function Loading() {
  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex justify-between items-center">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-10 w-32" />
      </div>
      <Skeleton className="h-64 w-full" />
      <Skeleton className="h-32 w-full" />
      <Skeleton className="h-32 w-full" />
    </div>
  );
}
```

### Suspense Streaming Pattern:
```typescript
// Heavy data component
async function DataTable() {
  const data = await db.query();
  return <Table data={data} />;
}

// Page with streaming
export default function Page() {
  return (
    <div>
      <h1>Reports</h1>
      <Suspense fallback={<Skeleton />}>
        <DataTable />
      </Suspense>
    </div>
  );
}
```

### Cache Configuration:
```typescript
// Revalidate every 60 seconds
export const revalidate = 60;

// Or use cache tags
export const dynamic = 'force-cache';
export const tags = ['courses'];
```

---

## Measurement

### Before:
- Run lighthouse audit
- Measure Time to First Byte (TTFB)
- Measure Largest Contentful Paint (LCP)
- Record user perception

### After Each Phase:
- Re-run lighthouse
- Compare metrics
- User testing

### Target Metrics:
- TTFB: <200ms
- FCP: <1s
- LCP: <2.5s
- TTI: <3s

---

## Next Steps

1. Create loading.tsx for top 10 slowest routes
2. Add database indexes migration
3. Convert reports pages to Suspense
4. Remove unnecessary force-dynamic
5. Test and measure improvements
