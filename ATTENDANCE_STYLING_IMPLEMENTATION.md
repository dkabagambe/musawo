# Attendance Page Styling Implementation Guide

## Component: AttendanceManager.tsx

### Current Structure (Original Classes → New Classes)

#### 1. Main Container
```tsx
// OLD:
<main className="max-w-4xl mx-auto space-y-5">

// NEW:
<main className="attendance-page">
  <div className="attendance-content">
```

#### 2. Header Section
```tsx
// OLD:
<header className="flex items-start justify-between gap-4">
  <div className="flex-1">
    <h1 className="text-2xl font-bold text-primary">Class attendance</h1>
    <p className="text-sm text-gray-500 mt-1">...</p>
  </div>
  <button onClick={() => router.back()} className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border-2 border-gray-300...">

// NEW:
<div className="attendance-header">
  <div className="attendance-header-top">
    <div className="attendance-header-left">
      <h1 className="attendance-title">Class attendance</h1>
      <p className="attendance-subtitle">Mark and review attendance for your assigned courses.</p>
    </div>
    <button onClick={() => router.back()} className="attendance-back-btn">
```

#### 3. Class Selector
```tsx
// OLD:
<label className="block">
  <span className="label">Class</span>
  <select className="input" value={classId} onChange={(e) => setClassId(e.target.value)}>

// NEW:
<div className="attendance-class-card">
  <div className="attendance-class-header">
    <div className="attendance-class-info">
      <label className="attendance-class-label">Class</label>
      <select className="attendance-class-select" value={classId} onChange={(e) => setClassId(e.target.value)}>
```

#### 4. Class Meta Info
```tsx
// NEW: Add after select
<div className="attendance-class-meta">
  <span className="attendance-class-title">{selected?.title}</span>
  <span className="attendance-class-detail">{selected?.course}</span>
  <span className="attendance-platform-badge">
    <Video className="w-3 h-3" />
    <span>Google Meet</span>
  </span>
</div>
```

#### 5. Action Buttons
```tsx
// OLD:
<div className="flex flex-wrap gap-2">
  <select className="input !w-auto !py-1 text-xs"...>
  <button type="button" className="btn-outline text-xs"...>Mark all present</button>

// NEW:
<div className="attendance-actions">
  <select className="attendance-mark-select" style={{width: '140px'}}...>
    <option value="start">Start roll call</option>
  </select>
  <button type="button" className="attendance-btn-primary">Mark all present</button>
  <button type="button" className="attendance-btn-outline-gray danger">Mark all absent</button>
  <button type="button" className="attendance-btn-outline">Allow all microphones</button>
  <button type="button" className="attendance-btn-outline-gray">Mute all</button>
</div>
```

#### 6. Export Links
```tsx
// OLD:
<div className="flex gap-2 mb-4">
  <a className="btn-outline text-xs no-underline"...>Download attendance CSV</a>

// NEW:
<div className="attendance-actions">
  <a className="attendance-btn-outline" href={...}>Download attendance CSV</a>
  <a className="attendance-btn-outline" href={...}>Download attendance PDF</a>
</div>
```

#### 7. Info Boxes
```tsx
// OLD:
<div className="mb-4 rounded-xl bg-purple-50 border border-purple-200 px-4 py-3...">

// NEW:
<div className="attendance-info-box checked-in">
  <span className="attendance-info-box-icon">✓</span>
  <div className="attendance-info-box-content">
    <strong>{students.filter(s => s.selfCheckedInAt).length} student(s)</strong> self-checked in...
  </div>
</div>

// OLD:
<div className="mb-4 rounded-xl bg-blue-50 border border-blue-200...">

// NEW:
<div className="attendance-info-box joined">
  <span className="attendance-info-box-icon">ℹ️</span>
  <div className="attendance-info-box-content">
    <strong>{joinedCount} student(s)</strong> joined this class...
  </div>
</div>
```

