"""The five builds (train, balloon, Ferris wheel, fountain, giant radish): one player alone, then three players in one room, and the map at four sizes (muted).
   python3 -m http.server 8765 at the repo root, then: python3 tools/capy-world-test/builds.py [relay] [alone] [three] [map]   (no part named = all three; the parts can run side by side)"""
import sys,re,math,pathlib
from playwright.sync_api import sync_playwright
RELAY="relay" in sys.argv;PART=[a for a in sys.argv[1:] if a!="relay"] or ["alone","three","map"]
B="http://localhost:8765/games/lab/capy-forest/index.html";HERE=pathlib.Path(__file__).resolve().parents[2]/"games/lab/capy-forest/src/js"
bad=0
def ck(n,ok,x=""):
    global bad
    if not ok:bad+=1
    print(("ok  " if ok else "FAIL"),n,"" if ok else x,flush=True)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/opt/pw-browsers/chromium",args=["--use-gl=swiftshader","--enable-unsafe-swiftshader","--mute-audio"])
    c=b.new_context(viewport={"width":320,"height":240})
    c.add_init_script("window.__duoBC=1;window.__tgKey='-'+new URLSearchParams(location.search).get('kid');"+("window.__duoRelay=1;" if RELAY else ""))
    c.route("**/*",lambda r:r.continue_() if "localhost" in r.request.url else r.abort())
    P={};er=[]
    def load(k):
        if k in P:P.pop(k).close()
        g=c.new_page();g.on("pageerror",lambda e,k=k:er.append(k+": "+str(e)+(e.stack or "")[:400]));g.on("console",lambda m,k=k:er.append(k+": "+m.text[:300]) if m.type=="error" and "ERR_FAILED" not in m.text and "404" not in m.text else None)
        g.goto(B+"?kid="+k);g.wait_for_function("window.__test",timeout=60000);g.evaluate("__test.pause();__test.mem.tut=3;__test.mem.five=1;document.getElementById('go').click()");P[k]=g;return g
    def go(s=1):
        for i in range(max(1,round(s*4))):
            for g in list(P.values()):g.evaluate("__test.run(.25)")
            N.wait_for_timeout(20)
    W=lambda g:g.evaluate("__test.builds()");S=lambda g:g.evaluate("__test.state()")
    hints=lambda g:g.evaluate("[...document.querySelectorAll('#hint button')].map(b=>b.dataset.h)")
    at=lambda g,q,dx=0,dz=0:g.evaluate(f"__test.go({q[0]+dx},{q[1]+dz})")
    def tap(g,h):
        ok=g.evaluate(f"(()=>{{const b=document.querySelector('#hint [data-h={h}]');if(b)b.click();return !!b}})()");ck("button "+h,ok,hints(g));return ok
    def jump_on(g,q):at(g,q);g.evaluate("__test.jump();__test.run(1.2)")
    # every character has its zhuyin
    N=load("nora");txt=(HERE/"0985-builds.js").read_text()
    words=re.sub(r"/\*.*?\*/","",txt[txt.index("function bHas"):],flags=re.S);ck("zhuyin for every character",not N.evaluate("t=>[...new Set(__test.noZy(t))]",words),N.evaluate("t=>[...new Set(__test.noZy(t))]",words))
    # everything already built, straight into the shared save
    BUILT="for(let i=0;i<12;i++)CapyForest.shared.add('bt.'+i,1);CapyForest.shared.add('bt.on',1);CapyForest.shared.add('ba.cloth',1);CapyForest.shared.add('ba.air',24);for(let i=0;i<6;i++)CapyForest.shared.add('fw.'+i,1);for(let i=0;i<5;i++)CapyForest.shared.add('jf.'+i,2);for(let i=0;i<2;i++)CapyForest.shared.add('gu.'+i,3);CapyForest.earn('wood',20);CapyForest.earn('flower',20);CapyForest.earn('lamp',3)"
    w=W(N);st=w["sites"]
    if "alone" in PART:
        # ---- one player alone, with real steps ----
        N.evaluate("CapyForest.earn('wood',11);CapyForest.earn('flower',12);CapyForest.earn('lamp',1)")
        at(N,st["train"]);go(.5);tap(N,"b_rail");go(.5)
        for q in w["rings"]:at(N,q);go(.25)
        ck("11 wood lays 11 pieces",W(N)["track"]==11 and W(N)["have"][0]==0,(W(N)["track"],W(N)["have"]));N.evaluate("CapyForest.earn('wood',1)");at(N,w["rings"][11]);go(.5);ck("track finished",W(N)["track"]==12)
        at(N,st["train"]);go(.5);tap(N,"z_train");go(8);s=S(N);ck("the train goes round",s["act"]=="z_train" and abs(math.hypot(s["x"],s["z"])-12.9)<.4 and s["y"]>.4,s);go(13);s=S(N);ck("and comes back to the station",s["act"] is None and math.dist((s["x"],s["z"]),st["train"])<.5 and s["y"]<.05,s)
        at(N,st["bal"]);go(.5);tap(N,"b_cloth");go(.5)
        for i in range(24):N.evaluate("document.querySelector('#hint [data-h=b_pump]').click()");N.evaluate("__test.run(.1)")
        go(.5);ck("balloon is full",W(N)["air"]==24 and "z_fly" in hints(N),(W(N)["air"],hints(N)));ck("paid once",W(N)["have"][1:]==[6,0],W(N)["have"]);tap(N,"z_fly");go(12);s=S(N);ck("it flies",s["y"]>7,s)
        N.evaluate("__test.walk(0,0)");go(.5);s=S(N);ck("stopping in the air puts her safely on the ground",s["y"]<.1 and math.dist((s["x"],s["z"]),st["bal"])<5,s)
        w=W(N)
        for i,q in enumerate(w["carAt"]):
            at(N,q);go(.25);h=W(N)["held"];at(N,st["wheel"]);go(.5)
            if h!=i or W(N)["cars"]!=i+1:ck(f"car {i}",False,(h,W(N)["cars"]))
        ck("wheel has six cars",W(N)["cars"]==6 and W(N)["have"][1]==0,W(N)["have"]);tap(N,"z_wheel");go(8);s=S(N);ck("the top is high",s["y"]>7,s);go(9);s=S(N);ck("down again",s["act"] is None and s["y"]<.05,s)
        for q in w["jetAt"]:jump_on(N,q);jump_on(N,q)
        ck("fountain open",W(N)["jets"]==5,W(N)["jets"]);at(N,[w["jetAt"][0][0]+2,w["jetAt"][0][1]]);go(1);at(N,w["jetAt"][0]);N.evaluate("__test.run(.3)");ck("a jet throws her up",N.evaluate("__test.jy()")>1.2,N.evaluate("__test.jy()"));N.evaluate("__test.walk(0,2)");go(4);ck("she can walk away from the jet",N.evaluate("__test.jy()")==0 and math.dist((S(N)["x"],S(N)["z"]),w["jetAt"][0])>4,S(N))
        N.evaluate("__test.go(0,2)");go(1)
        for r in range(2):
            at(N,st["rad"]);go(.5);tap(N,"b_seed");go(.5)
            for i in range(4):N.evaluate("__test.hint('z_wet')");go(2.75)
            ck("big radish",W(N)["wet"]==4 and "z_pull" in hints(N),(W(N)["wet"],hints(N)))
            for i in range(3):N.evaluate("__test.hint('z_pull')");go(3.5)
            ck(f"radish {r+1} is out, lanterns given",W(N)["round"]==r+1 and W(N)["have"][2]==2*(r+1),W(N));go(8)
        k=W(N);N=load("nora");go(.5);ck("all still there next time",{q:W(N)[q] for q in("track","cars","jets","round","have")}=={q:k[q] for q in("track","cars","jets","round","have")},W(N))
        N.evaluate("localStorage.clear()")
        N=load("nora")
    if "three" in PART:
        # ---- three players; Lucas and Milo have built nothing yet ----
        N.evaluate(BUILT);L=load("lucas");M=load("milo");L.evaluate("CapyForest.earn('wood',2);CapyForest.shared.add('bt.on',1);CapyForest.shared.add('bt.3',1)")
        N.evaluate("CapyNet.host()");N.wait_for_timeout(300);code=N.evaluate("CapyNet.code")
        for g in(L,M):g.evaluate(f"CapyNet.join('{code}')")
        for i in range(80):
            go(.25);N.wait_for_timeout(150)
            if all(g.evaluate("__test.duo().n")==2 for g in P.values()):break
        go(2);a=[W(g) for g in P.values()];ck("everything built is there for all three",all(q["track"]==12 and q["cars"]==6 and q["jets"]==5 and q["round"]==2 and q["have"]==a[0]["have"] for q in a),[(q["track"],q["cars"],q["jets"],q["round"],q["have"]) for q in a])
        G=list(P.values())
        for t,k,mid in(("z_train","train",8),("z_fly","bal",12),("z_wheel","wheel",5)):
            q=st[k];at(N,q);at(L,q,1.4,.5);at(M,q,-1.4,.5);go(1);ck(f"Milo is offered {t}",t in hints(M)[:3],hints(M));tap(N,t);go(mid);pos=[[S(g)["x"],S(g)["y"],S(g)["z"]] for g in G];d=min(math.dist(pos[i],pos[j]) for i in range(3) for j in range(i))
            ck(t+": all three ride, each in an own place",all(S(g)["act"]==t for g in G) and d>.85,([S(g)["act"] for g in G],pos))
            for i,g in enumerate(G):
                for n,x,y,z,*_ in g.evaluate("__test.duo().all"):
                    o=[j for j,h in enumerate(G) if h.evaluate("__test.duo().me")==n][0]
                    if math.dist((x,y,z),pos[o])>1.3:ck(f"{t}: page {i} sees player {o} in the right place",False,((x,y,z),pos[o]))
            N.set_viewport_size({"width":900,"height":600});N.wait_for_timeout(300);N.evaluate("__test.run(.05)");N.wait_for_timeout(60);N.screenshot(path=f"/tmp/v-3{k}.jpg",type="jpeg",quality=70);N.set_viewport_size({"width":320,"height":240})
            go(28-mid);ck(t+": all down, apart",all(S(g)["act"] is None and S(g)["y"]<.05 for g in G) and math.dist((S(N)["x"],S(N)["z"]),(S(L)["x"],S(L)["z"]))>1)
        # a friend who only watches sees the riders on the machine
        at(N,st["bal"]);at(L,[0,2]);at(M,[3,2]);go(1);tap(N,"z_fly");go(10);y=[q[2] for q in L.evaluate("__test.duo().all") if q[0]==N.evaluate("__test.duo().me")][0];ck("a friend on the ground sees her fly",y>6,y);go(18)
        # one plants, all water and pull
        at(N,st["rad"]);at(L,st["rad"],1.5,.6);at(M,st["rad"],-1.5,.6);go(1);tap(M,"b_seed");go(1);R=W(N)["round"]
        N.evaluate("__test.hint('z_wet')");go(3.5);ck("three shake: three waters",[W(g)["wet"] for g in G]==[3]*3,[W(g)["wet"] for g in G]);N.evaluate("__test.hint('z_wet')");go(3.5);at(L,st["rad"],0,1.9);at(M,st["rad"],0,3.4);go(1)
        N.evaluate("__test.hint('z_pull')");go(1.5);N.set_viewport_size({"width":900,"height":600});N.wait_for_timeout(300);N.evaluate("__test.view(1.2,.3,10);__test.run(.05)");N.wait_for_timeout(60);N.screenshot(path="/tmp/v-3pull.jpg",type="jpeg",quality=70);N.set_viewport_size({"width":320,"height":240});go(3)
        a=[W(g) for g in G];ck("one pull together brings it out, next round clean",all(q["round"]==R+1 and q["wet"]==0 for q in a),[(q["round"],q["wet"]) for q in a]);go(8);ck("same pile for all",len({tuple(W(g)["have"]) for g in G})==1)
        # jets are heard by friends and start the show
        for i in range(13):
            q=a[0]["jetAt"][i%5];g=G[i%3];at(g,[q[0]+1.3,q[1]]);go(.5);at(g,q);go(.5)
            if any(W(h)["show"]>0 for h in G):break
        ck("the water show starts for all",all(W(g)["show"]>0 for g in G),[W(g)["show"] for g in G])
        for g in G:g.evaluate("CapyNet.leave()")
        for k in("nora","lucas","milo"):P.pop(k).close()
        N=load("nora");N.evaluate("localStorage.clear()");N=load("nora")
    if "map" in PART:
        # ---- the map and the buttons at four sizes ----
        FIT="""()=>{const r=[],e=[...document.querySelectorAll('#mapbox .mz')].map(b=>[b.querySelector('small').textContent,b.getBoundingClientRect()]),m=document.getElementById('mapbox').getBoundingClientRect();
         e.forEach(([n,b],i)=>{if(b.left<m.left-1||b.right>m.right+1||b.top<m.top-1||b.bottom>m.bottom+1)r.push('off '+n);if(b.height<44||b.width<44)r.push('small '+n);e.slice(0,i).forEach(([k,q])=>{const x=Math.min(b.right,q.right)-Math.max(b.left,q.left),y=Math.min(b.bottom,q.bottom)-Math.max(b.top,q.top);if(x>3&&y>3)r.push(n+'/'+k+' '+Math.round(x)+'x'+Math.round(y))})});return r}"""
        HF="""()=>{const r=[],o=['bMap','bCoop','bJump','bar','joy','bag'].map(i=>[i,document.getElementById(i).getBoundingClientRect()]);document.querySelectorAll('#hint button').forEach(e=>{const b=e.getBoundingClientRect();if(b.left<0||b.right>innerWidth||b.height<47)r.push('size');o.forEach(([i,q])=>{if(b.left<q.right-2&&b.right>q.left+2&&b.top<q.bottom-2&&b.bottom>q.top+2)r.push('over '+i)})});return r}"""
        M=load("milo")
        SZ={"mac":(1280,800),"ipad":(1180,820),"up":(393,660),"side":(750,340)}
        for s,(w,h) in SZ.items():
            for g,k in((N,"new"),(M,"new milo")):
                g.set_viewport_size({"width":w,"height":h});g.evaluate("__test.run(.1);document.getElementById('bMap').click()");r=g.evaluate(FIT);ck(f"map {s} {k}",not r,r);g.evaluate("document.getElementById('mclose').click()")
        for g in(N,M):g.evaluate(BUILT)
        for s,(w,h) in SZ.items():
            for g,k in((N,"nora"),(M,"milo")):
                g.set_viewport_size({"width":w,"height":h});g.evaluate("__test.run(.1);document.getElementById('bMap').click()");r=g.evaluate(FIT);ck(f"map {s} {k}",not r,r);g.screenshot(path=f"/tmp/v-map-{s}-{k}.jpg",type="jpeg",quality=60);g.evaluate("document.getElementById('mclose').click()")
                for q in("bal","rad","train","wheel"):at(g,st[q]);g.evaluate("__test.run(.4)");r=g.evaluate(HF);ck(f"buttons {s} {k} {q}",not r,(r,hints(g)))
    print("errors",er);print("ALL OK" if not bad and not er else f"{bad} FAILED");b.close()
sys.exit(1 if bad or er else 0)
