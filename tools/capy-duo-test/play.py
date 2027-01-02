"""Plays every mini-game with two real copies of duo.js talking to each other, muted.
   python3 -m http.server 8765  (repo root), then: python3 tools/capy-duo-test/play.py [mac ipad up side] [rps face dance ttt chase market photo]
   Both players run side by side in one page, because browsers slow down a hidden tab."""
import sys,os
from playwright.sync_api import sync_playwright
SZ={"mac":(1280,800),"ipad":(1180,820),"up":(393,660),"side":(750,340)}
OUT=os.environ.get("OUT","/tmp/duo");os.makedirs(OUT,exist_ok=True)
FIT="""()=>{const r=[],W=innerWidth,H=innerHeight;if(document.documentElement.scrollHeight>H+1)r.push('page scroll');const alb=document.getElementById('duAlb'),vis=e=>{if(alb&&!alb.contains(e))return false;const b=e.getBoundingClientRect();return b.width&&getComputedStyle(e).visibility!='hidden'&&getComputedStyle(e).opacity!=0};
const all=[...document.querySelectorAll('#duo button,#duMsg,.duTag,#lane,#brd,#tray,#duAlb button,#duAlb img')].filter(vis);all.forEach(e=>{const b=e.getBoundingClientRect(),n=(e.id||e.className)+' '+e.innerText.replace(/\\s+/g,'').slice(0,14);
if(b.left<-1||b.top<-1||b.right>W+1||b.bottom>H+1)r.push('off '+n);if(e.tagName=='BUTTON'){if(b.width<47.5||b.height<47.5)r.push('small '+n);if(e.scrollWidth>e.clientWidth+2||e.scrollHeight>e.clientHeight+2)r.push('overflow '+n)}});
const top=[...document.querySelectorAll('#duTop>*')].filter(vis),pan=[...document.querySelectorAll('#duPan>*')].filter(vis),tg=[...document.querySelectorAll('body>#duo>.duTag,body>#duo>.duBub')].filter(vis);
const hit=(a,b)=>{a=a.getBoundingClientRect();b=b.getBoundingClientRect();return a.left<b.right-1&&b.left<a.right-1&&a.top<b.bottom-1&&b.top<a.bottom-1};
top.forEach((a,i)=>{top.slice(i+1).concat(pan,tg).forEach(b=>{if(hit(a,b))r.push('overlap '+(a.id||'')+'/'+(b.id||b.className))})});tg.forEach(a=>pan.forEach(b=>{if(hit(a,b))r.push('overlap tag/'+(b.id||b.className))}));tg.forEach((a,i)=>tg.slice(i+1).forEach(b=>{if(hit(a,b))r.push('overlap tags')}));return r}"""
bad=0
PICS=int(os.environ.get("PICS","5")) # fewer pictures for a quick run
def main():
  global bad
  with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/opt/pw-browsers/chromium",args=["--use-gl=swiftshader","--enable-unsafe-swiftshader","--mute-audio"])
    games=[a for a in sys.argv[1:] if a not in SZ] or ["rps","face","dance","ttt","chase","market","photo"]
    for n in ([a for a in sys.argv[1:] if a in SZ] or SZ):
      w,h=SZ[n];ctx=b.new_context(viewport={"width":w*2,"height":h},has_touch=n!="mac");er=[];P=[]
      top=ctx.new_page();top.on("pageerror",lambda e:er.append(str(e)[:300]));top.goto("http://localhost:8765/tools/capy-duo-test/harness.html?blank=1")
      top.evaluate("([w,h])=>{document.body.innerHTML=[0,1].map(m=>`<iframe name=p${m} src='harness.html?me=${m}&relay=" + os.environ.get("RELAY","") + "' style='position:fixed;border:0;top:0;left:${m*w}px;width:${w}px;height:${h}px'></iframe>`).join('')}",[w,h])
      for me in(0,1):top.wait_for_function("m=>frames[m]&&frames[m].CapyDuo&&frames[m].document.readyState=='complete'",arg=me);P.append(top.frame(name=f"p{me}"))
      A,B=P;S=lambda g:g.evaluate("CapyDuo.__test.state()")
      def chk(k,shot=True):
        global bad
        for g in P:g.evaluate("fast=0")
        A.wait_for_timeout(250)
        for i,g in enumerate(P):
          f=g.evaluate(FIT)
          if f:bad+=1;print(" ",n,k,"player",i,f)
          if shot:top.screenshot(clip={"x":i*w,"y":0,"width":w,"height":h},path=f"{OUT}/{n}-{k}-{i}.jpg",type="jpeg",quality=70)
        for g in P:g.evaluate("fast=1")
      def wait(g,js,t=90000):g.wait_for_function(js,timeout=t)
      click=lambda g,s:g.evaluate("s=>{const e=document.querySelector(s);if(!e)throw Error('no '+s);e.onpointerdown?e.dispatchEvent(new PointerEvent('pointerdown')):e.click()}",s)
      def expect(x,m):
        global bad
        if not x:bad+=1
        print(" ",n,"ok  " if x else "FAIL",m)
      ended="CapyDuo.__test.state().mode=='end'"
      def begin(i,host=A,guest=B):
        host.evaluate("CapyDuo.menu()");
        if i==0:chk("menu")
        click(host,f".games button:nth-child({i+1})");wait(guest,"CapyDuo.__test.state().mode=='ask'")
        if i==0:chk("ask")
        click(guest,".row .pink");wait(host,"CapyDuo.__test.state().mode=='play'")
      if "rps" in games:
        # 猜拳: A rock beats B scissors, one tie, then 3 wins
        begin(0);chk("rps")
        for r,(x,y) in enumerate([(0,1),(2,2),(1,2),(2,0)]):
          for g in P:wait(g,"document.querySelectorAll('.hand:not(.on)').length==3")
          click(A,f".hand:nth-child({x+1})");A.wait_for_timeout(100)
          click(B,f".hand:nth-child({y+1})")
          wait(A,"/贏|平/.test(CapyDuo.__test.state().msg.replace(/[^\\u4e00-\\u9fff]/g,''))");A.wait_for_timeout(300)
          if r==0:chk("rps-reveal")
        for g in P:wait(g,ended)
        a,z=S(A),S(B);expect("You win" in a["msg"] and "friend wins" in z["msg"],"猜拳 result agrees on both");chk("rps-end")
        wait(B,"/potato/.test(CapyDuo.__test.state().msg)");chk("prize");click(A,"#duS");wait(B,"/shares/.test(CapyDuo.__test.state().msg)");A.wait_for_timeout(500);chk("share");expect(A.evaluate("balls")==7 and B.evaluate("balls")==1,"winner has 8 地瓜球 and shares one")
        expect(A.evaluate("document.querySelector('#duS').disabled") and not B.evaluate("!!document.querySelector('#duS')"),"only the winner shares, once")
        # rematch, then leave mid-game
        o=a["sid"];click(B,"#duA");click(A,"#duA");wait(B,f"CapyDuo.__test.state().sid!={o}&&CapyDuo.__test.state().mode=='play'");wait(A,f"CapyDuo.__test.state().sid!={o}");expect(S(A)["sid"]==S(B)["sid"],"rematch starts on both")
        click(A,"#duX");wait(B,"!CapyDuo.isOpen()");expect(not S(A)["open"],"leaving closes both")
      if "face" in games:
        # 鬼臉
        begin(1,B,A)
        for k in range(4):
          for g in P:wait(g,"/Make a|making/.test(CapyDuo.__test.state().msg)")
          m,o=(A,B) if A.evaluate("!!document.querySelector('.faces')") else (B,A)
          for q in(1,5,10):click(m,f".faces button:nth-child({q+k%2})")
          m.wait_for_timeout(150)
          fa,fb=S(m)["faces"],S(o)["faces"]
          if k==0:expect(fa[0]==fb[1],"face shows live on the other tablet");chk("face-make")
          click(m,"#fd");o.wait_for_timeout(600)
          if k==0:chk("face-look")
          wait(o,"!!document.querySelector('.faces')")
          for q in((1,5,10) if k!=1 else (1,5)):click(o,f".faces button:nth-child({q+k%2})")
          if k==0:o.wait_for_timeout(500);chk("face-copy")
          click(o,"#fd");o.wait_for_timeout(500)
          if k==0:chk("face-show")
        for g in P:wait(g,ended)
        expect("11 of 12" in S(A)["msg"] and "11 of 12" in S(B)["msg"],"鬼臉 stars agree (11 of 12)");chk("face-end")
        click(A,"#duG");wait(A,"CapyDuo.__test.state().mode=='menu'");click(A,".games button:nth-child(1)");wait(B,"CapyDuo.__test.state().mode=='ask'");expect(True,"other games works from the end screen");click(B,".row button:nth-child(2)");wait(A,"/busy/.test(CapyDuo.__test.state().msg)");expect(not S(B)["open"],"saying no closes the invite");click(A,"#duX")
      if "dance" in games:
        # 跳舞: A slow and perfect, B fast and misses half. invited from the end screen
        begin(2);wait(A,"!!document.querySelector('.spd')");chk("dance-speed")
        BOT="""k=>{let i=0;window.bot=setInterval(()=>{const r=document.querySelector('#ring');if(!r)return;const c=r.getBoundingClientRect(),x=c.left+c.width/2;document.querySelectorAll('.nt:not(.got)').forEach(e=>{const b=e.getBoundingClientRect();if(!e.z&&Math.abs(b.left+b.width/2-x)<14){e.z=1;if(i++%k==0)document.querySelector('.pad.'+[...e.classList].find(q=>/^c\\d/.test(q))).dispatchEvent(new PointerEvent('pointerdown'))}})},15)}"""
        A.evaluate(BOT,1);B.evaluate(BOT,2);click(A,".spd:nth-child(1)");click(B,".spd:nth-child(2)")
        wait(A,"!!document.querySelector('#lane')");A.wait_for_timeout(6000);chk("dance")
        for g in P:wait(g,ended,120000)
        ta=A.evaluate("[...document.querySelectorAll('#duo>.duTag b')].map(e=>e.innerText)");tb=B.evaluate("[...document.querySelectorAll('#duo>.duTag b')].map(e=>e.innerText)");expect(ta==tb[::-1],f"跳舞 scores agree {ta}");expect(int(ta[0][:-1])>int(ta[1][:-1]),"slow and perfect beats fast and sloppy");chk("dance-end")
        for g in P:g.evaluate("clearInterval(window.bot)")
      if "ttt" in games:
        # 圈叉
        begin(3,B,A);wait(B,"!!document.querySelector('#brd')")
        mine=lambda g:"Your turn" in S(g)["msg"]
        f,s=(A,B) if mine(A) else (B,A);expect(mine(f)!=mine(s),"one player starts")
        for i,(g,q) in enumerate([(f,1),(s,4),(f,2),(s,5)]):
          click(g,f"#brd button:nth-child({q})");A.wait_for_timeout(200)
        click(s,"#brd button:nth-child(9)");A.wait_for_timeout(150);expect(A.evaluate("document.querySelectorAll('#brd svg').length")==4,"a tap out of turn does nothing")
        click(f,"#duH");expect(f.evaluate("[...document.querySelectorAll('#brd button')].findIndex(e=>e.classList.contains('tip'))")==2,"help shows the winning square");chk("ttt")
        click(f,"#brd button:nth-child(3)");A.wait_for_timeout(400);chk("ttt-win")
        for g in P:wait(g,ended)
        expect("You win" in S(f)["msg"] and "Your friend wins" in S(s)["msg"],"圈叉 result agrees")
        for g in P:click(g,"#duA")
        wait(s,"!!document.querySelector('#brd')");expect(mine(s) and not mine(f),"loser starts the rematch")
        # connection drops
        B.evaluate("CapyDuo.left()");wait(B,"!CapyDuo.isOpen()");expect(True,"a dropped connection closes the game");A.evaluate("CapyDuo.left()");wait(A,"!CapyDuo.isOpen()")
        # both invite at the same moment
        for g in P:g.evaluate("CapyDuo.menu()")
        top.evaluate("[0,3].forEach((g,i)=>frames[i].document.querySelectorAll('.games button')[g].click())")
        for g in P:wait(g,"CapyDuo.__test.state().mode=='play'")
        expect(S(A)["game"]==S(B)["game"] and S(A)["sid"]==S(B)["sid"],"both inviting at once ends in the same game");click(A,"#duX");wait(B,"!CapyDuo.isOpen()")
      if "chase" in games:
        b0=[g.evaluate("balls") for g in P];begin(4);wait(A,"CapyDuo.__test.play().info().vis");wait(B,"CapyDuo.__test.play().info().vis")
        I=lambda g:g.evaluate("CapyDuo.__test.play().info()")
        # one player alone runs at the ball for 9 s and must not catch it
        # (B keeps away from the ball meanwhile, because two together can always catch it)
        B.evaluate("window.bot=setInterval(()=>{const g=CapyDuo.__test.play();if(g&&g.info){const i=g.info();g.aim(-i.b.x*9,-i.b.z*9)}},60)")
        A.evaluate("window.bot=setInterval(()=>{const g=CapyDuo.__test.play();if(g&&g.info){const i=g.info();g.aim(i.b.x,i.b.z)}},60)");A.wait_for_timeout(5000);chk("chase");A.wait_for_timeout(4000)
        a,z=I(A),I(B);expect(a["got"]==0,"one player alone cannot catch it");expect(abs(a["me"]["x"]-z["he"]["x"])<1 and abs(a["b"]["x"]-z["b"]["x"])<1.3,"both tablets agree where everyone is")
        expect(A.evaluate("sent.filter(o=>o.t=='mv').length")>20,"positions are sent")
        # real touch: a tap in the meadow moves the capybara there. B then closes in from the other side
        B.evaluate("clearInterval(window.bot)");x0=I(B)["me"]["x"];box=[B.evaluate("innerWidth"),B.evaluate("innerHeight")];top.mouse.click(w+box[0]*.42,box[1]*.8);B.wait_for_timeout(900);expect(abs(I(B)["me"]["x"]-x0)>.4,"tapping the meadow runs there")
        B.evaluate("window.bot=setInterval(()=>{const g=CapyDuo.__test.play();if(g&&g.info){const i=g.info(),dx=i.b.x-i.he.x,dz=i.b.z-i.he.z,l=Math.hypot(dx,dz)||1;g.aim(i.b.x+dx/l*1.3,i.b.z+dz/l*1.3)}},60)")
        wait(A,"CapyDuo.__test.play().info().got>=1",180000);A.wait_for_timeout(200);chk("chase-got")
        for g in P:wait(g,ended,180000)
        expect([g.evaluate("balls")-b for g,b in zip(P,b0)]==[8,8],"both win a bag of 地瓜球");A.wait_for_timeout(2300);chk("chase-end")
        for g in P:g.evaluate("clearInterval(window.bot)")
      if "market" in games:
        b0=[g.evaluate("balls") for g in P];begin(5);wait(A,"!!document.querySelector('#tray')");A.wait_for_timeout(1500);chk("market")
        I=lambda g:g.evaluate("(()=>{const i=CapyDuo.__test.play().info();return {cook:i.cook,slot:i.slot,tray:i.tray,served:i.served,half:i.half}})()")
        bubs=lambda g:g.evaluate("[...document.querySelectorAll('.duBub')].map(e=>e.innerText.trim())");seen=[]
        for k in range(6):
          for g in P:wait(g,f"(()=>{{const i=CapyDuo.__test.play().info();return i.served=={k}&&i.half=={k//3}&&i.slot.some(Boolean)&&!!document.querySelector('#tray')}})()")
          A.wait_for_timeout(300);c,v=(A,B) if I(A)["cook"] else (B,A);seen.append(c is A)
          if k==0:
            expect(I(A)["slot"]==I(B)["slot"],"both tablets have the same customers");expect(all(t=="?" for t in bubs(c)) and all("?" not in t for t in bubs(v)),"only the server sees the orders")
            click(v,"#mkT");c.wait_for_timeout(300);expect(all("?" not in t for t in bubs(c)),"show the cook works")
          s=next(i for i,o in enumerate(I(v)["slot"]) if o);o=I(v)["slot"][s]
          if k==1: # a wrong tray first, sent back and fixed
            click(c,".mk:nth-child(1)" if o["b"]!=1 or o["c"] else ".mk:nth-child(2)");wait(c,"!document.querySelector('#mkR').disabled");click(c,"#mkR");wait(v,"CapyDuo.__test.play().info().tray.r>0");click(v,f"#duo>.duBub:nth-of-type({s+1})");v.wait_for_timeout(200);chk("market-wrong")
            expect(I(v)["served"]==1 and "Not what" in S(c)["msg"],"a wrong order is refused, nothing lost");click(v,"#mkB");wait(c,"CapyDuo.__test.play().info().tray.r==0");click(c,"#mkC")
          for _ in range(o["b"]):click(c,".mk:nth-child(1)")
          if o["c"]:click(c,f".mk:nth-child({o['c']+1})")
          if k==3:chk("market-both")
          wait(c,"!document.querySelector('#mkR').disabled");click(c,"#mkR");wait(v,"CapyDuo.__test.play().info().tray.r>0");click(v,f"#duo>.duBub:nth-of-type({s+1})");c.wait_for_timeout(250)
          if k==2:chk("market-served")
        expect(seen==[seen[0]]*3+[not seen[0]]*3,"they swap jobs after three customers")
        for g in P:wait(g,ended)
        expect([g.evaluate("balls")-b for g,b in zip(P,b0)]==[8,8],"both win a bag of 地瓜球");expect(not A.evaluate("document.querySelectorAll('.duBub').length"),"the stall is cleared away");A.wait_for_timeout(1500);chk("market-end")
        click(A,"#duX");wait(B,"!CapyDuo.isOpen()")
      if "photo" in games:
        begin(6);wait(A,"!!document.querySelector('#phS')");chk("photo")
        pick=lambda g,t,o:(click(g,f".tb:nth-child({t})"),click(g,f".op:nth-child({o})"))
        for k,(a,z,bg) in enumerate([((8,2,2),(2,3,3),4),((5,4,8),(5,2,4),5),((7,3,6),(4,6,5),3),((3,5,7),(1,7,2),2),((1,2,2),(6,8,1),6)][:PICS]):
          for t in(1,2,3):pick(A,t,a[t-1]);pick(B,t,z[t-1])
          pick(B if k%2 else A,4,bg);A.wait_for_timeout(700);chk(f"photo-{k}")
          for g in P:g.evaluate("fast=0")
          click(A if k%2 else B,"#phS");A.wait_for_timeout(400)
          if k==0:chk("photo-count")
          for g in P:g.evaluate("fast=0")
          for g in P:wait(g,f"CapyDuo.__test.play().info().shots=={k+1}")
          if k==0:A.wait_for_timeout(700);chk("photo-shot")
          for g in P:wait(g,"!!document.querySelector('#phS')")
        click(A,"#phA");wait(A,"!!document.querySelector('#duAlb img')");A.wait_for_timeout(200);expect(f"/ {2*PICS}" in A.evaluate("document.querySelector('#duAlb').innerText"),"every picture from each player in the album (the two test pages share one)");chk("photo-album")
        from pathlib import Path;import base64
        for q in range(PICS):
          Path(f"{OUT}/{n}-pic{q}.jpg").write_bytes(base64.b64decode(A.evaluate("document.querySelector('#duAlb img').src").split(",")[1]))
          if q<PICS-1:click(A,"#alN");A.wait_for_timeout(100)
        dark=A.evaluate("(()=>{const i=document.querySelector('#duAlb img'),c=document.createElement('canvas');c.width=c.height=20;const g=c.getContext('2d');g.drawImage(i,0,0,20,20);return Math.max(...g.getImageData(4,4,10,10).data.filter((_,k)=>k%4<3))})()");expect(dark>60,"pictures are not blank")
        click(A,"#alX");click(A,"#duX");wait(B,"!CapyDuo.isOpen()");A.evaluate("CapyDuo.album()");wait(A,"!!document.querySelector('#duAlb img')");expect(True,"the album opens without a game");click(A,"#alX")
      miss=A.evaluate("CapyDuo.__test.state().missing")+B.evaluate("CapyDuo.__test.state().missing");expect(not miss,f"every character has zhuyin {miss or ''}")
      sp=A.evaluate("spoken")+B.evaluate("spoken");expect(all(not any(ch.isascii() for ch in t) for t in sp),"voice lines are Chinese only");expect(max(A.evaluate("Math.max(...sent.map(o=>JSON.stringify(o).length))"),0)<200,"messages under 200 bytes")
      expect(not er,f"no page errors {er[:3] or ''}");ctx.close()
  print("PROBLEMS:",bad)
main()