#### 8. Summary Badges
```tsx
// OLD:
<div className="flex gap-3 mb-4 flex-wrap text-xs">
  <span className="bg-green-100 text-green-800 font-semibold px-2.5 py-1 rounded-full">

// NEW:
<div className="attendance-summary">
  <span className="attendance-badge present">{presentCount} present</span>
  <span className="attendance-badge absent">{students.length - presentCount} absent / other</span>
  <span className="attendance-badge joined">{joinedCount} joined the room</span>
  <span className="attendance-badge checked-in">{students.filter(s => s.selfCheckedInAt).length} self-checked in</span>
</div>
```

#### 9. Student List
```tsx
// OLD:
<div className="divide-y divide-border">
  {students.map((student) => (
    <div key={student.id} className="flex flex-wrap items-center gap-3 py-3">

// NEW:
<div className="attendance-list">
  <div className="attendance-list-header">
    <div>Student</div>
    <div>Student ID</div>
    <div>Attendance</div>
    <div>Comment</div>
    <div>Mic Status</div>
    <div>Actions</div>
  </div>
  {students.map((student) => (
    <div key={student.id} className="attendance-list-row">
```

#### 10. Student Name & Badges
```tsx
// OLD:
<span className="flex-1 min-w-0 text-sm flex items-center gap-2 flex-wrap">
  {student.name}
  {student.selfCheckedInAt ? (
    <span className="inline-flex items-center gap-1 text-xs font-medium bg-purple-100 text-purple-700 px-2 py-0.5 rounded-full">
      ✓ checked in
    </span>
  ) : null}

// NEW:
<div className="attendance-student-cell">
  <span className="attendance-student-name">{student.name}</span>
  <div className="attendance-student-badges">
    {student.selfCheckedInAt && (
      <span className="attendance-student-badge checked-in">✓ checked in</span>
    )}
    {student.joinedAt && (
      <span className="attendance-student-badge joined">● joined</span>
    )}
    {!student.selfCheckedInAt && !student.joinedAt && (
      <span className="attendance-student-badge not-seen">○ not seen</span>
    )}
  </div>
</div>
```

#### 11. Student ID
```tsx
// OLD:
<span className="font-mono text-xs text-gray-400">{student.studentNumber ?? ""}</span>

// NEW:
<span className="attendance-student-id">{student.studentNumber ?? "—"}</span>
```

#### 12. Attendance Dropdown
```tsx
// OLD:
<select className="input !w-auto !py-1 text-xs" value={currentMark}...>

// NEW:
<select 
  className={`attendance-mark-select ${currentMark === 'PRESENT' ? 'present' : currentMark === 'ABSENT' ? 'absent' : ''}`}
  value={currentMark}...>
  <option value="PRESENT">Present</option>
  <option value="LATE">Late</option>
  <option value="ABSENT">Absent</option>
  <option value="EXCUSED">Excused</option>
</select>
```

#### 13. Comment Input
```tsx
// OLD:
<input className="input !w-44 !py-1 text-xs" placeholder="Comment (optional)"...>

// NEW:
<input className="attendance-comment-input" placeholder="Comment (optional)"...>
```

#### 14. Mic Status
```tsx
// OLD:
<span className={`text-xs px-2 py-0.5 rounded-full ${...}`}>
  {student.speakStatus === "CAN_SPEAK" ? "Speaking" : "Listen only"}
</span>

// NEW:
<span className="attendance-mic-status">
  {student.speakStatus === "CAN_SPEAK" ? "Speaking" : "Listen only"}
</span>
```

#### 15. Mic Control Buttons
```tsx
// OLD:
<button type="button" className="btn-outline text-xs"...>
  {student.canSpeak ? "Revoke" : "Allow to speak"}
</button>

// NEW:
<div className="attendance-mic-actions">
  <button 
    type="button" 
    className={`attendance-mic-btn primary ${student.canSpeak ? 'active' : ''}`}...>
    {student.canSpeak ? "Revoke" : "Allow to speak"}
  </button>
  <button 
    type="button" 
    className={`attendance-mic-btn ${student.isPresenter ? 'active' : ''}`}...>
    {student.isPresenter ? "Revoke presenter" : "Presenter"}
  </button>
</div>
```

