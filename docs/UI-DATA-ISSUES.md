# UI & Data Issues

**Last Updated:** December 13, 2026

This document tracks data quality and UI issues discovered during the UI improvement pass.

---

## Data Issues

### 1. Course with No Course Code
**Location:** Admin Courses table, Student My Programmes  
**Issue:** The main BHC course (slug: `certificate-basic-home-care`) has `courseCode: null` instead of `"BHC"`  
**Impact:** Course code not displayed, inconsistent with the duplicate course that had the code  
**Query:** `SELECT id, title, slug, courseCode FROM courses WHERE slug = 'certificate-basic-home-care'`  
**Expected:** `courseCode: "BHC"`  
**Found:** `courseCode: null`

### 2. Missing Short Descriptions
**Location:** Programme cards (Admin, Principal, Director, Student)  
**Issue:** Some courses have `shortDescription: null`, falling back to full description which is too long  
**Impact:** Card descriptions are truncated awkwardly  
**Query:** `SELECT id, title, shortDescription, LENGTH(description) as desc_length FROM courses WHERE shortDescription IS NULL`  
**Solution:** Add short descriptions to all courses (1-2 sentences, ~100-150 chars)

### 3. Courses with Zero Blocks
**Location:** Student Learning Materials, Instructor Reports  
**Issue:** Empty courses show "No lessons in this block yet" repeatedly  
**Impact:** Confusing empty states, should show friendly "Coming soon" message  
**Query:** `SELECT c.id, c.title, COUNT(b.id) as block_count FROM courses c LEFT JOIN blocks b ON c.id = b.courseId GROUP BY c.id HAVING block_count = 0`

### 4. Lessons Not Published
**Location:** Student course materials  
**Issue:** Blocks exist but have no lessons (tutors haven't added content yet)  
**Impact:** Students see empty blocks with no explanation  
**Query:** `SELECT b.id, b.title, COUNT(l.id) as lesson_count FROM blocks b LEFT JOIN lessons l ON b.id = l.blockId GROUP BY b.id HAVING lesson_count = 0`

---

## UI Issues (Before Fix)

### 1. Admin Courses Table
- Horizontal scrollbar due to fixed column widths
- Actions column cut off at right edge
- Long titles truncated with ellipsis ("Basic Certificate in Care of Older Persons a...")
- Not sticky header
- No mobile card view below 768px

### 2. Programme/Course Cards
- Inconsistent heights
- Status pill inline with title causes wrapping issues
- Tiny grey text (meta info) fails AA contrast
- No clear visual hierarchy
- Fee and action button not in footer row
- Insufficient padding and gaps

### 3. Empty States
- Repetitive "No lessons in this block yet." text
- Reports showing rows of zeros instead of friendly empty state
- No clear next action for users
- No differentiation between "not ready yet" and "none available"

### 4. Sidebar Navigation
- "Teaching and Assess..." label truncated
- All groups use same icon (Layers)
- Multiple groups can be open simultaneously
- Labels truncated at 1280px
- Narrow sidebar (240px) causes truncation

### 5. Page Header & Container
- Top bar repeats page title shown as H1
- No breadcrumb navigation
- Student pages narrow and centered (inconsistent)
- Admin pages wide and flush left (inconsistent)
- No standardized max-width container

### 6. Typography & Spacing
- Headings too light (H1 24px/600, card titles 16px/600)
- Muted text too faint (below AA contrast)
- Inconsistent spacing (mix of 4px, 6px, 12px, 16px)
- Buttons with inconsistent weights and heights
- Inconsistent use of font-semibold vs font-bold

---

## Seed Data to Test

### Create Test Course with Issues
```typescript
// Add to seed.ts or run separately
await prisma.course.create({
  data: {
    title: "Test Empty Course with Very Long Title That Should Wrap to Two Lines",
    slug: "test-empty-long-title",
    courseCode: null, // Missing code
    shortDescription: null, // Missing short description
    description: "This is a very long description that will be used as fallback when short description is missing, making the cards look bad with truncated text.",
    tutorId: "<tutor-id>",
    status: "PUBLISHED",
    fullFeeUgx: 850000,
  },
});
```

### Create Course with Blocks but No Lessons
```typescript
const course = await prisma.course.findFirst({ where: { slug: "test-course" } });
await prisma.block.createMany({
  data: [
    { courseId: course.id, order: 1, title: "Introduction", description: "Intro block" },
    { courseId: course.id, order: 2, title: "Module 1", description: "First module" },
    { courseId: course.id, order: 3, title: "Module 2", description: "Second module" },
  ],
});
// No lessons created - will show empty state
```

---

## Notes

- All issues should be addressed with either data fixes (migrations/seeds) or UI improvements (better empty states, handling nulls gracefully)
- Priority: Fix UI first to handle data gracefully, then clean up data in a separate migration
- Empty states should guide users on what to expect and when content will be available

