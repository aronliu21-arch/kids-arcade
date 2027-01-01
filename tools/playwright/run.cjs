'use strict';
const fs = require('node:fs');
const path = require('node:path');
const playwright = require('playwright');
// chromium = Chrome's engine; webkit = the engine family Safari uses (Linux build, not a real iPad).
const engine = (process.env.QA_BROWSER || 'chromium').trim();
if (!['chromium','webkit'].includes(engine)) throw Error('QA_BROWSER must be chromium or webkit');

const out = path.resolve('qa-results');
fs.mkdirSync(out, {recursive:true});
const rows = [];
let target = '';
const sizes = [
  {name:'P1',width:393,height:660,touch:true},{name:'P2',width:393,height:660,touch:true},
  {name:'MacBook',width:1280,height:800,touch:false},
  {name:'iPad landscape',width:1180,height:820,touch:true},
  {name:'iPad portrait',width:820,height:1180,touch:true},
  {name:'iPhone portrait',width:393,height:660,touch:true},
  {name:'iPhone landscape',width:750,height:340,touch:true},
];
const base = 'http://127.0.0.1:8765/kids-arcade/';
const cdns = new Set(['cdn.jsdelivr.net','unpkg.com','cdnjs.cloudflare.com','fonts.googleapis.com','fonts.gstatic.com','esm.sh']);
const clean = s => String(s).replace(/https?:\/\/[^\s"'<>]+/g, raw => {
  try { const u=new URL(raw); return u.hostname==='127.0.0.1'?u.pathname:'[external URL]'; } catch {return '[URL]';}
}).replace(/[\r\n]+/g,' ').slice(0,240);
function row(device,test,status,detail='') {rows.push({device,test,status,detail:clean(detail)});}
function check(device,test,ok,detail='') {row(device,test,ok?'PASS':'FAIL',detail);}
function assert(ok,msg) {if(!ok) throw Error(msg);}
const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g,'-');
async function capture(page,device,stage) {
  await page.screenshot({path:path.join(out,slug(device)+'-'+slug(stage)+'.png'),timeout:5000,animations:'disabled'}).catch(()=>{});
}
async function layout(page,device,stage) {
  const r=await page.evaluate(()=>({w:innerWidth,h:innerHeight,sw:Math.max(document.documentElement.scrollWidth,document.body.scrollWidth),sh:Math.max(document.documentElement.scrollHeight,document.body.scrollHeight)}));
  check(device,stage+' document overflow',r.sw<=r.w+2&&r.sh<=r.h+2,r.w+'×'+r.h+' viewport, '+r.sw+'×'+r.sh+' scroll extent');
  await capture(page,device,stage);
}
async function gesture(page,ctx,touch,points) {
  // Real touch drags need Chromium's CDP. WebKit cannot inject them, so its drags are mouse-driven.
  if(touch&&engine==='chromium') {
    const cdp=await ctx.newCDPSession(page);
    const point=p=>[{x:Math.round(p[0]),y:Math.round(p[1]),id:1}];
    try {
      await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:point(points[0])});
      for(const p of points.slice(1)) {await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:point(p)});await page.waitForTimeout(35);}
      await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    } finally {await cdp.detach();}
  } else {
    await page.mouse.move(...points[0]); await page.mouse.down();
    try {for(const p of points.slice(1)) {await page.mouse.move(...p);await page.waitForTimeout(35);}}
    finally {await page.mouse.up();}
  }
}
const center = r => [r.x+r.width/2,r.y+r.height/2];
async function screen(page,s) {
  await page.waitForFunction(s=>window.__test?.state?.().screen===s,s,{timeout:22000});
}
async function dino(page,ctx,d) {
  const name=d.name, click=async locator=>d.touch?locator.tap({timeout:7000}):locator.click({timeout:7000});
  await screen(page,'start');
  // Reproduce an iOS narration that never reports completion, without waiting for real speech.
  await page.evaluate(()=>{const voice=window.KAVoice,original=voice.say;voice.say=function(text,options){if(String(text).includes('拖著恐龍')){window.__qaIntroStalled=true;return;}return original.call(voice,text,options);};});
  await click(page.getByRole('button',{name:/tap to start/i}));
  await screen(page,'intro');
  const dinosaur=page.locator('.intro-dino');
  const before=await dinosaur.boundingBox(); assert(before,'Dinosaur missing on intro');
  const [x,y]=center(before), dx=Math.min(55,d.width*.18);
  await gesture(page,ctx,d.touch,[[x,y],[x+dx/2,y],[x+dx,y]]);
  const after=await dinosaur.boundingBox();
  check(name,'Intro drag moves dinosaur',after&&Math.abs(after.x-before.x)>10,'Actual '+(d.touch&&engine==='chromium'?'touch':'mouse')+' drag');
  await layout(page,name,'intro');
  const hear=page.locator('.intro-hear');
  await click(hear); await click(hear); await click(hear);
  assert(await page.evaluate(()=>window.__qaIntroStalled===true),'Stalled intro narration was not injected');
  const navStart=Date.now();
  await click(page.locator('.intro-next'));
  await page.waitForFunction(()=>window.__test.state().screen==='home',null,{timeout:1500});
  const navMs=Date.now()-navStart;
  check(name,'Find Eggs while narration stalls',navMs<1000,navMs+' ms (click to observed map; narration callback deliberately withheld)');
  row(name,'Rapid replay then Find Eggs','PASS','Map reached without waiting for speech completion; this does not establish audio quality');
  await layout(page,name,'map');
  // The glowing egg continuously animates; a real coordinate tap does not wait for CSS stability.
  const glow=page.locator('#stage .glow').first();
  const glowBox=await glow.boundingBox();assert(glowBox,'Glowing first egg missing');
  const [gx,gy]=center(glowBox);
  await page.evaluate(()=>{window.__ev=[];for(const t of ['pointerdown','pointerup','pointercancel','touchstart','touchend','mousedown','click'])addEventListener(t,e=>__ev.push(t+':'+(e.target.className?.baseVal??e.target.className??e.target.tagName)+'@'+Math.round(performance.now())),true);});
  const st=await page.evaluate(([x,y])=>{const e=document.elementFromPoint(x,y);return e.outerHTML.slice(0,90)+' | '+e.parentElement.id+' | box '+JSON.stringify(window.__test.hint?.())},[gx,gy]);
  if(d.touch)await page.touchscreen.tap(gx,gy);else await page.mouse.click(gx,gy);
  await page.waitForTimeout(1500);console.log('DIAG',name,gx,gy,st,await page.evaluate(()=>JSON.stringify([__ev,__test.state().screen,__test.state().cur])));
  await screen(page,'dig');
  check(name,'First egg opens ㄅ lesson',await page.evaluate(()=>window.__test.state().cur==='ㄅ'));
  await layout(page,name,'dig');
  await page.evaluate(()=>window.__test.go('ㄅ',7));
  await screen(page,'hatch');
  const egg=page.locator('.hatch-target');
  const box=await egg.boundingBox(); assert(box,'Hatching egg missing');
  const [ex,ey]=center(box), amp=box.width*.25;
  await gesture(page,ctx,d.touch,[[ex,ey],[ex-amp,ey],[ex+amp,ey],[ex-amp,ey],[ex+amp,ey],[ex,ey]]);
  await page.waitForTimeout(150);
  const moved=await page.evaluate(()=>document.querySelectorAll('.hatch-meter i.on').length>0||window.__test.state().done.includes('ㄅ'));
  check(name,'Shake gesture cracks egg',moved);
  for(let i=0;i<4&&await egg.count();i++){const b=await egg.boundingBox();if(!b)break;const [tx,ty]=center(b);if(d.touch)await page.touchscreen.tap(tx,ty);else await page.mouse.click(tx,ty);await page.waitForTimeout(100);}
  await page.waitForFunction(()=>window.__test.state().done.includes('ㄅ'),null,{timeout:12000});
  row(name,'Shake/tap completes hatch','PASS','Used isolated test hook to enter hatch; not a full lesson');
  await screen(page,'result');
  await layout(page,name,'result');
  await page.reload({waitUntil:'domcontentloaded',timeout:30000});
  await page.waitForFunction(()=>typeof window.__test?.state==='function');
  check(name,'Reload retains completed egg',await page.evaluate(()=>window.__test.state().done.includes('ㄅ')));
}
async function generic(page,d) {
  const meta=await page.evaluate(()=>({state:typeof window.__test?.state==='function',solve:typeof window.__test?.solve==='function'}));
  row(d.name,'Game test hooks',meta.state?'PASS':'SKIP',meta.state?'state() available; solve() may depend on screen':'No state() hook; custom interaction test needed');
  // Only click a clearly labeled entry control. Never click arbitrary controls.
  const start=page.getByRole('button',{name:/^(?:▶\s*)?(?:tap to start|start game|play|start|開始|開始遊戲|開始玩)(?:\s*▶)?$/i}).first();
  if(await start.isVisible().catch(()=>false)) {
    // Start buttons often pulse, so Playwright's wait-for-stable tap never fires. Tap the spot a finger
    // would, after checking that nothing else covers it.
    await start.evaluate(el=>el.scrollIntoView({block:'nearest'}));
    const box=await start.boundingBox(); assert(box,'Start button has no size');
    const [sx,sy]=center(box);
    const hit=await start.evaluate((el,[x,y])=>{const t=document.elementFromPoint(x,y);return !!t&&(el===t||el.contains(t)||t.contains(el))?'':(t?t.tagName+(t.id?'#'+t.id:''):'nothing (off screen)');},[sx,sy]);
    if(d.touch)await page.touchscreen.tap(sx,sy);else await page.mouse.click(sx,sy);
    await page.waitForTimeout(700);
    if(/#(rotate|turn)$/.test(hit))row(d.name,'Entry interaction','INFO','Game asks the player to rotate the device at this size');
    else check(d.name,'Entry interaction',!hit,hit?'Start button is covered by '+hit:'Tapped an explicitly labeled start button');
    await layout(page,d.name,'after-start');
  } else row(d.name,'Entry interaction','SKIP','No unambiguous start control; add a game-specific test');
  const hasSolve=await page.evaluate(()=>typeof window.__test?.solve==='function'&&typeof window.__test?.state==='function');
  if(hasSolve) {
    // solve() may not apply to the current screen; a hook that throws is not a game bug.
    const r=await page.evaluate(async()=>{
      const before=JSON.stringify(window.__test.state());
      try{await window.__test.solve();}catch(e){return {error:e.message};}
      return {changed:before!==JSON.stringify(window.__test.state())};
    });
    if(r.error)row(d.name,'Exploratory solve()','SKIP','Hook does not apply on this screen: '+r.error);
    else row(d.name,'Exploratory solve()','PASS',r.changed?'Hook ran and state changed':'Hook ran; no immediate state change (not proof of gameplay completion)');
    await page.waitForTimeout(600);
    await layout(page,d.name,'after-hook');
  } else row(d.name,'Exploratory solve()','SKIP','Not available on current screen');
}
async function run() {
  const requestPath = 'tools/playwright/request.json';
  const req=fs.existsSync(requestPath)?JSON.parse(fs.readFileSync(requestPath,'utf8')):{game:'games/lab/dino-zhuyin'};
  target=(process.env.INPUT_GAME||req.game||'').trim().replace(/\/$/,'');
  assert(/^games\/(?:lab\/)?[a-z0-9][a-z0-9-]*$/.test(target),'Invalid game folder');
  assert(fs.existsSync(path.join(target,'index.html')),'Game index.html not found');
  // The full browser: Playwright's cut-down headless Chromium crashes on SpeechRecognition.available().
  const browser=await playwright[engine].launch({headless:true,...(engine==='chromium'?{channel:'chromium'}:{})});
  try {
    for(const d of sizes) {
      const ctx=await browser.newContext({viewport:{width:d.width,height:d.height},hasTouch:d.touch,isMobile:d.touch,deviceScaleFactor:1,serviceWorkers:'block',locale:'zh-TW'});
      const errors=[], missing=new Set(), blocked=new Set();
      const page=await ctx.newPage();
      page.on('pageerror',e=>errors.push(clean(e.message)));
      page.on('response',r=>{const u=new URL(r.url());if(u.hostname==='127.0.0.1'&&r.status()>=400)missing.add(r.status()+' '+u.pathname);});
      await ctx.route('**/*',async route=>{
        const r=route.request(), u=new URL(r.url());
        if(u.protocol==='data:'||u.protocol==='blob:')return route.continue();
        const read=['GET','HEAD','OPTIONS'].includes(r.method());
        if(read&&(u.origin==='http://127.0.0.1:8765'||(u.protocol==='https:'&&cdns.has(u.hostname))))return route.continue();
        blocked.add(u.hostname||u.protocol);return route.abort();
      });
      try {
        const url=new URL(target+'/',base);url.searchParams.set('kid','tester');
        if(['games/lab/move-party','games/lab/tv-party'].includes(target))url.searchParams.set('sim','1');
        const response=await page.goto(url.toString(),{waitUntil:'domcontentloaded',timeout:30000});
        check(d.name,'HTTP load',response?.ok(),response?.status());
        await page.waitForTimeout(1000);
        const version=await page.locator('#kaVer').getAttribute('data-v',{timeout:5000}).catch(()=>null);
        check(d.name,'Version badge exists',!!version,version||'No #kaVer data-v');
        await layout(page,d.name,'opening');
        if(target==='games/lab/dino-zhuyin')await dino(page,ctx,d);else await generic(page,d);
      } catch(e) {row(d.name,'Interaction sequence','FAIL',e.message);await capture(page,d.name,'failure');}
      finally {
        check(d.name,'Uncaught JavaScript errors',errors.length===0,errors.join('; ')||'None');
        check(d.name,'Missing local resources',missing.size===0,[...missing].slice(0,8).join('; ')||'None');
        if(blocked.size)row(d.name,'External requests','INFO',blocked.size+' host(s) blocked; no private hostnames recorded');
        await ctx.close();
      }
    }
  } finally {await browser.close();}
}
function report() {
  const escape=s=>String(s).replace(/\|/g,'\\|');
  const tally=Object.fromEntries(['PASS','FAIL','SKIP','INFO'].map(x=>[x,rows.filter(r=>r.status===x).length]));
  const md=['# Arcade Playwright QA','Target: '+target,'Browser engine: '+engine,'Revision: '+(process.env.GITHUB_SHA||'local'),'Results: '+Object.entries(tally).map(([k,v])=>v+' '+k).join(', '),'','| Device | Check | Result | Detail |','|---|---|---|---|',...rows.map(r=>'| '+[r.device,r.test,r.status,r.detail].map(escape).join(' | ')+' |'),'','Scope: '+(engine==='webkit'?'WebKit (Safari engine family, Linux build) at emulated sizes; taps are touch, drags are mouse-driven':'Chromium emulated viewports and touch')+', isolated tester data, local exact commit. Not physical iOS/Safari, audio listening, microphone or actual offline caching. Generic games receive smoke and available hook checks, not a full campaign. Game-specific scenarios report their exact steps.'];
  fs.writeFileSync(path.join(out,'report.md'),md.join('\n')+'\n');
  fs.writeFileSync(path.join(out,'report.json'),JSON.stringify({target,engine,revision:process.env.GITHUB_SHA||null,tally,rows},null,2));
  console.log(md.join('\n'));
  if(tally.FAIL)process.exitCode=1;
}
run().catch(e=>row('Runner','Startup','FAIL',e.message)).finally(report);
