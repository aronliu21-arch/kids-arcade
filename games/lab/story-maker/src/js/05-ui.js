/* ================= screens: library → book editor → reader ================= */
function show(id){document.querySelectorAll('.screen').forEach(s=>s.classList.toggle('on',s.id===id));closeSheet();if(id==='lib')stopStage()}
const BGS=[['meadow','Meadow','草原'],['forest','Forest','森林'],['castle','Castle','城堡'],['jungle','Jungle','叢林'],['beach','Beach','海灘'],['sea','Under the sea','海底'],['snow','Snowy hills','雪山'],
  ['dino','Dino island','恐龍島'],['cave','Crystal cave','山洞'],['sky','Rainbow sky','彩虹天空'],['moon','Space','太空'],['candy','Candy land','糖果國'],['city','City','城市'],['home','Home','家']];
const CHAR_EMO=['🐉','🦖','🦕','🐱','🐶','🐰','🐻','🐼','🦊','🦁','🐯','🐸','🐵','🐧','🦉','🐢','🐙','🦄','🐝','🦋','🐟','🐳','🐴','🐷','🐮','🐔','🦈','🐊',
  '🤖','👻','👽','🧙','🧚','🧜','🦸','🧛','👸','🤴','👦','👧','👶','👵','👴','🧑‍🚀','🚗','🚀','🚂','✈️','⛵','🚁','🏰','🏠','🌳','🌸','🍄','⭐','🌙','☀️','☁️','🌈','🎈','🎁','⚽','🍎','🍰','💎','👑','🗝️','📦','🪄'];
const ACTS=[['right','🚶','Walk →','往右走'],['left','🚶','Walk ←','往左走'],['runr','🏃','Run →','往右跑'],['runl','🏃','Run ←','往左跑'],['goto','🎯','Go to…','走到…'],['home','🏠','Go back','回原位'],
  ['jump','⬆️','Jump','跳'],['hop','🐇','Hop','跳跳走'],['bounce3','🦘','Bounce','彈彈跳'],['flip','🤸','Flip','翻跟斗'],['spin','🌀','Spin','轉圈'],['dance','💃','Dance','跳舞'],
  ['zigzag','⚡','Zigzag','之字走'],['circle','⭕','Circle','繞圈'],['up','🎈','Fly up','飛上去'],['down','🪂','Come down','降下來'],['back','🔙','Go far','走遠'],['front','🔜','Come close','走近'],
  ['turn','↩️','Turn','轉身'],['grow','🔍','Grow','變大'],['shrink','🤏','Shrink','變小'],['hide','🫥','Vanish','消失'],['show','✨','Appear','出現'],['shake','🫨','Shake','發抖'],
  ['wave','👋','Wave','揮手'],['bow','🙇','Bow','鞠躬'],['fall','😵','Fall over','跌倒'],['laugh','😂','Laugh','大笑'],['sleep','💤','Sleep','睡覺'],
  ['happy','😄','Happy','開心'],['sad','😢','Sad','難過'],['angry','😡','Angry','生氣'],['wow','😲','Surprised','驚訝'],['hearts','💖','Love','愛心'],['stars','⭐','Stars','星星'],['notes','🎵','Sing','唱歌'],['wait','⏱️','Wait','等一下']];
const ACTMAP=Object.fromEntries(ACTS.map(a=>[a[0],a]));
const SNDMAP=Object.fromEntries(SOUNDS.map(s=>[s[0],s]));
const IDLE=[['stay','🧍','Stay still','站著'],['bounce','🦘','Bounce','跳跳'],['wander','🚶','Walk around','走來走去'],['fly','🎈','Fly around','飛來飛去']];
const FXN={none:'None 無',sparkle:'Sparkles 閃亮',stars:'Night stars 星空',rain:'Rain 下雨',storm:'Storm 暴風雨',snow:'Snow 下雪',bubbles:'Bubbles 泡泡',hearts:'Hearts 愛心',confetti:'Confetti 彩帶',candy:'Candy rain 糖果雨',shake:'Earthquake 地震'};
const FXI={none:'🚫',sparkle:'✨',stars:'🌟',rain:'🌧️',storm:'⛈️',snow:'❄️',bubbles:'🫧',hearts:'💖',confetti:'🎉',candy:'🍬',shake:'💥'};
const canAdd=pg=>pageItems(pg)<MAXI;
const fullMsg=()=>toast('This page is full (30) — make a new page! 這頁滿了,加一頁吧!');

