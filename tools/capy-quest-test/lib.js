/* Two real copies of the game playing together (three with open(w,h,3)), muted. At the repo root: python3 -m http.server 8765, then in this folder:
   node hunt.js · node cave.js [393x660] · node three.js [hunt|cave] [393x660] · node look.js 1180x820 (layout) · RELAY=1 for the slower link. Pictures go to $OUT. */
const {chromium}=require('/opt/node-tools/node_modules/playwright');const OUT=(process.env.OUT||"/tmp/capy-quest")+"/";require('fs').mkdirSync(OUT,{recursive:true});
const B="http://localhost:8765/games/lab/capy-forest/index.html";
exports.open=async(w=1180,h=820,N=2)=>{const b=await chromium.launch({executablePath:"/opt/pw-browsers/chromium",args:["--use-gl=swiftshader","--enable-unsafe-swiftshader","--mute-audio"]});
const c=await b.newContext({viewport:{width:w,height:h},hasTouch:true});await c.addInitScript("window.__duoBC=1;"+(process.env.RELAY?"window.__duoRelay=1;":"")+"window.__tgKey='-'+new URLSearchParams(location.search).get('kid');localStorage.setItem('ka-kit-muted','1')");
await c.route("**/*",r=>{const u=r.request().url();if(!u.includes("localhost"))return r.abort();r.continue()});
const er=[],P=[];for(const k of ["nora","lucas","milo"].slice(0,N)){const g=await c.newPage();g.on("pageerror",e=>er.push(k+": "+(e.stack||e)));g.on("console",m=>{if(m.type()=="error"&&!/resource/.test(m.text()))er.push(k+" log "+m.text())});await g.goto(B+"?kid="+k);await g.waitForFunction("window.__test&&window.CapyQuest");await g.evaluate("__test.pause();__test.mem.tut=9");P.push(g)}
const [A,L,K]=P;const go=async s=>{for(let i=0;i<s*6;i++){for(const g of P)await g.evaluate("__test.run(.17)");await A.waitForTimeout(12)}};
await A.evaluate("document.getElementById('bCoop2').click();document.getElementById('chost').click()");await A.waitForTimeout(400);const code=await A.evaluate("CapyNet.code");
for(const g of P.slice(1)){await g.evaluate("document.getElementById('bCoop2').click();document.getElementById('cjoin').click()");for(const d of code)await g.evaluate(d=>document.querySelector(`[data-k="${d}"]`).click(),d);
for(let i=0;i<60;i++){await A.waitForTimeout(250);if(await A.evaluate("CapyNet.live")&&await g.evaluate("CapyNet.live"))break}await go(1)}
let bad=0;const ck=(n,ok,x)=>{if(!ok)bad++;console.log(ok?"ok  ":"FAIL",n,ok?"":JSON.stringify(x))};
const q=g=>g.evaluate("CapyQuest.state()"),hs=g=>g.evaluate("[...document.querySelectorAll('#hint button')].map(b=>b.dataset.q||b.dataset.h)"),press=(g,id)=>g.evaluate(id=>document.querySelector(`#hint [data-q="${id}"],#hint [data-h="${id}"]`).click(),id),shot=async n=>{await A.screenshot({path:`${OUT}${n}-A.jpg`,type:"jpeg",quality:65});await L.screenshot({path:`${OUT}${n}-L.jpg`,type:"jpeg",quality:65});if(K)await K.screenshot({path:`${OUT}${n}-M.jpg`,type:"jpeg",quality:65})};
const pos=(g,x,z)=>g.evaluate(([x,z])=>__test.go(x,z),[x,z]);
return {b,A,L,K,P,go,ck,q,hs,press,shot,pos,er,end:async()=>{ck("no page errors",!er.length,er.slice(0,4));console.log("PROBLEMS",bad);await b.close()}}};
