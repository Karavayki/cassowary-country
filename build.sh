#!/usr/bin/env bash
# Joins the page, the glTF loader, the two embedded models and the game script into one
# self-contained dist/index.html.
set -euo pipefail
cd "$(dirname "$0")"
mkdir -p dist
{
  cat src/page.html
  cat vendor/GLTFLoader.js
  echo '</script><script>'
  printf 'const GLB_FARMER = "%s";\n' "$(base64 -w0 assets/farmer.glb)"
  printf 'const GLB_DOG = "%s";\n' "$(base64 -w0 assets/dog.glb)"
  # recorded animal sounds, several takes each (name_1.mp3, name_2.mp3, ...); see the README credits
  printf 'const SND = {'
  for f in assets/sounds/*.mp3; do [ -e "$f" ] || continue; n=$(basename "$f" .mp3); printf '"%s":"%s",' "$n" "$(base64 -w0 "$f")"; done
  printf '};\n'
  echo '</script><script>'
  cat src/00-assets.js src/01-world.js src/02-farm.js src/03-creatures.js src/04-farmer.js src/05-gameplay.js src/05b-wildlife.js src/06-main.js
} > dist/index.html
echo "Built dist/index.html ($(wc -c < dist/index.html) bytes)"
