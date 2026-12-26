"""Camera pinch, lost touches, zoom-out button (muted, http.server 8765): zoom.py index:ipad index:up index:side"""
import sys
from playwright.sync_api import sync_playwright
OVER="""()=>{const r=[];const W=innerWidth,H=innerHeight;if(document.documentElement.scrollHeight>H+1)r.push('page scroll');
document.querySelectorAll('button,#say,#toast,#card,#pbox,h1,p,#items div').forEach(e=>{const b=e.getBoundingClientRect();if(!b.width||getComputedStyle(e).visibility=='hidden'||+getComputedStyle(e).opacity==0)return;
if(b.left<-1||b.top<-1||b.right>W+1||b.bottom>H+1)r.push('off '+(e.id||e.dataset.id||e.dataset.p||e.dataset.h||e.textContent.slice(0,20)));if(e.tagName=='BUTTON'&&(b.width<47||b.height<47))r.push('small '+(e.id||e.dataset.id||e.dataset.p||e.dataset.h)+' '+Math.round(b.width)+'x'+Math.round(b.height));if(e.scrollWidth>e.clientWidth+2&&e.tagName!='P')r.push('overflow '+(e.id||e.dataset.id||e.dataset.p||e.textContent.slice(0,25)))});
const c=document.querySelectorAll('#card,#pbox,#items');c.forEach(e=>{if(e.clientHeight&&e.scrollHeight>e.clientHeight+1)r.push('inner scroll '+e.id)});return [...new Set(r)]}"""
SZ={"ipad":(1180,820),"up":(393,660),"side":(750,340),"mac":(1280,800)}
with sync_playwright() as p:
  b=p.chromium.launch(executable_path="/opt/pw-browsers/chromium",args=["--use-gl=swiftshader","--enable-unsafe-swiftshader","--mute-audio"])
  for f,n in [a.split(":") for a in sys.argv[1:]]:
    w,h=SZ[n];c=b.new_context(viewport={"width":w,"height":h},has_touch=True,is_mobile=True);g=c.new_page();er=[];g.on("pageerror",lambda e:er.append(str(e)[:200]))
    g.route("**/*",lambda r:r.continue_() if "localhost" in r.request.url else r.abort())
    g.goto(f"http://localhost:8765/games/lab/capy-forest/{f}.html");g.wait_for_function("window.__test",timeout=60000);g.evaluate("__test.pause();document.getElementById('go').click();__test.run(1)")
    D=c.new_cdp_session(g);T=lambda t,pts:D.send("Input.dispatchTouchEvent",{"type":t,"touchPoints":[{"x":x,"y":y,"id":i} for i,x,y in pts]})
    dist=lambda:g.evaluate("(()=>{__test.run(.1);const c=__test.cam?__test.cam():null;return c})()")
    btn=lambda:g.evaluate("(()=>{const e=document.getElementById('bOut');if(!e||e.classList.contains('hide'))return null;const r=e.getBoundingClientRect();return [r.left,r.top,r.width,r.height].map(Math.round)})()")
    ly=h*.5
    def pinch(a,z):
        T("touchStart",[(1,w/2-a,ly)]);T("touchStart",[(1,w/2-a,ly),(2,w/2+a,ly)])
        for i in range(1,9):d=a+(z-a)*i/8;T("touchMove",[(1,w/2-d,ly),(2,w/2+d,ly)])
        T("touchEnd",[]);g.wait_for_timeout(350)
    print(f,n,"start",dist(),btn());pinch(60,66);print(" palm wobble",dist())
    pinch(40,150);print(" pinched in",dist(),btn(),"page",g.evaluate("visualViewport.scale"),g.evaluate(OVER))
    if f=="index":
        g.screenshot(path=f"/tmp/capy-zoom-{n}.jpg",type="jpeg",quality=70);g.evaluate("document.getElementById('bOut').click()");print(" after button",dist(),btn())
        g.evaluate("document.getElementById('bView').click()");g.wait_for_timeout(350);print(" eye view shows",btn());g.evaluate("document.getElementById('bOut').click()");print(" back",dist(),btn())
    # a finger whose end is lost, then a normal one-finger drag
    g.evaluate("document.getElementById('c').dispatchEvent(new PointerEvent('pointerdown',{pointerId:99,isPrimary:true,clientX:200,clientY:200,pointerType:'touch'}))")
    a=dist();T("touchStart",[(1,w*.6,ly)]);[T("touchMove",[(1,w*.6-i*12,ly)]) for i in range(1,9)];T("touchEnd",[]);print(" lost finger then drag",a,"->",dist())
    # page zoom by pinch on a button row / double tap
    for sel in("#bar","#top"):
        r=g.evaluate(f"(()=>{{const r=document.querySelector('{sel}').getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]}})()")
        D.send("Input.synthesizePinchGesture",{"x":r[0],"y":r[1],"scaleFactor":2.2,"gestureSourceType":"touch"});g.wait_for_timeout(400);print(" pinch on",sel,"page scale",round(g.evaluate("visualViewport.scale"),2),btn(),g.evaluate("[visualViewport.offsetLeft,visualViewport.offsetTop,visualViewport.width,visualViewport.height].map(Math.round)"))
    print(" errors",er)
