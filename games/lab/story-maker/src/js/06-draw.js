const COLORS=['#2b2118','#e03131','#f76707','#fcc419','#2f9e44','#1c7ed6','#7048e8','#e64980','#8d5524','#ffc9a8','#868e96','#ffffff'];
const dc=$('dc'),vx=dc.getContext('2d'),ink=document.createElement('canvas'),dx=ink.getContext('2d');
let dColor=COLORS[0],dSize=10,dTool='pen',dUndo=[],dCb=null,dDirty=false,CW=800,CH=600,dTrans=false,baseImg=null,stk=[],sel=-1;
const EMOFONT='"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",serif';
$('dbar2').innerHTML=COLORS.map((c,i)=>`<button class="sw${i?'':' sel'}" style="background:${c}" data-col="${c}"></button>`).join('')+
  `<button class="tool" id="dMoreCol" aria-label="Colors 顏色">🎨<small>Colors 顏色 ▾</small></button>`+
  `<button class="tool sel" data-t="pen" id="dBrush" aria-label="Brush type 筆的種類">✏️<small>Pen 畫筆 ▾</small></button><button class="tool" data-t="fill" aria-label="Fill 填色">🪣<small>Fill 填色</small></button><button class="tool" data-t="eraser" aria-label="Eraser 橡皮擦">🧽<small>Erase 擦掉</small></button><button class="tool" id="dSize" aria-label="Pen size 粗細">● ${dSize}</button><button class="tool" data-t="move" aria-label="Move stickers 移動貼圖">✋<small>Move sticker 移動貼圖</small></button>
   <span class="stkbtns" id="stkBtns"><button class="tool" id="stkSmall">➖</button><button class="tool" id="stkBig">➕</button><button class="tool" id="stkDel">🗑️</button></span>`;
