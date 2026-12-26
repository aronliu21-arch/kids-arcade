"""One player: layout at each size (mac ipad up side) and, with "ipad acts", every activity (muted). Needs python3 -m http.server 8765 at the repo root."""
import sys
from playwright.sync_api import sync_playwright
U="http://localhost:8765/games/lab/capy-forest/index.html"
SZ={"mac":(1280,800,1,0),"ipad":(1180,820,1,1),"up":(393,660,1,1),"side":(750,340,1,1)}
OVER="""()=>{const r=[];const W=innerWidth,H=innerHeight;if(document.documentElement.scrollHeight>H+1)r.push('page scroll');
document.querySelectorAll('button,#say,#toast,#card,#pbox,h1,p,#items div').forEach(e=>{const b=e.getBoundingClientRect();if(!b.width||getComputedStyle(e).visibility=='hidden'||+getComputedStyle(e).opacity==0)return;
if(b.left<-1||b.top<-1||b.right>W+1||b.bottom>H+1)r.push('off '+(e.id||e.dataset.id||e.dataset.p||e.dataset.h||e.textContent.slice(0,20)));if(e.tagName=='BUTTON'&&(b.width<47||b.height<47))r.push('small '+(e.id||e.dataset.id||e.dataset.p||e.dataset.h)+' '+Math.round(b.width)+'x'+Math.round(b.height));if(e.scrollWidth>e.clientWidth+2&&e.tagName!='P')r.push('overflow '+(e.id||e.dataset.id||e.dataset.p||e.textContent.slice(0,25)))});
const c=document.querySelectorAll('#card,#pbox,#items');c.forEach(e=>{if(e.clientHeight&&e.scrollHeight>e.clientHeight+1)r.push('inner scroll '+e.id)});return [...new Set(r)]}"""
with sync_playwright() as p:
  b=p.chromium.launch(executable_path="/opt/pw-browsers/chromium",args=["--use-gl=swiftshader","--enable-unsafe-swiftshader","--mute-audio"])
  for n in [q for q in sys.argv[1:] if q in SZ]:
    w,h,d,t=SZ[n];c=b.new_context(viewport={"width":w,"height":h},device_scale_factor=d,has_touch=bool(t));g=c.new_page();er=[]
    g.on("pageerror",lambda e:er.append(str(e)[:200]));g.on("console",lambda m:er.append(m.text[:200]) if m.type=="error" else None)
    g.route("**/*",lambda r:r.continue_() if "localhost" in r.request.url else r.abort())
    g.goto(U);g.wait_for_function("window.__test");g.evaluate("__test.pause()");T=lambda s:g.evaluate(f"__test.run({s})")
    shot=lambda k:g.screenshot(path=f"/tmp/capy-{n}-{k}.jpg",type="jpeg",quality=70)
    print(n,"start",g.evaluate(OVER));T(.1);shot("start")
    g.evaluate("document.getElementById('go').click()");T(1);print(n,"play",g.evaluate(OVER));shot("play")
    g.evaluate("document.getElementById('swap').click()");print(n,"pick",g.evaluate(OVER));shot("pick");g.evaluate("document.getElementById('pdone').click()")
    g.evaluate("document.getElementById('score').click()");print(n,"list",g.evaluate(OVER));shot("list");g.evaluate("document.getElementById('close').click()")
    for q in(0,1,2,3):
        g.evaluate(f"__test.page({q})");print(n,"book",q,g.evaluate(OVER));shot(f"book{q}")
        g.evaluate("document.getElementById('close').click()")
    if n=="ipad" and "acts" in sys.argv:
      ids="eat drink bath shower pee poop play sleep roll dig stand wash shake flop orange friend climb run".split()
      for i in ids:
        a=g.evaluate("__test.state().done");g.evaluate(f"__test.act('{i}')");T(16);s=g.evaluate("__test.state()");print(i,"ok" if s["done"]>a else "NOT MARKED",s["act"])
      g.evaluate("__test.act('run')")
      for i in "v_hi v_share v_play v_soak v_nap".split():
        a=g.evaluate("__test.state().done");g.evaluate("__test.act('friend')");T(12);g.evaluate(f"__test.hint('{i}')");T(10);print(i,g.evaluate("__test.state().done")-a)
      for s in ["__test.go(4.6,3);T('carry')x3","tunnel","bridge"]:pass
      g.evaluate("__test.go(4.6,3);__test.hint('carry');__test.hint('carry');__test.hint('carry');__test.go(-8.6,-1.2);__test.hint('stash')")
      for k in("t1","t2"):
        g.evaluate("__test.go(-7.6,4.6);__test.hint('tube')");T(4);g.evaluate(f"__test.hint('{k}')");T(4)
      g.evaluate("__test.go(6.8,-1.4);__test.walk(7.3,-2.8)");T(6);print("top",g.evaluate("__test.state()"))
      g.evaluate("__test.hint('slide')");T(5)
      for x,z,y in[(0,-6.3,0),(-3.4,-9.4,0),(10.6,3,0),(-10.8,-4,0),(-8,8.7,0),(9.2,-6.1,2.2)]:
        g.evaluate(f"__test.go({x},{z},{y})");T(.2)
      print("final",g.evaluate("__test.state()"),g.evaluate("[...document.querySelectorAll('#score')].map(e=>e.innerText)"))
    print(n,"errors",er)