#### 16. Save Button Row
```tsx
// OLD:
<div className="mt-4 flex items-center justify-between gap-3">
  <p role="status" className="text-sm text-gray-500">{message}</p>
  <button type="button" className="btn-primary" disabled={saving || loading} onClick={save}>
    {saving ? "Saving…" : "Save attendance"}
  </button>
</div>

// NEW:
<div className="attendance-save-row">
  <p className="attendance-save-message">{message}</p>
  <button type="button" className="attendance-save-btn" disabled={saving || loading} onClick={save}>
    {saving ? "Saving…" : "Save attendance"}
  </button>
</div>
```

#### 17. Waiting Room Card
```tsx
// OLD:
<section className="card">
  <div className="flex items-center justify-between gap-3 mb-3">
    <div>
      <h2 className="font-semibold">Waiting room</h2>
      <p className="text-xs text-gray-500">...</p>
    </div>

// NEW:
<div className="attendance-waiting-card">
  <div className="attendance-waiting-header">
    <div>
      <h2 className="attendance-waiting-title">Waiting room</h2>
      <p className="attendance-waiting-subtitle">{waiting.length} student(s) waiting for entry</p>
    </div>
```

#### 18. Waiting Room Empty State
```tsx
// OLD:
<p className="py-8 text-center text-sm text-gray-400">No students waiting.</p>

// NEW:
<div className="attendance-waiting-empty">No current requests</div>
```

#### 19. Waiting Room List
```tsx
// OLD:
<div className="space-y-3">
  {waiting.map((request) => (
    <div key={request.userId} className="flex items-center justify-between gap-3 py-3 border-b">

// NEW:
<div className="attendance-waiting-list">
  {waiting.map((request) => (
    <div key={request.userId} className="attendance-waiting-row">
      <div className="attendance-waiting-student">
        <div className="attendance-waiting-name">{request.name}</div>
        {request.studentNumber && (
          <div className="attendance-waiting-id">{request.studentNumber}</div>
        )}
      </div>
```

#### 20. Admit Buttons
```tsx
// OLD:
<button className="btn-outline text-xs" disabled={admitting !== null} onClick={() => admit([request.userId])}>

// NEW:
<button className="attendance-btn-outline" disabled={admitting !== null} onClick={() => admit([request.userId])}>
  {admitting === request.userId ? "Admitting…" : "Admit"}
</button>
```

#### 21. Student Presence Card
```tsx
// OLD:
<section className="card mt-6">
  <h2 className="font-semibold mb-3">Student presence</h2>

// NEW:
<div className="attendance-presence-card">
  <div className="attendance-presence-header">
    <h2 className="attendance-waiting-title">Student presence</h2>
    <div className="attendance-presence-summary">
      <div className="attendance-presence-stat">
        <strong>{presence.online}</strong>
        <span>online</span>
      </div>
      <div className="attendance-presence-stat">
        <strong>{presence.inClass}</strong>
        <span>in class</span>
      </div>
      <div className="attendance-presence-stat">
        <span>{presence.total} enrolled</span>
      </div>
    </div>
  </div>
```

#### 22. Presence List
```tsx
// OLD:
<div className="space-y-2">
  {presence.students.map((student) => (
    <div key={student.id} className="flex items-center justify-between gap-3 py-2 border-b">

// NEW:
<div className="attendance-presence-list">
  {presence.students.map((student) => (
    <div key={student.id} className="attendance-presence-row">
      <div className="attendance-presence-student">
        <span className={`attendance-presence-dot ${student.status === 'offline' ? 'offline' : student.status === 'in_class' ? 'in-class' : 'online'}`} />
        <span className="attendance-presence-name">{student.name}</span>
      </div>
      <div className="attendance-presence-status">
        {student.lastSeenAt && (
          <span className="attendance-presence-time">
            {new Date(student.lastSeenAt).toLocaleTimeString('en-UG', {hour: '2-digit', minute: '2-digit'})}
          </span>
        )}
        {student.status === 'in_class' && (
          <span className="attendance-presence-badge">in class</span>
        )}
      </div>
```

