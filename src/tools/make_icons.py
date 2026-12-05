# Renders the home-screen icons with headless Chrome. Run once (or when the design changes).
import os
from playwright.sync_api import sync_playwright
import sys
OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(__file__), '..', '..', 'icons')
def svg(pad=0.0):
    # pad = fraction of extra safe-zone margin (maskable icons need ~10–20%)
    s = 1 - 2 * pad
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" width="1024" height="1024">
  <rect x="0" y="0" width="1024" height="1024" fill="#F8F1E2"/>
  <g transform="translate({512 - 512*s} {512 - 512*s}) scale({s})">
    <g opacity=".07" stroke="#7a5c33" stroke-width="3">{''.join(f'<line x1="0" y1="{y}" x2="1024" y2="{y}"/>' for y in range(128, 1024, 128))}{''.join(f'<line x1="{x}" y1="0" x2="{x}" y2="1024"/>' for x in range(128, 1024, 128))}</g>
    <text x="480" y="690" text-anchor="middle" font-family="Noto Sans CJK KR" font-weight="900" font-size="600" fill="#0B3C8C">한</text>
    <circle cx="836" cy="836" r="84" fill="#CD2E3A"/>
    <path d="M836 778 a29 29 0 0 1 0 58 a29 29 0 0 0 0 58 a58 58 0 0 1 0 -116z" fill="#0B3C8C" opacity=".92"/>
  </g>
</svg>'''
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    for name, size, pad in [('apple-touch-icon.png', 180, 0), ('icon-192.png', 192, 0), ('icon-512.png', 512, 0), ('icon-maskable-512.png', 512, 0.1), ('favicon-32.png', 32, 0)]:
        pg = b.new_page(viewport={'width': size, 'height': size})
        pg.set_content(f'<html><body style="margin:0;background:#F8F1E2"><div style="width:{size}px;height:{size}px">{svg(pad).replace(chr(119)+"idth=\"1024\" height=\"1024\"", "width=\"100%\" height=\"100%\"")}</div></body></html>')
        pg.wait_for_timeout(200)
        pg.screenshot(path=os.path.join(OUT, name), clip={'x': 0, 'y': 0, 'width': size, 'height': size})
        pg.close()
    b.close()
print('icons written to', os.path.abspath(OUT))