/* ---------- pop-up card ---------- */
function sheet(title,tall){$('shT').textContent=title;const b=$('shB');b.innerHTML='';$('sheet').querySelector('.card').style.height=tall?'min(100%,640px)':'';$('sheet').classList.add('on');$('shX').onclick=closeSheet;return b}
function closeSheet(){$('sheet').classList.remove('on');if(REC.mr)recStop()}
$('sheet').addEventListener('pointerdown',e=>{if(e.target.id==='sheet')closeSheet()});
// a grid that always fits without scrolling: shrinks the cells, then splits into pages
function pagedGrid(host,items,mk,o={}){const min=o.min||58,ratio=o.ratio||1;host.style.cssText+=';flex:1;min-height:0;display:flex;flex-direction:column;gap:6px';let pg=0;
  function draw(){host.innerHTML='';const W0=host.clientWidth||300,H0=host.clientHeight||300,n=items.length;let best=null;
    for(let s=Math.min(130,W0);s>=min;s-=2){const cols=Math.max(1,Math.floor((W0+6)/(s+6))),rows=Math.max(1,Math.floor((H0+6)/(s/ratio+6)));if(cols*rows>=n){best={s,cols,rows,per:n};break}}
    if(!best){const s=min,cols=Math.max(1,Math.floor((W0+6)/(s+6))),rows=Math.max(1,Math.floor((H0-52+6)/(s/ratio+6)));best={s,cols,rows,per:cols*rows}}
    const pages=Math.max(1,Math.ceil(n/best.per));pg=Math.min(pg,pages-1);const g=document.createElement('div');g.className='grid';g.style.gridTemplateColumns=`repeat(${best.cols},${best.s}px)`;g.style.gridAutoRows=(best.s/ratio)+'px';g.style.justifyContent='center';
    items.slice(pg*best.per,(pg+1)*best.per).forEach((it,i)=>g.appendChild(mk(it,pg*best.per+i)));host.appendChild(g);
    if(pages>1){const p=document.createElement('div');p.className='pager';p.innerHTML=`<button class="btn">◀</button><span>${pg+1} / ${pages}</span><button class="btn">▶</button>`;
      const [a,b]=p.querySelectorAll('button');a.onclick=()=>{pg=(pg-1+pages)%pages;draw()};b.onclick=()=>{pg=(pg+1)%pages;draw()};host.appendChild(p)}}
  requestAnimationFrame(draw);return{redraw:draw}}
function cellBtn(html,onclick,cls=''){const b=document.createElement('button');b.className='cell '+cls;b.innerHTML=html;b.onclick=onclick;return b}
function askText(title,val,ph,cb){const b=sheet(title);b.innerHTML=`<input class="field" id="atIn" maxlength="60" placeholder="${esc(ph||'')}" value="${esc(val||'')}"><div class="bigrow"><button class="btn go" id="atOk">✓ OK 好</button></div>`;
  const i=$('atIn');setTimeout(()=>{try{i.focus();i.select()}catch(e){}},60);const ok=()=>{closeSheet();cb(i.value.trim())};$('atOk').onclick=ok;i.onkeydown=e=>{if(e.key==='Enter')ok()}}
function confirmBox(title,yes,cb){const b=sheet(title);b.innerHTML=`<div class="bigrow"><button class="btn" id="cbNo">No 不要</button><button class="btn red" id="cbYes">${yes}</button></div>`;$('cbNo').onclick=closeSheet;$('cbYes').onclick=()=>{closeSheet();cb()}}

/* ---------- still pictures of a page (covers, picture export) ---------- */
const loadImg=src=>new Promise(r=>{const im=new Image();im.onload=()=>r(im);im.onerror=()=>r(null);im.src=src});
async function pageStill(pg,bk,w,withWords){const c=document.createElement('canvas');c.width=w;c.height=Math.round(w*.75);const g=c.getContext('2d'),k=w/W;g.scale(k,k);
  const prev=book;book=bk;try{
  if(pg.bg.startsWith('img:')){const im=await loadImg(bk.media[pg.bg.slice(4)]||'');g.fillStyle='#fff';g.fillRect(0,0,W,H);if(im)g.drawImage(im,0,0,W,H)}else g.drawImage(bgCanvas(pg.bg),0,0);
  const sps=pg.actors.map(a=>spriteOf(a));for(let t=0;t<40&&!sps.every(s=>s.ready);t++)await new Promise(r=>setTimeout(r,50));
  [...pg.actors].sort((p,q)=>p.y-q.y).forEach(a=>{const sp=spriteOf(a);if(!sp.ready)return;const hh=a.s*H,ww=hh*sp.c.width/sp.c.height,lift=a.m==='fly'?90:0;
    g.save();g.translate(a.x*W,a.y*H-lift);g.scale((a.face||1)*(a.e&&!a.img?-1:1),1);g.drawImage(sp.c,-ww/2,-hh,ww,hh);g.restore()});
  if(withWords){const lines=pg.steps.filter(s=>s.t&&(s.k==='say'||s.k==='shout'||s.k==='think')).map(s=>{const a=pg.actors.find(x=>x.id===s.who);return (a&&a.name?a.name+': ':'')+s.t});
    if(lines.length){g.font='600 22px -apple-system,system-ui,"PingFang TC",sans-serif';g.textAlign='left';const ls=lines.slice(0,5),bh=ls.length*30+16;g.fillStyle='rgba(255,255,255,.88)';g.fillRect(0,H-bh,W,bh);g.fillStyle='#2b2118';ls.forEach((l,i)=>g.fillText(l.length>60?l.slice(0,58)+'…':l,16,H-bh+30+i*30))}}
  }finally{book=prev}return c}

