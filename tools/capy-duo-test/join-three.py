"""Three players on the real net.js against local copies of the meeting services, broken on purpose: two guests join, all three talk, one drops and comes back.
   Same local servers as join-failures.py. modes: direct relay nortc gBC hD gHBC+relay ..."""
import sys
from playwright.sync_api import sync_playwright
mode=sys.argv[1]
INIT="""(()=>{const R=window.RTCPeerConnection;window.__pcs=[];window.RTCPeerConnection=class extends R{constructor(...a){super(...a);window.__pcs.push(this)}}})();(()=>{const W=window.WebSocket;let n=0;const L=window.__log=[];const t0=Date.now();window.WebSocket=function(u,pr){n++;const me=n,k=u.includes('peerjs.com')?'A':u.includes('eclipse')?'B':u.includes('emqx')?'C':'D';
const bad=(window.__block||'').includes(k),hang=(window.__hang||'').includes(k);if(bad||hang||window.__failFirst>=n){const f={send(){},close(){},readyState:hang?0:3};if(!hang)setTimeout(()=>f.onerror&&f.onerror(),50);L.push(k+me+' refused');return f}
const s=new W(k=='A'?u.replace('wss://0.peerjs.com/','ws://127.0.0.1:9000/'):k=='B'?'ws://127.0.0.1:9001/mqtt':k=='C'?'ws://127.0.0.1:9002/mqtt':'ws://127.0.0.1:9003/mqtt',pr||[]);(window.__all=window.__all||[]).push(s);if(k=='A')window.__ws=s;s.addEventListener('close',e=>L.push(((Date.now()-t0)/1000).toFixed(1)+' '+k+me+' close '+e.code));return s};Object.assign(window.WebSocket,{OPEN:1})})()"""
# mode is a word, or like "gA" (guest cannot reach A), "hAC gB", "gHABC" (guest hangs), with +relay
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/opt/pw-browsers/chromium",args=["--mute-audio","--no-proxy-server"]);c=b.new_context();c.add_init_script(INIT)
    parts=mode.split("+")
    if "relay" in parts:c.add_init_script("window.__duoRelay=1")
    if "nortc" in parts:c.add_init_script("window.RTCPeerConnection=undefined")
    def page(k):
        g=c.new_page();g.on("pageerror",lambda e:print("PAGEERR",e))
        for q in parts:
            if q[0]=="hg"[k] and q[1:].isupper():
                v,l=("__hang",q[2:]) if q[1]=="H" else ("__block",q[1:]);g.add_init_script(f"window.{v}='{l}'")
        g.goto("http://localhost:8765/games/lab/capy-forest/version.json");g.evaluate("1");g.add_script_tag(url="/games/lab/capy-forest/net.js");g.evaluate("window.ev=[];window.got=[];CapyNet.on=(k,d,f)=>{if(k=='msg')got.push(f+':'+d.x);else ev.push(k+(d&&d.n?d.n:''))}");return g
    def until(f,n=160):
        for i in range(n):
            if f():return round(i*.25,1)
            A.wait_for_timeout(250)
        return None
    A=page(0);A.evaluate("CapyNet.host()");until(lambda:"room" in A.evaluate("ev"));code=A.evaluate("CapyNet.code");B,C=page(1),page(1);ok=True
    def talk(L,n):
        global ok
        for g in L:g.evaluate("got=[]")
        for g in L:g.evaluate("CapyNet.send({t:'z',x:'all'+CapyNet.me});[0,1,2].forEach(n=>n!==CapyNet.me&&CapyNet.send({t:'z',x:'to'+n},n))")
        def good():
            for g in L:
                me=g.evaluate("CapyNet.me");oth=[h.evaluate("CapyNet.me") for h in L if h!=g]
                if sorted(g.evaluate("got"))!=sorted([f"{o}:all{o}" for o in oth]+[f"{o}:to{me}" for o in oth]):return False
            return True
        r=until(good,40);print("  ",n,"ok" if r is not None else "FAIL",[g.evaluate("[CapyNet.me,got]") for g in L] if r is None else "");ok=ok and r is not None
    for g in(B,C):g.evaluate(f"CapyNet.join('{code}')")
    t=until(lambda:A.evaluate("ev.filter(x=>x.startsWith('live')).length")>=2 and B.evaluate("CapyNet.live") and C.evaluate("CapyNet.live"));print(mode,"three live after",t,"s, relay",[g.evaluate("CapyNet.relay") for g in(A,B,C)]);ok=ok and t is not None;talk([A,B,C],"everybody hears everybody once")
    B.evaluate("CapyNet.leave()");r=until(lambda:"gone" in str(A.evaluate("ev")) and "gone" in str(C.evaluate("ev")));print("   goodbye told",r);ok=ok and r is not None;talk([A,C],"two go on")
    B.evaluate(f"ev=[];CapyNet.join('{code}')");r=until(lambda:B.evaluate("CapyNet.live"));print("   back after",r);ok=ok and r is not None;talk([A,B,C],"three again")
    print("RESULT",mode,"ok" if ok else "FAILED",A.evaluate("CapyNet.info()"),A.evaluate("ev"),B.evaluate("ev"),C.evaluate("ev"));b.close()
