#!/usr/bin/env python3
"""Regenerate docs/ai/GAMES.md from the repo (arcade menu + each game's version badge).
Run from the repo root:  python3 tools/gen-game-registry.py
Any AI that changes a game should run this before committing, so versions stay true."""
import re, json, os, sys
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(root)
menu = open('index.html', encoding='utf-8').read()
try: updated = json.load(open('updated.json'))
except Exception: updated = {}
rows = []
for m in re.finditer(r'en:"([^"]+)",\s*url:"([^"]+)"(.*?)kids:\[([^\]]*)\]', menu):
    en, url, mid, kids = m.groups()
    kids = [k.strip().strip('"') for k in kids.split(',') if k.strip()]
    rows.append((en.replace('’', "'"), url, kids))
def version(folder):
    for f in (folder + 'index.html', folder + 'src/shell.html'):
        if os.path.exists(f):
            t = open(f, encoding='utf-8', errors='ignore').read()
            v = re.search(r'id="kaVer"[^>]*data-v="([^"]+)"[^>]*data-d="([^"]+)"', t)
            if v: return 'v%s (%s)' % v.groups()
    return '-'
out = ['# Game registry (generated - do not hand-edit)', '',
       'Regenerate with `python3 tools/gen-game-registry.py`. Profiles: nora, lucas, milo, tester (tester = parent test shelf only).', '',
       '| Game | Folder | Profiles | Version (date) | Build |', '|---|---|---|---|---|']
for en, url, kids in sorted(rows, key=lambda r: r[1]):
    if url.startswith('http'):
        out.append('| %s | external: %s | %s | - | separate repo |' % (en, url, ', '.join(kids))); continue
    build = 'src/ + build.py (edit src/, then rebuild)' if os.path.isdir(url + 'src') else 'single file'
    out.append('| %s | `%s` | %s | %s | %s |' % (en, url, ', '.join(kids), version(url), build))
out += ['', 'Arcade menu version: ' + (re.search(r'id="kaVer" data-v="([^"]+)" data-d="([^"]+)"', menu) and 'v%s (%s)' % re.search(r'id="kaVer" data-v="([^"]+)" data-d="([^"]+)"', menu).groups() or '-')]
open('docs/ai/GAMES.md', 'w', encoding='utf-8').write('\n'.join(out) + '\n')
print('wrote docs/ai/GAMES.md with', len(rows), 'games')