/* ---------- library ---------- */
let shelfPage=0,books=[];
async function openLib(){await saveNow();book=null;show('lib');books=(await dbAll()).sort((a,b)=>b.updated-a.updated);drawShelf()}
function drawShelf(){const el=$('shelf'),W0=el.clientWidth-24,H0=el.clientHeight-24;const cw=Math.max(140,Math.min(240,W0/3)),cols=Math.max(1,Math.floor((W0+12)/(cw+12)));
  const ch=cw*.75+58,rows=Math.max(1,Math.floor((H0+12)/(ch+12))),per=cols*rows,items=[null,...books],pages=Math.max(1,Math.ceil(items.length/per));shelfPage=Math.min(shelfPage,pages-1);
  el.style.gridTemplateColumns=`repeat(${cols},1fr)`;el.style.gridAutoRows=ch+'px';el.innerHTML='';
  items.slice(shelfPage*per,(shelfPage+1)*per).forEach(bk=>{const b=document.createElement('button');
    if(!bk){b.className='book new';b.innerHTML='<span>➕</span>New book<br>做一本新書';b.onclick=newBook}
    else{b.className='book';const A=AUTHORS[bk.author];b.innerHTML=`<div class="cv"></div><b>${esc(bk.title)}</b><small>${A?'✍️ '+A[0]+' · ':''}${bk.pages.length} page${bk.pages.length>1?'s':''} 頁 · ${new Date(bk.updated).toLocaleDateString()}</small>`;
      b.onclick=()=>bookMenu(bk);pageStill(bk.pages[0],bk,320).then(c=>{const im=new Image();im.src=c.toDataURL('image/jpeg',.7);b.querySelector('.cv').appendChild(im)})}
    el.appendChild(b)});
  $('shelfPg').innerHTML=pages>1?`<button class="btn" id="shP">◀</button><span>${shelfPage+1} / ${pages}</span><button class="btn" id="shN">▶</button>`:'';
  if(pages>1){$('shP').onclick=()=>{shelfPage=(shelfPage-1+pages)%pages;drawShelf()};$('shN').onclick=()=>{shelfPage=(shelfPage+1)%pages;drawShelf()}}}
addEventListener('resize',()=>{if($('lib').classList.contains('on'))drawShelf()});
function bookMenu(bk){const b=sheet('📖 '+bk.title);b.innerHTML=`<div class="opt3">
  <button id="bmR"><i>📖</i><span>Read 看書<small>Play every page</small></span></button><button id="bmE"><i>✏️</i><span>Edit 編輯<small>Add pages, draw, talk</small></span></button>
  <button id="bmS"><i>📤</i><span>Save & share 存起來<small>Movie, pictures, book file</small></span></button><button id="bmD"><i>🗑️</i><span>Delete 刪除<small>Throw this book away</small></span></button></div>`;
  $('bmR').onclick=()=>{book=bk;openRead(0,'lib')};$('bmE').onclick=()=>{book=bk;openEdit(0)};$('bmS').onclick=()=>{book=bk;shareMenu()};
  $('bmD').onclick=()=>confirmBox(`Throw away “${bk.title}”? 確定要丟掉這本書嗎?`,'🗑️ Yes, delete 刪掉',async()=>{await dbDel(bk.id);toast('Deleted 已刪除');openLib()})}
function newBook(){const make=au=>{book={id:uid(),title:'My Book 我的書',author:au||'',created:Date.now(),updated:Date.now(),pages:[newPage()],media:{}};touch();saveNow();openEdit(0);
    setTimeout(()=>toast('Start with a character: 🎨 draw one or 😀 pick one! 先畫一個角色吧!'),400)};
  const k=window.KA&&KA.kid;if(AUTHORS[k])return make(k);
  const b=sheet('Who is making this book? 誰在做這本書?');b.innerHTML=`<div class="bigrow">${Object.entries(AUTHORS).map(([k,a])=>`<button class="btn" data-au="${k}" style="background:${a[2]};color:#fff;min-height:80px;font-size:22px;min-width:120px">${a[0]}<br>${a[1]}</button>`).join('')}</div>`;
  b.querySelectorAll('[data-au]').forEach(x=>x.onclick=()=>{closeSheet();make(x.dataset.au)})}
$('voiceBtn').onclick=()=>{if(window.KAVoice)KAVoice.picker();else toast('Voice picker not available here')};
$('libOpen').onclick=()=>$('fileIn').click();
$('fileIn').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;try{const t=await f.text();const bk=readBookFile(t);if(!bk)throw 0;
  const exists=(await dbAll()).some(x=>x.id===bk.id);if(exists)bk.id=uid();bk.updated=Date.now();await dbPut(bk);toast('📥 Book added to your shelf! 書放進書架了');openLib()}catch(err){toast('That is not a Story Maker book file 這不是故事工坊的書')}};
function readBookFile(t){t=t.trim();if(t[0]==='{'){const o=JSON.parse(t);return o.pages?o:null}const m=t.match(/window\.BOOK_EMBED=(\{[\s\S]*?\});<\/script>/);return m?JSON.parse(m[1]):null}

/* ---------- editor ---------- */
const ed={pi:0,sel:null,preview:null,playing:false};let ES=null;
const curPg=()=>book&&book.pages[ed.pi];
function openEdit(pi){ed.pi=clamp(pi,0,book.pages.length-1);ed.sel=null;ed.preview=null;ed.playing=false;show('edit');$('eTitle').textContent='✏️ '+book.title;mountEdit()}
function mountEdit(){ed.playing=false;ed.preview=null;ES=mountStage($('eStage'),()=>ed.preview||curPg(),{});ES.director=true;ES.onSel=id=>{if(ed.playing)return;ed.sel=id;renderPanel()};ES.onChange=()=>touch();ES.onDone=()=>{if(ed.preview){ed.preview=null;ES.reset()}if(ed.playing){ed.playing=false;ES.reset();renderPanel()}};
  ES.sel=ed.sel;renderTop();renderPanel()}
