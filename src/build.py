# Builds two outputs from dist/app.js + dist/app.css:
#   dist/index.html           single-file page for the claude.ai artifact
#   <site>/index.html, sw.js, manifest.webmanifest   the iPhone home-screen app (GitHub Pages)
# Usage: python3 build.py [site_dir]   (default: ./site)
import sys, os, json, hashlib
here = os.path.dirname(os.path.abspath(__file__))
site = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else os.path.join(here, 'site'))
js = open(os.path.join(here, 'dist/app.js')).read().replace('</script', '<\\/script')
css = open(os.path.join(here, 'dist/app.css')).read()

def page(pwa):
    head_pwa = '''<meta name="theme-color" content="#ffffff">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="default">
<meta name="apple-mobile-web-app-title" content="한국어">
<link rel="manifest" href="manifest.webmanifest">
<link rel="apple-touch-icon" href="icons/apple-touch-icon.png">
<link rel="icon" type="image/png" sizes="32x32" href="icons/favicon-32.png">
''' if pwa else ''
    viewport = 'width=device-width, initial-scale=1, viewport-fit=cover' if pwa else 'width=device-width, initial-scale=1'
    return f'''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="{viewport}">
<title>Korean Study</title>
{head_pwa}<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link id="noto-sans-kr-font" rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@400;500;700;900&display=swap">
<style>
/* VOICE: calm, encouraging study tool. IDEA: a 원고지 manuscript-paper notebook on hanji.
   PICTURE: the working app itself — skill tree, lesson cards, practice pad.
   COLOUR: warm paper ground, taegeuk blue as the working colour, taegeuk red as the sharp accent.
   TYPE: Noto Sans KR throughout. LAYOUT: single column, bottom tab bar, phone-first. */
{css}
html,body{{background:#fafaf9;margin:0;-webkit-text-size-adjust:100%}}
@media (prefers-reduced-motion:reduce){{*,*::before,*::after{{animation:none!important;transition:none!important}}}}
</style>
</head>
<body>
<div id="root"><p style="font:16px system-ui;padding:24px;color:#57534e">Loading Korean Study…</p></div>
<script>{js}</script>
</body>
</html>'''

artifact = page(False)
open(os.path.join(here, 'dist/index.html'), 'w').write(artifact)

os.makedirs(site, exist_ok=True)
html = page(True)
open(os.path.join(site, 'index.html'), 'w').write(html)
version = hashlib.sha256(html.encode()).hexdigest()[:12]
manifest = {
    "name": "한국어 공부 · Korean Study", "short_name": "한국어", "description": "Beginner → TOPIK I Korean course with lessons, drills, flashcards and a café game.",
    "start_url": "./", "scope": "./", "display": "standalone", "orientation": "portrait",
    "background_color": "#FAFAF9", "theme_color": "#FFFFFF", "lang": "ko",
    "icons": [
        {"src": "icons/icon-192.png", "sizes": "192x192", "type": "image/png"},
        {"src": "icons/icon-512.png", "sizes": "512x512", "type": "image/png"},
        {"src": "icons/icon-maskable-512.png", "sizes": "512x512", "type": "image/png", "purpose": "maskable"},
    ],
}
open(os.path.join(site, 'manifest.webmanifest'), 'w').write(json.dumps(manifest, ensure_ascii=False, indent=2))
sw = open(os.path.join(here, 'sw.template.js')).read().replace('__VERSION__', version)
open(os.path.join(site, 'sw.js'), 'w').write(sw)
open(os.path.join(site, '.nojekyll'), 'w').write('')
print(f'artifact {len(artifact)} bytes · site {len(html)} bytes · sw version {version}')
