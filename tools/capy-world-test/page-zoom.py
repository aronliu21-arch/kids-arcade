"""Safari-style page zoom: blocked, and undone by hand or by the button (muted, http.server 8765): page-zoom.py index"""
import sys,re
from playwright.sync_api import sync_playwright
H="games/lab/capy-forest/"
with sync_playwright() as p:
  b=p.chromium.launch(executable_path="/opt/pw-browsers/chromium",args=["--use-gl=swiftshader","--enable-unsafe-swiftshader","--mute-audio"])
  for f in sys.argv[1:]:
    c=b.new_context(viewport={"width":820,"height":600},has_touch=True,is_mobile=True);g=c.new_page()
    # iPad Safari ignores user-scalable=no, so take it out here
    body=open(H+f+".html",encoding="utf-8").read().replace("viewport-fit=cover,user-scalable=no\">","viewport-fit=cover,maximum-scale=5\">",1)
    g.route("**/*",lambda r:r.fulfill(body=body,content_type="text/html") if r.request.url.endswith(f+".html") else r.continue_() if "localhost" in r.request.url else r.abort())
    g.goto(f"http://localhost:8765/games/lab/capy-forest/{f}.html");g.wait_for_function("window.__test",timeout=60000);g.evaluate("__test.pause();document.getElementById('go').click();__test.run(1)")
    D=c.new_cdp_session(g);sc=lambda:round(g.evaluate("visualViewport.scale"),2)
    def pin(sel,k):
        r=g.evaluate(f"(()=>{{const r=document.querySelector('{sel}').getBoundingClientRect(),v=visualViewport;return [Math.min(v.width*v.scale-60,Math.max(60,(r.left+r.width/2-v.offsetLeft)*v.scale)),Math.min(v.height*v.scale-60,Math.max(60,(r.top+r.height/2-v.offsetTop)*v.scale))]}})()")
        X,Y=r;a,z=(25,25*k) if k>1 else (140,140*k);P=lambda d:[{"x":max(2,X-d),"y":Y,"id":1},{"x":min(816,X+d),"y":Y,"id":2}]
        D.send("Input.dispatchTouchEvent",{"type":"touchStart","touchPoints":P(a)})
        for q in range(1,13):D.send("Input.dispatchTouchEvent",{"type":"touchMove","touchPoints":P(a+(z-a)*q/12)});g.wait_for_timeout(16)
        D.send("Input.dispatchTouchEvent",{"type":"touchEnd","touchPoints":[]});g.wait_for_timeout(500);return sc()
    print(f,"pinch on buttons -> page scale",pin("#bar",2.2))
    print(" pinch on map button",pin("#bMap",2.2));print(" pinch on forest",pin("#c",2.2))
    if sc()==1 and f=="index":
        D.send("Emulation.setPageScaleFactor",{"pageScaleFactor":2.5});g.wait_for_timeout(500)
        print(" forced zoom",sc(),"button on screen:",g.evaluate("(()=>{const e=document.getElementById('bOut'),r=e.getBoundingClientRect(),v=visualViewport;return [!e.classList.contains('hide'),r.left>=v.offsetLeft&&r.right<=v.offsetLeft+v.width&&r.top>=v.offsetTop&&r.bottom<=v.offsetTop+v.height]})()"));g.screenshot(path="/tmp/capy-pz.jpg",type="jpeg",quality=70)
        print(" pinch back out by hand ->",pin("#c",.3))
        D.send("Emulation.setPageScaleFactor",{"pageScaleFactor":2.5});g.wait_for_timeout(500);g.evaluate("document.getElementById('bOut').click()");g.wait_for_timeout(250);print(' during',sc(),g.evaluate("document.querySelector('meta[name=viewport]').content"));g.wait_for_timeout(700);g.screenshot(path="/tmp/capy-pz2.jpg",type="jpeg",quality=70);print(' say',g.evaluate("document.getElementById('say').innerText.replace(/\\s+/g,' ')"));print(" button ->",sc(),g.evaluate("document.getElementById('bOut').classList.contains('hide')"),g.evaluate("document.querySelector('meta[name=viewport]').content"))
    print(" then pinch out",pin("#c",.3),repr(g.evaluate("document.body.style.transform")))