function renderTop(){const n=book.pages.length;$('ePg').textContent=`📄 ${ed.pi+1}/${n}`;$('ePrev').disabled=ed.pi===0;$('ePrev').style.opacity=ed.pi===0?.35:1;$('eNext').textContent=ed.pi===n-1?'➕':'▶';$('eNext').title=ed.pi===n-1?'New page 新的一頁':'Next page'}
function goPage(i){saveNow();ed.pi=i;ed.sel=null;mountEdit()}
$('ePrev').onclick=()=>{if(ed.pi>0)goPage(ed.pi-1)};
$('eNext').onclick=()=>{if(ed.pi<book.pages.length-1)goPage(ed.pi+1);else addPage(ed.pi+1,true)};
function addPage(at,keepCast){book.pages.splice(at,0,newPage(keepCast?curPg():null));touch();goPage(at);toast(keepCast&&book.pages[at].actors.length?'📄 New page — your characters came too! 新的一頁,角色也一起來了':'📄 New page! 新的一頁')}
$('eBack').onclick=()=>openLib();
$('eTitle').onclick=()=>askText('Book name 書名',book.title,'My Book 我的書',v=>{if(v){book.title=v;touch();$('eTitle').textContent='✏️ '+v}});
$('ePlay').onclick=()=>{if(!ES)return;if(ed.playing){ed.playing=false;ES.reset();renderPanel();return}if(!curPg().steps.length){toast('Add story steps first: tap a character 先點角色,加動作或說話');return}
  ed.preview=null;ed.playing=true;ED_sel(null);ES.play();renderPanel()};
$('eRead').onclick=()=>{saveNow();openRead(0,'edit')};
$('ePg').onclick=()=>{const n=book.pages.length,b=sheet(`📄 Page ${ed.pi+1} of ${n} 第 ${ed.pi+1} 頁`);b.innerHTML=`<div class="opt3">
  <button id="pmA"><i>➕</i><span>New page after this<small>新增下一頁 (same characters)</small></span></button><button id="pmB"><i>📄</i><span>Blank new page<small>空白新的一頁</small></span></button>
  <button id="pmC"><i>📑</i><span>Copy this page<small>複製這一頁</small></span></button><button id="pmL"><i>⬅️</i><span>Move earlier<small>往前移</small></span></button>
  <button id="pmR"><i>➡️</i><span>Move later<small>往後移</small></span></button><button id="pmD"><i>🗑️</i><span>Delete page<small>刪除這一頁</small></span></button>
  <button id="pmT"><i>🏷️</i><span>Book name<small>${esc(book.title)}</small></span></button><button id="pmU"><i>✍️</i><span>Author 作者<small>${AUTHORS[book.author]?AUTHORS[book.author][0]:'—'}</small></span></button></div>`;
  $('pmA').onclick=()=>{closeSheet();if(book.pages.length>=60)return toast('60 pages max');addPage(ed.pi+1,true)};$('pmB').onclick=()=>{closeSheet();addPage(ed.pi+1,false)};
  $('pmC').onclick=()=>{closeSheet();const c=JSON.parse(JSON.stringify(curPg()));c.id=uid();c.actors.forEach(a=>{const o=a.id;a.id=uid();c.steps.forEach(s=>{if(s.who===o)s.who=a.id})});c.steps.forEach(s=>s.id=uid());book.pages.splice(ed.pi+1,0,c);touch();goPage(ed.pi+1);toast('📑 Copied! 複製好了')};
  $('pmL').onclick=()=>{if(ed.pi===0)return;const p=book.pages.splice(ed.pi,1)[0];book.pages.splice(ed.pi-1,0,p);touch();closeSheet();goPage(ed.pi-1)};
  $('pmR').onclick=()=>{if(ed.pi>=n-1)return;const p=book.pages.splice(ed.pi,1)[0];book.pages.splice(ed.pi+1,0,p);touch();closeSheet();goPage(ed.pi+1)};
  $('pmD').onclick=()=>{if(n===1)return toast('A book needs at least one page 至少要一頁');confirmBox(`Delete page ${ed.pi+1}? 刪除第 ${ed.pi+1} 頁?`,'🗑️ Delete 刪除',()=>{book.pages.splice(ed.pi,1);pruneMedia(book);touch();goPage(Math.min(ed.pi,book.pages.length-1))})};
  $('pmT').onclick=()=>$('eTitle').onclick();
  $('pmU').onclick=()=>{const bb=sheet('Author 作者');bb.innerHTML=`<div class="bigrow">${Object.entries(AUTHORS).map(([k,a])=>`<button class="btn" data-au="${k}" style="background:${a[2]};color:#fff;min-height:70px;font-size:20px;min-width:110px">${a[0]}<br>${a[1]}</button>`).join('')}</div>`;
    bb.querySelectorAll('[data-au]').forEach(x=>x.onclick=()=>{book.author=x.dataset.au;touch();closeSheet();toast('✍️ '+AUTHORS[book.author][0])})}};