$('dbar2').querySelectorAll('[data-col]').forEach(b=>b.onclick=()=>{dColor=b.dataset.col;if(dTool!=='fill')setTool('pen');$('dbar2').querySelectorAll('.sw').forEach(x=>x.classList.toggle('sel',x===b))});
let pickCol=function(c){dColor=c;if(dTool!=='fill')setTool('pen');$('dbar2').querySelectorAll('.sw').forEach(x=>x.classList.toggle('sel',x.dataset.col===c));$('dMoreCol').style.boxShadow=COLORS.includes(c)?'':`inset 0 -8px 0 ${c}`}
/* v3.13: color palette — recent, 12 colors, 7 light→dark shades of the chosen one, skin & hair, grays, any color */
const hsl2hex=(h,s,l)=>{s/=100;l/=100;const k=n=>(n+h/30)%12,a=s*Math.min(l,1-l),f=n=>Math.round(255*(l-a*Math.max(-1,Math.min(k(n)-3,9-k(n),1)))).toString(16).padStart(2,'0');return '#'+f(0)+f(8)+f(4)};
const CP_HUES=[0,22,38,52,80,125,165,192,212,240,272,320],CP_L=[90,78,64,50,38,26,16];
const CP_SKIN=['#fde7d6','#f9c182','#e8a87c','#c68642','#8d5524','#6b3a1e','#3b2414','#1b1b1b'],CP_GRAY=['#ffffff','#dee2e6','#adb5bd','#868e96','#495057','#212529','#000000'];
let cpHue=0,recentCols=[];try{recentCols=JSON.parse(localStorage.getItem('storymaker.recentcols')||'[]')}catch(e){}
const pickCol0=pickCol;pickCol=c=>{pickCol0(c);recentCols=[c,...recentCols.filter(x=>x!==c)].slice(0,8);try{localStorage.setItem('storymaker.recentcols',JSON.stringify(recentCols))}catch(e){}};
$('dMoreCol').onclick=()=>{const h=sheet('🎨 Colors 顏色',true),b=document.createElement('div');b.className='cpk';h.style.cssText+=';display:flex;flex-direction:column;min-height:0';h.appendChild(b);
  const sw=(c,lab)=>`<button class="cpS${c===dColor?' sel':''}" data-c="${c}" style="background:${c}" aria-label="${lab||c}"></button>`;
  const row=(lab,html,id)=>`<div class="cpR"${id?` id="${id}"`:''}><span class="cpL" data-ic="${lab.startsWith('<')?'🕘':lab.split(' ')[0]}">${lab}</span><div class="cpW">${html}</div></div>`;
  const shades=()=>CP_L.map(l=>sw(hsl2hex(CP_HUES[cpHue],l>80?85:78,l))).join('');
  b.innerHTML=row(`<span class="cpNow" style="background:${dColor}"></span>Recent 最近`,recentCols.length?recentCols.map(c=>sw(c)).join(''):'<small>—</small>')+
    row('1️⃣ Color 顏色',CP_HUES.map((h,i)=>`<button class="cpS cpH${i===cpHue?' on':''}" data-h="${i}" style="background:${hsl2hex(h,80,50)}" aria-label="color ${i+1}"></button>`).join(''))+
    row('2️⃣ Light ↔ dark 淺↔深',shades(),'cpShadeR')+row('🙂 Skin & hair 皮膚頭髮',CP_SKIN.map(c=>sw(c)).join(''))+
    row('⚪ Gray 灰色',CP_GRAY.map(c=>sw(c)).join(''))+
    row('🎨 My color 自己調',`<label class="cpS cpAny" aria-label="Make any color 自己調顏色">🎨<input type="color" id="dAnyCol" value="${dColor.length===7?dColor:'#ff0000'}"></label><span class="cpS cpPend" id="cpPend" style="background:${dColor}"></span><button class="btn go cpUse" id="cpUse" disabled>✓ Use 用這個</button>`)+`<div class="cpAsk" id="cpAsk"><b>Use your new color? 要用你調的顏色嗎?</b><span class="cpS" id="cpAskSw"></span><button class="btn go" id="cpAskY">✓ Yes 要</button><button class="btn" id="cpAskN">✗ No 不要</button></div>`;
  const wire=()=>{b.querySelectorAll('[data-c]').forEach(x=>x.onclick=()=>{pickCol(x.dataset.c);closeSheet()})};wire();
  b.querySelectorAll('[data-h]').forEach(x=>x.onclick=()=>{cpHue=+x.dataset.h;b.querySelectorAll('.cpH').forEach(y=>y.classList.toggle('on',y===x));$('cpShadeR').querySelector('.cpW').innerHTML=shades();wire();try{SFX('pop')}catch(e){}});
  // custom color: iPhone fires change on every slider move, so nothing closes until the kid taps ✓ Use
  let pend=null;const setPend=v=>{pend=v;$('cpPend').style.background=v;$('cpUse').disabled=false;$('cpUse').classList.add('ready')};
  $('dAnyCol').oninput=e=>setPend(e.target.value);$('dAnyCol').onchange=e=>setPend(e.target.value);
  const usePend=()=>{const c=pend;pend=null;pickCol(c);closeSheet();toast('🎨 New color! 新顏色!')};$('cpUse').onclick=usePend;
  sheetGuard=()=>{if(!pend||pend===dColor)return true;$('cpAskSw').style.background=pend;$('cpAsk').classList.add('on');return false};
  $('cpAskY').onclick=usePend;$('cpAskN').onclick=()=>{pend=null;closeSheet()};
  // shrink swatches until the whole palette fits with no scrolling
  const fit=()=>{let z=52;b.style.setProperty('--sw',z+'px');while(z>30&&(b.scrollHeight>b.clientHeight+1||b.scrollWidth>b.clientWidth+1)){z-=2;b.style.setProperty('--sw',z+'px')}};fit();requestAnimationFrame(()=>requestAnimationFrame(fit))};
