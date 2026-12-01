#!/bin/bash
set -e

echo "🚀 Starting Admin Tabs Test Script"
echo "=================================="

# Kill any existing dev servers
echo "📌 Stopping existing servers..."
pkill -f "next dev" 2>/dev/null || true
sleep 2

# Start Docker services
echo "🐳 Starting Docker services..."
cd /home/daniel/websites/musawo
docker compose up -d postgres redis
sleep 5

# Wait for PostgreSQL
echo "⏳ Waiting for PostgreSQL..."
until docker compose exec -T postgres pg_isready -U mtc -d mtc_db -q 2>/dev/null; do
  echo "   Waiting for database..."
  sleep 2
done
echo "✓ PostgreSQL ready"

# Start dev server
echo "🌐 Starting Next.js dev server..."
npm run dev > /tmp/nextjs-dev.log 2>&1 &
DEV_PID=$!
echo "   Dev server PID: $DEV_PID"

# Wait for dev server
echo "⏳ Waiting for dev server..."
for i in {1..30}; do
  if curl -s http://localhost:3000 >/dev/null 2>&1; then
    echo "✓ Server ready on http://localhost:3000"
    PORT=3000
    break
  elif curl -s http://localhost:3001 >/dev/null 2>&1; then
    echo "✓ Server ready on http://localhost:3001"
    PORT=3001
    break
  fi
  sleep 2
done

if [ -z "$PORT" ]; then
  echo "❌ Server failed to start"
  exit 1
fi

# Set environment variables for tests
export E2E_BASE_URL="http://localhost:$PORT"
export PRESENTATION_PASSWORD='{"admin@mtc.ac.ug":"Demo1234!","director@mtc.ac.ug":"Demo1234!","principal@mtc.ac.ug":"Demo1234!","tutor@mtc.ac.ug":"Demo1234!","student1@mtc.ac.ug":"Demo1234!","student.full@example.com":"Demo1234!"}'

# Run the admin tabs tests
echo ""
echo "🧪 Running Admin Tabs Tests..."
echo "================================"
npx playwright test e2e/admin-all-tabs-detailed.spec.ts --reporter=list --timeout=60000

echo ""
echo "✅ Tests complete!"
