#!/usr/bin/env bash
# Checks that a deployed site answers and serves this commit's assets.
# Usage: smoke-test.sh <base-url>
set -euo pipefail

BASE_URL="${1%/}"
# "<url path>=<repo file>"; /index.html redirects to /, so the page is checked at /
FILES=("/=index.html" "/css/sections/project-testimonial-cards.css=css/sections/project-testimonial-cards.css" "/js/contact-form.js=js/contact-form.js")
ATTEMPTS=${ATTEMPTS:-6}

# Returns 0 when the served file is byte-identical to the checked-out one.
matches_repo() {
  local path="${1%%=*}" file="${1#*=}"
  local served
  served=$(curl -fsS "$BASE_URL$path?ci=${GITHUB_SHA:-local}" | sha256sum | cut -d' ' -f1) || return 1
  [ "$served" = "$(sha256sum "$file" | cut -d' ' -f1)" ]
}

# A fresh workers.dev hostname can answer 404 for a few seconds after deploy
for ((i = 1; i <= ATTEMPTS; i++)); do
  curl -fsS -o /dev/null "$BASE_URL/" && break
  [ "$i" -eq "$ATTEMPTS" ] && { echo "::error::$BASE_URL/ is not reachable"; exit 1; }
  sleep 10
done

for file in "${FILES[@]}"; do
  for ((i = 1; i <= ATTEMPTS; i++)); do
    matches_repo "$file" && { echo "ok  $file"; continue 2; }
    sleep 10
  done
  echo "::error::$BASE_URL${file%%=*} does not match this commit"
  exit 1
done