function ED_sel(id){ed.sel=id;if(ES)ES.sel=id}
const actorOf=id=>curPg().actors.find(a=>a.id===id);
const thumbOf=a=>!a?'📢':a.img?`<img src="${book.media[a.img]||''}" alt="">`:`<span class="em">${a.e}</span>`;
const chipWho=a=>!a?'🔊':a.img?`<img src="${book.media[a.img]||''}" style="width:26px;height:26px;object-fit:contain">`:a.e;
function stepLabel(s){if(s.k==='say'||s.k==='shout'||s.k==='think'){const ic={say:'💬',shout:'📢',think:'💭'}[s.k];return ic+(s.rec?'🎤':'')+' '+esc(s.t||'')}
  if(s.k==='sound')return s.rec?'🎤 sound 聲音':(SNDMAP[s.snd]?SNDMAP[s.snd][1]+' '+SNDMAP[s.snd][2]:'🔊');const A=ACTMAP[s.k];return A?A[1]+' '+A[2]:s.k}
function renderPanel(){const pg=curPg(),P=$('ePanel'),n=pageItems(pg);if(!pg)return;
  const cnt=`<span class="cnt${n>=MAXI?' full':''}">${n}/${MAXI} items 項</span>`;
  if(ed.playing){P.innerHTML=`<div class="stepsH">▶️ Playing page ${ed.pi+1}… 播放中 <span style="flex:1"></span>${cnt}</div><div class="bigrow"><button class="btn red" id="pStop" style="min-height:60px">⏹ Stop 停</button></div><div class="hint">Watch your page come alive! 看你的故事動起來!</div>`;$('pStop').onclick=()=>$('ePlay').onclick();return}
  const a=ed.sel&&actorOf(ed.sel);if(ed.sel&&!a)ED_sel(null);
  let h='';
  if(a){const I=IDLE.find(x=>x[0]===(a.m||'stay'))||IDLE[0];
    h+=`<div class="who">${thumbOf(a)}<button class="nm" id="pName">${a.name?esc(a.name):'🏷️ Name 取名字'}</button><button class="btn" id="pDone" title="Done">✕</button></div>
    <div class="tools"><button class="tb" id="pSay"><i>💬</i>Say 說話</button><button class="tb" id="pAct"><i>🎬</i>Action 動作</button><button class="tb" id="pSnd"><i>🔊</i>Sound 聲音</button></div>
    <div class="mini"><button class="btn" id="pIdle">${I[1]} ${I[2]}</button><button class="btn" id="pSm">➖</button><button class="btn" id="pBg">➕</button><button class="btn" id="pFl">↔️</button>${a.img?'<button class="btn" id="pRe">✏️</button>':''}<button class="btn" id="pCp">📑</button><button class="btn" id="pDel">🗑️</button></div>`}
  else h+=`<div class="tools"><button class="tb" id="pDraw"><i>🎨</i>Draw a character 畫角色</button><button class="tb" id="pStk"><i>😀</i>Pick a character 選角色</button><button class="tb" id="pBgd"><i>🏞️</i>Background 背景</button>
    <button class="tb" id="pFx"><i>${FXI[pg.fx]||'✨'}</i>Effects 特效</button><button class="tb" id="pSnd2"><i>🔊</i>Sound 音效</button><button class="tb" id="pWait"><i>⏱️</i>Pause 停一下</button></div>
    <div class="hint">${pg.actors.length?'👆 Tap a character to make it move, talk or make sounds. 點角色,讓它動、說話、發出聲音':'👆 Add a character first. 先加一個角色'}</div>`;
  h+=`<div class="stepsH">📜 Story steps 故事步驟 <span style="flex:1"></span>${cnt}</div><div class="steps" id="pSteps"></div><div class="pager" id="pStepsPg" style="padding:0"></div>`;
  P.innerHTML=h;drawSteps();
  const on=(id,f)=>{const e=$(id);if(e)e.onclick=f};const need=f=>()=>{if(!canAdd(pg))return fullMsg();f()};
  on('pDraw',need(()=>openDraw('Draw a character 畫角色',null,img=>{if(!img)return;const mid=uid();book.media[mid]=img;addActor({img:mid,s:.42})},true)));
  on('pStk',need(pickChar));on('pBgd',pickBg);on('pFx',pickFx);on('pSnd2',need(()=>soundSheet(null)));on('pWait',need(()=>addStep({who:null,k:'wait'})));
  if(a){on('pDone',()=>{ED_sel(null);renderPanel()});on('pName',()=>askText('Name 名字',a.name,'Sparky 小火花',v=>{a.name=v.slice(0,20);touch();renderPanel()}));
    on('pSay',need(()=>saySheet(a)));on('pAct',need(()=>actSheet(a)));on('pSnd',need(()=>soundSheet(a)));
    on('pIdle',()=>{const i=IDLE.findIndex(x=>x[0]===(a.m||'stay'));a.m=IDLE[(i+1)%IDLE.length][0];delete a.air;touch();delete ES.st[a.id];renderPanel()});
    on('pSm',()=>{a.s=clamp(a.s/1.2,.08,.95);touch()});on('pBg',()=>{a.s=clamp(a.s*1.2,.08,.95);touch()});on('pFl',()=>{a.face=-(a.face||1);touch();const s=ES.st[a.id];if(s)s.face=a.face});
    on('pRe',()=>openDraw('Fix your drawing 修改角色',book.media[a.img],img=>{if(!img)return;const mid=uid();book.media[mid]=img;a.img=mid;pruneMedia(book);touch();renderPanel()},true));
    on('pCp',need(()=>{const c={...a,id:uid(),x:clamp(a.x+.12,.05,.95)};pg.actors.push(c);touch();ED_sel(c.id);renderPanel()}));
    on('pDel',()=>confirmBox('Remove this character and its steps? 刪掉這個角色和它的步驟?','🗑️ Remove 刪掉',()=>{pg.actors=pg.actors.filter(x=>x!==a);pg.steps=pg.steps.filter(s=>s.who!==a.id);pruneMedia(book);touch();ED_sel(null);renderPanel()}))}}
