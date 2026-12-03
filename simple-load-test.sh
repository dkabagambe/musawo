#!/bin/bash

# Simple Load Test Script for MTC System
# Tests all users by opening their dashboards in background browser sessions

BASE_URL="http://localhost:3000"

# Color codes
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
MAGENTA='\033[0;35m'
CYAN='\033[0;36m'
NC='\033[0m' # No Color

echo "================================================================================"
echo -e "${CYAN}MTC SYSTEM LOAD TEST${NC}"
echo "================================================================================"
echo ""
echo "Testing 10 concurrent users..."
echo "Server: $BASE_URL"
echo ""

# Test a single user
test_user() {
    local email=$1
    local password=$2
    local role=$3
    local user_label=$4
    
    local start_time=$(date +%s%3N)
    
    echo -e "${CYAN}[$user_label]${NC} Logging in as $email..."
    
    # Create a temporary cookie jar for this user
    local cookie_jar=$(mktemp)
    
    # Get CSRF token from login page
    csrf_response=$(curl -s -c "$cookie_jar" "$BASE_URL/signin" 2>/dev/null)
    
    if [ $? -ne 0 ]; then
        echo -e "${RED}[$user_label]${NC} ❌ Failed to reach login page"
        rm -f "$cookie_jar"
        echo "fail|0|$user_label|Failed to reach server"
        return
    fi
    
    # Attempt login via NextAuth
    login_response=$(curl -s -b "$cookie_jar" -c "$cookie_jar" \
        -X POST \
        -H "Content-Type: application/x-www-form-urlencoded" \
        -d "identifier=$email&password=$password&callbackUrl=%2F" \
        "$BASE_URL/api/auth/callback/credentials" \
        -L -w "%{http_code}" -o /dev/null 2>/dev/null)
    
    if [ "$login_response" != "200" ] && [ "$login_response" != "302" ]; then
        echo -e "${RED}[$user_label]${NC} ❌ Login failed (HTTP $login_response)"
        rm -f "$cookie_jar"
        echo "fail|0|$user_label|Login failed: $login_response"
        return
    fi
    
    echo -e "${GREEN}[$user_label]${NC} ✓ Login successful"
    sleep 0.3
    
    # Test role-specific pages
    local pages_tested=0
    local pages_success=0
    
    case $role in
        "DIRECTOR")
            test_page "$cookie_jar" "$user_label" "/director" "Dashboard" && ((pages_success++))
            ((pages_tested++))
            sleep 0.5
            test_page "$cookie_jar" "$user_label" "/director/students" "Students" && ((pages_success++))
            ((pages_tested++))
            sleep 0.5
            test_page "$cookie_jar" "$user_label" "/director/tutors" "Tutors" && ((pages_success++))
            ((pages_tested++))
            sleep 0.5
            test_page "$cookie_jar" "$user_label" "/director/programs" "Programs" && ((pages_success++))
            ((pages_tested++))
            ;;
        "PRINCIPAL")
            test_page "$cookie_jar" "$user_label" "/principal" "Dashboard" && ((pages_success++))
            ((pages_tested++))
            sleep 0.5
            test_page "$cookie_jar" "$user_label" "/principal/students" "Students" && ((pages_success++))
            ((pages_tested++))
            sleep 0.5
            test_page "$cookie_jar" "$user_label" "/principal/academics" "Academics" && ((pages_success++))
            ((pages_tested++))
            ;;
        "ADMIN")
            test_page "$cookie_jar" "$user_label" "/admin" "Dashboard" && ((pages_success++))
            ((pages_tested++))
            sleep 0.5
            test_page "$cookie_jar" "$user_label" "/admin/students" "Students" && ((pages_success++))
            ((pages_tested++))
            sleep 0.5
            test_page "$cookie_jar" "$user_label" "/admin/payments" "Payments" && ((pages_success++))
            ((pages_tested++))
            sleep 0.5
            test_page "$cookie_jar" "$user_label" "/admin/accommodation" "Accommodation" && ((pages_success++))
            ((pages_tested++))
            ;;
        "IT_ADMIN")
            test_page "$cookie_jar" "$user_label" "/admin/accounts" "Accounts" && ((pages_success++))
            ((pages_tested++))
            sleep 0.5
            test_page "$cookie_jar" "$user_label" "/admin/audit" "Audit Logs" && ((pages_success++))
            ((pages_tested++))
            sleep 0.5
            test_page "$cookie_jar" "$user_label" "/admin/settings" "Settings" && ((pages_success++))
            ((pages_tested++))
            ;;
        "TUTOR")
            test_page "$cookie_jar" "$user_label" "/tutor" "Dashboard" && ((pages_success++))
            ((pages_tested++))
            sleep 0.5
            test_page "$cookie_jar" "$user_label" "/tutor/students" "Students" && ((pages_success++))
            ((pages_tested++))
            sleep 0.5
            test_page "$cookie_jar" "$user_label" "/tutor/courses" "Courses" && ((pages_success++))
            ((pages_tested++))
            sleep 0.5
            test_page "$cookie_jar" "$user_label" "/tutor/assessments" "Assessments" && ((pages_success++))
            ((pages_tested++))
            ;;
        "STUDENT")
            test_page "$cookie_jar" "$user_label" "/student" "Dashboard" && ((pages_success++))
            ((pages_tested++))
            sleep 0.5
            test_page "$cookie_jar" "$user_label" "/student/profile" "Profile" && ((pages_success++))
            ((pages_tested++))
            sleep 0.5
            test_page "$cookie_jar" "$user_label" "/student/courses" "Courses" && ((pages_success++))
            ((pages_tested++))
            sleep 0.5
            test_page "$cookie_jar" "$user_label" "/student/results" "Results" && ((pages_success++))
            ((pages_tested++))
            sleep 0.5
            test_page "$cookie_jar" "$user_label" "/student/payments" "Payments" && ((pages_success++))
            ((pages_tested++))
            ;;
    esac
    
    local end_time=$(date +%s%3N)
    local duration=$((end_time - start_time))
    
    if [ $pages_success -eq $pages_tested ]; then
        echo -e "${GREEN}[$user_label]${NC} ✅ Completed all actions ($pages_success/$pages_tested pages) in ${duration}ms"
        rm -f "$cookie_jar"
        echo "success|$duration|$user_label|$pages_success/$pages_tested pages"
    else
        echo -e "${YELLOW}[$user_label]${NC} ⚠️  Partial success ($pages_success/$pages_tested pages) in ${duration}ms"
        rm -f "$cookie_jar"
        echo "partial|$duration|$user_label|$pages_success/$pages_tested pages"
    fi
}

