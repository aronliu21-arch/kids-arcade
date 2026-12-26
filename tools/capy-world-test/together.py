"""The shared save and the treehouse with two players (muted). python3 -m http.server 8765 at the repo root, then:
   python3 tools/capy-world-test/together.py [relay]"""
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
    # each child alone first
    A.evaluate("CapyForest.earn('wood',10);CapyForest.earn('flower',1)");L.evaluate("CapyForest.earn('wood',9);CapyForest.earn('lamp',3)")
    A.evaluate("__test.go(10.9,10.9)");tap(A,"floor")
    for i in range(4):
        go(3.6)
        if n(A,"hit.floor")<4:A.evaluate("__test.hint('z_ham')")
    ck("one child can build alone",n(A,"hit.floor")==4 and n(L,"h.floor")==0,both("hit.floor"))
    join();ck("piles and house combine",both("wood")==[19,19] and both("hit.floor")==[4,4] and both("lamp")==[3,3],(both("wood"),both("hit.floor"),both("lamp")))
    ck("both see the same pile",bag(A)==bag(L)=="13 1 3",(bag(A),bag(L)))
    # one walks over something, both get it, and it is gone for both
    spot=lambda g:g.evaluate("__test.mats()")
    ck("the same things lie in the same places",spot(A)==spot(L))
    m=[q for q in spot(A) if q[0]=="flower"][0];L.evaluate(f"__test.go({m[1]},{m[2]})");go(1)
    ck("one find counts for both",both("flower")==[2,2],both("flower"));ck("it is gone on both",spot(A)==spot(L) and spot(A)!=None and [m[0],m[1],m[2],1] not in spot(A))
    # hammer together
    A.evaluate("CapyForest.earn('flower',9)");A.evaluate("__test.go(10.9,10.9)");L.evaluate("__test.go(9.6,11.8)");go(1);tap(A,"wall");go(1.5)
    ck("hammer together",A.evaluate("__test.state().act")=="z_ham" and L.evaluate("__test.state().act")=="z_ham",L.evaluate("__test.state().act"));go(4)
    ck("two hammers are twice as fast",both("hit.wall")==[2,2],both("hit.wall"));L.evaluate("__test.hint('z_ham')");go(6);ck("walls finished on both",both("hit.wall")==[4,4],both("hit.wall"))
    L.evaluate("__test.go(10.9,10.9)");tap(L,"wall");go(1);ck("a new color shows on both",A.evaluate("CapyForest.shared.get('col.wall')")==1)
    L.evaluate("document.getElementById('hclose').click()")
    A.evaluate("CapyForest.earn('wood',20)");go(1);A.evaluate("__test.go(10.2,11)");L.evaluate("__test.go(11.5,9.6)");go(1);A.evaluate("__test.hint('z_tea')");go(6);a=A.evaluate("Object.assign(__test.state(),{g:__test.duo().gap})");l=L.evaluate("__test.state()")
    ck("both sit upstairs",a["act"]==l["act"]=="z_tea" and a["y"]>2 and l["y"]>2 and a["g"]>1.6,(a["act"],l["act"],a["y"],l["y"],a["g"]))
    for g,k in((A,"A"),(L,"L")):
        g.set_viewport_size({"width":720,"height":520});g.evaluate("__test.view(-2.36,.25,8);__test.run(1)");g.wait_for_timeout(200);g.screenshot(path=f"/tmp/capy-tea-{k}.jpg",type="jpeg",quality=75);g.set_viewport_size({"width":320,"height":240})
    go(10);ck("both come down",all(g.evaluate("__test.state().act")==None and g.evaluate("__test.state().y")<.3 for g in P.values()))
    # part: both go on alone, both even build the same part, then meet again
    L.close();del P["lucas"];go(2);A.wait_for_timeout(300)
    w=n(A,"wood");A.evaluate("CapyForest.earn('flower',20);CapyForest.shared.add('h.roof',1);CapyForest.shared.add('hit.roof',4)");go(1);a0=bag(A);L=load("lucas")
    ck("Lucas's tablet kept the house",n(L,"hit.wall")==4 and n(L,"wood")==w,(n(L,"hit.wall"),n(L,"wood")))
    L.evaluate("CapyForest.shared.add('h.roof',1);CapyForest.shared.add('hit.roof',4);CapyForest.earn('wood',2)");go(1);join()
    ck("after meeting again both match",A.evaluate("JSON.stringify(CapyForest.shared.dump())")==L.evaluate("JSON.stringify(CapyForest.shared.dump())"),(bag(A),bag(L)))
    ck("the same part is paid for once",int(bag(A).split()[0])==int(a0.split()[0])+2,(a0,bag(A)))
    # a tablet with junk or a damaged save
    L.evaluate("CapyNet.send({t:'tg',c:{x:{wood:9e9},d12345:{wood:-5,'__proto__':3,flower:'9'}},s:{a:[{},1,'d1'],'b b':[1,1,'d1']}})");go(1);ck("junk is ignored",n(A,"wood")==w+2,n(A,"wood"))
    A.wait_for_timeout(400);A.evaluate("localStorage.setItem('ka-capy-forest-together-nora','{broken')");A=load("nora");L.wait_for_timeout(200);join()
    ck("a tablet that lost its save gets the house back",n(A,"hit.wall")==4 and n(A,"wood")==w+2,(n(A,"hit.wall"),n(A,"wood")))
    ck("the old save is still there",A.evaluate("[__test.mem.color,__test.mem.finds.shell,__test.mem.balls].join()")=="3,4,7")
    print("errors",er);sys.exit(1 if bad or er else 0)
