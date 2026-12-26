"""Two players join and play Card Quest's duo battle to the prize, muted, against servers.mjs.
   Repo root: python3 -m http.server 8765 ; then: python3 tools/card-quest-test/duo.py MODE [page] [size]
   MODE: all | A | C (only that service) | relayC (no direct link) | dropC (relay, link cut mid-battle) | none | leave | fit"""
import sys,os
from playwright.sync_api import sync_playwright
mode=sys.argv[1];page=sys.argv[2] if len(sys.argv)>2 else "index.html"
SZ={"mac":(1280,800),"ipad":(1180,820),"up":(393,660),"side":(750,340)}
OUT=os.environ.get("OUT","/tmp/cq");os.makedirs(OUT,exist_ok=True)
only="ABCD" if mode in("all","leave","fit") else "" if mode=="none" else mode[-1]
INIT="""(()=>{const W=window.WebSocket;window.__s=[];window.__cut=false;window.WebSocket=function(u,pr){const k=u.includes('peerjs.com')?'A':u.includes('eclipse')?'B':u.includes('emqx')?'C':'D';
if(!'%s'.includes(k)||window.__cut){const f={send(){},close(){},readyState:3};setTimeout(()=>{f.onerror&&f.onerror();f.onclose&&f.onclose({code:1006})},50);return f}
const s=new W(k=='A'?u.replace('wss://0.peerjs.com/','ws://127.0.0.1:9000/'):'ws://127.0.0.1:900'+' BCD'.indexOf(k)+'/mqtt',pr||[]);window.__s.push(s);return s};Object.assign(window.WebSocket,{OPEN:1});%s})()"""%(only,"window.__duoRelay=1" if mode in("relayC","dropC") else "")
FIT="""()=>{const r=[],W=innerWidth,H=innerHeight,m=document.getElementById('main');if(document.documentElement.scrollHeight>H+1||m.scrollHeight>m.clientHeight+1)r.push('scroll '+m.scrollHeight+'>'+m.clientHeight);
document.querySelectorAll('#main button,#duoag,#dinf,.bigcode span,.modal button').forEach(e=>{const b=e.getBoundingClientRect();if(b.width&&(b.left<-1||b.top<-1||b.right>W+1||b.bottom>H+1))r.push('off '+e.innerText.slice(0,14))});return r}"""
errs=[]
def start(b,size,rm=False):
    P=[]
    for kid in("lucas","nora"):
        c=b.new_context(viewport=dict(zip(("width","height"),size)),reduced_motion="reduce" if rm else "no-preference");c.add_init_script(INIT)
        g=c.new_page();g.on("pageerror",lambda e:errs.append(str(e)[:200]))
        g.goto(f"http://localhost:8765/games/card-quest/{page}?kid={kid}",wait_until="domcontentloaded")
        g.evaluate("()=>{S.started=true;SOUND=false;C.slice(0,%s).forEach(c=>S.owned[c.id]=1);duoMenu()}"%(45 if mode=="fit" else 5));P.append(g)
    return P
def join(A,B):
    A.click("[data-a=mk]");A.wait_for_function("document.querySelectorAll('.bigcode span').length==4",timeout=20000)
    if page!="index.html":A.wait_for_timeout(1000)
    code=A.evaluate("[...document.querySelectorAll('.bigcode span')].map(e=>e.innerText).join('')")
    B.click("[data-a=jn]")
    for d in code:B.click(f"[data-a=k][data-v='{d}']")
    B.click("[data-a=k][data-v='✔']")
def tap(g,s):
    return g.evaluate("s=>{const e=document.querySelector(s);if(e&&!e.disabled){e.click();return true}return false}",s)
