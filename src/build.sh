#!/bin/sh
# Rebuilds the app. Run from anywhere:  sh src/build.sh
# Writes the home-screen app to the repo root (index.html, sw.js, manifest.webmanifest)
# and a single-file copy for the claude.ai artifact to src/dist/index.html.
set -e
cd "$(dirname "$0")"
[ -d node_modules ] || npm install --no-audit --no-fund
mkdir -p dist
cat parts/00_head.jsx parts/10_curriculum_full.jsx parts/15_hanja_data.jsx parts/16_game_data.jsx parts/20_hangul_data.jsx parts/30_core.jsx parts/35_widgets.jsx parts/40_ui.jsx parts/45_hanja_ui.jsx parts/46_game_art.jsx parts/47_game_ui.jsx > KoreanStudyApp.jsx
npx esbuild main.jsx --bundle --minify --format=iife --define:process.env.NODE_ENV=\"production\" --jsx=automatic --outfile=dist/app.js
npx tailwindcss -c tailwind.config.js -i in.css -o dist/app.css --minify
python3 build.py ..
for t in tests/test_*.js; do node "$t" > /dev/null || { echo "TEST FAILED: $t"; exit 1; }; done
echo "Build OK — commit and push to publish."
