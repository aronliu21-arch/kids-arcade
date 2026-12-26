"""Runs net.js against a local copy of the PeerJS server (npm i peer; listen on 127.0.0.1:9000) and breaks it on purpose.
   modes: direct relay nortc badrtc flaky1 flaky9 cut wrong hostcut early"""
# the real net.js against a local PeerJS server (same software as the public one)
import sys,json
from playwright.sync_api import sync_playwright
mode=sys.argv[1]
INIT="""(()=>{const W=window.WebSocket;let n=0;const L=window.__log=[];const t0=Date.now();window.WebSocket=function(u){n++;const me=n;if(window.__failFirst>=n){const f={send(){},close(){},readyState:3};setTimeout(()=>f.onerror&&f.onerror(),50);L.push('socket '+me+' refused');return f}
const s=new W(u.replace('wss://0.peerjs.com/','ws://127.0.0.1:9000/'));window.__ws=s;s.addEventListener('message',e=>{let m=JSON.parse(e.data);L.push(((Date.now()-t0)/1000).toFixed(1)+' '+me+' got '+m.type+(m.type=='ERROR'?e.data:''))});s.addEventListener('close',e=>L.push(((Date.now()-t0)/1000).toFixed(1)+' '+me+' close '+e.code));return s};Object.assign(window.WebSocket,{OPEN:1})})()"""
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/opt/pw-browsers/chromium",args=["--mute-audio","--no-proxy-server"])
    c=b.new_context();c.add_init_script(INIT)
    if mode=="relay":c.add_init_script("window.__duoRelay=1")
    if mode=="nortc":c.add_init_script("window.RTCPeerConnection=undefined")
    if mode=="badrtc":c.add_init_script("RTCPeerConnection.prototype.setRemoteDescription=()=>Promise.reject(1)")
    P=[]
    for k in range(2):
        g=c.new_page();g.on("pageerror",lambda e:print("PAGEERR",e))
        if mode.startswith("flaky"):g.add_init_script(f"window.__failFirst={mode[5:] or 1}")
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
    if mode=="cut":B.wait_for_timeout(120);B.evaluate("window.__ws.close()")
    for i in range(130):
        A.wait_for_timeout(250)
        if B.evaluate("CapyNet.live") and A.evaluate("CapyNet.live") or [x for x in B.evaluate("ev") if x.startswith(("net","noroom"))]:break
    B.evaluate("CapyNet.send({hello:1})");A.wait_for_timeout(500)
    print(mode,"LIVE" if B.evaluate("CapyNet.live") and A.evaluate("CapyNet.live") else "NOT LIVE","after",round(i*.25,1),"s relay",B.evaluate("CapyNet.relay"));print("  host",A.evaluate("ev"));print("  guest",B.evaluate("ev"),B.evaluate("__log"))
