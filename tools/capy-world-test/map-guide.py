"""Hand guide, map hops to every place, eat and bath at one screen size (muted). http.server 8765 at the repo root, then: map-guide.py mac|ipad|up|side"""
import sys
from playwright.sync_api import sync_playwright
OVER="""()=>{const r=[];const W=innerWidth,H=innerHeight;if(document.documentElement.scrollHeight>H+1)r.push('page scroll');
document.querySelectorAll('button,#say,#toast,#card,#pbox,h1,p,#items div').forEach(e=>{const b=e.getBoundingClientRect();if(!b.width||getComputedStyle(e).visibility=='hidden'||+getComputedStyle(e).opacity==0)return;
if(b.left<-1||b.top<-1||b.right>W+1||b.bottom>H+1)r.push('off '+(e.id||e.dataset.id||e.dataset.p||e.dataset.h||e.textContent.slice(0,20)));if(e.tagName=='BUTTON'&&(b.width<47||b.height<47))r.push('small '+(e.id||e.dataset.id||e.dataset.p||e.dataset.h)+' '+Math.round(b.width)+'x'+Math.round(b.height));if(e.scrollWidth>e.clientWidth+2&&e.tagName!='P')r.push('overflow '+(e.id||e.dataset.id||e.dataset.p||e.textContent.slice(0,25)))});
const c=document.querySelectorAll('#card,#pbox,#items');c.forEach(e=>{if(e.clientHeight&&e.scrollHeight>e.clientHeight+1)r.push('inner scroll '+e.id)});return [...new Set(r)]}"""
SZ={"mac":(1280,800,1,0),"ipad":(1180,820,1,1),"up":(393,660,1,1),"side":(750,340,1,1)}
n=sys.argv[1]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/opt/pw-browsers/chromium",args=["--use-gl=swiftshader","--enable-unsafe-swiftshader","--mute-audio"])
    w,h,d,t=SZ[n];c=b.new_context(viewport={"width":w,"height":h},has_touch=bool(t));g=c.new_page();er=[]
    g.on("pageerror",lambda e:er.append(str(e)[:300]))
    g.route("**/*",lambda r:r.continue_() if "localhost" in r.request.url else r.abort())
    g.goto("http://localhost:8765/games/lab/capy-forest/index.html");g.wait_for_function("window.__test");g.evaluate("__test.pause()")
    T=lambda s:g.evaluate(f"__test.run({s})")
    shot=lambda k:g.screenshot(path=f"/tmp/capy-v11-{n}-{k}.jpg",type="jpeg",quality=65)
    hand=lambda:g.evaluate("(()=>{const e=document.getElementById('hand');return e.classList.contains('hide')?null:[e.style.left,e.style.top]})()")
    g.evaluate("document.getElementById('go').click()");T(3.2);print(n,"hand1",hand(),g.evaluate(OVER));shot("hand1")
    g.evaluate("__test.walk(3,4)");T(4);T(3.2);print("hand2",hand());g.evaluate("document.getElementById('bJump').click()");T(.4);T(4);print("hand3",hand())
    g.evaluate("document.getElementById('bMap').click()");T(.2);print("map",hand(),g.evaluate(OVER));shot("map")
    ids=g.evaluate("[...document.querySelectorAll('.mz')].map(e=>e.outerHTML.slice(0,90))")
    print(ids[:1])
    num=len(ids);bad=[]
    for i in list(range(num))+list(range(num-1,-1,-1)):
        if g.evaluate("document.getElementById('map').classList.contains('hide')"):g.evaluate("document.getElementById('bMap').click()")
        g.evaluate(f"document.querySelectorAll('.mz')[{i}].click()");g.wait_for_timeout(330);T(.5)
        s=g.evaluate("__test.state()");print(i,{k:s[k] for k in s if k in('x','z','zone','place','mood')},g.evaluate("document.getElementById('say').innerText.replace(/\\s+/g,' ')")[:60],g.evaluate(OVER))
        if i==3:shot("place3")
    g.evaluate("__test.go(0,2)");g.evaluate("__test.act('eat')")
    for k in range(40):
        T(.25)
        if g.evaluate("__test.state().act"):break
    T(1);shot("eat1");T(1.2);shot("eat2");T(6)
    g.evaluate("__test.act('bath')");T(8);shot("bath")
    print("errors",er);b.close()
