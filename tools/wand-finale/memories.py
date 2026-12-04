"""Render the 10 'memory' window images for the Wand Academy finale from the live game code.
Usage: python3 tools/wand-finale/memories.py <game-dir> <out-dir>   (serve the repo on :8765 first)
Each memory is drawn with S.year set, so the kid's portrait matches that school year."""
import sys, os
from playwright.sync_api import sync_playwright
game, out = sys.argv[1], sys.argv[2]; os.makedirs(out, exist_ok=True)
MEM = [  # (year, js expression returning scene svg)
 (1, "sc('hall',[['nora',512,250,1.05,{expr:'wow'}]])"),
 (1, "sc('library',[['nora',300,250,1,{arm:'wave',expr:'happy'}]],dragon(700,330,.55,{stage:'baby'}))"),
 (1, "sc('courtyard',[['nora',300,250,1,{arm:'wand',expr:'smirk'}],['mei',720,280,.95,{arm:'wand',flip:true}]])"),
 (2, "sc('attic',[['nora',300,250,1,{expr:'wow'}]],DIARY(700,320,1.1))"),
 (2, "sc('snow',[['nora',300,250,1,{arm:'wand',expr:'happy'}]],dragon(720,330,.55,{who:'thistle',stage:'baby'}))"),
 (2, "sc('common',[['nora',512,250,1.05,{arm:'hold',expr:'happy'}]],'<circle cx=\"760\" cy=\"330\" r=\"24\" fill=\"#fff59d\" filter=\"url(#glow)\"/>')"),
 (3, "sc('arena',[['nora',300,250,1,{arm:'wand',expr:'smirk'}],['celeste',720,270,1,{arm:'wand',flip:true}]])"),
 (3, "sc('roost',[['nora',230,250,1,{expr:'happy'}],['opal',530,270,1,{expr:'happy'}],['finn',830,270,.95,{expr:'happy',flip:true}]],PIP(700,430,.4,{expr:'closed'}))"),
 (3, "sc('clock',[['nora',300,250,1,{arm:'wand'}],['celeste',720,270,1,{arm:'wand',flip:true}]],PEN(512,200,.6,{eye:true}))"),
 (4, "sc('hall',[['nora',260,250,1,{arm:'wave',expr:'happy'}],['theo',890,270,.9,{expr:'happy',arm:'hold',flip:true}]],MIRROR(600,250,1,{arm:'wave',flip:true}))"),
]
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width': 1280, 'height': 800})
    errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto(f'http://localhost:8765/{game}/index.html'); pg.wait_for_timeout(1500); pg.add_style_tag(content='#kaVer{display:none!important}')
    for i, (yr, expr) in enumerate(MEM):
        pg.evaluate(f"""()=>{{ S.year={yr}; const s={expr};
          let d=document.getElementById('__mem'); if(!d){{ d=document.createElement('div'); d.id='__mem'; d.style.cssText='position:fixed;inset:0;z-index:99999;background:#000'; document.body.appendChild(d);}}
          d.innerHTML=s; const v=d.querySelector('svg'); v.setAttribute('width','1280'); v.setAttribute('height','800'); v.style.cssText='display:block'; }}""")
        pg.wait_for_timeout(1200)
        pg.locator('#__mem svg').first.screenshot(path=f'{out}/memory-{i}.jpg', type='jpeg', quality=90)
    print('errors', errs[:3]); b.close()
