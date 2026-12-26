"""Runs net.js against a local copy of the PeerJS server (npm i peer; listen on 127.0.0.1:9000) and breaks it on purpose.
   Also needs three local MQTT brokers over WebSocket on 9001-9003 (npm i aedes ws).
   modes: direct relay nortc badrtc wrong, or what each side cannot reach: gBCD+hBCD, gB+hC, gHBC (guest hangs on B and C), gABCD"""
# the real net.js against a local PeerJS server (same software as the public one)
import sys,json
from playwright.sync_api import sync_playwright
mode=sys.argv[1]
INIT="""(()=>{const R=window.RTCPeerConnection;window.__pcs=[];window.RTCPeerConnection=class extends R{constructor(...a){super(...a);window.__pcs.push(this)}}})();(()=>{const W=window.WebSocket;let n=0;const L=window.__log=[];const t0=Date.now();window.WebSocket=function(u,pr){n++;const me=n,k=u.includes('peerjs.com')?'A':u.includes('eclipse')?'B':u.includes('emqx')?'C':'D';
const bad=(window.__block||'').includes(k),hang=(window.__hang||'').includes(k);if(bad||hang||window.__failFirst>=n){const f={send(){},close(){},readyState:hang?0:3};if(!hang)setTimeout(()=>f.onerror&&f.onerror(),50);L.push(k+me+' refused');return f}
const s=new W(k=='A'?u.replace('wss://0.peerjs.com/','ws://127.0.0.1:9000/'):k=='B'?'ws://127.0.0.1:9001/mqtt':k=='C'?'ws://127.0.0.1:9002/mqtt':'ws://127.0.0.1:9003/mqtt',pr||[]);(window.__all=window.__all||[]).push(s);if(k=='A')window.__ws=s;s.addEventListener('close',e=>L.push(((Date.now()-t0)/1000).toFixed(1)+' '+k+me+' close '+e.code));return s};Object.assign(window.WebSocket,{OPEN:1})})()"""
# mode is a word, or like "gA" (guest cannot reach A), "hAC gB", "gHABC" (guest hangs), with +relay
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/opt/pw-browsers/chromium",args=["--mute-audio","--no-proxy-server"])
    c=b.new_context();c.add_init_script(INIT)
    if mode=="relay":c.add_init_script("window.__duoRelay=1")
    if mode=="nortc":c.add_init_script("window.RTCPeerConnection=undefined")
    if mode=="badrtc":c.add_init_script("RTCPeerConnection.prototype.setRemoteDescription=()=>Promise.reject(1)")
    P=[]
    parts=mode.split("+")
    if "relay" in parts:c.add_init_script("window.__duoRelay=1")
    for k in range(2):
        g=c.new_page();g.on("pageerror",lambda e:print("PAGEERR",e))
        if mode.startswith("flaky"):g.add_init_script(f"window.__failFirst={mode[5:] or 1}")
        for q in parts:
            if q[0]=="hg"[k] and q[1:].isupper():
                v,l=("__hang",q[2:]) if q[1]=="H" else ("__block",q[1:]);g.add_init_script(f"window.{v}='{l}'")
        g.goto("http://localhost:8765/games/lab/capy-forest/version.json");g.evaluate("1");g.add_script_tag(url="/games/lab/capy-forest/net.js");g.evaluate("window.ev=[];CapyNet.on=(k,d)=>ev.push(k+(k=='msg'||k=='live'||k=='net'||k=='step'?JSON.stringify(d||''):''))");P.append(g)
    A,B=P;A.evaluate("CapyNet.host()");
    for i in range(40):
        A.wait_for_timeout(250)
        if "room" in A.evaluate("ev"):break
    if mode=="hostcut":
        A.evaluate("window.__ws.close()");A.wait_for_timeout(1800)
    if mode=="early":
        A.evaluate("window.__ws.close()")
    B.evaluate(f"CapyNet.join('{A.evaluate('CapyNet.code') if mode!='wrong' else '0001'}')")
    if mode=="cut":B.wait_for_timeout(120);B.evaluate("window.__all.forEach(s=>s.close())")
    for i in range(170):
        A.wait_for_timeout(250)
        if B.evaluate("CapyNet.live") and A.evaluate("CapyNet.live") or [x for x in B.evaluate("ev") if x.startswith(("net","noroom"))]:break
    B.evaluate("CapyNet.send({hello:1})");A.wait_for_timeout(500)
    print(mode,"LIVE" if B.evaluate("CapyNet.live") and A.evaluate("CapyNet.live") else "NOT LIVE","after",round(i*.25,1),"s relay",B.evaluate("CapyNet.relay"));print("  info",A.evaluate("CapyNet.info()"),"|",B.evaluate("CapyNet.info()"),"got",[x for x in A.evaluate("ev") if x.startswith("msg")]);print("  host",A.evaluate("ev"));print("  guest",B.evaluate("ev"),B.evaluate("__log"))
