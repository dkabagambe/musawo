#!/bin/bash

# Live Class Feature Verification Script
# Checks that all required files and APIs exist

echo "=================================="
echo "Live Class Feature Verification"
echo "=================================="
echo ""

PASS=0
FAIL=0

check_file() {
    if [ -f "$1" ]; then
        echo "✓ $1"
        ((PASS++))
    else
        echo "✗ MISSING: $1"
        ((FAIL++))
    fi
}

check_dir() {
    if [ -d "$1" ]; then
        echo "✓ $1/"
        ((PASS++))
    else
        echo "✗ MISSING: $1/"
        ((FAIL++))
    fi
}

echo "Checking Pages..."
check_file "src/app/(tutor)/tutor/classes/page.tsx"
check_file "src/app/(tutor)/tutor/attendance/page.tsx"
check_file "src/app/(tutor)/tutor/attendance/AttendanceManager.tsx"

echo ""
echo "Checking API Routes..."
check_file "src/app/api/tutor/classes/route.ts"
check_file "src/app/api/tutor/attendance/route.ts"
check_file "src/app/api/tutor/attendance/export/route.tsx"
check_file "src/app/api/tutor/attendance/export/AttendancePdf.tsx"
check_file "src/app/api/groups/[classId]/route.ts"
check_file "src/app/api/groups/[classId]/students/route.ts"
check_file "src/app/api/groups/[classId]/work/route.ts"

echo ""
echo "Checking Live Components..."
check_file "src/components/live/PresentationPanel.tsx"
check_file "src/components/live/GroupPanel.tsx"
check_file "src/components/live/GroupWorkPanel.tsx"

echo ""
echo "Checking Database Schema..."
if grep -q "model LiveClass" prisma/schema.prisma; then
    echo "✓ LiveClass model exists"
    ((PASS++))
else
    echo "✗ MISSING: LiveClass model"
    ((FAIL++))
fi

if grep -q "model Attendance" prisma/schema.prisma; then
    echo "✓ Attendance model exists"
    ((PASS++))
else
    echo "✗ MISSING: Attendance model"
    ((FAIL++))
fi

if grep -q "model ClassGroup" prisma/schema.prisma; then
    echo "✓ ClassGroup model exists"
    ((PASS++))
else
    echo "✗ MISSING: ClassGroup model"
    ((FAIL++))
fi

if grep -q "model ClassGroupMember" prisma/schema.prisma; then
    echo "✓ ClassGroupMember model exists"
    ((PASS++))
else
    echo "✗ MISSING: ClassGroupMember model"
    ((FAIL++))
fi

echo ""
echo "=================================="
echo "Results: $PASS passed, $FAIL failed"
echo "=================================="

if [ $FAIL -eq 0 ]; then
    echo "✅ All live class features are in place!"
    exit 0
else
    echo "❌ Some features are missing!"
    exit 1
fi
