"""Two tablets: joining messages at four sizes, map hops seen by the friend, Go to my friend (muted). http.server 8765 at the repo root."""
import sys
from playwright.sync_api import sync_playwright
OVER="""()=>{const r=[];const W=innerWidth,H=innerHeight;if(document.documentElement.scrollHeight>H+1)r.push('page scroll');
document.querySelectorAll('button,#say,#toast,#card,#pbox,h1,p,#items div').forEach(e=>{const b=e.getBoundingClientRect();if(!b.width||getComputedStyle(e).visibility=='hidden'||+getComputedStyle(e).opacity==0)return;
if(b.left<-1||b.top<-1||b.right>W+1||b.bottom>H+1)r.push('off '+(e.id||e.dataset.id||e.dataset.p||e.dataset.h||e.textContent.slice(0,20)));if(e.tagName=='BUTTON'&&(b.width<47||b.height<47))r.push('small '+(e.id||e.dataset.id||e.dataset.p||e.dataset.h)+' '+Math.round(b.width)+'x'+Math.round(b.height));if(e.scrollWidth>e.clientWidth+2&&e.tagName!='P')r.push('overflow '+(e.id||e.dataset.id||e.dataset.p||e.textContent.slice(0,25)))});
const c=document.querySelectorAll('#card,#pbox,#items');c.forEach(e=>{if(e.clientHeight&&e.scrollHeight>e.clientHeight+1)r.push('inner scroll '+e.id)});return [...new Set(r)]}"""
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/opt/pw-browsers/chromium",args=["--use-gl=swiftshader","--enable-unsafe-swiftshader","--mute-audio"])
    c=b.new_context(viewport={"width":320,"height":240});c.add_init_script("window.__duoBC=1")
    c.route("**/*",lambda r:r.continue_() if "localhost" in r.request.url else r.abort());er=[];P=[]
    for k in("nora","lucas"):
        g=c.new_page();g.on("pageerror",lambda e:er.append(str(e)[:300]));g.goto("http://localhost:8765/games/lab/capy-forest/index.html?kid="+k);g.wait_for_function("window.__test",timeout=60000);g.evaluate("__test.pause()");P.append(g)
    A,L=P
    def go(s):
        for i in range(int(s*4)):
            for g in P:g.evaluate("__test.run(.25)")
            A.wait_for_timeout(20)
    txt=lambda g:g.evaluate("document.getElementById('cpanel').innerText.replace(/[\\u3100-\\u312f\\u02c7\\u02ca\\u02cb\\u02d9\\s]+/g,' ')")
    def sizes(g,n):
        for w,h in((1280,800),(1180,820),(393,660),(750,340)):
            g.set_viewport_size({"width":w,"height":h});g.wait_for_timeout(120);o=g.evaluate(OVER);print("  ",n,w,o or "fits")
            if w<800:g.screenshot(path=f"/tmp/capy-pan-{n}-{w}.jpg",type="jpeg",quality=60)
        g.set_viewport_size({"width":320,"height":240})
    for k,d in(("step",{"n":3}),("net",{"off":False}),("linking",None),("noroom",None),("net",{"off":True})):
        L.evaluate("([k,d])=>{document.getElementById('bCoop').click();CapyNet.on(k,d)}",[k,d]);print(k,txt(L))
        if k in("net","step","noroom"):sizes(L,k+str(d and d.get("off")))
    A.evaluate("CapyNet.host()");A.wait_for_timeout(300);code=A.evaluate("CapyNet.code");L.evaluate(f"CapyNet.join('{code}')");A.wait_for_timeout(1500);go(1)
    S=lambda g:g.evaluate("Object.assign(__test.state(),{d:__test.duo()})")
    print("joined",S(A)["d"]["mate"],S(L)["d"]["mate"])
    for i in(2,3,1,4):
        A.evaluate("document.getElementById('bMap').click()");A.evaluate(f"document.querySelectorAll('.mz')[{i}].click()");A.wait_for_timeout(400);go(1.5)
        a,l=S(A),S(L);print(i,a["x"],a["z"],"friend sees",l["d"]["mpos"])
        for n,z in(("mac",(1280,800)),("ipad",(1180,820)),("up",(393,660)),("side",(750,340))):
            if i!=2:break
            L.set_viewport_size({"width":z[0],"height":z[1]});L.evaluate("document.getElementById('bMap').click()");print("   map with a friend",n,L.evaluate(OVER),L.evaluate("[...document.querySelectorAll('#mrow button')].map(b=>Math.round(b.getBoundingClientRect().top))"));L.screenshot(path=f"/tmp/capy-map-{n}.jpg",type="jpeg",quality=70)
        L.evaluate("document.getElementById('bMap').click()");q=L.evaluate("(()=>{const e=[...document.querySelectorAll('#map button')].filter(b=>!b.classList.contains('mz')&&b.id==='mfind'&&b.offsetWidth)[0];if(!e)return 'no btn';document.getElementById('mclose').click();document.getElementById('bCoop').click();return e.id||e.className})()");L.wait_for_timeout(400);go(1);print("   go to friend",q,"gap",S(L)["d"]["gap"])
    print("errors",er)
