#!/usr/bin/env bash
# Simple script to install dependencies for web and mobile
set -euo pipefail
ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

install_dir() {
  local dir="$1"
  echo "Installing in $dir"
  pushd "$dir" >/dev/null
  if npm install; then
    echo "OK: installed $dir"
  else
    echo "Retrying with --legacy-peer-deps"
    npm install --legacy-peer-deps
  fi
  popd >/dev/null
}

install_dir "$ROOT_DIR/apps/web"
install_dir "$ROOT_DIR/apps/mobile"

echo "Done. Start web: cd apps/web && npm run dev"
echo "Start mobile: cd apps/mobile && npx expo start"