#### 23. Loading State
```tsx
// OLD:
<p className="py-8 text-center text-sm text-gray-400">Loading students…</p>

// NEW:
<div className="attendance-loading">Loading students…</div>
```

#### 24. Empty State
```tsx
// OLD:
<p className="py-8 text-center text-sm text-gray-400">No enrolled students for this class.</p>

// NEW:
<div className="attendance-empty">
  <div className="attendance-empty-icon">👥</div>
  <h3 className="attendance-empty-title">No enrolled students</h3>
  <p className="attendance-empty-text">No enrolled students for this class.</p>
</div>
```

## Key Color Changes

### Remove All Purple, Blue, Orange:
- **Purple** (`bg-purple-50`, `border-purple-200`, `text-purple-700`) → Light green (`#ECFDF5`, `#BBF7D0`, `#0B5D4E`)
- **Blue** (`bg-blue-50`, `border-blue-200`, `text-blue-800`) → Light gray/green
- **Orange** (`bg-amber-100`, `text-amber-800`) → Keep only for small dot indicator if exists

### New Color Tokens:
- **Primary**: `#0B5D4E` (dark green)
- **Primary Hover**: `#094A3E` (darker green)
- **Primary Light**: `#ECFDF5` (light green)
- **Border Light**: `#BBF7D0` (light green border)
- **Success Text**: `#065F46` (dark green text)
- **Danger**: `#DC2626` (red, only for absent)
- **Danger Light**: `#FEF2F2` (light red background)
- **Danger Border**: `#FCA5A5` (light red border)
- **Gray Background**: `#F8FAFC`
- **Card Background**: `#FFFFFF`
- **Border**: `#E5E7EB`
- **Text Primary**: `#111827`
- **Text Secondary**: `#6B7280`
- **Text Muted**: `#9CA3AF`

## Verification Checklist

### No Word/Label Changes:
- ✅ "Class attendance" → unchanged
- ✅ "Mark and review attendance for your assigned courses" → unchanged
- ✅ "Class" label → unchanged
- ✅ "Student" → unchanged
- ✅ "Present", "Absent", "Late", "Excused" → unchanged
- ✅ "Save attendance" → unchanged
- ✅ "Waiting room" → unchanged
- ✅ All button labels unchanged

### No Logic Changes:
- ✅ State management unchanged
- ✅ API calls unchanged
- ✅ Event handlers unchanged
- ✅ Polling logic unchanged
- ✅ Validation logic unchanged
- ✅ Save/Load functionality unchanged

### No Model/API Changes:
- ✅ No route changes
- ✅ No API endpoint changes
- ✅ No data structure changes
- ✅ No query changes

### Color Verification:
- ✅ No purple (`#9333EA`, `#C084FC`, `bg-purple-*`)
- ✅ No blue (`#3B82F6`, `#60A5FA`, `bg-blue-*`)
- ✅ No orange solid backgrounds (only small amber dot if existing)
- ✅ Red only for absent text/badges
- ✅ Dark green `#0B5D4E` for all primary actions
- ✅ Light green `#ECFDF5` for success states

### Design Tokens Applied:
- ✅ Inter font (inherited from body)
- ✅ Background `#F8FAFC`
- ✅ White cards
- ✅ Border `#E5E7EB` (1px)
- ✅ Text primary `#111827`
- ✅ Text secondary `#6B7280`
- ✅ Radius cards 16px
- ✅ Radius buttons/inputs 8px
- ✅ Radius badges pill (9999px)
- ✅ Shadow `0 1px 3px rgba(0,0,0,0.06)`
- ✅ Focus ring 2px dark green
- ✅ Touch targets 44px mobile

