"""Milo alone: big buttons at every size, no overlap, spoken instructions (muted, read from the log), the tap that plays, and the arcade page.
   python3 tools/capy-world-test/milo.py   (server on 8765 at the repo root)"""
import sys
from playwright.sync_api import sync_playwright
B="http://localhost:8765/";G=B+"games/lab/capy-forest/index.html?kid=milo";bad=0
def ck(n,ok,x=""):
    global bad
    if not ok:bad+=1
    print(("ok  " if ok else "FAIL"),n,"" if ok else x,flush=True)
BOX="""()=>{const ids=['joy','bCoop','bCoopB','bMap','bFollow','bJump','bar','bag','bColor','bSound'],r=[];ids.forEach(i=>{const e=document.getElementById(i);if(!e||!e.offsetWidth)return;(i==='bar'?[...e.children].filter(c=>c.offsetWidth):[e]).forEach(c=>{const b=c.getBoundingClientRect();r.push([i+(c.dataset.id||''),b.left,b.top,b.right,b.bottom])})});document.querySelectorAll('#hint button').forEach(c=>{const b=c.getBoundingClientRect();r.push(['hint-'+c.dataset.h,b.left,b.top,b.right,b.bottom])});
 const out=r.filter(a=>a[1]<-1||a[2]<-1||a[3]>innerWidth+1||a[4]>innerHeight+1).map(a=>a[0]+' off');for(let i=0;i<r.length;i++)for(let j=0;j<i;j++){const a=r[i],b=r[j];if(Math.min(a[3],b[3])-Math.max(a[1],b[1])>2&&Math.min(a[4],b[4])-Math.max(a[2],b[2])>2)out.push(a[0]+'/'+b[0])}if(document.documentElement.scrollHeight>innerHeight+1)out.push('scroll');return out}"""
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/opt/pw-browsers/chromium",args=["--use-gl=swiftshader","--enable-unsafe-swiftshader","--mute-audio"]);er=[]
    for n,w,h in(("up",393,660),("side",750,340),("ipad",1180,820),("mac",1280,800)):
        c=b.new_context(viewport={"width":w,"height":h},has_touch=True);c.add_init_script("window.__duoBC=1;window.__tgKey='-'+new URLSearchParams(location.search).get('kid')");c.route("**/*",lambda r:r.continue_() if "localhost" in r.request.url else r.abort())
        def page(k):
            g=c.new_page();g.on("pageerror",lambda e:er.append(n+str(e)+(e.stack or "")[:300]));g.goto(G.replace("milo",k));g.wait_for_function("window.__test",timeout=60000);g.evaluate("__test.pause();__test.mem.tut=3;document.getElementById('go').click()");return g
        M=page("milo");M.evaluate("__test.go(4.6,3.3);__test.run(.3)");ck(n+": alone fits",not M.evaluate(BOX),M.evaluate(BOX))
        if n=="up":
            lg=lambda:M.evaluate("__test.duo().coach")
            M.wait_for_timeout(2900);M.evaluate("__test.run(4)");ck("says what the new button does",lg()[:1] and lg()[0].startswith("按一下"),lg());M.screenshot(path="/tmp/m-coach.jpg",type="jpeg",quality=70)
            M.evaluate("document.querySelector('#hint button').click();__test.run(.5)");ck("the button plays",M.evaluate("__test.state().act||__test.state().going"));M.evaluate("__test.run(9);__test.go(-3,-6);__test.run(1)")
            for i in range(7):M.evaluate("__test.run(40)");M.wait_for_timeout(2700)
            ck("idle: different ideas, then quiet",4<=len(lg())<=8 and len(set(lg()))>=4,lg());print("   ",lg());k=len(lg())
            M.evaluate("document.getElementById('bMap').click();__test.run(.2)");ck("map is explained",lg()[-1].startswith("想去哪裡"));M.evaluate("document.getElementById('mclose').click()")
        N=page("nora");L=page("lucas");N.evaluate("CapyNet.host()");N.wait_for_timeout(300);cd=N.evaluate("CapyNet.code")
        for q in(M,L):q.evaluate(f"CapyNet.join('{cd}')")
        for i in range(40):
            for q in(N,L,M):q.evaluate("__test.run(.25)")
            N.wait_for_timeout(150)
            if all(q.evaluate("__test.duo().n")==2 for q in(N,L,M)):break
        for q,a in((N,"0,2"),(L,"2.6,2"),(M,"1,4.4")):q.evaluate(f"__test.go({a})")
        for i in range(6):
            for q in(N,L,M):q.evaluate("__test.run(.25)")
            N.wait_for_timeout(40)
        for q,k in((M,"milo"),(L,"lucas")):ck(f"{n}: {k} with two friends fits",not q.evaluate(BOX),q.evaluate(BOX));q.screenshot(path=f"/tmp/m-{n}-{k}.jpg",type="jpeg",quality=70)
        c.close()
    c=b.new_context(viewport={"width":393,"height":660});c.route("**/*",lambda r:r.continue_() if "localhost" in r.request.url else r.abort());g=c.new_page();g.goto(B+"#milo");g.wait_for_timeout(1500);h=g.evaluate("[...document.querySelectorAll('a[href*=capy-forest]')].filter(e=>e.offsetWidth).map(e=>e.getAttribute('href'))");ck("on Milo's page",len(h)==1 and "milo" in h[0],h);g.screenshot(path="/tmp/m-menu.jpg",type="jpeg",quality=60)
    print("errors",er);b.close()
sys.exit(1 if bad or er else 0)
