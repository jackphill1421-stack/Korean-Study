# 한국어 공부 · Korean Study

A beginner → TOPIK I Korean course that installs on an iPhone home screen: 13 units of lessons and roleplays, a conjugation/particle drill sandbox, Hanja roots, spaced-repetition flashcards, and the 카페 & 편의점 알바 shop game.

**Open it:** the GitHub Pages link for this repo (Settings → Pages shows it).

## Install on iPhone
1. Open the link in **Safari**.
2. Tap **Share** → **Add to Home Screen** → **Add**.
3. Open it from the new 한 icon. It works offline after the first launch.

Progress is saved on the phone (separately from Safari and from the claude.ai version). Use **Data & Backup → Download** now and then and save the file to Files/iCloud. Deleting the home-screen icon deletes its data.

## Updates
Push to `main`. GitHub Pages republishes in about a minute; the app shows **“Update ready”** the next time it’s opened. Progress is untouched — it lives in localStorage under `korean_app_v1`, and `sanitizeState` migrates older saves.
**Never rename this repo or change the Pages URL** — the saved data is tied to the address.

## Building
```sh
sh src/build.sh     # needs Node 18+ and Python 3
```
- Source lives in `src/parts/` and is concatenated into `src/KoreanStudyApp.jsx` (single React file, Tailwind core classes, lucide-react icons).
- `src/build.py` writes the home-screen app (`index.html`, `sw.js`, `manifest.webmanifest`) to the repo root and a single-file artifact copy to `src/dist/index.html`.
- Bump `APP_VERSION` in `src/parts/30_core.jsx` on each release; it shows at the bottom of Settings.
- `src/tests/` has Node checks for the conjugation engine, curriculum, dictionary coverage, Hanja data and the shop game’s order generator; `build.sh` runs them.
- Icons: `python3 src/tools/make_icons.py` (needs Playwright + Chrome).
