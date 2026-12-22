#!/usr/bin/env bash
# Joins the page and its script parts into one self-contained dist/index.html.
set -euo pipefail
cd "$(dirname "$0")"
mkdir -p dist
cat src/page.html src/01-world.js src/02-farm.js src/03-creatures.js src/04-farmer.js src/05-gameplay.js src/06-main.js > dist/index.html
echo "Built dist/index.html ($(wc -c < dist/index.html) bytes)"