function setTool(t){dTool=t;if(t!=='move'){sel=-1;$('dbar3').querySelectorAll('[data-em]').forEach(x=>x.classList.remove('sel'))}$('dbar2').querySelectorAll('[data-t]').forEach(x=>x.classList.toggle('sel',x.dataset.t===t));showStkBtns();render()}
$('dbar2').querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>setTool(b.dataset.t));
/* v3.13: six brush types, picked from the ✏️ ▾ dropdown */
const BRUSHES=[['pen','✏️','Pen','畫筆'],['crayon','🖍️','Crayon','蠟筆'],['paint','🖌️','Paintbrush','水彩筆'],['marker','🖊️','Marker','螢光筆'],['spray','💨','Spray','噴漆'],['rainbow','🌈','Rainbow','彩虹筆']];
let dBrush='pen',bPts=null,bBase=null,bHue=0;
function setBrush(k){dBrush=k;const B=BRUSHES.find(x=>x[0]===k);$('dBrush').innerHTML=`${B[1]}<small>${B[2]} ${B[3]} ▾</small>`;setTool('pen')}
$('dBrush').onclick=()=>{const b=sheet('✏️ Brush 筆',true);pagedGrid(b,BRUSHES,B=>cellBtn(`<i aria-hidden="true">${B[1]}</i>${B[2]}<br>${B[3]}`,()=>{closeSheet();setBrush(B[0]);toast(B[1]+' '+B[2]+' '+B[3])},dBrush===B[0]?'sel':'',`${B[2]} ${B[3]}`,dBrush===B[0]),{min:84})};
const SIZES=[4,10,20,36];$('dSize').onclick=()=>{dSize=SIZES[(SIZES.indexOf(dSize)+1)%SIZES.length];$('dSize').textContent='● '+dSize;if(dTool==='move')setTool('pen')};
function showStkBtns(){$('stkBtns').style.display=sel>=0?'contents':'none'}
const resizeSel=f=>{if(sel<0)return;snap();stk[sel].s=clamp(stk[sel].s*f,40,CW*1.2);dDirty=true;render()};
$('stkSmall').onclick=()=>resizeSel(1/1.25);$('stkBig').onclick=()=>resizeSel(1.25);
$('stkDel').onclick=()=>{if(sel<0)return;snap();stk.splice(sel,1);sel=-1;dDirty=true;showStkBtns();render()};
function fitDraw(){const st=dc.parentElement.getBoundingClientRect();const s=Math.min((st.width-16)/CW,(st.height-16)/CH);dc.style.width=CW*s+'px';dc.style.height=CH*s+'px'}
addEventListener('resize',()=>{if($('draw').classList.contains('on'))fitDraw()});
function compose(ctx2,withUI){ctx2.clearRect(0,0,CW,CH);if(!dTrans){ctx2.fillStyle='#fff';ctx2.fillRect(0,0,CW,CH)}
  // v2.6: a new background starts plain white (no sky/grass)
  if(baseImg)ctx2.drawImage(baseImg.c,0,0);
  for(const s of stk){ctx2.font=s.s+'px '+EMOFONT;ctx2.textAlign='center';ctx2.textBaseline='middle';ctx2.fillText(s.e,s.x,s.y)}
  ctx2.drawImage(ink,0,0);
  if(withUI&&sel>=0&&stk[sel]){const s=stk[sel],h=s.s*.62,hr=handleR();ctx2.setLineDash([12,8]);ctx2.lineWidth=4;ctx2.strokeStyle='#e8590c';ctx2.strokeRect(s.x-h,s.y-h,h*2,h*2);ctx2.setLineDash([]);
    ctx2.fillStyle='#e8590c';ctx2.beginPath();ctx2.arc(s.x+h,s.y+h,hr,0,7);ctx2.fill();ctx2.fillStyle='#fff';ctx2.font=`${hr*1.2}px sans-serif`;ctx2.textAlign='center';ctx2.textBaseline='middle';ctx2.fillText('⤡',s.x+h,s.y+h+1)}}