let stepsPg=0;
function drawSteps(){const pg=curPg(),el=$('pSteps'),pgEl=$('pStepsPg');if(!el)return;const all=pg.steps;
  if(!all.length){el.innerHTML=`<div class="empty">No steps yet. Each action, word or sound you add plays in order. 還沒有步驟,加進來的動作、話和聲音會照順序播放。</div>`;pgEl.innerHTML='';return}
  const mk=(s,i)=>{const a=s.who&&actorOf(s.who);return `<button class="chip${ed.sel&&s.who===ed.sel?' mine':''}" data-i="${i}"><b>${i+1}</b>${chipWho(a)}<span>${stepLabel(s)}</span></button>`};
  // fit as many chips as the box holds; page the rest
  let per=all.length;pgEl.innerHTML='';
  const fill=from=>{el.innerHTML=all.slice(from,from+per).map((s,k)=>mk(s,from+k)).join('')};
  fill(0);if(el.scrollHeight>el.clientHeight){pgEl.innerHTML='<button class="btn" id="spP">◀</button><span id="spL"></span><button class="btn" id="spN">▶</button>';
    while(per>1){fill(0);if(el.scrollHeight<=el.clientHeight)break;per--}
    const pages=Math.ceil(all.length/per);stepsPg=Math.min(stepsPg,pages-1);fill(stepsPg*per);$('spL').textContent=`${stepsPg+1} / ${pages}`;
    $('spP').onclick=()=>{stepsPg=(stepsPg-1+pages)%pages;drawSteps()};$('spN').onclick=()=>{stepsPg=(stepsPg+1)%pages;drawSteps()}}
  el.querySelectorAll('[data-i]').forEach(c=>c.onclick=()=>stepMenu(+c.dataset.i))}
function stepMenu(i){const pg=curPg(),s=pg.steps[i],a=s.who&&actorOf(s.who);const b=sheet(`Step ${i+1} 第 ${i+1} 步: ${stepLabel(s).replace(/<[^>]+>/g,'')}`);
  b.innerHTML=`<div class="opt3"><button id="smP"><i>▶️</i><span>Try it 試試看</span></button>${(s.k==='say'||s.k==='shout'||s.k==='think')?'<button id="smE"><i>✏️</i><span>Change words 改說的話</span></button>':''}
   <button id="smU"><i>⬆️</i><span>Earlier 往前</span></button><button id="smD"><i>⬇️</i><span>Later 往後</span></button><button id="smX"><i>🗑️</i><span>Delete 刪除</span></button></div>`;
  $('smP').onclick=()=>{closeSheet();previewStep(s)};if($('smE'))$('smE').onclick=()=>saySheet(a,s);
  $('smU').onclick=()=>{if(i>0){pg.steps.splice(i-1,0,pg.steps.splice(i,1)[0]);touch()}closeSheet();renderPanel()};
  $('smD').onclick=()=>{if(i<pg.steps.length-1){pg.steps.splice(i+1,0,pg.steps.splice(i,1)[0]);touch()}closeSheet();renderPanel()};
  $('smX').onclick=()=>{pg.steps.splice(i,1);pruneMedia(book);touch();closeSheet();renderPanel()}}
function previewStep(s){if(!ES)return;ES.reset();ed.preview={...curPg(),steps:[s]};ES.play()}
function addActor(o){const pg=curPg(),n=pg.actors.length;const a={id:uid(),x:clamp(.3+((n*.17)%.5),.08,.92),y:.86,s:.34,m:'stay',name:'',...o};pg.actors.push(a);touch();ED_sel(a.id);renderPanel();
  toast('Drag it where you want. Then tap Say, Action or Sound! 拖到想要的位置,再加說話、動作或聲音')}
function addStep(o){const pg=curPg();if(!canAdd(pg))return fullMsg();const s={id:uid(),...o};pg.steps.push(s);touch();stepsPg=99;renderPanel();previewStep(s)}

