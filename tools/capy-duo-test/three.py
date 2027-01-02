"""Three players in the mini-games of duo.js, side by side in one page (muted). python3 -m http.server 8765 at the repo root, then:
   python3 tools/capy-duo-test/three.py [mac ipad up side] [rps face dance ttt chase market photo rooms]   OUT=folder for pictures, RELAY=1 for the slow link"""
import sys,os
from playwright.sync_api import sync_playwright
SZ={"mac":(1280,800),"ipad":(1180,820),"up":(393,660),"side":(750,340)}
ALL=["rps","face","dance","ttt","chase","market","photo"];K=ALL+["rooms"]
games=[a for a in sys.argv[1:] if a in K] or K
OUT=os.environ.get("OUT","/tmp/three");os.makedirs(OUT,exist_ok=True);bad=0
FIT="""()=>{const r=[],W=innerWidth,H=innerHeight;if(document.documentElement.scrollHeight>H+1)r.push('scroll');const v=[...document.querySelectorAll('#duo button,#duMsg,.duTag')].filter(e=>{const c=getComputedStyle(e);return e.offsetWidth&&c.visibility!='hidden'&&+c.opacity>.1&&e.textContent+e.innerHTML});
v.forEach(e=>{const b=e.getBoundingClientRect(),n=(e.id||e.className)+':'+e.textContent.replace(/[^A-Za-z ]/g,'').slice(0,18);if(b.left<-1||b.top<-1||b.right>W+1||b.bottom>H+1)r.push('off '+n);if(e.tagName=='BUTTON'&&(b.width<47||b.height<47))r.push('small '+n+' '+Math.round(b.width)+'x'+Math.round(b.height))});
const B=v.filter(e=>e.tagName=='BUTTON'||e.id=='duMsg');B.forEach((e,i)=>B.slice(i+1).forEach(f=>{const a=e.getBoundingClientRect(),b=f.getBoundingClientRect();if(a.left<b.right-3&&b.left<a.right-3&&a.top<b.bottom-4&&b.top<a.bottom-4)r.push('overlap '+(e.id||e.className)+'/'+(f.id||f.className))}));return [...new Set(r)]}"""
def main():
  global bad
  with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/opt/pw-browsers/chromium",args=["--use-gl=swiftshader","--enable-unsafe-swiftshader","--mute-audio"])
    for z in [a for a in sys.argv[1:] if a in SZ] or SZ:
      w,h=SZ[z];ctx=b.new_context(viewport={"width":w*3,"height":h});top=ctx.new_page();er=[];top.on("pageerror",lambda e:er.append(str(e)[:300]+(e.stack or "")[:300]))
      top.goto("http://localhost:8765/tools/capy-duo-test/harness.html?blank=1")
      top.evaluate("([w,h,r])=>{document.body.innerHTML=[0,1,2].map(m=>`<iframe name=p${m} src='harness.html?n=3&me=${m}&relay=${r}' style='position:fixed;border:0;top:0;left:${m*w}px;width:${w}px;height:${h}px'></iframe>`).join('')}",[w,h,os.environ.get("RELAY","")])
      for m in range(3):top.wait_for_function("m=>frames[m]&&frames[m].CapyDuo&&frames[m].document.readyState=='complete'",arg=m)
      P=[top.frame(name=f"p{m}") for m in range(3)];[g.evaluate("fast=1") for g in P]
      S=lambda g:g.evaluate("CapyDuo.__test.state()");I=lambda g:g.evaluate("JSON.parse(JSON.stringify(CapyDuo.__test.play().info()))")
      def ck(x,m,more=""):
        global bad
        if not x:bad+=1
        print(z,"ok  " if x else "FAIL",m,"" if x else more,flush=True)
      def wait(g,js,t=120000):
        try:g.wait_for_function(js,timeout=t)
        except Exception:
          print(z,"STUCK waiting for",js[:160],"on",P.index(g));[print("   ",{k:(v if k!="msg" else "".join(c for c in v if ord(c)<128).replace("\n","")) for k,v in S(q).items()}) for q in P];print("    errors",er[:3]);raise SystemExit(1)
      def every(js,t=120000):
        for g in P:wait(g,js,t)
      click=lambda g,s:g.evaluate("s=>{const e=document.querySelector(s);if(!e)throw Error('no '+s+' in '+document.querySelector('#duo').innerText);e.onpointerdown?e.dispatchEvent(new PointerEvent('pointerdown')):e.click()}",s)
      def shot(k):
        global bad
        [g.evaluate("fast=0") for g in P];top.wait_for_timeout(350)
        for i,g in enumerate(P):
          f=g.evaluate(FIT)
          if f:bad+=1;print(z,"LAYOUT",k,i,f)
        top.screenshot(path=f"{OUT}/{z}-{k}.jpg",type="jpeg",quality=70);[g.evaluate("fast=1") for g in P]
      end="CapyDuo.__test.state().mode=='end'"
      def begin(k,host=0):
        P[host].evaluate("CapyDuo.menu()");click(P[host],f".games button:nth-child({k+1})")
        for i,g in enumerate(P):
          if i!=host:wait(g,"CapyDuo.__test.state().mode=='ask'")
        if k==0:shot("ask")
        for i,g in enumerate(P):
          if i!=host:click(g,".row .pink")
        every("CapyDuo.__test.state().mode=='play'&&CapyDuo.__test.state().n==3")
      bal=lambda:[g.evaluate("balls") for g in P]
      if "rps" in games:
        begin(0);b0=bal()
        # all different, one beats two, two beat one, then player 1 wins on
        for r,v in enumerate([(0,1,2),(0,1,1),(0,0,1),(1,0,1),(1,0,1)]):
          for g,x in zip(P,v):wait(g,"document.querySelectorAll('.hand:not(.on)').length==3");click(g,f".hand:nth-child({x+1})")
          every("/win|Same|different/.test(CapyDuo.__test.state().msg)");t=[S(g)["msg"] for g in P]
          if r==0:shot("rps");ck(all("All different" in q for q in t),"猜拳: all different is a tie",t)
          if r==1:ck("You win" in t[0] and "Nora wins" in t[1] and "Nora wins" in t[2],"猜拳: one beats two",t)
          if r==2:ck("You and Lucas" in t[0] and "You and Nora" in t[1] and "friends win" in t[2],"猜拳: two beat one",t)
        every(end);t=[S(g)["msg"] for g in P];ck("You win" in t[1],"猜拳: Lucas has three",t);shot("rps-end")
        click(P[1],"#duS");top.wait_for_timeout(600);d=[a-c for a,c in zip(bal(),b0)];ck(d==[1,6,1],"the winner shares one with each",d)
        # again: needs all three
        sid=S(P[0])["sid"];click(P[2],"#duA");click(P[0],"#duA");top.wait_for_timeout(400);ck(S(P[0])["sid"]==sid,"play again waits for the third");click(P[1],"#duA")
        every(f"CapyDuo.__test.state().mode=='play'&&CapyDuo.__test.state().sid!={sid}");ck(len({S(g)["sid"] for g in P})==1,"play again starts for all three");click(P[0],"#duX");click(P[1],"#duX");click(P[2],"#duX")
      if "face" in games:
        begin(1);b0=bal();mk=[]
        for k in range(3):
          every("/Make a funny|is making/.test(CapyDuo.__test.state().msg)");m=[i for i,g in enumerate(P) if "Make a funny" in S(g)["msg"]];mk+=m;g=P[m[0]]
          for q in(1,6,11):click(g,f".faces button:nth-child({q})")
          if k==0:shot("face")
          click(g,"#fd");O=[x for i,x in enumerate(P) if i!=m[0]]
          for j,x in enumerate(O):
            wait(x,"!!document.querySelector('#fd')");[click(x,f".faces button:nth-child({q})") for q in((1,6,11) if j==0 or k else (2,6,10))];click(x,"#fd")
          every("/\\+\\d/.test(CapyDuo.__test.state().msg)")
          if k==0:shot("face-show")
        every(end);ck(sorted(mk)==[0,1,2],"鬼臉: each makes one face",mk);t=[S(g)["msg"] for g in P];ck(all("16 of 18" in q for q in t),"鬼臉: same stars on all",t);ck([a-c for a,c in zip(bal(),b0)]==[8]*3,"鬼臉: a bag for all three");shot("face-end");click(P[0],"#duX");every("!CapyDuo.isOpen()||CapyDuo.__test.state().mode=='end'");[g.evaluate("CapyDuo.isOpen()&&document.querySelector('#duX').click()") for g in P[1:]]
      if "dance" in games:
        begin(2);shot("dance-pick");click(P[0],".spd:nth-child(3)");click(P[1],".spd:nth-child(2)");click(P[2],".spd:nth-child(1)");every("!!document.querySelector('#lane')")
        # player 2 (any button) taps one button all the time and still scores
        P[2].evaluate("window.bot=setInterval(()=>{const e=document.querySelector('.pad.c0');if(e)e.dispatchEvent(new PointerEvent('pointerdown'))},300)");P[0].evaluate("window.bot=setInterval(()=>{const e=document.querySelector('.pad.c1');if(e)e.dispatchEvent(new PointerEvent('pointerdown'))},900)")
        top.wait_for_timeout(5000);shot("dance");every(end,180000);[g.evaluate("clearInterval(window.bot)") for g in P];t=[S(g)["msg"] for g in P];ck("You win" in t[2] and "Milo wins" in t[0] and "Milo wins" in t[1],"跳舞: any button works for the youngest, all agree",t);shot("dance-end");[click(g,"#duX") for g in P]
      if "ttt" in games:
        begin(3);n=0
        while S(P[0])["mode"]=="play" and n<17:
          for g in P:
            i=I(g)
            if i["turn"]==0 and S(g)["mode"]=="play" and not any(0 for _ in ()):
              free=[q for q,v in enumerate(i["b"]) if v<0]
              if not free:break
              me=S(g)["slot"];c=i["tip"] if me==0 else free[-1];before=len(free);click(g,f"#brd button:nth-child({c+1})");n+=1
              for o in P:wait(o,f"(()=>{{const q=CapyDuo.__test.play();return !q||CapyDuo.__test.state().mode!='play'||q.info().b.filter(v=>v<0).length<{before}}})()")
              if n==5:shot("ttt")
              break
          top.wait_for_timeout(60)
          if P[0].evaluate("!!document.querySelector('#brd .win')"):break
        every(end);t=[S(g)["msg"] for g in P];ck(n>5,"圈叉: played on 4 by 4",n);ck(any("You win" in q for q in t) and sum(" wins!" in q for q in t)==2 or all("tie" in q for q in t),"圈叉: all agree on the end",t);shot("ttt-end");[click(g,"#duX") for g in P]
      if "chase" in games:
        begin(4);b0=bal();every("CapyDuo.__test.play().info().vis");bot="window.bot=setInterval(()=>{const g=CapyDuo.__test.play();if(g&&g.info){const i=g.info(),a=%f;g.aim(i.b.x+Math.sin(a)*1.25,i.b.z+Math.cos(a)*1.25)}},60)"
        for i in(0,1):P[i].evaluate(bot%(i*3.1))
        P[2].evaluate("window.bot=setInterval(()=>{const g=CapyDuo.__test.play();if(g&&g.info)g.aim(0,4.2)},60)");top.wait_for_timeout(2500);shot("chase")
        wait(P[2],"CapyDuo.__test.play().info().got>=2",90000);ck(True,"一起抓: two catch the small ones while the third stands aside")
        wait(P[1],"CapyDuo.__test.play().info().vis&&CapyDuo.__test.play().info().need==3");top.wait_for_timeout(5000);a=[I(g) for g in P];ck(a[0]["got"]==2,"the big one needs all three");shot("chase-big")
        ck(abs(a[0]["all"][2]["x"]-a[2]["all"][0]["x"])<1,"positions agree");P[2].evaluate("clearInterval(window.bot)");P[2].evaluate(bot%1.6);every(end,60000);ck([x-c for x,c in zip(bal(),b0)]==[8]*3,"一起抓: a bag for all three");shot("chase-end");[g.evaluate("clearInterval(window.bot)") for g in P];[click(g,"#duX") for g in P]
      if "market" in games:
        begin(5);b0=bal();every("!!document.querySelector('#tray')");seen=[]
        for k in range(6):
          every(f"(()=>{{const q=CapyDuo.__test.play();if(!q)return 0;const i=q.info();return i.served=={k}&&i.half=={k//2}&&i.slot.some(Boolean)&&!!document.querySelector('#tray')}})()");top.wait_for_timeout(250)
          J=[I(g)["job"] for g in P];v=P[J.index("")];fb=P[J.index("b")];tc=P[J.index("c")]
          if k%2==0:seen.append(tuple(J))
          if k==0:shot("market");ck(sorted(J)==["","b","c"],"夜市: three jobs",J)
          L=I(v)["slot"];s=next(i for i,o in enumerate(L) if o);o=L[s]
          def cook(b,c):
            for _ in range(b):click(fb,".mk:nth-child(1)")
            click(tc,f".mk:nth-child({c})");click(tc,"#mkR");ck(v.evaluate("CapyDuo.__test.play().info().tray.r")!=3,"not ready with one cook") if k==0 else None
            wait(fb,"!document.querySelector('#mkR').disabled");click(fb,"#mkR");wait(v,"CapyDuo.__test.play().info().tray.r==3")
          tap=lambda:click(v,f"#duo>.duBub:nth-of-type({s+1})")
          if k==1:
            cook(5,o["c"]);tap();wait(fb,"/Not what/.test(CapyDuo.__test.state().msg)");click(v,"#mkB");every("CapyDuo.__test.play().info().tray.r==0");ck(True,"夜市: a wrong tray goes back to both cooks");click(fb,".mk:nth-child(2)");click(tc,f".mk:nth-child({o['c']})")
          cook(o["b"],o["c"])
          if k==3:shot("market-tray")
          tap()
        every(end);ck(len(set(seen))==3,"夜市: everybody has every job once",seen);ck([x-c for x,c in zip(bal(),b0)]==[8]*3,"夜市: a bag for all three");shot("market-end");[click(g,"#duX") for g in P]
      if "photo" in games:
        begin(6);pick=lambda g,t,o:(click(g,f".tb:nth-child({t})"),click(g,f".op:nth-child({o})"))
        for k,(V,bg) in enumerate([(((1,2,2),(2,3,3),(8,4,8)),4),(((5,2,4),(5,4,6),(5,7,7)),1)]):
          for g,v in zip(P,V):
            for t in(1,2,3):pick(g,t,v[t-1])
          pick(P[1],4,bg);top.wait_for_timeout(500);shot(f"photo-{k}");click(P[2],"#phS");every(f"CapyDuo.__test.play().info().shots=={k+1}");[g.evaluate("fast=0") for g in P];top.wait_for_timeout(600);top.screenshot(path=f"{OUT}/{z}-photo-shot{k}.jpg",type="jpeg",quality=75);every("!!document.querySelector('#phS')")
        ck(True,"拍照: one tap takes it on all three");[click(g,"#duX") for g in P]
      if "rooms" in games:
        op=lambda g:g.evaluate("CapyDuo.isOpen()")
        # one says no: two play, and the third is free to be asked again later
        P[1].evaluate("CapyDuo.menu()");click(P[1],".games button:nth-child(1)");wait(P[0],"CapyDuo.asking()");wait(P[2],"CapyDuo.asking()");click(P[2],".row button:nth-child(2)");click(P[0],".row .pink")
        for i in(0,1):wait(P[i],"CapyDuo.__test.state().mode=='play'&&CapyDuo.__test.state().n==2")
        ck(not op(P[2]) and S(P[0])["pl"]==[0,1],"one says no, the other two play");P[2].evaluate("CapyDuo.invite('chase')");top.wait_for_timeout(500);wait(P[2],"/busy/.test(CapyDuo.__test.state().msg)||CapyDuo.__test.state().mode=='menu'");ck(S(P[0])["mode"]=="play","a game is not interrupted by an invitation");[g.evaluate("CapyDuo.isOpen()&&document.querySelector('#duX').click()") for g in P];every("!CapyDuo.isOpen()")
        # one doesn't answer: Start now
        P[0].evaluate("CapyDuo.menu()");click(P[0],".games button:nth-child(5)");wait(P[1],"CapyDuo.asking()");click(P[1],".row .pink");wait(P[0],"!!document.querySelector('#duGo')");shot("start");click(P[0],"#duGo");wait(P[1],"CapyDuo.__test.state().mode=='play'");wait(P[2],"!CapyDuo.isOpen()");ck(S(P[1])["n"]==2,"Start now goes without the one who doesn't answer");[click(P[i],"#duX") for i in(0,1)];top.wait_for_timeout(200);[g.evaluate("CapyDuo.isOpen()&&document.querySelector('#duX').click()") for g in P]
        # all three invite at once
        every("!CapyDuo.isOpen()");top.evaluate("[0,1,2].forEach(m=>frames[m].CapyDuo.invite('face'))");every("CapyDuo.__test.state().mode=='play'&&CapyDuo.__test.state().n==3");ck(len({S(g)["sid"] for g in P})==1,"all invite at once: one game")
        # the first player leaves in the middle
        sid=S(P[1])["sid"];click(P[0],"#duX")
        for i in(1,2):wait(P[i],f"CapyDuo.__test.state().mode=='play'&&CapyDuo.__test.state().n==2&&CapyDuo.__test.state().sid!={sid}")
        ck(S(P[1])["sid"]==S(P[2])["sid"] and not op(P[0]),"one leaves, two go on")
        # the line drops for player 1
        P[2].evaluate("gone.push(1);CapyDuo.left(1)");wait(P[2],"!CapyDuo.isOpen()");ck(True,"the last one goes back to the forest");P[1].evaluate("gone.push(0,2);CapyDuo.left(0);CapyDuo.left(2)");wait(P[1],"!CapyDuo.isOpen()");P[1].evaluate("gone.length=0");P[2].evaluate("gone.length=0")
      ms=sum((S(g)["missing"] for g in P),[]);ck(not ms,"every character has zhuyin",ms);ck(not er,"no page errors",er[:3]);ctx.close()
  print("PROBLEMS:",bad)
main()