let rq=0;function render(){if(rq)return;rq=requestAnimationFrame(()=>{rq=0;compose(vx,true)})}
const handleR=()=>Math.max(18,26*CW/(dc.clientWidth||CW));
const EMO_MORE=['😀','😎','🥳','😴','😡','👑','🎩','🕶️','🎀','⭐','❤️','🌈','☀️','🌙','☁️','⚡','🔥','💧','🌸','🌳','🍄','🏠','🚀','⚽','🎈','🎁','🍦','🍕','🐾','✨'];
let drawEmojis=[];
// v2.3: stickers and saved drawings open from two dropdown buttons instead of one long row
function fillEmo(){$('dbar3').innerHTML=`<button class="dd" id="dStkDD">😀 Stickers 貼圖 ▾</button>`+(dTrans?`<button class="dd" id="dMineDD">🖼️ My drawings 我的畫 ▾</button>`:dScene?`<button class="dd" id="dMineDD">🏞️ My backgrounds 我的背景 ▾</button>`:'');
  $('dStkDD').onclick=()=>{const list=[...new Set([...drawEmojis,...EMO_MORE])];const b=sheet('😀 Stickers 貼圖',true);
    pagedGrid(b,list,e=>cellBtn(`<span style="font-size:34px">${e}</span>`,()=>{closeSheet();addSticker(e)},'',e),{min:52})};
  if(dTrans||dScene)$('dMineDD').onclick=openMine}
function addSticker(e){snap();const n=stk.filter(s=>s.e===e).length;
  stk.push({e,x:CW/2+n*30,y:CH/2+n*30,s:Math.round(CW*.32)});sel=stk.length-1;dDirty=true;setTool('move');sel=stk.length-1;showStkBtns();render();
  toast('Drag, resize, then draw on it! 拖曳、縮放,再畫上去!')}
/* saved character drawings: their own IndexedDB (story-drawings-1), so book saving is untouched */
let gdbp=null;const GMAX=40;
function gdb(){if(gdbp)return gdbp;gdbp=new Promise((res,rej)=>{try{const r=indexedDB.open('story-drawings-1',1);r.onupgradeneeded=()=>r.result.createObjectStore('d',{keyPath:'id'});
  r.onsuccess=()=>{const d=r.result;d.onclose=d.onversionchange=()=>{try{d.close()}catch(e){}gdbp=null};res(d)};r.onerror=()=>{gdbp=null;rej(r.error)};r.onblocked=()=>{gdbp=null;rej(new Error('blocked'))}}catch(e){gdbp=null;rej(e)}});return gdbp}
// kind: 'char' (drawn characters) or 'bg' (drawn backgrounds, v2.3)
async function mineAll(kind){try{const d=await gdb();return ((await reqP(d.transaction('d').objectStore('d').getAll()))||[]).filter(x=>(x.kind||'char')===kind).sort((a,b)=>b.t-a.t)}catch(e){return[]}}
async function saveMine(img,kind='char'){if(!img)return;try{const all=await mineAll(kind);if(all.some(x=>x.img===img))return;const d=await gdb(),t=d.transaction('d','readwrite'),o=t.objectStore('d');
  o.put({id:uid(),img,kind,t:Date.now(),by:book&&book.author||''});all.slice(GMAX-1).forEach(x=>o.delete(x.id));await txDone(t)}catch(e){console.warn('drawings',e)}}
async function openMine(){const kind=dTrans?'char':'bg',saved=await mineAll(kind),seen=new Set(saved.map(x=>x.img)),list=saved.map(x=>x.img);const add=img=>{if(img&&!seen.has(img)){seen.add(img);list.push(img)}};
  // drawings already in this book count too (older books made before v2.3)
  if(book)for(const pg of book.pages){if(kind==='char')pg.actors.forEach(a=>a.img&&add(book.media[a.img]));else if(String(pg.bg).startsWith('img:'))add(book.media[pg.bg.slice(4)])}
  const b=sheet(kind==='char'?'🖼️ My drawings 我的畫':'🏞️ My backgrounds 我的背景',true);
  if(!list.length){b.innerHTML='<div class="hint" style="font-size:18px;padding:20px">Nothing saved yet — draw one and tap ✓ Done. 還沒有畫,畫好按 ✓ 完成就會存在這裡。</div>';return}
  pagedGrid(b,list,img=>cellBtn(`<img src="${img}" style="width:92%;height:92%;object-fit:contain">`,()=>{closeSheet();snap();dx.clearRect(0,0,CW,CH);stk=[];sel=-1;loadBase(img);dDirty=true;showStkBtns();toast('Change it or tap ✓ Done 可以修改,或按 ✓ 完成')},'','Drawing 畫'),kind==='char'?{min:76}:{min:96,ratio:4/3})}