/* ---------- pickers ---------- */
function pickChar(){const b=sheet('😀 Pick a character 選一個角色',true);pagedGrid(b,CHAR_EMO,e=>cellBtn(`<i style="font-size:34px">${e}</i>`,()=>{closeSheet();addActor({e,s:e.match(/🏰|🏠|🌳/)?.5:.3})}),{min:56})}
const BGTH={};function bgThumb(k){if(BGTH[k])return BGTH[k];const c=document.createElement('canvas');c.width=200;c.height=150;c.getContext('2d').drawImage(bgCanvas(k),0,0,200,150);return BGTH[k]=c.toDataURL('image/jpeg',.7)}
function pickBg(){const pg=curPg(),b=sheet('🏞️ Background 背景',true);const items=[['__draw','🎨','Draw my own','自己畫'],...BGS];
  pagedGrid(b,items,it=>it[0]==='__draw'?cellBtn(`<i>🎨</i>Draw my own<br>自己畫`,()=>{closeSheet();const cur=pg.bg.startsWith('img:')?book.media[pg.bg.slice(4)]:null;
      openDraw('Draw a background 畫背景',cur,img=>{if(!img)return;const mid=uid();book.media[mid]=img;pg.bg='img:'+mid;pruneMedia(book);touch();mountEdit()},false,true)}):
    cellBtn(`<img src="${bgThumb(it[0])}" alt="">${it[1]} ${it[2]}`,()=>{pg.bg=it[0];pruneMedia(book);touch();closeSheet();mountEdit()},pg.bg===it[0]?'sel':''),{min:84,ratio:1.15})}
function pickFx(){const pg=curPg(),b=sheet('✨ Effects 特效 (weather & magic)',true);pagedGrid(b,Object.keys(FXN),k=>cellBtn(`<i>${FXI[k]}</i>${FXN[k]}`,()=>{pg.fx=k;touch();closeSheet();renderPanel()},pg.fx===k?'sel':''),{min:70})}
function actSheet(a){const b=sheet(`🎬 What does ${a.name||'it'} do? 要做什麼動作?`,true);
  pagedGrid(b,ACTS,it=>cellBtn(`<i>${it[1]}</i>${it[2]}<br>${it[3]}`,()=>{closeSheet();
    if(it[0]==='goto'){ES.pick=(x,y)=>addStep({who:a.id,k:'goto',x,y});toast('👆 Tap where it should go 點它要去的地方');return}
    addStep({who:a.id,k:it[0]})}),{min:62})}
function soundSheet(a){const b=sheet(a?`🔊 What sound does ${a.name||'it'} make? 要發出什麼聲音?`:'🔊 Sound effect 音效',true);
  const top=document.createElement('div');top.className='bigrow';top.innerHTML=`<button class="rec" id="sRec">🎤 Record a sound 自己錄</button>`;b.appendChild(top);
  const g=document.createElement('div');b.appendChild(g);
  pagedGrid(g,SOUNDS,s=>cellBtn(`<i>${s[1]}</i>${s[2]}<br>${s[3]}`,()=>{SFX(s[0]);closeSheet();addStep({who:a?a.id:null,k:'sound',snd:s[0]})}),{min:62});
  $('sRec').onclick=()=>recSheet(a?`🎤 ${a.name||'Character'}'s sound`:'🎤 Record a sound 錄聲音',(rec)=>addStep({who:a?a.id:null,k:'sound',rec}))}
function recSheet(title,cb){const b=sheet(title);if(!recSupported()){b.innerHTML='<p>This device can’t record here. 這台裝置不能錄音。</p>';return}
  b.innerHTML=`<div class="bigrow"><button class="rec" id="rcGo">🎤 Tap to record 點一下開始錄</button></div><div class="hint" id="rcMsg" style="text-align:center">Up to 10 seconds 最多 10 秒</div><div class="bigrow" id="rcAfter" style="display:none"><button class="btn" id="rcPlay">▶️ Listen 聽聽看</button><button class="btn" id="rcAgain">🔁 Again 重錄</button><button class="btn go" id="rcUse">✓ Use it 用這個</button></div>`;
  let clip=null;const go=$('rcGo');
  go.onclick=()=>{if(REC.mr){recStop();return}clip=null;$('rcAfter').style.display='none';
    recStart(s=>{$('rcMsg').textContent=`● ${s.toFixed(1)} s — tap to stop 點一下停`},(data,secs)=>{go.classList.remove('on');go.textContent='🎤 Tap to record 點一下開始錄';if(secs<.4){$('rcMsg').textContent='Too short — try again 太短了';return}
      clip=data;$('rcMsg').textContent=`✅ ${secs.toFixed(1)} s`;$('rcAfter').style.display='flex'}).then(()=>{go.classList.add('on');go.textContent='⏹ Stop 停'}).catch(()=>{toast('🎤 Please allow the microphone 請允許使用麥克風')})};
  $('rcAgain').onclick=()=>go.onclick();
  $('rcPlay').onclick=()=>{if(!clip)return;const mid='tmp';const keep=book.media[mid];book.media[mid]=clip;delete ABUF[mid];playClip(mid,()=>{if(keep)book.media[mid]=keep;else delete book.media[mid]})};
  $('rcUse').onclick=()=>{if(!clip)return;const mid=uid();book.media[mid]=clip;closeSheet();cb(mid)}}
