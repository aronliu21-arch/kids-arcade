"""Surprise gifts with two players (muted). python3 -m http.server 8765 at the repo root, then:
   python3 tools/capy-world-test/gifts.py [relay]"""
import sys,json
from playwright.sync_api import sync_playwright
RELAY="relay" in sys.argv
B="http://localhost:8765/games/lab/capy-forest/index.html"
bad=0
def ck(n,ok,x=""):
    global bad
    if not ok:bad+=1
    print(("ok  " if ok else "FAIL"),n,"" if ok else x,flush=True)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/opt/pw-browsers/chromium",args=["--use-gl=swiftshader","--enable-unsafe-swiftshader","--mute-audio"])
    c=b.new_context(viewport={"width":320,"height":240})
    # two pages stand in for two tablets, so each gets its own copy of the shared save
    c.add_init_script("window.__duoBC=1;window.__tgKey='-'+new URLSearchParams(location.search).get('kid');"+("window.__duoRelay=1;" if RELAY else "")+
      "if(!localStorage.getItem('seeded')){localStorage.setItem('seeded',1);localStorage.setItem('ka-capy-forest',JSON.stringify({done:{eat:1},color:3,day:'x',finds:{shell:4},met:{},balls:7}))}")
    c.route("**/*",lambda r:r.continue_() if "localhost" in r.request.url else r.abort())
    P={};er=[]
    def load(k):
        if k in P:P[k].close()
        g=c.new_page();g.on("pageerror",lambda e,k=k:er.append(k+": "+str(e)+(e.stack or "")[:400]));g.on("console",lambda m,k=k:er.append(k+": "+m.text[:300]) if m.type=="error" and "ERR_FAILED" not in m.text and "404" not in m.text else None)
        g.goto(B+"?kid="+k);g.wait_for_function("window.__test",timeout=60000);g.evaluate("__test.pause();document.getElementById('go').click()");P[k]=g;return g
    def go(s=1):
        for i in range(max(1,round(s*4))):
            for g in P.values():g.evaluate("__test.run(.25)")
            A.wait_for_timeout(20)
    def join():
        A.evaluate("CapyNet.host()");A.wait_for_timeout(300);L.evaluate(f"CapyNet.join('{A.evaluate('CapyNet.code')}')")
        for i in range(90):
            A.wait_for_timeout(200)
            if A.evaluate("CapyNet.live") and L.evaluate("CapyNet.live"):break
        go(2)
    n=lambda g,k:g.evaluate(f"CapyForest.shared.count('{k}')")
    both=lambda k:[n(A,k),n(L,k)]
    bag=lambda g:g.evaluate("[...document.querySelectorAll('#bag b')].map(b=>b.textContent.replace(/[^0-9]/g,'')).join(' ')")
    tap=lambda g,i:g.evaluate(f"__test.hint('h_plan');document.querySelector('[data-h={i}]').click()")
    A=load("nora");L=load("lucas")
    ck("the old save is kept",A.evaluate("[__test.mem.color,__test.mem.finds.shell,__test.mem.balls].join()")=="3,4,7")
    say=lambda g:g.evaluate("(document.getElementById('say').innerText||'').replace(/\\s+/g,' ')")
    def hide(g,w,x,z):
        g.evaluate(f"document.getElementById('mgift').click();document.querySelector('[data-g=\"{w}\"]').click();__test.go({x},{z})");go(1)
        g.evaluate("__test.hint('g_hide')");go(1)
    G=lambda g:[q for q in g.evaluate("__test.gifts()")]
    # Nora hides while alone; Lucas's tablet learns of it when they join
    hide(A,0,-9,9);ck("hidden while alone",len(G(A))==1 and len(G(L))==0)
    A.evaluate("__test.go(0,1)");join();ck("the gift travels when they join",len(G(L))==1)
    go(4);ck("the finder is told","hid a gift for you" in say(L),say(L))
    q=G(A)[0];A.evaluate(f"__test.go({q['x']},{q['z']})");go(1);ck("the giver can't open it",not G(A)[0]["o"] and A.evaluate("__test.hat()[0]")==0)
    A.evaluate("__test.go(0,1)");L.evaluate(f"__test.go({q['x']},{q['z']})");go(1);ck("the finder opens it and wears it",L.evaluate("__test.hat()[0]")==1 and "Crown" in say(L),(L.evaluate("__test.hat()"),say(L)))
    ck("the friend sees the crown",A.evaluate("__test.hat()[1]")==1,A.evaluate("__test.hat()"))
    go(1);ck("the giver is told","found your gift" in say(A) or not G(A),say(A));go(5);ck("the place is free again",not G(A) and not G(L),(G(A),G(L)))
    # carrying is visible, three at most, goods go to the shared pile once
    L.evaluate("document.getElementById('mgift').click();document.querySelector('[data-g=\"4\"]').click()");go(1);ck("the friend sees the box being carried",A.evaluate("__test.hat()[1]")==9)
    L.evaluate("__test.go(22,2);__test.hint('g_hide')");go(1);ck("not in the pond",len(G(L))==0 and L.evaluate("__test.hat()[0]")==9);L.evaluate("__test.hint('g_no')")
    for i,w in enumerate((5,6,7)):hide(L,w,-7+i*3,10)
    L.evaluate("document.getElementById('mgift').click()");ck("three at most",len(G(L))==3 and L.evaluate("document.querySelectorAll('#gift .no').length")==8);L.evaluate("document.querySelector('#gift .gx').click()")
    # Lucas leaves, Nora finds them alone, and Lucas hears about it another day
    L.close();del P["lucas"];go(1);A=load("nora");go(1);w0=n(A,"wood")
    for q in G(A):A.evaluate(f"__test.go({q['x']},{q['z']})");go(.7)
    ck("found alone, another time",all(q["o"]=="nora" for q in G(A)) and n(A,"wood")==w0+6,(G(A),n(A,"wood"),w0))
    L=load("lucas");ck("still waiting on Lucas's tablet",not any(q["o"] for q in G(L)));join();heard=set()
    for i in range(16):
        go(1)
        if "found your gift" in say(L):heard.add(say(L))
    ck("Lucas hears about all three",len(heard)==3,heard);ck("all places free again",not G(A) and not G(L),(G(A),G(L)))
    ck("the crown is kept",L.evaluate("__test.hat()[0]")==1);ck("the pile matches",n(A,"wood")==n(L,"wood"))
    print("errors",er);sys.exit(1 if bad or er else 0)