function loadBase(img){const im=new Image();im.onload=()=>{const c=document.createElement('canvas');c.width=CW;c.height=CH;freeCanvas(baseImg&&baseImg.c);const x=c.getContext('2d');
  if(dTrans){const r=Math.min(560/im.width,560/im.height);x.drawImage(im,(CW-im.width*r)/2,(CH-im.height*r)/2,im.width*r,im.height*r)}else x.drawImage(im,0,0,CW,CH);baseImg={c};render()};im.src=img}
let dScene=false;
function openDraw(what,img,cb,trans,scene){dScene=!!scene;dCb=cb;dUndo=[];dDirty=false;dTrans=!!trans;fillEmo();CW=dTrans?640:800;CH=dTrans?640:600;dc.width=ink.width=CW;dc.height=ink.height=CH;
  stk=[];sel=-1;baseImg=null;dx.clearRect(0,0,CW,CH);setTool('pen');
  dc.classList.toggle('trans',dTrans);$('dWhat').textContent='🎨 '+what+(dTrans?' — draw just the character 只畫角色,不用畫背景':dScene?' — draw the whole background 畫整個背景,它會換掉原本的背景':'');$('draw').classList.add('on');
  if(img)loadBase(img);
  if(book&&book.author==='milo'&&dSize<20){dSize=20;$('dSize').textContent='● 20'}requestAnimationFrame(()=>{fitDraw();render()})}
function closeDraw(){$('draw').classList.remove('on')}
function flat(){const c=document.createElement('canvas');c.width=CW;c.height=CH;compose(c.getContext('2d'),false);return c}
function trimmed(){const c=flat(),d=c.getContext('2d').getImageData(0,0,CW,CH).data;let x0=CW,y0=CH,x1=-1,y1=-1;
  for(let y=0;y<CH;y++)for(let x=0;x<CW;x++)if(d[(y*CW+x)*4+3]>20){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}
  if(x1<0)return'';const o=document.createElement('canvas');o.width=x1-x0+1;o.height=y1-y0+1;o.getContext('2d').drawImage(c,-x0,-y0);const u=o.toDataURL('image/png');freeCanvas(c);freeCanvas(o);return u}
// v2.3: a drawn character is saved to My drawings automatically (on Done, and on Cancel so nothing is lost)
$('dCancel').onclick=()=>{if(dDirty&&(dTrans||dScene)){sel=-1;try{const u=exportDrawing();dTrans?saveMine(u):saveMine(u,'bg')}catch(e){console.warn('cancel save',e)}}closeDraw()};
// v3.17: Done can never leave the drawing screen stuck: export with a retry after freeing memory, and always hand control back
function exportDrawing(){if(dTrans)return trimmed();const c=flat(),u=c.toDataURL('image/jpeg',.85);freeCanvas(c);return u}
$('dDone').onclick=()=>{sel=-1;if(!(dDirty&&dCb)){closeDraw();return}
  let out='';try{out=exportDrawing()}catch(e){console.warn('export',e)}
  if(!out||out.length<100){Object.keys(BGC).forEach(k=>{freeCanvas(BGC[k]);delete BGC[k]});BGQ.length=0;try{out=exportDrawing()}catch(e){console.warn('export2',e)}}
  if(!out||out.length<100){toast('⚠️ Could not save the drawing — tap ✓ Done again 沒存好,再按一次完成',5000);return}
  try{if(dTrans)saveMine(out);else if(dScene)saveMine(out,'bg')}catch(e){}
  const cb=dCb;closeDraw();try{cb(out)}catch(e){console.warn('draw cb',e);toast('⚠️ Something went wrong — your drawing is in My drawings 出了點問題,畫好的在「我的」裡',5000);try{mountEdit()}catch(_){}}};
