# How to Run Live Teaching Tests - ALL MODES

## 🎯 Available Test Modes

I've created **5 different ways** to test the live teaching features. Pick the one that works best:

---

## MODE 1: 🤖 Automated E2E Test (Playwright)
**Best for:** Quick verification, CI/CD, automated testing

### Prerequisites:
```bash
# Server must be running
npm run dev  # In one terminal
```

### Run the test:
```bash
# Option A: Run the specific live teaching test
npx playwright test live-teaching-full-test.spec.ts --headed

# Option B: Run with UI mode (interactive)
npx playwright test live-teaching-full-test.spec.ts --ui

# Option C: Run headless (fastest)
npx playwright test live-teaching-full-test.spec.ts

# Option D: Run with debug mode
npx playwright test live-teaching-full-test.spec.ts --debug
```

### What it tests:
- ✅ Tutor login
- ✅ Navigate to classes page
- ✅ Class creation form
- ✅ Start/stop class
- ✅ Roll call access
- ✅ Breakaway groups panel
- ✅ Student permission controls
- ✅ 4 students concurrent login

### Output:
Real-time console output showing each step with ✅/⚠️/❌ indicators

---

## MODE 2: 🎨 Visual E2E Test (Playwright UI)
**Best for:** Watching the test run, debugging, visual confirmation

### Run:
```bash
npx playwright test live-teaching-full-test.spec.ts --ui
```

### What you see:
- Interactive UI showing test execution
- Browser windows opening automatically
- Step-by-step progress
- Screenshots on failures
- Can pause and inspect

---

## MODE 3: 🖱️ Manual Browser Test (Human Clicking)
**Best for:** Full feature testing, finding edge cases, UX validation

### Steps:

#### 1. Open 5 Browser Windows
```
Window 1: Tutor (Chrome)
Window 2: Student 1 (Chrome Incognito)
Window 3: Student 2 (Firefox)
Window 4: Student 3 (Chrome Incognito #2)
Window 5: Student 4 (Edge)
```

#### 2. Login All Users
**Window 1 - Tutor:**
- Go to: http://localhost:3000/login
- Email: `tutor@mtc.ac.ug`
- Password: `Joelm@2026`

**Windows 2-5 - Students:**
- student1@mtc.ac.ug / Default@2026
- student2@mtc.ac.ug / Default@2027
- student3@mtc.ac.ug / Default@2028
- student4@mtc.ac.ug / Default@2029

#### 3. Follow Test Checklist
See: `manual-live-test.md` for detailed checklist

### What to test manually:
- Create live class
- Start class
- Roll call with all students
- Create breakaway groups (random)
- Create breakaway groups (manual)
- Rename groups
- Add Meet links
- Move students between groups
- Toggle student permissions
- Students see their groups
- Stop class
- Export attendance (CSV/PDF)

---

## MODE 4: 🚀 Quick Dev Login Test
**Best for:** Fastest way to check if features exist

### Steps:
```bash
# 1. Open browser
http://localhost:3000/dev/login

# 2. Click "Instructor 1 - Mirembe Joel"
# (Instant login, no password needed)

# 3. Navigate to Classes
# 4. Try to create a class
# 5. Try roll call
# 6. Try breakaway groups
```

### Time: **~2 minutes**

---

## MODE 5: 📝 Load Test (All Users Concurrently)
**Best for:** Testing system performance under concurrent load

### Run:
```bash
# Already created from previous tests
./simple-load-test.sh
```

### What it tests:
- 10 users login simultaneously
- Authentication system under load
- Server stability

---

## 🎯 RECOMMENDED TESTING SEQUENCE

### Quick Check (5 minutes):
```bash
# 1. Run automated test
npx playwright test live-teaching-full-test.spec.ts --headed

# 2. Check output for ✅ marks
```

### Full Validation (20 minutes):
```bash
# 1. Run automated test
npx playwright test live-teaching-full-test.spec.ts --ui

# 2. Manual test with 5 browsers
#    - Create live class
#    - Test all features
#    - Document results in manual-live-test.md
```

