"""Three players in one room over the real net.js (muted): joining, telling who is who, things for two, hide and seek for three, games, leaving, coming back, Follow.
   python3 -m http.server 8765 at the repo root, then: python3 tools/capy-world-test/three-players.py [relay]"""
import sys,math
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
    c=b.new_context(viewport={"width":393,"height":660})
    c.add_init_script("window.__duoBC=1;window.__tgKey='-'+new URLSearchParams(location.search).get('kid');"+("window.__duoRelay=1;" if RELAY else ""))
    c.route("**/*",lambda r:r.continue_() if "localhost" in r.request.url else r.abort())
    P={};er=[]
    def load(k):
        if k in P:P.pop(k).close()
        g=c.new_page();g.on("pageerror",lambda e,k=k:er.append(k+": "+str(e)+(e.stack or "")[:400]));g.on("console",lambda m,k=k:er.append(k+": "+m.text[:300]) if m.type=="error" and "ERR_FAILED" not in m.text and "404" not in m.text else None)
        g.goto(B+"?kid="+k);g.wait_for_function("window.__test",timeout=60000);g.evaluate("__test.pause();document.getElementById('go').click()");P[k]=g;return g
    def go(s=1):
        for i in range(max(1,round(s*4))):
            for g in list(P.values()):g.evaluate("__test.run(.25)")
            N.wait_for_timeout(25)
    D=lambda g:g.evaluate("__test.duo()");S=lambda g:g.evaluate("__test.state()")
    hints=lambda g:g.evaluate("[...document.querySelectorAll('#hint button')].map(b=>b.dataset.h)")
    def at(**k):
        for n,(x,z) in k.items():P[n].evaluate(f"__test.go({x},{z})")
        go(1)
    def until(f,t=40):
        for i in range(t):
            go(.25);N.wait_for_timeout(150)
            if f():return True
        return False
    def see(a,n):# where page a sees player n
        return [q for q in D(a)["all"] if q[0]==n]
    N=load("nora");L=load("lucas");M=load("milo")
    N.evaluate("CapyNet.host()");N.wait_for_timeout(300);code=N.evaluate("CapyNet.code")
    # both knock at the same moment
    L.evaluate(f"CapyNet.join('{code}')");M.evaluate(f"CapyNet.join('{code}')")
    ck("three joined",until(lambda:all(D(g)["n"]==2 for g in P.values())),[D(g) for g in P.values()])
    ck("names",[sorted(D(g)["who"]) for g in (N,L,M)]==[["lucas","milo"],["milo","nora"],["lucas","nora"]],[D(g)["who"] for g in (N,L,M)])
    num={k:D(g)["me"] for k,g in P.items()};ck("player numbers",sorted(num.values())==[0,1,2],num)
    at(nora=(0,2),lucas=(3,2),milo=(-4,6))
    for a in P:
        for o in P:
            if a!=o:
                q=see(P[a],num[o]);s=S(P[o]);ck(f"{a} sees {o}",q and math.hypot(q[0][1]-s["x"],q[0][3]-s["z"])<.3,(q,s["x"],s["z"]))
    ck("two face buttons",N.evaluate("[...document.querySelectorAll('.fface')].filter(e=>e.parentElement.offsetWidth).length")==2)
    N.evaluate("CapyForest.shared.set('t3',5)");go(1);ck("shared save reaches both",L.evaluate("CapyForest.shared.get('t3')")==5 and M.evaluate("CapyForest.shared.get('t3')")==5)
    M.evaluate("CapyForest.shared.set('t4',6)");go(1);ck("also from guest to guest",L.evaluate("CapyForest.shared.get('t4')")==6)
    # nearest friend is the partner; guest with guest
    at(nora=(-8,8),lucas=(3,2),milo=(1,2));L.evaluate("__test.hint('d_boop')");go(1)
    ck("guest boops guest, host left alone",[S(g)["act"] for g in (N,L,M)]==[None,"d_boop","d_boop"],[S(g)["act"] for g in (N,L,M)]);go(3)
    L.evaluate("__test.hint('stack')");go(1);ck("Lucas rides on Milo",D(L)["riding"] and D(M)["carrying"] and not D(N)["carrying"])
    at(nora=(2,4));N.evaluate("__test.hint('stack')");go(1.5);ck("third cannot climb on top",not D(N)["riding"] and D(L)["riding"],(D(N),D(L)));L.evaluate("__test.hint('off')");go(1)
    # seesaw
    at(nora=(5,7.6),lucas=(9,7.6),milo=(7,9.5))
    for g in (N,L,M):g.evaluate("__test.hint('see')");go(1)
    ck("seesaw: two sit, third waits",D(N)["seat"]==-D(L)["seat"]!=0 and D(M)["seat"]==0,[D(g)["seat"] for g in (N,L,M)])
    for i in range(3):
        for g in (N,L):g.evaluate("__test.hint('push')")
        go(.75)
    ck("seesaw works",D(N)["seeN"]==D(L)["seeN"]>=2);[g.evaluate("__test.hint('off')") for g in (N,L)];go(1)
    # toys for three
    for t,(x,z) in {"z_boat":(16.2,2),"z_sled":(5.2,-17.6),"z_fire":(-2.2,-24.9),"z_hop":(20.4,8.2),"z_skate":(-6.4,-20.2)}.items():
        at(nora=(x,z),lucas=(x-2,z+.6),milo=(x-1,z-1.8));N.evaluate(f"__test.hint('{t}')");go(3)
        pos=[(S(N)["x"],S(N)["y"],S(N)["z"])]+[tuple(q[1:4]) for q in D(N)["all"]];d=min(math.dist(pos[i],pos[j]) for i in range(3) for j in range(i))
        ck(t+": all three together, nobody inside another",all(S(g)["act"]==t for g in P.values()) and d>.9,([S(g)["act"] for g in P.values()],pos));go(13);ck(t+": all done",all(S(g)["act"] is None for g in P.values()))
    # hide and seek with three
    at(nora=(0,2),lucas=(2.5,2),milo=(-2.5,2));N.evaluate("__test.hint('hs')");go(1);ck("hide and seek: two hide",[D(g)["hs"] for g in (N,L,M)]==["seek:count","hide:count","hide:count"],[D(g)["hs"] for g in (N,L,M)])
    L.evaluate("__test.go(9,-8)");M.evaluate("__test.go(-9,8)");go(16);N.evaluate("__test.go(9,-7)");go(1);ck("found Lucas, Milo still hides",D(L)["hs"] is None and D(M)["hs"]=="hide:seek" and D(N)["hs"]=="seek:seek",[D(g)["hs"] for g in (N,L,M)])
    N.evaluate("__test.go(-9,7)");go(1);ck("found both: over",all(D(g)["hs"] is None for g in P.values()))
    # everybody is asked; the third says no and goes on
    at(nora=(0,2),lucas=(2.5,2),milo=(9,-8));N.evaluate("__test.hint('games');CapyDuo.invite('rps')");N.evaluate("document.querySelector('#duo .games button').click()");go(1);L.wait_for_timeout(300)
    M.evaluate("document.querySelectorAll('#duPan .row button')[1].click()");L.evaluate("document.querySelector('#duPan .pink').click()");go(.5)
    for g in P.values():g.evaluate("__test.run(.1)")
    ck("game opens for two only",[D(g)["play"] for g in (N,L,M)]==[True,True,False],[D(g)["play"] for g in (N,L,M)])
    for g in (N,L):g.evaluate("window.__p=1")
    for g in (N,L):g.evaluate("CapyForest&&0")
    # paused pages do not send by themselves, so let the two players' own loop run for a moment
    for g in (N,L):g.evaluate("__test.unpause()")
    N.wait_for_timeout(1500);M.evaluate("__test.go(1,3)");M.evaluate("__test.run(1)");N.wait_for_timeout(200);M.evaluate("__test.run(.5)")
    ck("Milo sees that both are busy",all(q[4] for q in D(M)["all"]),D(M)["all"]);ck("no pair buttons with busy friends",not [h for h in hints(M) if h in("games","hs","stack","d_boop")],hints(M))
    M.evaluate("__test.walk(9,-8)");M.evaluate("__test.run(6)");ck("Milo walks on",S(M)["x"]>5)
    for g in (N,L):g.evaluate("document.querySelector('#duPan .hand').click()")
    N.wait_for_timeout(300);ck("both picks arrive",D(N)["play"] and D(L)["play"]);N.evaluate("CapyDuo.left()");L.evaluate("CapyDuo.left()");N.wait_for_timeout(2600)
    for g in (N,L):g.evaluate("__test.pause()")
    go(1);ck("back in the forest",not D(N)["play"] and not D(L)["play"])
    # treasure hunt stays with its two players when the third is closer
    at(nora=(0,2),lucas=(2.5,2),milo=(9,-8));N.evaluate(f"CapyQuest.start({sorted([num['nora'],num['lucas']])},{num['nora']})");go(1);hq=lambda g:g.evaluate("CapyQuest.state().hunt");ck("hunt for two",hq(N) and hq(L) and not hq(M))
    s=hq(N);sp=N.evaluate(f"CapyQuest.SP[{s['t']}]");at(nora=(sp[2],sp[3]),lucas=(sp[2]+1,sp[3]),milo=(sp[2]+.4,sp[3]+.3));ck("dig button although Milo is closer","q_dig" in hints(N),hints(N));N.evaluate("__test.hint('q_dig')") if False else N.evaluate("[...document.querySelectorAll('#hint button')].filter(b=>b.dataset.h==='q_dig')[0].click()");go(6);ck("treasure found by both",hq(N)["over"] and hq(L)["over"],(hq(N),hq(L)))
    for g in (N,L):g.evaluate("document.getElementById('qdone').click()")
    # cave door: Milo in the middle does not block it, and goes in too
    st=N.evaluate("CapyQuest.ST");mid=[(st[0][0]+st[1][0])/2,(st[0][1]+st[1][1])/2];at(milo=(mid[0]+.3,mid[1]+.3),nora=st[0],lucas=st[1]);go(3);cv=lambda g:g.evaluate("CapyQuest.state().cave");N.wait_for_timeout(600);go(2);ck("all three enter the cave",cv(N)["in"] and cv(L)["in"] and cv(M)["in"],[cv(g) for g in P.values()])
    # one leaves: the others go on
    M.evaluate("CapyNet.leave()");go(1);N.wait_for_timeout(600);go(1);ck("Milo leaves, the two play on",D(N)["who"]==["lucas"] and D(L)["who"]==["nora"] and cv(N)["in"] and cv(L)["in"],(D(N)["who"],D(L)["who"],cv(N)))
    M=load("milo");M.evaluate(f"CapyNet.join('{code}')");ck("Milo joins again with the same number",until(lambda:all(D(g)["n"]==2 for g in P.values())),[D(g)["n"] for g in P.values()])
    L=load("lucas");ck("Lucas's page closes: cave ends, Milo stays",until(lambda:D(N)["who"]==["milo"] and not cv(N)["in"]),(D(N)["who"],cv(N)))
    L.evaluate(f"CapyNet.join('{code}')");ck("Lucas comes back",until(lambda:all(D(g)["n"]==2 for g in P.values())),[D(g)["n"] for g in P.values()])
    X=load("tester");X.evaluate(f"window.__k=[];var o=CapyNet.on;CapyNet.on=function(k,d,f){{__k.push(k);o(k,d,f)}};CapyNet.join('{code}')");N.wait_for_timeout(14000);go(1);ck("a fourth player is told no",X.evaluate("__k.includes('noroom')") and all(D(P[k])["n"]==2 for k in("nora","lucas","milo")),X.evaluate("__k"));P.pop("tester").close()
    # Follow
    at(nora=(0,2),lucas=(9,9),milo=(-3,2));M.evaluate("document.getElementById('bFollow').click()");go(.5);ck("follow is on",D(M)["fol"]);N.evaluate("__test.walk(0,16)");go(7);ck("Milo walks behind Nora",math.hypot(S(M)["x"]-S(N)["x"],S(M)["z"]-S(N)["z"])<5,(S(M),S(N)))
    N.evaluate("__test.go(-20,6)");go(1);M.wait_for_timeout(500);go(3);ck("far away: hops to Nora",math.hypot(S(M)["x"]+20,S(M)["z"]-6)<5,S(M))
    M.evaluate("__test.view(0,.4,8)");M.keyboard.down("ArrowUp");go(.5);M.keyboard.up("ArrowUp");ck("steering stops following",not D(M)["fol"]);z=S(M)["z"];N.evaluate("__test.go(0,2)");go(1);ck("stays where he is",abs(S(M)["z"]-z)<.5)
    # host goes home: the room ends for everybody
    N.evaluate("CapyNet.leave()");go(1);N.wait_for_timeout(600);go(1);ck("host leaves: everybody alone",D(L)["n"]==0 and D(M)["n"]==0,(D(L)["n"],D(M)["n"]))
    print("errors",er);print("ALL OK" if not bad and not er else f"{bad} FAILED");b.close()
sys.exit(1 if bad or er else 0)
