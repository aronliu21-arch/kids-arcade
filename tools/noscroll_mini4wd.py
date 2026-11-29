# No-scroll check: opens game screens at MacBook, iPad, iPhone upright and iPhone sideways sizes and lists any
# screen where content needs scrolling or a button is cut off. Serve the repo first: python3 -m http.server 8765
# Then: python3 tools/noscroll_mini4wd.py   (copy and change SETUP/SCREENS for other games)
# Reports any screen where content is cut off and needs scrolling. usage: noscroll.py
import asyncio, json
from playwright.async_api import async_playwright
STUB="""window.__said=[];window.speechSynthesis=undefined;
Object.defineProperty(window,'KAVoice',{configurable:true,set(v){this._kv=v;const s=v.sayParts;v.sayParts=function(p,o){window.__said.push(p.map(x=>x[0]).join(' | '));o&&o.onEnd&&setTimeout(o.onEnd,30);};v.say=(t,o)=>v.sayParts([[t,'']],o);},get(){return this._kv;}});"""
URL="http://localhost:8765/games/lab/mini4wd/index.html?kid=tester"
SETUP="pickKid('tester');G.kd.avatar='B1';G.kd.heroName='Lucas';G.kd.heroNamed=true;G.kd.carName='Bolt';testerMenu();document.querySelector(\"#jump button[data-s='c2cup']\").click()"
SCREENS=[
 ("town","C2G.town()"),("store-buy","C2G.shop('buy')"),("asm","C2G.eqView='asm';C2G.shop('equip')"),
 ("design","C2G.eqView='design';C2G.shop('equip')"),("builds","C2G.eqView='builds';C2G.shop('equip')"),
 ("test","C2G.shop('test')"),("home","C2G.home()"),("work","C2G.work()"),("school","C2G.school()"),
 ("menu","show('sMenu');refreshMenu()"),
 ("lab1","var LL=[].concat.apply([],CAMPAIGN_SCHOOL.map(w=>[].concat(w.lessons||w))).filter(l=>l&&l.lab);C2G.lesson(LL[0],function(){})"),
 ("lab2","var LL=[].concat.apply([],CAMPAIGN_SCHOOL.map(w=>[].concat(w.lessons||w))).filter(l=>l&&l.lab);C2G.lesson(LL[1],function(){})"),
 ("lab3","var LL=[].concat.apply([],CAMPAIGN_SCHOOL.map(w=>[].concat(w.lessons||w))).filter(l=>l&&l.lab);C2G.lesson(LL[2],function(){})"),
 ("lab4","var LL=[].concat.apply([],CAMPAIGN_SCHOOL.map(w=>[].concat(w.lessons||w))).filter(l=>l&&l.lab);C2G.lesson(LL[3],function(){})"),
 ("noodle","C2G.noodle()"),("deliver","C2G.deliver()"),("bank","C2G.bank()"),
 ("garage-tire","Garage.start(PARTS.findIndex(p=>p.pick&&p.pick.key==='tire'),function(){})"),
 ("garage-motor","Garage.start(PARTS.findIndex(p=>p.pick&&p.pick.key==='motor'),function(){})"),
 ("tune","go('tune')"),
]
CHECK="""()=>{var bad=[];var se=document.scrollingElement;if(se.scrollHeight>innerHeight+2)bad.push('page +'+(se.scrollHeight-innerHeight));
document.querySelectorAll('.scr.on *').forEach(e=>{if(!e.getClientRects().length)return;var cs=getComputedStyle(e);if(!/(auto|scroll)/.test(cs.overflowY))return;var d=e.scrollHeight-e.clientHeight;if(d>4&&e.clientHeight>40)bad.push((e.id||e.className||e.tagName).toString().slice(0,30)+' +'+d)});

var cards=document.querySelectorAll('.scr.on #c2Card, .scr.on .card, #ovl.on #ovlCard');cards.forEach(c=>{var r=c.getBoundingClientRect();
 c.querySelectorAll('button,.btn,.opt,.asmPart,input,.asmZone').forEach(b=>{if(!b.getClientRects().length||b.closest('[hidden]')||getComputedStyle(b).visibility=='hidden')return;var q=b.getBoundingClientRect();if(q.height<2)return;
  if(q.bottom>Math.min(r.bottom,innerHeight)+2||q.top<Math.max(r.top,0)-2)bad.push('cut:'+(b.id||b.className).toString().slice(0,24)+'@'+Math.round(q.bottom))})});
return bad.slice(0,6)}"""
async def m():
  async with async_playwright() as p:
    b=await p.chromium.launch()
    for W,H,dpr,t in [(1280,690,1,False),(1180,820,1,False),(393,660,2,True),(750,340,2,True)]:
      pg=await b.new_page(viewport={'width':W,'height':H},device_scale_factor=dpr,has_touch=t); errs=[]; pg.on('pageerror',lambda x:errs.append(str(x)[:80]))
      await pg.add_init_script(STUB); await pg.goto(URL); await pg.wait_for_timeout(400)
      await pg.evaluate(SETUP); await pg.wait_for_timeout(600)
      out=[]
      for name,js in SCREENS:
        try:
          await pg.evaluate("closeOvl&&closeOvl();"+js); await pg.wait_for_timeout(450)
          r=await pg.evaluate(CHECK)
          if r: out.append(name+': '+', '.join(r[:3]))
        except Exception as e: out.append(name+' ERR '+str(e)[:60])
      print(f"{W}x{H}:", ' | '.join(out) or 'all fit', errs[:2])
      await pg.close()
    await b.close()
asyncio.run(m())