### Production Readiness (30 minutes):
```bash
# 1. Automated E2E test
npx playwright test live-teaching-full-test.spec.ts

# 2. Load test
./simple-load-test.sh

# 3. Manual feature test
# Follow manual-live-test.md checklist

# 4. Export and verify attendance files
```

---

## 🐛 DEBUGGING OPTIONS

### If test fails:

#### Option 1: Run with debug
```bash
npx playwright test live-teaching-full-test.spec.ts --debug
```

#### Option 2: Run with trace
```bash
npx playwright test live-teaching-full-test.spec.ts --trace on
npx playwright show-report
```

#### Option 3: Run with screenshots
```bash
npx playwright test live-teaching-full-test.spec.ts
# Screenshots saved to test-results/
```

#### Option 4: Increase timeout
```bash
# Edit test file, change timeout:
test.setTimeout(300000); // 5 minutes
```

---

## 📊 WHAT EACH MODE TESTS

| Feature | Mode 1 (Auto) | Mode 2 (UI) | Mode 3 (Manual) | Mode 4 (Dev) | Mode 5 (Load) |
|---------|---------------|-------------|-----------------|--------------|---------------|
| Tutor login | ✅ | ✅ | ✅ | ✅ | ✅ |
| Classes page | ✅ | ✅ | ✅ | ✅ | ❌ |
| Create class | ✅ | ✅ | ✅ | ✅ | ❌ |
| Start/stop class | ✅ | ✅ | ✅ | ✅ | ❌ |
| Roll call | ✅ | ✅ | ✅ | ✅ | ❌ |
| Mark attendance | ❌ | ❌ | ✅ | ✅ | ❌ |
| Breakaway groups | ✅ | ✅ | ✅ | ✅ | ❌ |
| Group customization | ❌ | ❌ | ✅ | ✅ | ❌ |
| Student permissions | ✅ | ✅ | ✅ | ✅ | ❌ |
| 4 students login | ✅ | ✅ | ✅ | ❌ | ✅ |
| Concurrent load | ❌ | ❌ | ❌ | ❌ | ✅ |
| Export attendance | ❌ | ❌ | ✅ | ✅ | ❌ |
| Group work grading | ❌ | ❌ | ✅ | ✅ | ❌ |

---

## 🚀 QUICK START - RUN NOW

### Fastest (2 minutes):
```bash
# Terminal 1: Ensure server is running
npm run dev

# Terminal 2: Run test
npx playwright test live-teaching-full-test.spec.ts --headed
```

### Most Complete (5 minutes):
```bash
# Run with UI
npx playwright test live-teaching-full-test.spec.ts --ui
```

### Manual Validation (20 minutes):
```bash
# Open browser
google-chrome http://localhost:3000/dev/login

# Follow manual-live-test.md
```

---

## 📋 TEST FILES LOCATION

```
/home/daniel/websites/musawo/

├── tests/e2e/
│   └── live-teaching-full-test.spec.ts    ← Main automated test
│
├── e2e-live-teaching.spec.ts              ← Alternative test (older)
├── manual-live-test.md                    ← Manual test checklist
├── TUTOR-LIVE-TEACHING-TEST.md           ← Detailed test guide
├── LIVE-TEACHING-SUMMARY.md              ← Feature summary
├── simple-load-test.sh                    ← Load test script
└── HOW-TO-RUN-LIVE-TEACHING-TESTS.md     ← This file
```

---

## ✅ SUCCESS CRITERIA

After running tests, you should confirm:

- [ ] Tutor can login
- [ ] Tutor can access classes page
- [ ] Tutor can create a live class
- [ ] Tutor can start a class (go live)
- [ ] Roll call page loads
- [ ] Breakaway groups panel appears
- [ ] Can create groups (random or manual)
- [ ] Student permission toggle works
- [ ] 4 students can login concurrently
- [ ] Students see their enrolled classes
- [ ] Can stop class
- [ ] Class moves to past classes

---

## 🎯 PICK YOUR MODE AND RUN IT NOW!

**I recommend starting with Mode 1 (Automated) or Mode 4 (Dev Login) for fastest results.**

Which mode do you want to run first?

