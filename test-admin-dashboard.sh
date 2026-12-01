#!/bin/bash

# Admin Dashboard Testing Script
# This script starts the dev server and runs admin dashboard tests

set -e

echo "=================================="
echo "Admin Dashboard Test Script"
echo "=================================="
echo ""

# Check if dev server is running
if ! curl -s http://localhost:3000 > /dev/null 2>&1; then
    echo "⚠️  Dev server is not running!"
    echo ""
    echo "Please start the dev server in another terminal:"
    echo "  cd /home/daniel/websites/musawo"
    echo "  npm run dev"
    echo ""
    echo "Then run this script again."
    exit 1
fi

echo "✓ Dev server is running"
echo ""

# Run admin dashboard tests
echo "Running Admin Dashboard E2E Tests..."
echo "======================================"
echo ""

npx playwright test e2e/admin-a2-dashboard.spec.ts --reporter=list

EXIT_CODE=$?

echo ""
echo "======================================"
if [ $EXIT_CODE -eq 0 ]; then
    echo "✅ All tests passed!"
else
    echo "❌ Some tests failed. Check the output above."
fi
echo "======================================"

exit $EXIT_CODE