def play(A,B,cut=None):
    for g in(A,B):
        for i in range(3):g.click(f".pickc >> nth={i}")
        g.click("#rdy")
    for g in(A,B):g.click("[data-a=sh]",timeout=20000)
    A.wait_for_function("DU.st.phase=='battle'");n=0
    for i in range(400):
        if A.evaluate("DU.st.phase")!="battle":break
        g=A if A.evaluate("DU.st.turn")==0 else B
        if n==6 and cut:cut();cut=None
        if g.evaluate("SCREEN=='duob'&&DU.st.turn==DU.me"):
            if not tap(g,"[data-a=draw]") and not tap(g,"[data-a=atk][data-v='1']") and not tap(g,"[data-a=atk][data-v='0']"):tap(g,"[data-a=end]")
            n+=1
        A.wait_for_timeout(120)
    print("  turns taken",n,"phase",A.evaluate("DU.st.phase"),B.evaluate("DU.st.phase"))
    for g in(A,B):g.click("[data-a=sh]",timeout=20000)
    for g in(A,B):g.wait_for_function("DU&&DU.prized",timeout=15000)
    print("  both got the prize; games",[g.evaluate("S.duo") for g in(A,B)])
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/opt/pw-browsers/chromium",args=["--mute-audio","--no-proxy-server"])
    try:
        if mode=="fit":
            for n in sys.argv[3:] or SZ:
                A,B=start(b,SZ[n],True)
                def chk(g,k):
                    g.wait_for_timeout(350);print(n,k,g.evaluate(FIT) or "fits");g.screenshot(path=f"{OUT}/{n}-{k}.jpg",type="jpeg",quality=60)
                chk(A,"menu");A.click("[data-a=mk]");A.wait_for_selector(".bigcode");chk(A,"room")
                B.evaluate("duoJoinPad('123')");chk(B,"pad");B.evaluate("duoJoin('0001')");chk(B,"join");B.wait_for_selector(".modal",timeout=20000);chk(B,"noroom");B.evaluate("document.querySelector('.modal').remove();duoMenu()")
                A.evaluate("duoMenu()");join(A,B);B.wait_for_selector(".pickc",timeout=20000);B.evaluate("duoAgain(true)");chk(B,"pick-again")
                B.click(".pickc >> nth=1");B.click("[data-a=nx]");B.click(".pickc >> nth=0");B.click("[data-a=pv]");assert B.evaluate("document.querySelectorAll('.pickc.sel').length==1&&$('pc').textContent=='2'");chk(B,"pick")
                for g in(A,B):g.evaluate("duoMine({t:'team',ids:Object.keys(S.owned).slice(0,3).map(Number)})")
                B.wait_for_selector("[data-a=sh]",timeout=20000);chk(B,"shake")
                for g in(A,B):g.click("[data-a=sh]",timeout=20000)
                B.wait_for_function("DU.st.phase=='battle'")
                A.evaluate("()=>{const s=DU.st;s.turn=1;s.drew=1;s.p[1].en=9;s.log='Lucas’s <b>Thunderhorn</b> used <b>Thunder Tail Smash</b>! 120 damage (×2!)<br>💥 Thunderhorn is knocked out! Nora sends out <b>Thunderhorn</b>.';duoPush()}")
                B.wait_for_timeout(300);B.evaluate("duoAgain(true)");chk(B,"battle-again")
                A.evaluate("()=>{const s=DU.st;s.phase='gg';s.win=1;duoPush()}");B.evaluate("duoAgain(false)");B.wait_for_selector("[data-a=sh]");B.wait_for_timeout(2500);chk(B,"goodgame")
        else:
            A,B=start(b,SZ["ipad"])
            if mode=="none":
                A.click("[data-a=mk]");A.wait_for_selector(".modal",timeout=40000);print("  modal:",A.inner_text(".modal").replace("\n"," | "))
            else:
                join(A,B)
                try:B.wait_for_selector(".pickc",timeout=25000)
                except Exception:
                    print(mode,page,"DID NOT JOIN:",[(g.inner_text(".modal") if g.query_selector(".modal") else g.inner_text("#main")).replace("\n"," | ")[:150] for g in(A,B)]);sys.exit(1)
                A.wait_for_selector(".pickc")
                if page=="index.html":print("  joined, relay:",A.evaluate("CQNet.relay"),A.evaluate("CQNet.info()"))
                if mode=="leave":
                    B.click("[data-a=x]");B.click(".modal button >> nth=0");A.wait_for_selector("[data-a=mk]",timeout=8000);print("  other side:",A.inner_text("#toast"),"| back at menu")
                else:
                    def cut():
                        seq=A.evaluate("DU.st.seq")
                        for g in(A,B):g.evaluate("window.__cut=true;__s.forEach(s=>s.close())")
                        for g in(A,B):g.wait_for_selector("#duoag",timeout=25000)
                        A.wait_for_timeout(3000)
                        for g in(A,B):g.evaluate("window.__cut=false")
                        for g in(A,B):g.wait_for_function("CQNet.live",timeout=60000)
                        B.wait_for_timeout(600);print("  link cut and rejoined; battle still at move",seq,"=",A.evaluate("DU.st.seq"),B.evaluate("DU.st.seq"),"pill gone",not B.query_selector("#duoag"))
                    play(A,B,cut if mode=="dropC" else None)
        print(mode,page,"OK" if not errs else "PAGE ERRORS",errs)
    finally:b.close()