$('dUndo').onclick=()=>{const u=dUndo.pop();if(!u)return;dx.putImageData(u.ink,0,0);stk=JSON.parse(u.stk);baseImg=u.base;sel=-1;showStkBtns();render()};
$('dClear').onclick=()=>{snap();dx.clearRect(0,0,CW,CH);stk=[];baseImg=null;sel=-1;dDirty=true;showStkBtns();render()};
function snap(){try{dUndo.push({ink:dx.getImageData(0,0,CW,CH),stk:JSON.stringify(stk),base:baseImg});if(dUndo.length>12)dUndo.shift()}catch(e){}}
const dp=e=>{const r=dc.getBoundingClientRect();return{x:(e.clientX-r.left)*CW/r.width,y:(e.clientY-r.top)*CH/r.height}};
let dDown=false,dLast=null,grab=null;const ptrs=new Map();
function hitStk(p){for(let i=stk.length-1;i>=0;i--){const s=stk[i],h=s.s*.62;if(Math.abs(p.x-s.x)<h&&Math.abs(p.y-s.y)<h)return i}return-1}
dc.addEventListener('pointerdown',e=>{e.preventDefault();dc.setPointerCapture(e.pointerId);const p=dp(e);ptrs.set(e.pointerId,p);
  if(dTool==='move'){
    if(ptrs.size===2&&sel>=0){const [a,b]=[...ptrs.values()];grab={pinch:true,d0:Math.hypot(a.x-b.x,a.y-b.y)||1,s0:stk[sel].s};return}
    if(sel>=0){const s=stk[sel],h=s.s*.62;if(Math.hypot(p.x-(s.x+h),p.y-(s.y+h))<handleR()*1.6){snap();grab={resize:true,d0:Math.hypot(p.x-s.x,p.y-s.y)||1,s0:s.s};return}}
    const i=hitStk(p);sel=i;showStkBtns();if(i>=0){snap();const s=stk.splice(i,1)[0];stk.push(s);sel=stk.length-1;grab={dx:s.x-p.x,dy:s.y-p.y}}render();return}
  snap();dDirty=true;
  if(dTool==='fill'){flood(Math.round(p.x),Math.round(p.y),dColor);render();return}
  dDown=true;dLast=p;stroke(p,p);render()});
dc.addEventListener('pointermove',e=>{if(ptrs.has(e.pointerId))ptrs.set(e.pointerId,dp(e));
  if(dTool==='move'){if(!grab||sel<0)return;const s=stk[sel];
    if(grab.pinch&&ptrs.size>=2){const [a,b]=[...ptrs.values()];s.s=clamp(grab.s0*Math.hypot(a.x-b.x,a.y-b.y)/grab.d0,40,CW*1.2)}
    else if(grab.resize){const p=dp(e);s.s=clamp(grab.s0*Math.hypot(p.x-s.x,p.y-s.y)/grab.d0,40,CW*1.2)}
    else if(!grab.pinch){const p=dp(e);s.x=clamp(p.x+grab.dx,0,CW);s.y=clamp(p.y+grab.dy,0,CH)}
    dDirty=true;render();return}
  if(!dDown)return;for(const ev of(e.getCoalescedEvents?e.getCoalescedEvents():[e])){const p=dp(ev);stroke(dLast,p);dLast=p}render()});
['pointerup','pointercancel'].forEach(t=>dc.addEventListener(t,e=>{ptrs.delete(e.pointerId);dDown=false;bPts=bBase=null;if(ptrs.size===0)grab=null;else if(grab&&grab.pinch)grab=null}));
function stroke(a,b){const er=dTool==='eraser';if(!er&&dBrush!=='pen')return brushStroke(a,b);dx.globalCompositeOperation=er?'destination-out':'source-over';
  dx.strokeStyle=er?'#000':dColor;dx.lineWidth=er?dSize*2:dSize;dx.lineCap=dx.lineJoin='round';dx.beginPath();dx.moveTo(a.x,a.y);dx.lineTo(b.x+.01,b.y);dx.stroke();dx.globalCompositeOperation='source-over'}
