#!/bin/bash
# Comprehensive E2E Test Runner
# Tests all roles with real credentials

set -e

echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "🧪 Musawo Training Center - E2E Test Suite"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

# Set test credentials
export PRESENTATION_PASSWORD='{"director@mtc.ac.ug":"Director@2026","principal@mtc.ac.ug":"Principal@2026","admin@mtc.ac.ug":"Admin@2026","itadmin@mtc.ac.ug":"Makeit@2026","tutor@mtc.ac.ug":"Joelm@2026","tutor1@mtc.ac.ug":"Tutor@2026","student1@mtc.ac.ug":"Default@2026","student2@mtc.ac.ug":"Default@2027","student3@mtc.ac.ug":"Default@2028","student4@mtc.ac.ug":"Default@2029"}'

# Base URL for tests
export E2E_BASE_URL=${E2E_BASE_URL:-"http://localhost:3000"}

echo "📍 Testing against: $E2E_BASE_URL"
echo ""

# Check if dev server is running
if ! curl -s "$E2E_BASE_URL" > /dev/null 2>&1; then
    echo "⚠️  Warning: Dev server not responding at $E2E_BASE_URL"
    echo "   Start the dev server first: npm run dev"
    echo ""
    read -p "Continue anyway? (y/N) " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        exit 1
    fi
fi

echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "📋 Test Suite Selection"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "1. 🎯 Quick Check - All Roles Login & Dashboard (5-10 min)"
echo "2. 👨‍🎓 Student Comprehensive Tests (15-20 min)"
echo "3. 👨‍🏫 Tutor Comprehensive Tests (15-20 min)"
echo "4. 👔 Admin/Principal/Director Tests (20-30 min)"
echo "5. 🚀 Full Test Suite - Everything (60-90 min)"
echo "6. 📑 All Roles Tabs Verification (30-40 min)"
echo "7. 🔍 Custom - Specify test file pattern"
echo ""

read -p "Select test suite (1-7): " choice

case $choice in
    1)
        echo ""
        echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
        echo "🎯 Running Quick Check Tests..."
        echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
        npx playwright test e2e/all-roles-quick-check.spec.ts --reporter=list
        ;;
    2)
        echo ""
        echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
        echo "👨‍🎓 Running Student Tests..."
        echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
        npx playwright test e2e/student-*.spec.ts --reporter=list
        ;;
    3)
        echo ""
        echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
        echo "👨‍🏫 Running Tutor Tests..."
        echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
        npx playwright test e2e/tutor-*.spec.ts --reporter=list
        ;;
    4)
        echo ""
        echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
        echo "👔 Running Admin/Principal/Director Tests..."
        echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
        npx playwright test e2e/admin-*.spec.ts e2e/principal-*.spec.ts e2e/director-*.spec.ts --reporter=list
        ;;
    5)
        echo ""
        echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
        echo "🚀 Running FULL Test Suite..."
        echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
        echo "⚠️  This will take 60-90 minutes!"
        echo ""
        read -p "Continue? (y/N) " -n 1 -r
        echo
        if [[ $REPLY =~ ^[Yy]$ ]]; then
            npx playwright test e2e/ --reporter=html
        else
            echo "Cancelled."
            exit 0
        fi
        ;;
    6)
        echo ""
        echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
        echo "📑 Running All Roles Tabs Verification..."
        echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
        npx playwright test e2e/all-roles-tabs-verification.spec.ts --reporter=list
        ;;
    7)
        echo ""
        read -p "Enter test file pattern (e.g., student-s3-*.spec.ts): " pattern
        echo ""
        echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
        echo "🔍 Running Custom Tests: $pattern"
        echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
        npx playwright test "e2e/$pattern" --reporter=list
        ;;
    *)
        echo "❌ Invalid selection"
        exit 1
        ;;
esac

echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "✅ Test Suite Complete!"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "📊 View detailed report: npx playwright show-report"
echo "📸 View screenshots: test-results/"
echo ""
