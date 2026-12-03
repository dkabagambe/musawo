#!/bin/bash

# Quick Load Test - Opens the dev login page so you can test all roles manually

echo "🚀 MTC System - Quick Multi-User Test"
echo "======================================"
echo ""
echo "Opening dev login page in your browser..."
echo "URL: http://localhost:3000/dev/login"
echo ""
echo "On that page, you'll find all 10 test accounts with one-click login buttons:"
echo ""
echo "  👑 Director (director@mtc.ac.ug)"
echo "  🎓 Principal (principal@mtc.ac.ug)"
echo "  📋 Admin (admin@mtc.ac.ug)"
echo "  🖥️  IT Admin (itadmin@mtc.ac.ug)"
echo "  👨 Tutor (tutor@mtc.ac.ug)"
echo "  👨 Tutor1 (tutor1@mtc.ac.ug)"
echo "  🎓 Student1-4 (student1-4@mtc.ac.ug)"
echo ""
echo "To test concurrent access:"
echo "  1. Open multiple browser windows/tabs"
echo "  2. Log in as different users in each"
echo "  3. Perform actions simultaneously"
echo ""
echo "Automated test results available in LOAD-TEST-RESULTS.md"
echo ""

# Try to open in browser (works on most Linux systems with xdg-open)
if command -v xdg-open &> /dev/null; then
    xdg-open "http://localhost:3000/dev/login" 2>/dev/null &
elif command -v sensible-browser &> /dev/null; then
    sensible-browser "http://localhost:3000/dev/login" 2>/dev/null &
else
    echo "⚠️  Could not auto-open browser. Please manually visit:"
    echo "   http://localhost:3000/dev/login"
fi

echo ""
echo "Press Ctrl+C to exit"
echo ""

# Keep script running
sleep infinity