function brushStroke(a,b){const g=dx,w=dSize,start=a===b;g.globalCompositeOperation='source-over';g.save();
  if(dBrush==='paint'||dBrush==='marker'){// see-through brushes redraw the whole stroke so overlaps don't make dark beads
    if(start||!bPts){bBase=g.getImageData(0,0,CW,CH);bPts=[a]}else{bPts.push(b);g.putImageData(bBase,0,0)}
    g.strokeStyle=dColor;g.lineJoin='round';
    if(dBrush==='paint'){g.globalAlpha=.45;g.lineWidth=w*1.6;g.lineCap='round';g.shadowColor=dColor;g.shadowBlur=w*.6}else{g.globalAlpha=.5;g.lineWidth=w*1.5;g.lineCap='square'}
    g.beginPath();g.moveTo(bPts[0].x,bPts[0].y);bPts.forEach(q=>g.lineTo(q.x+.01,q.y));g.stroke()}
  else if(dBrush==='crayon'){g.fillStyle=dColor;const d=Math.hypot(b.x-a.x,b.y-a.y),n=Math.max(1,Math.ceil(d/2));
    for(let i=0;i<=n;i++){const x=a.x+(b.x-a.x)*i/n,y=a.y+(b.y-a.y)*i/n;for(let j=0;j<w*1.2;j++){const r=Math.random()*w/2,t=Math.random()*6.283;g.globalAlpha=.35+Math.random()*.55;g.fillRect(x+r*Math.cos(t),y+r*Math.sin(t),1.8,1.8)}}}
  else if(dBrush==='spray'){g.fillStyle=dColor;for(let j=0;j<w*2.5;j++){const r=Math.sqrt(Math.random())*w*1.5,t=Math.random()*6.283;g.fillRect(b.x+r*Math.cos(t),b.y+r*Math.sin(t),1.6,1.6)}}
  else if(dBrush==='rainbow'){bHue=(bHue+Math.hypot(b.x-a.x,b.y-a.y)*.6)%360;g.strokeStyle=`hsl(${bHue},90%,55%)`;g.lineWidth=w;g.lineCap=g.lineJoin='round';g.beginPath();g.moveTo(a.x,a.y);g.lineTo(b.x+.01,b.y);g.stroke()}
  g.restore()}
// paint bucket: edges come from everything you can see (stickers + lines), paint goes on the ink layer
function flood(x,y,hex){if(x<0||y<0||x>=CW||y>=CH)return;const cv=flat(),cd=cv.getContext('2d').getImageData(0,0,CW,CH),d=cd.data,im=dx.getImageData(0,0,CW,CH),o=im.data,i0=(y*CW+x)*4,R=CW*4;
  const t=[d[i0],d[i0+1],d[i0+2],d[i0+3]],c=[parseInt(hex.slice(1,3),16),parseInt(hex.slice(3,5),16),parseInt(hex.slice(5,7),16),255];if(t.every((v,i)=>Math.abs(v-c[i])<8))return;
  const seen=new Uint8Array(CW*CH),filled=[];const near=i=>!seen[i>>2]&&(t[3]<20?d[i+3]<20:(d[i+3]>=20&&Math.abs(d[i]-t[0])+Math.abs(d[i+1]-t[1])+Math.abs(d[i+2]-t[2])<90));const st=[[x,y]];
  while(st.length){let[px,py]=st.pop();let i=(py*CW+px)*4;if(!near(i))continue;while(px>=0&&near(i)){px--;i-=4}px++;i+=4;let up=false,dn=false;
    while(px<CW&&near(i)){seen[i>>2]=1;o[i]=c[0];o[i+1]=c[1];o[i+2]=c[2];o[i+3]=255;filled.push(i);
      if(py>0){const u=i-R;if(near(u)){if(!up){st.push([px,py-1]);up=true}}else up=false}
      if(py<CH-1){const w=i+R;if(near(w)){if(!dn){st.push([px,py+1]);dn=true}}else dn=false}px++;i+=4}}
  if(t[3]<20){for(const i of filled){const x0=(i/4)%CW,y0=(i/4/CW)|0;for(let oy=-2;oy<=2;oy++)for(let ox=-2;ox<=2;ox++){const xx=x0+ox,yy=y0+oy;if(xx<0||yy<0||xx>=CW||yy>=CH)continue;
      const j=(yy*CW+xx)*4;if(seen[j>>2])continue;const al=d[j+3]/255;if(al>=.99||al<.02)continue;if(o[j+3]>250)continue;o[j]=d[j]*al+c[0]*(1-al);o[j+1]=d[j+1]*al+c[1]*(1-al);o[j+2]=d[j+2]*al+c[2]*(1-al);o[j+3]=255}}}
  dx.putImageData(im,0,0)}

