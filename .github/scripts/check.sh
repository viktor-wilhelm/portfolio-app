#!/usr/bin/env bash
# Quality checks, run by Cloudflare Workers Builds as build command (npm run check).
# Fails the build on console.log in shipped JS or on JS files over 400 lines.
set -uo pipefail

MAX_LINES=400
fail=0

if grep -rn "console\.log" js worker.js src; then
  echo "error: remove console.log before deploying"
  fail=1
fi

for file in js/*.js worker.js src/*.js; do
  lines=$(grep -c "" "$file")
  if [ "$lines" -gt "$MAX_LINES" ]; then
    echo "error: $file has $lines lines (max $MAX_LINES)"
    fail=1
  fi
done

[ "$fail" -eq 0 ] && echo "checks passed"
exit "$fail"
