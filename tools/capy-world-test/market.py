"""The night market corner: stall, photo booth and album in the forest (muted). python3 -m http.server 8765 at the repo root, then:
   python3 tools/capy-world-test/market.py"""
import sys
from playwright.sync_api import sync_playwright
B="http://localhost:8765/games/lab/capy-forest/index.html"
bad=0
def ck(n,ok,x=""):
    global bad
    if not ok:bad+=1
    print(("ok  " if ok else "FAIL"),n,"" if ok else x,flush=True)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/opt/pw-browsers/chromium",args=["--use-gl=swiftshader","--enable-unsafe-swiftshader","--mute-audio"])
    c=b.new_context(viewport={"width":320,"height":240})
    c.add_init_script("window.__duoBC=1;window.__tgKey='-'+new URLSearchParams(location.search).get('kid')")
    c.route("**/*",lambda r:r.continue_() if "localhost" in r.request.url else r.abort())
    P=[];er=[]
    for k in("nora","lucas"):
        g=c.new_page();g.on("pageerror",lambda e,k=k:er.append(k+": "+str(e)));g.goto(B+"?kid="+k);g.wait_for_function("window.__test",timeout=60000);g.evaluate("__test.pause();document.getElementById('go').click()");P.append(g)
    A,L=P
    def go(s=1):
        for i in range(round(s*4)):
            for g in P:g.evaluate("__test.run(.25)")
            A.wait_for_timeout(20)
    hints=lambda g:g.evaluate("[...document.querySelectorAll('#hint button')].map(b=>b.dataset.h)")
    W=lambda x,z:(-13-.7071*x+.7071*z,13-.7071*x-.7071*z)
    at=lambda g,x,z:g.evaluate("([x,z])=>__test.go(x,z)",list(W(x,z)))
    at(A,1.75,1.7);go(1);h=hints(A);ck("photo booth buttons","m_photo" in h and "m_album" in h,h)
    A.evaluate("__test.hint('m_photo')");ck("alone, no game opens",not A.evaluate("CapyDuo.isOpen()"))
    A.evaluate("__test.hint('m_album')");A.wait_for_timeout(500);ck("the album opens alone",A.evaluate("!!document.querySelector('#duAlb #alX')"));A.evaluate("document.querySelector('#alX').click()")
    for n,v in(("wide",(1180,820)),("up",(393,660))):
        A.set_viewport_size({"width":v[0],"height":v[1]});at(A,0,3.6);A.evaluate("__test.view(2.356,.3,8)");go(.5);A.wait_for_timeout(300);A.screenshot(path=f"/tmp/capy-market-{n}.jpg",type="jpeg",quality=75)
    A.evaluate("document.getElementById('bMap')&&document.getElementById('bMap').click()");A.wait_for_timeout(300);A.screenshot(path="/tmp/capy-market-map.jpg",type="jpeg",quality=75);A.evaluate("document.getElementById('map').classList.add('hide')");A.set_viewport_size({"width":320,"height":240})
    def join():
        A.evaluate("CapyNet.host()");A.wait_for_timeout(300);L.evaluate(f"CapyNet.join('{A.evaluate('CapyNet.code')}')")
        for i in range(60):
            A.wait_for_timeout(200)
            if A.evaluate("CapyNet.live") and L.evaluate("CapyNet.live"):break
        go(2)
    for h,x,z,sel in(("m_shop",-1.75,1.9,"#tray"),("m_photo",1.75,1.7,"#phS")):
        join() # these paused pages go quiet during a game and lose each other, so join again
        at(A,x,z);go(.75);ck(h+" is offered",h in hints(A),hints(A));A.bring_to_front();A.evaluate(f"__test.hint('{h}')");L.bring_to_front()
        L.wait_for_function("CapyDuo.__test.state().mode=='ask'",timeout=9000);L.evaluate("document.querySelector('#duo .row .pink').click()");L.wait_for_function(f"!!document.querySelector('{sel}')")
        A.bring_to_front();A.wait_for_function(f"!!document.querySelector('{sel}')");ck(h+" starts on both",True);A.evaluate("document.querySelector('#duX').click()");L.wait_for_function("!CapyDuo.isOpen()")
    print("errors",er);sys.exit(1 if bad or er else 0)
