#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "$0")" && pwd)"

echo "=== Seeding database ==="
(cd "$ROOT_DIR/backend" && rm -f data/gateway-stats.db && DB_PATH="$ROOT_DIR/backend/data/gateway-stats.db" npx ts-node scripts/seed.ts)

echo "=== Starting backend (port 3000) ==="
(cd "$ROOT_DIR/backend" && npm run start:dev) &
BACKEND_PID=$!

echo "=== Starting frontend (port 5173) ==="
(cd "$ROOT_DIR/frontend" && npm run dev) &
FRONTEND_PID=$!

cleanup() {
  echo ""
  echo "=== Shutting down ==="
  kill $BACKEND_PID 2>/dev/null || true
  kill $FRONTEND_PID 2>/dev/null || true
  wait
}
trap cleanup EXIT INT TERM

echo ""
echo "Backend:  http://localhost:3000"
echo "Frontend: http://localhost:5173"
echo "Press Ctrl+C to stop."
wait
