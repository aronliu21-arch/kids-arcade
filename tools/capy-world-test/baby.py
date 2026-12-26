"""The baby capybara with two players (muted). python3 -m http.server 8765 at the repo root, then:
   python3 tools/capy-world-test/baby.py [relay]"""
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
    baby=lambda g:g.evaluate("__test.baby()")
    # an earlier day on each tablet: the same day counts once, different days both count
    A.evaluate("CapyForest.shared.set('bd.20261201',1);CapyForest.shared.set('bd.20261202',1)");L.evaluate("CapyForest.shared.set('bd.20261202',1);CapyForest.shared.set('bd.20261203',1)")
    join();ck("care days combine",baby(A)["days"]==3 and baby(L)["days"]==3,(baby(A),baby(L)))
    A.evaluate("__test.go(17.6,-16);__test.view(1.77,.4,7)");L.evaluate("__test.go(17.6,-13.6);__test.view(1.77,.4,7)");go(1)
    A.evaluate("__test.hint('z_feed')");go(.5);h=L.evaluate("[...document.querySelectorAll('#hint button')].map(b=>b.dataset.h)");ck("the friend is offered the other job","z_rock" in h and "z_feed" not in h,h)
    L.evaluate("__test.hint('z_rock')");go(2);ck("both are busy with the baby",A.evaluate("__test.state().act")=="z_feed" and L.evaluate("__test.state().act")=="z_rock")
    for g,k in((A,"A"),(L,"L")):
        g.set_viewport_size({"width":720,"height":520});g.evaluate("__test.run(.1)");g.wait_for_timeout(200);g.screenshot(path=f"/tmp/capy-baby-{k}.jpg",type="jpeg",quality=75);g.set_viewport_size({"width":320,"height":240})
    go(5);a,l=baby(A),baby(L);ck("one go together is enough",a["fed"]==l["fed"]==2 and a["rocked"]==l["rocked"]==2,(a,l));ck("it grew on both",a["days"]==l["days"]==4 and a["nap"]>0 and l["nap"]>0,(a,l))
    go(26);a,l=baby(A),baby(L);ck("it wakes up and comes out on both",a["out"] and l["out"]);ck("nearly the same place on both",abs(a["x"]-l["x"])+abs(a["z"]-l["z"])<2.5,(a,l))
    A.evaluate("__test.go(24,-14)");L.evaluate("__test.go(25,-12)");go(5);a=baby(A);ck("it follows",a["x"]>20,a)
    A.evaluate("__test.go(-20,0)");L.evaluate("__test.go(-21,2)");go(8);a=baby(A);ck("it stays near its nest",a["x"]>14,a)
    A=load("nora");go(1);ck("still grown next time, and not hungry again today",baby(A)["days"]==4 and baby(A)["out"],baby(A))
    A.evaluate("Date.prototype.getDate=()=>28;Date.prototype.getMonth=()=>0;Date.prototype.getFullYear=()=>2027");go(7);a=baby(A);ck("hungry again the next day",a["fed"]==0 and a["icon"]=="🍼" and a["days"]==4,a)
    A.evaluate("__test.go(17.6,-16)")
    for k in("feed","feed","rock","rock"):A.evaluate(f"__test.hint('z_{k}')");go(5)
    ck("one child can do both jobs",baby(A)["days"]==5,baby(A))
    print("errors",er);sys.exit(1 if bad or er else 0)
