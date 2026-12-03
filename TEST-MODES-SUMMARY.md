# Live Teaching Test Modes - Quick Reference

## 🎯 ALL AVAILABLE TEST MODES

You have **5 ways** to test the live teaching features:

---

## ✅ MODE 1: Automated E2E Test (Playwright)
**File:** `tests/e2e/live-teaching-full-test.spec.ts`

**Run:**
```bash
npx playwright test tests/e2e/live-teaching-full-test.spec.ts --headed
```

**Tests:**
- Tutor login → Classes page → Create class → Start class
- Roll call access
- Breakaway groups
- Student permissions
- 4 students concurrent login

**Time:** 2-3 minutes  
**Requires:** Server running (`npm run dev`)

---

## ✅ MODE 2: Playwright UI Mode (Visual)
**Run:**
```bash
npx playwright test tests/e2e/live-teaching-full-test.spec.ts --ui
```

**What you see:**
- Interactive test runner
- Real browser windows
- Step-by-step execution
- Pause and inspect features

**Time:** 3-5 minutes  
**Best for:** Watching tests run, debugging

---

## ✅ MODE 3: Manual Browser Testing
**File:** `manual-live-test.md` (checklist)

**Steps:**
1. Open 5 browser tabs/windows
2. Login:
   - Tab 1: tutor@mtc.ac.ug / Joelm@2026
   - Tabs 2-5: student1-4@mtc.ac.ug / Default@2026-2029
3. Follow checklist in `manual-live-test.md`

**Time:** 15-20 minutes  
**Best for:** Complete feature validation, UX testing

---

## ✅ MODE 4: Dev Login Quick Test
**Fastest Way!**

**Steps:**
```bash
1. Open: http://localhost:3000/dev/login
2. Click: "Instructor 1 - Mirembe Joel"
3. Navigate to: Classes
4. Test: Create class, roll call, breakaway groups
```

**Time:** 2 minutes  
**Best for:** Quick feature check, development

---

## ✅ MODE 5: Concurrent Load Test
**File:** `simple-load-test.sh`

**Run:**
```bash
./simple-load-test.sh
```

**Tests:**
- 10 users login simultaneously
- Server stability under load

**Time:** 1 minute  
**Best for:** Performance testing

---

## 🚀 RECOMMENDED: START HERE

### If you want FASTEST results (2 mins):
```bash
# Option A: Dev login (manual)
Open: http://localhost:3000/dev/login
Click: Instructor 1
Test features manually

# Option B: Automated test
npx playwright test tests/e2e/live-teaching-full-test.spec.ts --headed
```

### If you want MOST THOROUGH (20 mins):
```bash
# 1. Run automated test first
npx playwright test tests/e2e/live-teaching-full-test.spec.ts --ui

# 2. Then manual test with 5 browsers
Follow: manual-live-test.md checklist
```

---

## 📊 WHAT GETS TESTED

| Feature | Auto (Mode 1) | UI (Mode 2) | Manual (Mode 3) | Dev (Mode 4) | Load (Mode 5) |
|---------|:-------------:|:-----------:|:---------------:|:------------:|:-------------:|
| Tutor login | ✅ | ✅ | ✅ | ✅ | ✅ |
| Create class | ✅ | ✅ | ✅ | ✅ | ❌ |
| Start/go live | ✅ | ✅ | ✅ | ✅ | ❌ |
| Roll call | ✅ | ✅ | ✅ | ✅ | ❌ |
| Mark attendance | ❌ | ❌ | ✅ | ✅ | ❌ |
| Breakaway groups | ✅ | ✅ | ✅ | ✅ | ❌ |
| Rename groups | ❌ | ❌ | ✅ | ✅ | ❌ |
| Group Meet links | ❌ | ❌ | ✅ | ✅ | ❌ |
| Move students | ❌ | ❌ | ✅ | ✅ | ❌ |
| Student perms | ✅ | ✅ | ✅ | ✅ | ❌ |
| 4 students login | ✅ | ✅ | ✅ | ❌ | ✅ |
| Export attendance | ❌ | ❌ | ✅ | ✅ | ❌ |
| Concurrent load | ❌ | ❌ | ❌ | ❌ | ✅ |

---

## 🎯 MY RECOMMENDATION

**START WITH MODE 4 (Dev Login) - It's the fastest way to actually TEST features:**

```bash
# Step 1: Open browser
http://localhost:3000/dev/login

# Step 2: Click "Instructor 1 - Mirembe Joel"
# (Instant login, no password)

# Step 3: Click "Classes" in menu

# Step 4: Try these features:
✓ Create a live class
✓ Start the class
✓ Click "Roll call"
✓ Click "Breakaway Groups"
✓ Try "Assign randomly"
✓ Try "Pick by name"
✓ Toggle "Students may speak"

# Time: 2-5 minutes
```

---

## 🐛 IF TESTS FAIL

### Automated test timeout:
```bash
# Try with more time:
# Edit test file, change: test.setTimeout(300000);

# Or run in debug mode:
npx playwright test tests/e2e/live-teaching-full-test.spec.ts --debug
```

### Manual test - feature not working:
1. Check server logs for errors
2. Check browser console for JS errors
3. Verify user has permissions
4. Verify students are enrolled in courses
5. Document the issue

### Dev login not working:
- Check if DEV_PAGES_ENABLED=true in .env
- Restart server

---

## 📁 ALL TEST FILES

```
tests/e2e/live-teaching-full-test.spec.ts    ← Automated E2E test
manual-live-test.md                          ← Manual test checklist
TUTOR-LIVE-TEACHING-TEST.md                 ← Detailed test guide
LIVE-TEACHING-SUMMARY.md                    ← Feature summary
simple-load-test.sh                          ← Load test
HOW-TO-RUN-LIVE-TEACHING-TESTS.md          ← Detailed instructions
TEST-MODES-SUMMARY.md                       ← This file
```

---

## ✅ ACTUAL TESTING STATUS

**Code Analysis:** ✅ Done
- All features exist in code
- API endpoints implemented
- UI components built
- Database models ready

**Automated Testing:** ⚠️ Attempted (timeout issue)
- Test created and ready
- Needs troubleshooting

**Manual Testing:** ⬜ **YOUR TURN!**
- **This is what you need to do NOW**
- Pick Mode 3 or Mode 4
- Actually click buttons
- Document what happens

---

## 🎯 ACTION REQUIRED

**I (the AI) have done:**
- ✅ Analyzed all code
- ✅ Confirmed features exist
- ✅ Created 5 different test modes
- ✅ Created test scripts
- ✅ Created documentation

**YOU need to do:**
- ⬜ Pick a mode (recommend Mode 4)
- ⬜ Actually run the test
- ⬜ Click the buttons
- ⬜ See if features work
- ⬜ Report back what happens

**Let's do MODE 4 together right now:**
1. Open: http://localhost:3000/dev/login
2. Tell me what you see
3. Click "Instructor 1"
4. Tell me what happens
5. Navigate to Classes
6. Try to create a class
7. Report results

