#!/bin/bash
# Find pages that still need component migration

echo "=== Pages with raw <table> elements ==="
echo ""
find src/app -name "page.tsx" -type f | xargs grep -l "<table" | sort
echo ""
echo "Total: $(find src/app -name "page.tsx" -type f | xargs grep -l "<table" | wc -l) pages"
echo ""

echo "=== Pages with portal-page-header class (old header style) ==="
echo ""
find src/app -name "page.tsx" -type f | xargs grep -l "portal-page-header" | sort
echo ""
echo "Total: $(find src/app -name "page.tsx" -type f | xargs grep -l "portal-page-header" | wc -l) pages"
echo ""

echo "=== Pages already using DataTable ==="
echo ""
find src/app -name "page.tsx" -type f | xargs grep -l "DataTable" | sort
echo ""
echo "Total: $(find src/app -name "page.tsx" -type f | xargs grep -l "DataTable" | wc -l) pages"
echo ""

echo "=== Pages already using PageHeader ==="
echo ""
find src/app -name "page.tsx" -type f | xargs grep -l "PageHeader" | sort
echo ""
echo "Total: $(find src/app -name "page.tsx" -type f | xargs grep -l "PageHeader" | wc -l) pages"