# Test a single page
test_page() {
    local cookie_jar=$1
    local user_label=$2
    local path=$3
    local page_name=$4
    
    local status=$(curl -s -b "$cookie_jar" -w "%{http_code}" -o /dev/null "$BASE_URL$path" 2>/dev/null)
    
    if [ "$status" = "200" ]; then
        echo -e "${GREEN}[$user_label]${NC} ✓ $page_name: $status"
        return 0
    else
        echo -e "${RED}[$user_label]${NC} ✗ $page_name: $status"
        return 1
    fi
}

# Test all users in parallel
{
    test_user "director@mtc.ac.ug" "Director@2026" "DIRECTOR" "DIRECTOR" &
    test_user "principal@mtc.ac.ug" "Principal@2026" "PRINCIPAL" "PRINCIPAL" &
    test_user "admin@mtc.ac.ug" "Admin@2026" "ADMIN" "ADMIN" &
    test_user "itadmin@mtc.ac.ug" "Makeit@2026" "IT_ADMIN" "IT_ADMIN" &
    test_user "tutor@mtc.ac.ug" "Joelm@2026" "TUTOR" "TUTOR" &
    test_user "tutor1@mtc.ac.ug" "Tutor@2026" "TUTOR" "TUTOR1" &
    test_user "student1@mtc.ac.ug" "Default@2026" "STUDENT" "STUDENT1" &
    test_user "student2@mtc.ac.ug" "Default@2027" "STUDENT" "STUDENT2" &
    test_user "student3@mtc.ac.ug" "Default@2028" "STUDENT" "STUDENT3" &
    test_user "student4@mtc.ac.ug" "Default@2029" "STUDENT" "STUDENT4" &
    wait
} | tee /tmp/load_test_results.txt

echo ""
echo "================================================================================"
echo -e "${CYAN}LOAD TEST RESULTS${NC}"
echo "================================================================================"
echo ""

# Parse results
total=0
success=0
partial=0
fail=0
total_duration=0

while IFS='|' read -r status duration user details; do
    ((total++))
    total_duration=$((total_duration + duration))
    
    case $status in
        "success")
            ((success++))
            ;;
        "partial")
            ((partial++))
            ;;
        "fail")
            ((fail++))
            ;;
    esac
done < <(grep -E "^(success|partial|fail)\|" /tmp/load_test_results.txt)

if [ $total -gt 0 ]; then
    avg_duration=$((total_duration / total))
else
    avg_duration=0
fi

echo -e "${GREEN}✅ Successful: $success/$total${NC}"
echo -e "${YELLOW}⚠️  Partial: $partial/$total${NC}"
echo -e "${RED}❌ Failed: $fail/$total${NC}"
echo -e "${YELLOW}⏱️  Average Duration: ${avg_duration}ms${NC}"

echo ""
echo "================================================================================"
echo ""

# Cleanup
rm -f /tmp/load_test_results.txt

# Exit with error if any failures
if [ $fail -gt 0 ]; then
    exit 1
fi
