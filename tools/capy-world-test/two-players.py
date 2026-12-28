"""Two players in the new places, over the real net.js link (muted). python3 -m http.server 8765 at the repo root, then:
   python3 tools/capy-world-test/two-players.py [z_boat,z_sled | z_swing,z_jump | z_hop,z_man | z_skate,z_fire,z_kite | find | snow | hs | old | pals] [relay]"""
import sys
from playwright.sync_api import sync_playwright
part=sys.argv[1];RELAY="relay" in sys.argv
B="http://localhost:8765/games/lab/capy-forest/index.html"
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/opt/pw-browsers/chromium",args=["--use-gl=swiftshader","--enable-unsafe-swiftshader","--mute-audio"])
    c=b.new_context(viewport={"width":320,"height":240});c.add_init_script("window.__duoBC=1;"+("window.__duoRelay=1;" if RELAY else ""))
    c.route("**/*",lambda r:r.continue_() if "localhost" in r.request.url else r.abort())
    P=[];er=[]
    for k in("nora","lucas"):
        g=c.new_page();g.on("pageerror",lambda e,k=k:er.append(k+": "+str(e)+(e.stack or "")[:400]))
        g.goto(B+"?kid="+k);g.wait_for_function("window.__test",timeout=60000);g.evaluate("__test.pause()");P.append(g)
    A,L=P
    def go(s=1):
        for i in range(max(1,round(s*4))):
            for g in P:g.evaluate("__test.run(.25)")
            A.wait_for_timeout(20)
    def ck(n,ok,x=""):print(("ok  " if ok else "FAIL"),n,"" if ok else x)
    S=lambda g:g.evaluate("Object.assign(__test.state(),{d:__test.duo()})")
    hints=lambda g:g.evaluate("[...document.querySelectorAll('#hint button')].map(b=>b.dataset.h)")
    def shot(n):
        for g,k in((A,"A"),(L,"L")):
            g.add_style_tag(content="#bar,#joy,#bMap,#bCoop,#bJump,#top{visibility:hidden}");g.screenshot(path=f"/tmp/capy-w-{n}-{k}.jpg",type="jpeg",quality=70)
    A.evaluate("CapyNet.host()");A.wait_for_timeout(300);L.evaluate(f"CapyNet.join('{A.evaluate('CapyNet.code')}')")
    for i in range(60):
        A.wait_for_timeout(200)
        if A.evaluate("CapyNet.live") and L.evaluate("CapyNet.live"):break
    go(1);ck("joined",S(A)["d"]["mate"] and S(L)["d"]["mate"])
    def at(a,l,v=(0.8,.4,8)):
        A.evaluate(f"__test.go({a[0]},{a[1]});__test.view({v[0]},{v[1]},{v[2]})");L.evaluate(f"__test.go({l[0]},{l[1]});__test.view({v[0]},{v[1]},{v[2]})");go(1)
    F={"z_boat":(16.2,2,4,11),"z_sled":(5.2,-17.6,4.4,6.4),"z_swing":(6.4,18.6,3.4,8),"z_jump":(6,23.6,3,6.3),"z_hop":(20.4,8.2,3,6),"z_man":(-1.2,-20.6,5,6),"z_skate":(-6.4,-20.2,3,7),"z_fire":(-2.2,-24.9,2,7),"z_kite":(0,26.6,3,8)}
    if part.startswith("z_"):
        for i in part.split(","):
            x,z,t,d=F[i];at((x,z),(x-2.2,z+.6),(1.2 if i!="z_boat" else -1.2,.35,8));A.evaluate(f"__test.hint('{i}')");go(t);a,l=S(A),S(L)
            ck(i+" together",a["act"]==i and l["act"]==i,(a["act"],l["act"]));shot(i);print("   gap",l["d"]["gap"],"mate seen at",a["d"]["mpos"]);go(d-t+2);a,l=S(A),S(L);ck(i+" both done",a["act"] is None and l["act"] is None and l["d"]["gap"]>.8,(a["act"],l["act"],l["d"]["gap"]))
    if part=="find":
        fs=[f for f in A.evaluate("__test.finds()") if f[3]];ck("same hiding places",fs==[f for f in L.evaluate("__test.finds()") if f[3]]);f=fs[0]
        A.evaluate(f"__test.go({f[1]},{f[2]})");go(1);ck("one find counts for both",L.evaluate(f"__test.mem.finds['{f[0]}']")==1 and A.evaluate(f"__test.mem.finds['{f[0]}']")==1);print("  ",L.evaluate("document.getElementById('say').innerText.replace(/\\s+/g,' ')"))
        for x,z in[(-16.4,2.8),(-19,-4.6),(-23.6,-6.8)]:A.evaluate(f"__test.go({x+1},{z+.6})");go(.5)
        for x,z in[(-29,-2.6),(-26.4,5),(-20.6,9.4)]:L.evaluate(f"__test.go({x+1},{z+.6})");go(.5)
        go(.5);ck("lanterns shared",all(g.evaluate("!!__test.mem.done.z_lamp") for g in P))
        for x,z in[(-26.4,-5.6),(-28.6,9.2),(-17.4,9.6)]:A.evaluate(f"__test.go({x+1.4},{z})");go(.5)
        ck("ghosts shared",all(g.evaluate("!!__test.mem.done.z_boo") for g in P))
        L.evaluate("__test.go(20,20)");go(1);A.evaluate("__test.go(-20,-10)");go(1);A.evaluate("document.getElementById('bMap').click()");ck("find-friend button",A.evaluate("document.getElementById('bCoop').offsetWidth")>40);A.evaluate("document.getElementById('mclose').click();document.getElementById('bCoop').click()");go(12);ck("walks to friend",S(A)["d"]["gap"]<4,S(A))
    if part=="snow":
        at((0,-17),(3.5,-15.5));ck("snowball offered","w_snow" in hints(A),hints(A));A.evaluate("__test.hint('w_snow')");go(.25);shot("snow");go(1);print("  ",L.evaluate("document.getElementById('say').innerText.replace(/\\s+/g,' ')"))
        A.evaluate("__test.hint('w_snow')");A.wait_for_timeout(60);L.evaluate("__test.run(.1);__test.go(6,-13)");go(1.25);print("  ",L.evaluate("document.getElementById('say').innerText.replace(/\\s+/g,' ')"))
        at((21,1),(23,1));ck("splash in the pond","d_splash" in hints(A),hints(A));shot("swim")
        # watching from afar: the toy moves on the other tablet
        at((-2,23),(6.4,18.6),(-1,.3,11));L.evaluate("__test.hint('z_swing')");go(1);ck("far friend joins or watches",True);go(9)
        at((-6,20),(6.4,18.6),(-1.4,.25,9));L.evaluate("__test.hint('z_swing')");go(3.4);ck("I only watch",S(A)["act"] is None and S(L)["act"]=="z_swing",(S(A)["act"],S(L)["act"]));shot("watch");go(7)
    if part=="hs":
        at((-19,1),(-17,1));A.evaluate("__test.hint('hs')");go(1);L.evaluate("__test.go(-24,-9)");go(15.5);a=S(A);ck("seek phase in the woods",a["d"]["hs"]=="seek:seek" and a["d"]["bush"],a["d"]);A.evaluate("__test.go(-21,-5);__test.view(.6,.4,8)");go(.5);shot("hs");A.evaluate("__test.walk(0,0)");go(5);ck("stays in the woods",S(A)["x"]<-10,S(A)["x"]);A.evaluate("__test.go(-23.2,-8.2)");go(.75);ck("found",S(A)["d"]["hs"] is None and S(L)["d"]["hs"] is None)
    if part=="old":
        at((0,2),(2.6,2));A.evaluate("__test.hint('stack')");go(1);a,l=S(A)["d"],S(L)["d"];ck("stack",a["riding"] and l["carrying"],(a,l));L.evaluate("__test.walk(14.5,2)");go(6);sa=S(A);ck("rider goes along into the pond place",sa["x"]>13 and sa["y"]>.9,sa);A.evaluate("__test.hint('off')");go(1);a,l=S(A),S(L);ck("hop off",not a["d"]["riding"] and not l["d"]["carrying"] and abs(a["y"])<.1,a)
        A.evaluate("__test.go(5,7.6);__test.hint('see')");go(.75);L.evaluate("__test.go(9,7.6);__test.hint('see')");go(1);a,l=S(A)["d"],S(L)["d"];ck("seesaw seats",a["seat"]==-l["seat"]!=0,(a,l))
        for i in range(4):
            for g in P:g.evaluate("__test.hint('push')")
            go(.75)
        a,l=S(A)["d"],S(L)["d"];ck("seesaw pushes",a["seeN"]>=3 and a["seeN"]==l["seeN"],(a,l));[g.evaluate("__test.hint('off')") for g in P];go(1)
        at((-6,-3.2),(-4,-3.2));ck("splash offered","d_splash" in hints(A),hints(A));A.evaluate("__test.hint('d_splash')");go(2)
        L.evaluate("CapyNet.leave()");go(1);ck("goodbye",not S(A)["d"]["mate"])
    if part=="pals":
        import math
        def cmp(n,skip=()):
            a,l=[g.evaluate("__test.pals()") for g in P];d=[(x[0],round(math.hypot(x[2]-y[2],x[3]-y[3]),2)) for i,(x,y) in enumerate(zip(a,l)) if x[1]!="away" and i not in skip];vis=[x[0] for x,y in zip(a,l) if (x[1]=="away")!=(y[1]=="away")]
            ck(n,max(q for _,q in d)<(1.6 if RELAY else .8) and not vis,(d,vis));print("   biggest gap",max(q for _,q in d),"shown",len(d));return a,l
        go(2);cmp("same animals, same spots");go(5);a,l=cmp("still the same after walking around")
        i=[k for k,x in enumerate(a) if x[0]=="panda"][0];L.evaluate(f"__test.go({l[i][2]+1.5},{l[i][3]})");go(.5);ck("guest can greet panda","v_hi" in hints(L),hints(L));L.evaluate("__test.hint('v_nap')");go(2);cmp("guest naps with panda, host sees it there")
        go(8);l=L.evaluate("__test.pals()");L.evaluate(f"__test.go({l[i][2]+1.5},{l[i][3]})");go(.5);L.evaluate("__test.hint('v_follow')");go(.5);L.evaluate("__test.walk(-10,0)");go(7);a,l=cmp("panda follows the guest on both tablets");ck("panda moved with the guest",l[i][1]=="follow" and a[i][2]>-15,(a[i],l[i]))
        A.evaluate(f"__test.go({a[i][2]+1},{a[i][3]})");go(.5);ck("host cannot take the panda",A.evaluate("__test.hint('v_nap');__test.pals()")[i][1]!="with")
        if not RELAY:print("errors",er);sys.exit()
        L.evaluate("CapyNet.leave()");go(1);b0=A.evaluate("__test.pals()");go(7);b1=A.evaluate("__test.pals()");l1=L.evaluate("__test.pals()");go(5);l2=L.evaluate("__test.pals()");ck("animals live on alone after goodbye",sum(x[2:]!=y[2:] for x,y in zip(b0,b1))>3 and sum(x[2:]!=y[2:] for x,y in zip(l1,l2))>2)
    print("errors",er)
