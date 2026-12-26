"""Things from different files at the same time: friends following, a carried gift, the baby, hide and seek and the map, in and out of the cave (muted). python3 -m http.server 8765 at the repo root, then:
   python3 tools/capy-world-test/mixed.py [relay]"""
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
    hints=lambda g:g.evaluate("[...document.querySelectorAll('#hint button')].map(b=>b.dataset.h)")
    S=lambda g:g.evaluate("Object.assign(__test.state(),{line:__test.state().line,d:__test.duo(),cave:CapyQuest.state?CapyQuest.state():0})")
    out=lambda g:g.evaluate("Math.hypot(__test.state().x,__test.state().z)")<40
    ST=A.evaluate("CapyQuest.ST")
    def enter():
        A.evaluate(f"__test.go({ST[0][0]},{ST[0][1]})");L.evaluate(f"__test.go({ST[1][0]},{ST[1][1]})");go(4.5)
    def leave():
        for g in(A,L):
            if not out(g):g.evaluate("__test.hint('q_out')");break
        go(3)
    # a friend follows Nora, and she carries a present
    A.evaluate("__test.go(0,1)");L.evaluate("__test.go(3,1)");join()
    p=[q for q in A.evaluate("__test.pals()") if q[1]!="away"][0];A.evaluate(f"__test.go({p[2]},{p[3]-1.6})");go(.5);A.evaluate("__test.hint('v_follow')");go(6);ck("a friend follows",S(A)["line"]>=1,S(A)["line"])
    A.evaluate("document.getElementById('mgift').click();document.querySelector('[data-g=\"1\"]').click()");go(1)
    enter();ck("both in the cave with a friend and a present",not out(A) and not out(L),(S(A),S(L)))
    h=hints(A);print("   buttons in the cave",h);A.evaluate("__test.hint('g_hide')");go(1);ck("no hiding in the cave",A.evaluate("__test.gifts().length")==0 and A.evaluate("__test.hat()[0]")==9)
    for g,k in((A,"A"),(L,"L")):
        g.set_viewport_size({"width":720,"height":520});g.evaluate("__test.run(.1)");g.wait_for_timeout(200);g.screenshot(path=f"/tmp/capy-mix-{k}.jpg",type="jpeg",quality=75);g.set_viewport_size({"width":320,"height":240})
    leave();ck("both out again",out(A) and out(L));go(3)
    ck("the friend still follows",S(A)["line"]>=1);q=[x for x in A.evaluate("__test.pals()") if x[1]=="follow"];ck("and stands outside too",q and abs(q[0][2])<40,q)
    A.evaluate("__test.go(-6,9)");go(.5);A.evaluate("__test.hint('g_hide')");go(1);ck("the present can be hidden outside",A.evaluate("__test.gifts().length")==1)
    # the map out of the cave
    enter();A.evaluate("document.getElementById('bMap').click();[...document.querySelectorAll('.mp')].find(b=>/Baby/.test(b.textContent)).click()");A.wait_for_timeout(500);go(3)
    s=S(A);ck("the map leaves the cave",out(A) and s["zone"]!="cave",(s["x"],s["z"],s["zone"]));go(3);leave();ck("nobody is left behind",out(L));go(1)
    # go to my friend while the friend is in the cave
    enter();A.evaluate("CapyForest.room(null)");go(1);ck("room(null) is safe",out(A));leave();go(2)
    # the baby and hide and seek after a visit
    A.evaluate("__test.go(17.6,-16)");L.evaluate("__test.go(17.6,-13.6)");go(1);A.evaluate("__test.hint('z_feed')");L.evaluate("__test.hint('z_rock')");go(7);ck("the baby is cared for after the cave",A.evaluate("__test.baby().days")==1 and L.evaluate("__test.baby().days")==1)
    go(26);A.evaluate("__test.go(20,-13)");L.evaluate("__test.go(21,-12)");go(4);enter();go(1);b0=A.evaluate("__test.baby()");ck("the baby stays home",abs(b0["x"])<33,b0)
    h=hints(L);print("   buttons",h)
    ck("the way out is offered, hide and seek is not","q_out" in h and "hs" not in h,h)
    if "hs" in h:
        L.evaluate("__test.hint('hs')");go(2);print("   hide and seek in the cave",S(A)["d"]["hs"],S(L)["d"]["hs"]);go(18)
    A.evaluate("CapyNet.leave()");go(3);ck("both back outside when the friend leaves",out(A) and out(L),(S(A)["x"],S(L)["x"]))
    go(2);A.evaluate("__test.go(0,1)");go(1);ck("the forest looks normal again",S(A)["zone"]=="meadow",S(A)["zone"])
    print("errors",er);sys.exit(1 if bad or er else 0)