function saySheet(a,edit){if(!a&&!edit)return;const b=sheet(`💬 What does ${a&&a.name||'it'} say? 要說什麼?`);let kind=edit?edit.k:'say',pitch=edit?edit.pitch||1.15:1.15,rec=edit?edit.rec:null;
  b.innerHTML=`<input class="field" id="syT" maxlength="120" placeholder="Type the words 打字 (or record) …" value="${esc(edit?edit.t:'')}">
   <div class="seg" id="syK"><button class="btn" data-k="say">💬 Say 說</button><button class="btn" data-k="shout">📢 Shout 大喊</button><button class="btn" data-k="think">💭 Think 想</button></div>
   <div class="seg" id="syP"><span class="hint" style="align-self:center">🗣 Voice 聲音:</span><button class="btn" data-p="0.8">🐻 Low 低</button><button class="btn" data-p="1.15">🙂 Normal 普通</button><button class="btn" data-p="1.6">🐭 High 高</button><button class="btn" id="syHear">▶️</button></div>
   <div class="bigrow"><button class="rec" id="syRec" style="font-size:17px;min-height:52px">${rec?'🎤 ✅ Recorded — record again 重錄':'🎤 Record my voice 錄我的聲音'}</button>${rec?'<button class="btn" id="syRx">🗑️🎤</button>':''}<button class="btn go" id="syOk" style="min-height:52px">✓ Add 加進去</button></div>
   <div class="hint">Type words to have them read aloud, or record your own voice (words show in the bubble). 打字會念出來,或錄自己的聲音。</div>`;
  const segs=()=>{b.querySelectorAll('[data-k]').forEach(x=>x.classList.toggle('sel',x.dataset.k===kind));b.querySelectorAll('[data-p]').forEach(x=>x.classList.toggle('sel',+x.dataset.p===pitch))};segs();
  b.querySelectorAll('[data-k]').forEach(x=>x.onclick=()=>{kind=x.dataset.k;segs()});b.querySelectorAll('[data-p]').forEach(x=>x.onclick=()=>{pitch=+x.dataset.p;segs();const t=$('syT').value.trim();if(t)SAY(t,{pitch})});
  $('syHear').onclick=()=>{const t=$('syT').value.trim();if(t)SAY(t,{pitch});else toast('Type some words first 先打字')};
  const keep=()=>({t:$('syT').value.trim(),kind,pitch});
  $('syRec').onclick=()=>{const k=keep();recSheet('🎤 Say it! 說說看',mid=>{rec=mid;const st={who:a?a.id:edit.who,k:k.kind,t:k.t,pitch:k.pitch,rec};if(edit){Object.assign(edit,st);touch();renderPanel();previewStep(edit)}else addStep(st)})};
  if($('syRx'))$('syRx').onclick=()=>{rec=null;if(edit){delete edit.rec;pruneMedia(book);touch()}saySheet(a,edit)};
  $('syOk').onclick=()=>{const k=keep();if(!k.t&&!rec){toast('Type words or record your voice 打字或錄音');return}const st={k:k.kind,t:k.t,pitch:k.pitch};if(rec)st.rec=rec;
    closeSheet();if(edit){delete edit.rec;Object.assign(edit,st);touch();renderPanel();previewStep(edit)}else addStep({who:a.id,...st})};
  setTimeout(()=>{try{if(!edit)$('syT').focus()}catch(e){}},80)}

/* ---------- reader ---------- */
let RS=null,ri=0,rFrom='lib';
function openRead(i,from){rFrom=from||rFrom;ri=i;show('read');$('rTitle').textContent='📖 '+book.title;$('rEnd').style.display='none';mountRead()}
function mountRead(){$('rEnd').style.display='none';$('rPg').textContent=`${ri+1} / ${book.pages.length}`;$('rNext').classList.remove('pulse');$('rPrev').style.opacity=ri?1:.35;
  RS=mountStage($('rStage'),()=>book.pages[ri],{});RS.onDone=()=>{if(ri<book.pages.length-1)$('rNext').classList.add('pulse');else setTimeout(theEnd,900)};
  setTimeout(()=>{if(RS===stage)RS.play()},700)}
function theEnd(){if(!$('read').classList.contains('on'))return;const A=AUTHORS[book.author],e=$('rEnd');e.innerHTML=`<h2>The End 完</h2><div style="font-size:20px;font-weight:800">${esc(book.title)}${A?' · ✍️ '+A[0]+' '+A[1]:''}</div>
  <div class="bigrow"><button class="btn" id="reAgain">🔁 Read again 再看一次</button>${window.BOOK_EMBED?'':'<button class="btn go" id="reShare">📤 Save & share 存起來</button><button class="btn" id="reLib">📚 Books 書架</button>'}</div>`;e.style.display='flex';
  SFX('tada');$('reAgain').onclick=()=>{ri=0;mountRead()};if($('reShare'))$('reShare').onclick=shareMenu;if($('reLib'))$('reLib').onclick=openLib}
$('rBack').onclick=()=>{if(window.BOOK_EMBED){ri=0;mountRead();return}if(rFrom==='edit')openEdit(Math.min(ri,book.pages.length-1));else openLib()};
$('rPrev').onclick=()=>{if(ri>0){ri--;mountRead()}};$('rNext').onclick=()=>{if(ri<book.pages.length-1){ri++;mountRead()}else theEnd()};
$('rAgain').onclick=()=>mountRead();
