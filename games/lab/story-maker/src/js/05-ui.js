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
{const ORDER=['jump','right','left','dance','wave','spin','runr','runl','flip','happy','sad','laugh','angry','wow','sleep','hearts','stars','notes','hop','bounce3','up','down','grow','shrink','hide','show','turn','shake','bow','fall','zigzag','circle','back','front','goto','home','wait'];
  ACTS.sort((a,b)=>ORDER.indexOf(a[0])-ORDER.indexOf(b[0]))}
const ACTMAP=Object.fromEntries(ACTS.map(a=>[a[0],a]));
{const ORDER=['boing','pop','clap','ding','drum','roar','splash','boom','whoosh','magic','tada','knock','steps','snore','beep','zap'];SOUNDS.sort((a,b)=>ORDER.indexOf(a[0])-ORDER.indexOf(b[0]))}
const CHARN={'🐉':'Dragon 龍','🦖':'T. rex 暴龍','🦕':'Long-neck dinosaur 長頸龍','🐱':'Cat 貓','🐶':'Dog 狗','🐰':'Bunny 兔子','🐻':'Bear 熊','🐼':'Panda 熊貓','🦊':'Fox 狐狸','🦁':'Lion 獅子','🐯':'Tiger 老虎','🐸':'Frog 青蛙','🐵':'Monkey 猴子','🐧':'Penguin 企鵝','🦉':'Owl 貓頭鷹','🐢':'Turtle 烏龜','🐙':'Octopus 章魚','🦄':'Unicorn 獨角獸','🐝':'Bee 蜜蜂','🦋':'Butterfly 蝴蝶','🐟':'Fish 魚','🐳':'Whale 鯨魚','🐴':'Horse 馬','🐷':'Pig 豬','🐮':'Cow 牛','🐔':'Chicken 雞','🦈':'Shark 鯊魚','🐊':'Crocodile 鱷魚','🤖':'Robot 機器人','👻':'Ghost 鬼','👽':'Alien 外星人','🧙':'Wizard 巫師','🧚':'Fairy 仙子','🧜':'Mermaid 美人魚','🦸':'Superhero 超級英雄','🧛':'Vampire 吸血鬼','👸':'Princess 公主','🤴':'Prince 王子','👦':'Boy 男孩','👧':'Girl 女孩','👶':'Baby 寶寶','👵':'Grandma 奶奶','👴':'Grandpa 爺爺','🧑‍🚀':'Astronaut 太空人','🚗':'Car 汽車','🚀':'Rocket 火箭','🚂':'Train 火車','✈️':'Airplane 飛機','⛵':'Boat 帆船','🚁':'Helicopter 直升機','🏰':'Castle 城堡','🏠':'House 房子','🌳':'Tree 樹','🌸':'Flower 花','🍄':'Mushroom 蘑菇','⭐':'Star 星星','🌙':'Moon 月亮','☀️':'Sun 太陽','☁️':'Cloud 雲','🌈':'Rainbow 彩虹','🎈':'Balloon 氣球','🎁':'Present 禮物','⚽':'Ball 球','🍎':'Apple 蘋果','🍰':'Cake 蛋糕','💎':'Gem 寶石','👑':'Crown 皇冠','🗝️':'Key 鑰匙','📦':'Box 箱子','🪄':'Magic wand 魔杖'};
const SNDMAP=Object.fromEntries(SOUNDS.map(s=>[s[0],s]));
const IDLE=[['stay','🧍','Stay still','站著'],['bounce','🦘','Bounce','跳跳'],['wander','🚶','Walk around','走來走去'],['fly','🎈','Fly around','飛來飛去']];
const FXN={none:'None 無',sparkle:'Sparkles 閃亮',stars:'Night stars 星空',rain:'Rain 下雨',storm:'Storm 暴風雨',snow:'Snow 下雪',bubbles:'Bubbles 泡泡',hearts:'Hearts 愛心',confetti:'Confetti 彩帶',candy:'Candy rain 糖果雨',shake:'Earthquake 地震'};
const FXI={none:'🚫',sparkle:'✨',stars:'🌟',rain:'🌧️',storm:'⛈️',snow:'❄️',bubbles:'🫧',hearts:'💖',confetti:'🎉',candy:'🍬',shake:'💥'};
const canAdd=pg=>pageItems(pg)<LIM().items;
const canAudio=pg=>!LIM().audio||pageAudio(pg)<LIM().audio-1;
// v3.11: a full page shows a big "New page" choice instead of a toast that's easy to miss
function pageFull(why){const L=LIM(),n=ed.pi+1,b=sheet(`📄 Page ${n} is full! 第 ${n} 頁滿了`);
  const msg={items:`${L.items} things is the most for one page. 一頁最多 ${L.items} 樣東西。`,moves:`${L.moves} moves is the most for one page. 一頁最多 ${L.moves} 個步驟。`,audio:`This page has lots of talking already. 這一頁已經講很多話了。`}[why]||'';
  b.innerHTML=`<div class="hint" style="font-size:19px;text-align:center;padding:6px 4px">${msg}<br>Great page! Put the next part of your story on a new page. 很棒!下一段故事放到新的一頁吧!</div>
   <div class="bigrow"><button class="btn go" id="pfNew" style="min-height:64px;font-size:19px">➕ New page ▶ 新的一頁<br><small>same characters 角色一起來</small></button><button class="btn" id="pfEmpty" style="min-height:64px">📄 Empty page 空白頁</button></div>
   <div class="bigrow"><button class="btn" id="pfStay">Stay here 留在這頁</button></div>`;
  $('pfNew').onclick=()=>{closeSheet();addPage(ed.pi+1,true)};$('pfEmpty').onclick=()=>{closeSheet();addPage(ed.pi+1,false)};$('pfStay').onclick=closeSheet;
  try{SAY('Page full! Let\'s make a new page.')}catch(e){}}
const fullMsg=()=>pageFull('items');
const canStep=pg=>canAdd(pg)&&pg.steps.length<LIM().moves;
const stepsMsg=()=>pageFull(canAdd(curPg())?'moves':'items');

/* ---------- pop-up card ---------- */
function sheet(title,tall){$('shT').textContent=title;const b=$('shB');b.innerHTML='';$('sheet').querySelector('.card').style.height=tall?'min(100%,640px)':'';$('sheet').classList.add('on');sheetGuard=null;$('shX').onclick=userClose;return b}
// v3.14: a sheet can ask before the kid closes it (× or tapping outside), e.g. an unused custom color
let sheetGuard=null;function userClose(){if(sheetGuard&&sheetGuard()===false)return;closeSheet()}
function closeSheet(){$('sheet').classList.remove('on');if(REC.mr)recStop()}
$('sheet').addEventListener('pointerdown',e=>{if(e.target.id==='sheet')userClose()});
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
function cellBtn(html,onclick,cls='',label,pressed){const b=document.createElement('button');b.type='button';b.className='cell '+cls;b.innerHTML=html;b.onclick=onclick;if(label)b.setAttribute('aria-label',label);if(pressed!=null)b.setAttribute('aria-pressed',pressed?'true':'false');return b}
function askText(title,val,ph,cb){const b=sheet(title);b.innerHTML=`<input class="field" id="atIn" maxlength="60" placeholder="${esc(ph||'')}" value="${esc(val||'')}"><div class="bigrow"><button class="btn go" id="atOk">✓ OK 好</button></div>`;
  const i=$('atIn');setTimeout(()=>{try{i.focus();i.select()}catch(e){}},60);const ok=()=>{closeSheet();cb(i.value.trim())};$('atOk').onclick=ok;i.onkeydown=e=>{if(e.key==='Enter')ok()}}
function confirmBox(title,yes,cb){const b=sheet(title);b.innerHTML=`<div class="bigrow"><button class="btn" id="cbNo">No 不要</button><button class="btn red" id="cbYes">${yes}</button></div>`;$('cbNo').onclick=closeSheet;$('cbYes').onclick=()=>{closeSheet();cb()}}

/* ---------- still pictures of a page (covers, picture export) ---------- */
const loadImg=src=>new Promise(r=>{const im=new Image();im.onload=()=>r(im);im.onerror=()=>r(null);im.src=src});
async function pageStill(pg,bk,w,withWords){const c=document.createElement('canvas');c.width=w;c.height=Math.round(w*.75);const g=c.getContext('2d'),k=w/W;g.scale(k,k);const M=bk.media||{};{
  if(pg.bg.startsWith('img:')){const im=await loadImg(bk.media[pg.bg.slice(4)]||'');g.fillStyle='#fff';g.fillRect(0,0,W,H);if(im)g.drawImage(im,0,0,W,H)}else g.drawImage(bgCanvas(pg.bg,M),0,0);
  const sps=pg.actors.map(a=>spriteOf(a,M));for(let t=0;t<40&&!sps.every(s=>s.ready);t++)await new Promise(r=>setTimeout(r,50));
  [...pg.actors].sort((p,q)=>p.y-q.y).forEach(a=>{const sp=spriteOf(a,M);if(!sp.ready)return;const hh=a.s*H,ww=hh*sp.c.width/sp.c.height,lift=a.m==='fly'?90:0;
    g.save();g.translate(a.x*W,a.y*H-lift);g.scale(a.txt!=null?1:(a.face||1)*(a.e&&!a.img?-1:1),1);g.drawImage(sp.c,-ww/2,-hh,ww,hh);g.restore()});
  if(withWords){const lines=pg.steps.filter(s=>s.t&&(s.k==='say'||s.k==='shout'||s.k==='think')).map(s=>{const a=pg.actors.find(x=>x.id===s.who);return (a&&a.name?a.name+': ':'')+s.t});
    if(lines.length){g.font='600 22px -apple-system,system-ui,"PingFang TC",sans-serif';g.textAlign='left';const ls=lines.slice(0,5),bh=ls.length*30+16;g.fillStyle='rgba(255,255,255,.88)';g.fillRect(0,H-bh,W,bh);g.fillStyle='#2b2118';ls.forEach((l,i)=>g.fillText(l.length>60?l.slice(0,58)+'…':l,16,H-bh+30+i*30))}}
  }return c}

/* ---------- library ---------- */
let shelfPage=0,books=[];
async function openLib(){if(!await ensureSaved())return;book=null;dirty=false;show('lib');books=(await dbAll()).sort((a,b)=>b.updated-a.updated);drawShelf()}
/* v3.15: pick several books → make each movie and send it to Google Photos */
const SHTH={};// v3.17: shelf thumbnails cached as images (not re-drawn on every tap)
let pickMode=false;const picked=new Set();
function setPick(on){pickMode=on;picked.clear();$('lib').classList.toggle('picking',on);drawPickBar();drawShelf()}
function drawPickBar(){const pb=$('pickBar');if(!pickMode){pb.innerHTML='';return}const n=picked.size;
  pb.innerHTML=`<span class="pbT">☁️ Tap books to pick 點書來選 · ${n} picked 已選</span><button class="btn" id="pkAll">✓ All 全選</button><button class="btn" id="pkNo">✗ Cancel 取消</button><button class="btn go" id="pkGo"${n?'':' disabled'}>☁️ Upload ${n} 上傳</button>`;
  $('pkAll').onclick=()=>{books.forEach(b=>{if(AUTHORS[b.author])picked.add(b.id)});drawPickBar();drawShelf()};$('pkNo').onclick=()=>setPick(false);
  $('pkGo').onclick=()=>{const ids=books.filter(b=>picked.has(b.id)).map(b=>b.id);setPick(false);batchPhotos(ids)}}
$('libGP').onclick=async()=>{if(!window.KAPhotos)return toast('Google Photos is not available here 這裡不能用 Google 相簿');
  try{const st=await KAPhotos.state();if(!st.connected){toast('A parent needs to connect Google once 需要家長連結 Google一次',4000);try{KAPhotos.connect()}catch(e){}return}}catch(e){}
  if(pickMode)return setPick(false);if(!books.length)return toast('No books yet 還沒有書');setPick(true)};
function drawShelf(){const el=$('shelf'),W0=el.clientWidth-24,H0=el.clientHeight-24;const cw=Math.max(90,Math.min(240,W0/3,(H0-58)/.75)),cols=Math.max(1,Math.floor((W0+12)/(cw+12)));
  const ch=cw*.75+58,rows=Math.max(1,Math.floor((H0+12)/(ch+12))),per=cols*rows,items=pickMode?[...books]:[null,...books],pages=Math.max(1,Math.ceil(items.length/per));shelfPage=Math.min(shelfPage,pages-1);
  el.style.gridTemplateColumns=`repeat(${cols},1fr)`;el.style.gridAutoRows=ch+'px';el.innerHTML='';
  items.slice(shelfPage*per,(shelfPage+1)*per).forEach(bk=>{const b=document.createElement('button');
    if(!bk){b.className='book new';b.innerHTML='<span>➕</span>New book<br>做一本新書';b.onclick=newBook}
    else{b.className='book';const A=AUTHORS[bk.author];b.innerHTML=`<div class="cv"></div><b>${esc(bk.title)}</b><small>${A?'✍️ '+A[0]+' · ':''}${bk.pages.length} page${bk.pages.length>1?'s':''} 頁 · ${new Date(bk.updated).toLocaleDateString()}</small>`;
      b.onclick=()=>bookMenu(bk);
      if(bk.gp){const fresh=(bk.rev||0)<=bk.gp.rev;b.insertAdjacentHTML('beforeend',`<span class="gpb ${fresh?'ok':'old'}" title="${new Date(bk.gp.at).toLocaleString()}">${fresh?'☁️✓<i> Uploaded 已上傳</i>':'☁️✏️<i> Changed 改過了</i>'}</span>`)}
      if(pickMode){const ok=!!A;b.classList.toggle('picked',picked.has(bk.id));b.classList.toggle('noau',!ok);b.insertAdjacentHTML('beforeend',`<span class="pk">${ok?(picked.has(bk.id)?'✓':''):'✍️?'}</span>`);
        b.onclick=()=>{if(!ok)return toast('Pick who wrote this book first (Edit → ✍️ Author) 先選作者',4000);picked.has(bk.id)?picked.delete(bk.id):picked.add(bk.id);drawPickBar();drawShelf()}}
      {const key=bk.id+'|'+(bk.updated||0),put=u=>{const im=new Image();im.src=u;b.querySelector('.cv').appendChild(im)};if(SHTH[key])put(SHTH[key]);else pageStill(bk.pages[0],bk,320).then(c=>{const u=c.toDataURL('image/jpeg',.7);freeCanvas(c);SHTH[key]=u;put(u)})}}
    el.appendChild(b)});
  $('shelfPg').innerHTML=pages>1?`<button class="btn" id="shP">◀</button><span>${shelfPage+1} / ${pages}</span><button class="btn" id="shN">▶</button>`:'';
  if(pages>1){$('shP').onclick=()=>{shelfPage=(shelfPage-1+pages)%pages;drawShelf()};$('shN').onclick=()=>{shelfPage=(shelfPage+1)%pages;drawShelf()}}}
addEventListener('resize',()=>{if($('lib').classList.contains('on'))drawShelf()});
function bookMenu(bk){const b=sheet('📖 '+bk.title);b.innerHTML=`<div class="opt3">
  <button id="bmR"><i>📖</i><span>Read 看書<small>Play every page</small></span></button><button id="bmE"><i>✏️</i><span>Edit 編輯<small>Add pages, draw, talk</small></span></button>
  <button id="bmS"><i>📤</i><span>Save & share 存起來<small>Movie, pictures, book file</small></span></button><button id="bmD"><i>🗑️</i><span>Delete 刪除<small>Throw this book away</small></span></button></div>`;
  const load=async()=>{let f=null;try{f=await dbGet(bk.id)}catch(e){}book=f||bk;markLoaded(book);return book};
  $('bmR').onclick=async()=>{await load();openRead(0,'lib')};$('bmE').onclick=async()=>{await load();openEdit(0)};$('bmS').onclick=async()=>{await load();shareMenu()};
  $('bmD').onclick=()=>confirmBox(`Throw away “${bk.title}”? 確定要丟掉這本書嗎?`,'🗑️ Yes, delete 刪掉',async()=>{await dbDel(bk.id);toast('Deleted 已刪除');openLib()})}
function newBook(){const make=au=>{book={id:uid(),title:'My Book 我的書',author:au||'',created:Date.now(),updated:Date.now(),rev:0,pages:[newPage()],media:{}};touch();flushSave();openEdit(0);
    setTimeout(()=>toast('Start with a character: 🎨 draw one or 😀 pick one! 先畫一個角色吧!'),400)};
  const k=window.KA&&KA.kid;if(AUTHORS[k])return make(k);
  const b=sheet('Who is making this book? 誰在做這本書?');b.innerHTML=`<div class="bigrow">${Object.entries(AUTHORS).map(([k,a])=>`<button class="btn" data-au="${k}" style="background:${a[2]};color:#fff;min-height:80px;font-size:22px;min-width:120px">${a[0]}<br>${a[1]}</button>`).join('')}</div>`;
  b.querySelectorAll('[data-au]').forEach(x=>x.onclick=()=>{closeSheet();make(x.dataset.au)})}
$('voiceBtn').onclick=()=>{if(window.KAVoice)KAVoice.picker();else toast('Voice picker not available here')};
$('libOpen').onclick=()=>$('fileIn').click();
// v3.15: pick several book files at once; each is added in turn, then one summary
$('fileIn').onchange=async e=>{const files=[...e.target.files];e.target.value='';if(!files.length)return;let ok=0,bad=[],fail=0;const have=new Set((await dbAll()).map(x=>x.id));
  for(let i=0;i<files.length;i++){const f=files[i];if(files.length>1)toast(`📥 Adding ${i+1} of ${files.length}… 加入中`,60000);let bk=null;try{bk=readBookFile(await f.text())}catch(err){}
    if(!bk||!bk.pages){bad.push(f.name);continue}bk.media=bk.media||{};
    try{if(have.has(bk.id))bk.id=uid();have.add(bk.id);bk.updated=Date.now();bk.rev=(bk.rev||0)+1;await dbPut(bk);ok++}catch(err){fail++}}
  const msg=[ok?`📥 ${ok} book${ok>1?'s':''} added to your shelf! ${ok} 本書放進書架了`:'',bad.length?`⚠️ Not a Story Maker book 不是故事工坊的書: ${bad.join(', ')}`:'',fail?`⚠️ ${fail} could not be added — try again ${fail} 本沒加進去,再試一次`:''].filter(Boolean).join(' · ');
  toast(msg,bad.length||fail?6000:3000);if(ok)openLib()};
function readBookFile(t){t=t.trim();if(t[0]==='{'){const o=JSON.parse(t);return o.pages?o:null}const m=t.match(/window\.BOOK_EMBED=(\{[\s\S]*?\});<\/script>/);return m?JSON.parse(m[1]):null}

/* ---------- editor ---------- */
const ed={pi:0,sel:null,preview:null,playing:false};let ES=null;
const curPg=()=>book&&book.pages[ed.pi];
function openEdit(pi){ed.pi=clamp(pi,0,book.pages.length-1);ed.sel=null;ed.preview=null;ed.playing=false;show('edit');$('eTitle').textContent='✏️ '+book.title;mountEdit()}
const cueDone=()=>{try{return localStorage.getItem('sm.cueDone')==='1'}catch(e){return false}};
function mountEdit(){ed.playing=false;ed.preview=null;ES=mountStage($('eStage'),()=>ed.preview||curPg(),{cue:()=>{const pg=curPg();return !ed.playing&&!ed.sel&&!cueDone()&&pg&&pg.actors.length?pg.actors[pg.actors.length-1].id:null}});
  ES.director=true;ES.onSel=id=>{if(ed.playing)return;if(id){try{localStorage.setItem('sm.cueDone','1')}catch(e){}}ed.sel=id;renderPanel()};ES.onChange=()=>touch();ES.onDone=()=>setTimeout(()=>{if(!ES||ES.running)return;if(ed.preview){ed.preview=null;ES.reset()}if(ed.playing){ed.playing=false;ES.reset();renderPanel()}},900);// v2.8: hold the last pose a moment
  ES.sel=ed.sel;renderTop();renderPanel()}
function renderTop(){const n=book.pages.length;$('ePg').innerHTML=`📄 <span class="pw">Page </span>${ed.pi+1} / ${n}<br><small>第 ${ed.pi+1} 頁,共 ${n} 頁</small>`;$('ePrev').disabled=ed.pi===0;$('eNext').disabled=ed.pi>=n-1;setSaveUI(SV.state)}
function goPage(i){flushSave();ed.pi=i;ed.sel=null;mountEdit()}
$('ePrev').onclick=()=>{if(ed.pi>0)goPage(ed.pi-1)};
$('eNext').onclick=()=>{if(ed.pi<book.pages.length-1)goPage(ed.pi+1)};
$('eAdd').onclick=()=>{if(book.pages.length>=60)return toast('60 pages max 最多 60 頁');addPage(ed.pi+1,true)};
const bgName=k=>{const b=BGS.find(x=>x[0]===k);return b?b[1]+' '+b[2]:'your drawing 你畫的'};
const actorName=a=>a.txt!=null?'“'+(a.txt.length>14?a.txt.slice(0,14)+'…':a.txt)+'”':a.name||(a.e?CHARN[a.e]||a.e:'your drawing 你畫的角色');
function addPage(at,keepCast){const from=curPg();const np=newPage(keepCast?from:null);book.pages.splice(at,0,np);touch();goPage(at);
  const who=np.actors.map(actorName);
  if(keepCast)toast(`📄 Page ${at+1} added! Came along 帶過來了: ${who.length?who.slice(0,3).join(', ')+(who.length>3?' +'+(who.length-3):'')+' · ':''}🏞️ ${bgName(np.bg)}. Story steps start empty 故事步驟從空白開始`,5000);
  else toast(`📄 Blank page ${at+1} added! 新增空白頁`)}
$('eBack').onclick=()=>openLib();
$('eSave').onclick=async()=>{setSaveUI('saving');const ok=await flushSave();if(ok)toast('✅ Saved to My Books 已存到我的書');else saveFailBox()};
$('eShare').onclick=()=>shareMenu();
$('eTitle').onclick=()=>askText('Book name 書名',book.title,'My Book 我的書',v=>{if(v){book.title=v;touch();$('eTitle').textContent='✏️ '+v}});
$('ePlay').onclick=()=>{if(!ES)return;if(ed.playing){ed.playing=false;ES.reset();renderPanel();return}if(!curPg().steps.length){toast('Add story steps first: tap a character 先點角色,加動作或說話');return}
  ed.preview=null;ed.playing=true;ED_sel(null);ES.play();renderPanel()};
$('eRead').onclick=async()=>{await flushSave();openRead(0,'edit')};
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
const thumbOf=a=>!a?'📢':a.txt!=null?'<span class="em">🔤</span>':a.img?`<img src="${book.media[a.img]||''}" alt="">`:`<span class="em">${a.e}</span>`;
const chipWho=a=>!a?'🔊':a.txt!=null?'🔤':a.img?`<img src="${book.media[a.img]||''}" style="width:26px;height:26px;object-fit:contain">`:a.e;
function stepLabel(s){if(s.k==='say'||s.k==='shout'||s.k==='think'){const ic={say:'💬',shout:'📢',think:'💭'}[s.k];return ic+(s.rec?'🎤':'')+' '+esc(s.t||'')}
  if(s.k==='sound')return s.rec?'🎤 sound 聲音':(SNDMAP[s.snd]?SNDMAP[s.snd][1]+' '+SNDMAP[s.snd][2]:'🔊');const A=ACTMAP[s.k];return A?A[1]+' '+A[2]:s.k}
function renderPanel(){const pg=curPg(),P=$('ePanel'),n=pageItems(pg);if(!pg)return;
  const L=LIM(),ns=pg.steps.length,au=L.audio?Math.round(pageAudio(pg)):0,cnt=`<span class="cnt2${ns>=L.moves?' full':''}">moves ${ns}/${L.moves} 步驟</span><span class="cnt${n>=L.items?' full':''}">· items ${n}/${L.items} 項目</span>${L.audio?`<span class="cnt${au>=L.audio-1?' full':''}">· 🎤 ${au}/${L.audio}s</span>`:''}`;
  if(ed.playing){P.innerHTML=`<div class="stepsH">▶️ Playing page ${ed.pi+1}… 播放中 <span style="flex:1"></span>${cnt}</div><div class="bigrow"><button class="btn red" id="pStop" style="min-height:60px">⏹ Stop 停</button></div><div class="hint">Watch your page come alive! 看你的故事動起來!</div>`;$('pStop').onclick=()=>$('ePlay').onclick();return}
  const a=ed.sel&&actorOf(ed.sel);if(ed.sel&&!a)ED_sel(null);
  let h='';
  if(a&&a.txt!=null){h+=`<div class="who">${thumbOf(a)}<button class="nm" id="pTxt">✏️ ${esc(actorName(a))}</button><button class="btn done" id="pDone">✓ Done 完成</button></div><div class="hint" style="color:#e8590c">✓ Words selected 已選文字 — drag them anywhere, or add an action 拖到任何地方,或加動作</div>
    <div class="tools"><button class="tb" id="pTxt2"><i>✏️</i>Change words 改文字</button><button class="tb" id="pCol"><i style="color:${a.col||'#2b2118'}">🎨</i>Color 顏色</button><button class="tb" id="pAct"><i>🎬</i>Action 動作</button></div>
    <div class="mini"><button class="btn" id="pSm">➖</button><button class="btn" id="pBg">➕</button><button class="btn" id="pCp">📑</button><button class="btn" id="pDel">🗑️</button></div>`}
  else if(a){const I=IDLE.find(x=>x[0]===(a.m||'stay'))||IDLE[0];
    h+=`<div class="who">${thumbOf(a)}<button class="nm" id="pName">${a.name?esc(a.name):'🏷️ Name 取名字'}</button><button class="btn done" id="pDone">✓ Done 完成</button></div><div class="hint" style="color:#e8590c">✓ ${esc(actorName(a))} is selected 已選好 — add what it does: 加入它要做的事:</div>
    <div class="tools"><button class="tb" id="pSay"><i>💬</i>Say 說話</button><button class="tb" id="pAct"><i>🎬</i>Action 動作</button><button class="tb" id="pSnd"><i>🔊</i>Sound 聲音</button></div>
    <div class="mini"><button class="btn" id="pIdle">${I[1]} ${I[2]}</button><button class="btn" id="pSm">➖</button><button class="btn" id="pBg">➕</button><button class="btn" id="pFl">↔️</button>${a.img?'<button class="btn" id="pRe">✏️</button>':''}<button class="btn" id="pCp">📑</button><button class="btn" id="pDel">🗑️</button></div>`}
  else h+=`<div class="tools"><button class="tb" id="pDraw"><i>🎨</i>Draw a character 畫角色</button><button class="tb" id="pStk"><i>😀</i>Pick a character 選角色</button><button class="tb" id="pBgd"><i>🏞️</i>Background 背景</button>
    <button class="tb" id="pFx"><i>${FXI[pg.fx]||'✨'}</i>Effects 特效</button><button class="tb" id="pSnd2"><i>🔊</i>Sound 音效</button><button class="tb" id="pWait"><i>⏱️</i>Pause 停一下</button><button class="tb" id="pText"><i>🔤</i>Words 文字</button></div>
    <div class="hint"${pg.actors.length&&!cueDone()?' style="color:#e8590c;font-size:15px"':''}>${pg.actors.length?'👆 Tap a character to make it move, talk or make sounds. 點角色,讓它動、說話、發出聲音':'👆 Add a character first. 先加一個角色'}</div>`;
  const tg=ed.together&&ed.togPi===ed.pi;
  h+=`<div class="stepsH">📜 ${pg.steps.length?`<button class="tog${tg?' on':''}" id="pTog" aria-pressed="${tg}">🔗 ${tg?'Same time ON 同時':'Same time 同時'}</button>`:''}${pg.steps.length>1?'<span class="draghint" style="color:#e8590c;font-size:12px;font-weight:800">✋ Drag to reorder 拖曳換順序</span>':''}<span style="flex:1"></span>${cnt}</div><div class="steps" id="pSteps"></div><div class="pager" id="pStepsPg" style="padding:0"></div>`;
  P.innerHTML=h;drawSteps();
  const on=(id,f)=>{const e=$(id);if(e)e.onclick=f};const need=f=>()=>{if(!canAdd(pg))return fullMsg();f()};const needS=f=>()=>{if(!canStep(pg))return stepsMsg();f()};const needT=f=>()=>{if(!canStep(pg))return stepsMsg();if(!canAudio(pg))return pageFull('audio');f()};
  on('pDraw',need(()=>openDraw('Draw a character 畫角色',null,img=>{if(!img)return;const mid=uid();book.media[mid]=img;addActor({img:mid,s:.42})},true)));
  on('pText',need(()=>askText('🔤 Words on the page 頁面上的文字','','Once upon a time… 從前從前…',v=>{v=v.trim();if(!v)return;addActor({txt:v,col:'#2b2118',x:.5,y:.12+.1*Math.ceil(v.length/16),s:.1*Math.min(3,Math.ceil(v.length/16)),m:'stay'})})));
  if(a&&a.txt!=null){const ch=()=>askText('✏️ Change words 改文字',a.txt,'',v=>{v=v.trim();if(!v)return;a.txt=v;touch();renderPanel()});on('pTxt',ch);on('pTxt2',ch);
    on('pCol',()=>{const L=['#2b2118','#ffffff','#e03131','#f76707','#fcc419','#2f9e44','#1c7ed6','#7048e8','#e64980'];a.col=L[(L.indexOf(a.col||'#2b2118')+1)%L.length];touch();renderPanel()})}
  on('pTog',()=>{const on=!(ed.together&&ed.togPi===ed.pi);ed.together=on;ed.togPi=ed.pi;renderPanel();toast(on?'🔗 Next steps play at the SAME TIME as the step before 接下來的步驟會和上一步同時播放':'⏭ Next steps play one after another 接下來的步驟一個接一個播放',3500)});
  on('pStk',need(pickChar));on('pBgd',pickBg);on('pFx',pickFx);on('pSnd2',needT(()=>soundSheet(null)));on('pWait',needS(()=>addStep({who:null,k:'wait'})));
  if(a){on('pDone',()=>{ED_sel(null);renderPanel()});on('pName',()=>askText('Name 名字',a.name,'Sparky 小火花',v=>{a.name=v.slice(0,20);touch();renderPanel()}));
    on('pSay',needT(()=>saySheet(a)));on('pAct',needS(()=>actSheet(a)));on('pSnd',needT(()=>soundSheet(a)));
    on('pIdle',()=>{const i=IDLE.findIndex(x=>x[0]===(a.m||'stay'));a.m=IDLE[(i+1)%IDLE.length][0];delete a.air;touch();delete ES.st[a.id];renderPanel()});
    on('pSm',()=>{a.s=clamp(a.s/1.2,.08,.95);touch()});on('pBg',()=>{a.s=clamp(a.s*1.2,.08,.95);touch()});on('pFl',()=>{a.face=-(a.face||1);touch();const s=ES.st[a.id];if(s)s.face=a.face});
    on('pRe',()=>openDraw('Fix your drawing 修改角色',book.media[a.img],img=>{if(!img)return;const mid=uid();book.media[mid]=img;a.img=mid;pruneMedia(book);touch();renderPanel()},true));
    on('pCp',need(()=>{const c={...a,id:uid(),x:clamp(a.x+.12,.05,.95)};pg.actors.push(c);touch();ED_sel(c.id);renderPanel()}));
    on('pDel',()=>confirmBox('Remove this character and its steps? 刪掉這個角色和它的步驟?','🗑️ Remove 刪掉',()=>{pg.actors=pg.actors.filter(x=>x!==a);pg.steps=pg.steps.filter(s=>s.who!==a.id);pruneMedia(book);touch();ED_sel(null);renderPanel()}))}}
let stepsPg=0;
function drawSteps(){const pg=curPg(),el=$('pSteps'),pgEl=$('pStepsPg');if(!el)return;const all=pg.steps;
  if(!all.length){el.innerHTML=`<div class="empty">No steps yet. Each action, word or sound you add plays in order. 還沒有步驟,加進來的動作、話和聲音會照順序播放。</div>`;pgEl.innerHTML='';return}
  const mk=(s,i)=>{const a=s.who&&actorOf(s.who);const ln=s.with&&i>0;return `<button class="chip${ed.sel&&s.who===ed.sel?' mine':''}${s.id===lastAdded?' now':''}${ln?' linked':''}" data-i="${i}" aria-label="Step ${i+1}${ln?', together with step '+i:''}: ${esc(stepLabel(s).replace(/<[^>]+>/g,''))}">${ln?'<em aria-hidden="true">🔗</em>':''}<b>${i+1}</b>${chipWho(a)}<span>${stepLabel(s)}</span></button>`};
  // fit as many chips as the box holds; page the rest
  let per=all.length;pgEl.innerHTML='';
  const fill=from=>{el.innerHTML=all.slice(from,from+per).map((s,k)=>mk(s,from+k)).join('')};
  fill(0);if(el.scrollHeight>el.clientHeight){pgEl.innerHTML='<button class="btn" id="spP">◀</button><span id="spL"></span><button class="btn" id="spN">▶</button>';
    while(per>1){fill(0);if(el.scrollHeight<=el.clientHeight)break;per--}
    const pages=Math.ceil(all.length/per);stepsPg=Math.min(stepsPg,pages-1);fill(stepsPg*per);$('spL').textContent=`${stepsPg+1} / ${pages}`;
    $('spP').onclick=()=>{stepsPg=(stepsPg-1+pages)%pages;drawSteps()};$('spN').onclick=()=>{stepsPg=(stepsPg+1)%pages;drawSteps()}}
  el.querySelectorAll('[data-i]').forEach(dragChip)}
// drag a step chip onto another chip to change the order; a quick tap opens its menu
function dragChip(c){c.onclick=null;c.addEventListener('pointerdown',e=>{e.preventDefault();const from=+c.dataset.i,x0=e.clientX,y0=e.clientY;let ghost=null,over=null;try{c.setPointerCapture(e.pointerId)}catch(_){}
  const move=ev=>{if(!ghost&&Math.hypot(ev.clientX-x0,ev.clientY-y0)<10)return;
    if(!ghost){ghost=c.cloneNode(true);ghost.style.cssText='position:fixed;z-index:40;pointer-events:none;opacity:.9;transform:scale(1.1);box-shadow:0 6px 16px rgba(0,0,0,.3)';document.body.appendChild(ghost);c.style.opacity=.3}
    ghost.style.left=(ev.clientX-30)+'px';ghost.style.top=(ev.clientY-22)+'px';
    const t=document.elementFromPoint(ev.clientX,ev.clientY),ch=t&&t.closest&&t.closest('#pSteps .chip');if(over&&over!==ch)over.classList.remove('drop');over=ch&&ch!==c?ch:null;if(over)over.classList.add('drop')};
  const up=ev=>{c.removeEventListener('pointermove',move);c.removeEventListener('pointerup',up);c.removeEventListener('pointercancel',up);
    if(!ghost){if(ev.type==='pointerup')stepMenu(from);return}ghost.remove();c.style.opacity='';
    if(over){const to=+over.dataset.i,st=curPg().steps,s0=st.splice(from,1)[0];st.splice(to,0,s0);touch();lastAdded=s0.id;renderPanel();toast(`↔️ Moved to step ${to+1} 移到第 ${to+1} 步`)}};
  c.addEventListener('pointermove',move);c.addEventListener('pointerup',up);c.addEventListener('pointercancel',up)})}
function stepMenu(i){const pg=curPg(),s=pg.steps[i],a=s.who&&actorOf(s.who);const b=sheet(`Step ${i+1} 第 ${i+1} 步: ${stepLabel(s).replace(/<[^>]+>/g,'')}`);
  b.innerHTML=`<div class="opt3"><button id="smP"><i>▶️</i><span>Try it 試試看</span></button>${(s.k==='say'||s.k==='shout'||s.k==='think')?'<button id="smE"><i>✏️</i><span>Change words 改說的話</span></button>':''}
   ${i>0?`<button id="smW"><i>🔗</i><span>${s.with?'Play on its own 自己播放<small>Unlink from step '+i+' 取消連結</small>':'Together with step '+i+' 跟上一步一起<small>Starts at the same time 同時開始</small>'}</span></button>`:''}
   <button id="smU"><i>⬆️</i><span>Earlier 往前</span></button><button id="smD"><i>⬇️</i><span>Later 往後</span></button><button id="smX"><i>🗑️</i><span>Delete 刪除</span></button></div>`;
  $('smP').onclick=()=>{closeSheet();previewStep(s)};
  if($('smW'))$('smW').onclick=()=>{s.with=!s.with;if(!s.with)delete s.with;touch();closeSheet();lastAdded=s.id;renderPanel();
    if(s.with){const g=groupSteps(pg.steps).find(x=>x.includes(s));const typed=g.filter(x=>x.t&&!x.rec&&x.k!=='sound').length;
      toast(typed>1?'🔗 Linked! Note: the iPad reads one typed line at a time — record 🎤 one of them to hear both 只能同時念一句打字的話,請用錄音':`🔗 Step ${i+1} now plays together with step ${i} 第 ${i+1} 步和第 ${i} 步同時播放`,4500);previewStep(s)}
    else toast(`Step ${i+1} plays on its own again 第 ${i+1} 步自己播放`)};if($('smE'))$('smE').onclick=()=>saySheet(a,s);
  $('smU').onclick=()=>{if(i>0){pg.steps.splice(i-1,0,pg.steps.splice(i,1)[0]);touch()}closeSheet();renderPanel()};
  $('smD').onclick=()=>{if(i<pg.steps.length-1){pg.steps.splice(i+1,0,pg.steps.splice(i,1)[0]);touch()}closeSheet();renderPanel()};
  $('smX').onclick=()=>{pg.steps.splice(i,1);pruneMedia(book);touch();closeSheet();renderPanel()}}
function previewStep(s){if(!ES)return;ES.reset();const g=groupSteps(curPg().steps).find(x=>x.includes(s))||[s];ed.preview={...curPg(),steps:g.map((x,k)=>k?{...x,with:true}:{...x,with:false})};ES.play()}
function addActor(o){const pg=curPg(),n=pg.actors.length;const a={id:uid(),x:clamp(.3+((n*.17)%.5),.08,.92),y:.86,s:.34,m:'stay',name:'',...o};pg.actors.push(a);touch();ED_sel(a.id);renderPanel();
  toast('Drag it where you want. Then tap Say, Action or Sound! 拖到想要的位置,再加說話、動作或聲音')}
let lastAdded=null;
function addStep(o){const pg=curPg();if(!canStep(pg))return stepsMsg();const s={id:uid(),...o};
  // v2.8: "Same time" switch links the new step to the one before (one move per character at a time)
  if(ed.together&&ed.togPi===ed.pi&&pg.steps.length){const grp=groupSteps(pg.steps).pop(),aud=k=>k==='say'||k==='shout'||k==='think'||k==='sound'||k==='wait';
    if(s.who&&!aud(s.k)&&grp.some(x=>x.who===s.who&&!aud(x.k))){const a=actorOf(s.who);setTimeout(()=>toast(`${actorName(a)} is already moving — this move plays next 已經在動了,這個動作排在下一步`,3500),900)}else s.with=true}pg.steps.push(s);touch();stepsPg=99;lastAdded=s.id;renderPanel();previewStep(s);
  {const L=LIM(),why=pageItems(pg)>=L.items?'items':pg.steps.length>=L.moves?'moves':!canAudio(pg)?'audio':'';if(why)setTimeout(()=>{if(!$('sheet').classList.contains('on')&&curPg()===pg)pageFull(why)},2200)}
  const a=s.who&&actorOf(s.who);toast(`✅ Added step ${pg.steps.length} 已加入第 ${pg.steps.length} 步: ${stepLabel(s).replace(/<[^>]+>/g,'')}${a?' — '+actorName(a):''}`)}

/* ---------- pickers ---------- */
function pickChar(){const b=sheet('😀 Pick a character 選一個角色',true);pagedGrid(b,CHAR_EMO,e=>cellBtn(`<i style="font-size:34px" aria-hidden="true">${e}</i>`,()=>{closeSheet();addActor({e,s:e.match(/🏰|🏠|🌳/)?.5:.3})},'',CHARN[e]||e),{min:56})}
const BGTH={};function bgThumb(k){if(BGTH[k])return BGTH[k];const c=document.createElement('canvas');c.width=200;c.height=150;c.getContext('2d').drawImage(bgCanvas(k),0,0,200,150);return BGTH[k]=c.toDataURL('image/jpeg',.7)}
async function pickBg(){const pg=curPg(),b=sheet('🏞️ Background 背景',true);
  // v3.10: the kids' own drawn backgrounds (saved drawings + ones in this book) sit right after "Draw my own"
  const mine=[],seen=new Set(),add=img=>{if(img&&!seen.has(img)){seen.add(img);mine.push(['__mine',img])}};
  if(typeof mineAll==='function')(await mineAll('bg')).forEach(x=>add(x.img));
  book.pages.forEach(p=>{if(String(p.bg).startsWith('img:'))add(book.media[p.bg.slice(4)])});
  const curImg=pg.bg.startsWith('img:')?book.media[pg.bg.slice(4)]:null;
  const items=[['__draw','🎨','Draw my own','自己畫'],...mine,...BGS];
  pagedGrid(b,items,it=>it[0]==='__mine'?cellBtn(`<img src="${it[1]}" alt=""><span>🖼️ Mine 我的</span>`,()=>{
      let mid=Object.keys(book.media).find(k=>book.media[k]===it[1]);if(!mid){mid=uid();book.media[mid]=it[1]}
      pg.bg='img:'+mid;pruneMedia(book);touch();closeSheet();mountEdit();toast('🏞️ Background: my drawing 我畫的背景')},curImg===it[1]?'sel':'','My background 我的背景',curImg===it[1]):
    it[0]==='__draw'?cellBtn(`<i aria-hidden="true">🎨</i>Draw my own<br>自己畫`,()=>{closeSheet();const cur=pg.bg.startsWith('img:')?book.media[pg.bg.slice(4)]:null;
      openDraw('Draw a background 畫背景',cur,img=>{if(!img)return;const mid=uid();book.media[mid]=img;pg.bg='img:'+mid;pruneMedia(book);touch();mountEdit()},false,true)}):
    cellBtn(`<img src="${bgThumb(it[0])}" alt=""><span>${it[1]} ${it[2]}</span>`,()=>{pg.bg=it[0];pruneMedia(book);touch();closeSheet();mountEdit();toast('🏞️ Background: '+it[1]+' '+it[2])},pg.bg===it[0]?'sel':'',`${it[1]} ${it[2]} background 背景`,pg.bg===it[0]),{min:84,ratio:1.15})}
function pickFx(){const pg=curPg(),b=sheet('✨ Effects 特效 (weather & magic)',true);pagedGrid(b,Object.keys(FXN),k=>cellBtn(`<i aria-hidden="true">${FXI[k]}</i>${FXN[k]}`,()=>{pg.fx=k;touch();closeSheet();renderPanel()},pg.fx===k?'sel':'',FXN[k]+' effect 特效',pg.fx===k),{min:70})}
function actSheet(a){const b=sheet(`🎬 What does ${a.name||'it'} do? 要做什麼動作?`,true);
  pagedGrid(b,ACTS,it=>cellBtn(`<i aria-hidden="true">${it[1]}</i>${it[2]}<br>${it[3]}`,()=>{closeSheet();
    if(it[0]==='goto'){ES.pick=(x,y)=>addStep({who:a.id,k:'goto',x,y});toast('👆 Tap where it should go 點它要去的地方');return}
    addStep({who:a.id,k:it[0]})},'',`${it[2]} ${it[3]}`),{min:62})}
function soundSheet(a){const b=sheet(a?`🔊 What sound does ${a.name||'it'} make? 要發出什麼聲音?`:'🔊 Sound effect 音效',true);
  const top=document.createElement('div');top.className='bigrow';top.innerHTML=`<button class="rec" id="sRec">🎤 Record a sound 自己錄</button>`;b.appendChild(top);
  const g=document.createElement('div');b.appendChild(g);
  pagedGrid(g,SOUNDS,s=>cellBtn(`<i aria-hidden="true">${s[1]}</i>${s[2]}<br>${s[3]}`,()=>{SFX(s[0]);closeSheet();addStep({who:a?a.id:null,k:'sound',snd:s[0]})},'',`${s[2]} ${s[3]} sound 音效`),{min:62});
  $('sRec').onclick=()=>recSheet(a?`🎤 ${a.name||'Character'}'s sound`:'🎤 Record a sound 錄聲音',(rec,sec)=>addStep({who:a?a.id:null,k:'sound',rec,sec}))}
const recMax=()=>{const L=LIM(),pg=curPg();let m=L.rec;if(L.audio&&pg)m=Math.min(m,Math.max(2,Math.floor(L.audio-pageAudio(pg))));return m};
function recSheet(title,cb){const b=sheet(title);if(!recSupported()){b.innerHTML='<p>This device can’t record here. 這台裝置不能錄音。</p>';return}
  b.innerHTML=`<div class="bigrow"><button class="rec" id="rcGo">🎤 Tap to record 點一下開始錄</button></div><div class="hint" id="rcMsg" style="text-align:center">Up to ${recMax()} seconds 最多 ${recMax()} 秒</div><div class="bigrow" id="rcAfter" style="display:none"><button class="btn" id="rcPlay">▶️ Listen 聽聽看</button><button class="btn" id="rcAgain">🔁 Again 重錄</button><button class="btn go" id="rcUse">✓ Use it 用這個</button></div>`;
  let clip=null,csec=0;const go=$('rcGo'),mx=recMax();
  go.onclick=()=>{if(REC.mr){recStop();return}clip=null;$('rcAfter').style.display='none';
    recStart(s=>{$('rcMsg').textContent=`● ${s.toFixed(1)} / ${mx} s — tap to stop 點一下停`},(data,secs)=>{go.classList.remove('on');go.textContent='🎤 Tap to record 點一下開始錄';if(secs<.4){$('rcMsg').textContent='Too short — try again 太短了';return}
      clip=data;csec=+secs.toFixed(1);$('rcMsg').textContent=`✅ ${secs.toFixed(1)} s`;$('rcAfter').style.display='flex'},mx).then(()=>{go.classList.add('on');go.textContent='⏹ Stop 停'}).catch(()=>{toast('🎤 Please allow the microphone 請允許使用麥克風')})};
  $('rcAgain').onclick=()=>go.onclick();
  $('rcPlay').onclick=()=>{if(!clip)return;const mid='tmp';const keep=book.media[mid];book.media[mid]=clip;delete ABUF[mid];playClip(mid,()=>{if(keep)book.media[mid]=keep;else delete book.media[mid]})};
  $('rcUse').onclick=()=>{if(!clip)return;const mid=uid();book.media[mid]=clip;closeSheet();cb(mid,csec)}}
function saySheet(a,edit,mode){if(!a&&!edit)return;
  if(!edit&&!mode){const b=sheet(`💬 How will ${actorName(a)} talk? 要怎麼說話?`);b.innerHTML=`<div class="choose2"><button type="button" id="syType"><i aria-hidden="true">⌨️</i>Type 打字<small style="font-size:13px;font-weight:600">The voice reads it 會念出來</small></button><button type="button" id="syRecord"><i aria-hidden="true">🎤</i>Record 錄音<small style="font-size:13px;font-weight:600">Use your own voice 用自己的聲音</small></button></div>`;
    $('syType').onclick=()=>saySheet(a,null,'type');$('syRecord').onclick=()=>recSheet(`🎤 What does ${actorName(a)} say? 要說什麼?`,(mid,sec)=>addStep({who:a.id,k:'say',t:'',rec:mid,sec}));return}const b=sheet(`💬 What does ${a&&a.name||'it'} say? 要說什麼?`);let kind=edit?edit.k:'say',pitch=edit?edit.pitch||1.15:1.15,rec=edit?edit.rec:null;
  b.innerHTML=`<input class="field" id="syT" maxlength="${LIM().txt}" placeholder="Type the words 打字 (or record) …" value="${esc(edit?edit.t:'')}">
   <div class="seg" id="syK"><button class="btn" data-k="say">💬 Say 說</button><button class="btn" data-k="shout">📢 Shout 大喊</button><button class="btn" data-k="think">💭 Think 想</button></div>
   <div class="seg" id="syP"><span class="hint" style="align-self:center">🗣 Voice 聲音:</span><button class="btn" data-p="0.8">🐻 Low 低</button><button class="btn" data-p="1.15">🙂 Normal 普通</button><button class="btn" data-p="1.6">🐭 High 高</button><button class="btn" id="syHear">▶️</button></div>
   <div class="bigrow"><button class="rec" id="syRec" style="font-size:17px;min-height:52px">${rec?'🎤 ✅ Recorded — record again 重錄':'🎤 Record my voice 錄我的聲音'}</button>${rec?'<button class="btn" id="syRx">🗑️🎤</button>':''}<button class="btn go" id="syOk" style="min-height:52px">✓ Add 加進去</button></div>
   <div class="hint">Type words to have them read aloud, or record your own voice (words show in the bubble). 打字會念出來,或錄自己的聲音。</div>`;
  const segs=()=>{b.querySelectorAll('[data-k]').forEach(x=>x.classList.toggle('sel',x.dataset.k===kind));b.querySelectorAll('[data-p]').forEach(x=>x.classList.toggle('sel',+x.dataset.p===pitch))};segs();
  b.querySelectorAll('[data-k]').forEach(x=>x.onclick=()=>{kind=x.dataset.k;segs()});b.querySelectorAll('[data-p]').forEach(x=>x.onclick=()=>{pitch=+x.dataset.p;segs();const t=$('syT').value.trim();if(t)SAY(t,{pitch})});
  $('syHear').onclick=()=>{const t=$('syT').value.trim();if(t)SAY(t,{pitch});else toast('Type some words first 先打字')};
  const keep=()=>({t:$('syT').value.trim(),kind,pitch});
  $('syRec').onclick=()=>{const k=keep();recSheet('🎤 Say it! 說說看',(mid,sec)=>{rec=mid;const st={who:a?a.id:edit.who,k:k.kind,t:k.t,pitch:k.pitch,rec,sec};if(edit){Object.assign(edit,st);touch();renderPanel();previewStep(edit)}else addStep(st)})};
  if($('syRx'))$('syRx').onclick=()=>{rec=null;if(edit){delete edit.rec;pruneMedia(book);touch()}saySheet(a,edit)};
  $('syOk').onclick=()=>{const k=keep();if(!k.t&&!rec){toast('Type words or record your voice 打字或錄音');return}const st={k:k.kind,t:k.t,pitch:k.pitch};if(rec)st.rec=rec;
    closeSheet();if(edit){delete edit.rec;Object.assign(edit,st);touch();renderPanel();previewStep(edit)}else addStep({who:a.id,...st})};
  setTimeout(()=>{try{if(!edit)$('syT').focus()}catch(e){}},80)}

/* ---------- reader ---------- */
let RS=null,ri=0,rFrom='lib';
function openRead(i,from){rFrom=from||rFrom;ri=i;show('read');$('rBackL').textContent=window.BOOK_EMBED?'Start 從頭':rFrom==='edit'?'Edit 編輯':'My Books 書架';$('rTitle').textContent='📖 '+book.title;$('rEnd').style.display='none';mountRead()}
function mountRead(){$('rEnd').style.display='none';$('rPg').innerHTML=`Page ${ri+1} / ${book.pages.length}<br><small>第 ${ri+1} 頁,共 ${book.pages.length} 頁</small>`;$('rNext').classList.remove('pulse');$('rPrev').disabled=!ri;
  RS=mountStage($('rStage'),()=>book.pages[ri],{});RS.onDone=()=>{if(ri<book.pages.length-1)$('rNext').classList.add('pulse');else setTimeout(theEnd,900)};
  setTimeout(()=>{if(RS===stage)RS.play()},700)}
function theEnd(){if(!$('read').classList.contains('on'))return;const A=AUTHORS[book.author],e=$('rEnd');e.innerHTML=`<h2>The End 完</h2><div style="font-size:20px;font-weight:800">${esc(book.title)}${A?' · ✍️ '+A[0]+' '+A[1]:''}</div>
  <div class="bigrow"><button class="btn" id="reAgain">🔁 Read again 再看一次</button>${window.BOOK_EMBED?'':'<button class="btn go" id="reShare">📤 Save & share 存起來</button><button class="btn" id="reLib">📚 Books 書架</button>'}</div>`;e.style.display='flex';
  SFX('tada');$('reAgain').onclick=()=>{ri=0;mountRead()};if($('reShare'))$('reShare').onclick=shareMenu;if($('reLib'))$('reLib').onclick=openLib}
$('rBack').onclick=()=>{if(window.BOOK_EMBED){ri=0;mountRead();return}if(rFrom==='edit')openEdit(Math.min(ri,book.pages.length-1));else openLib()};
$('rPrev').onclick=()=>{if(ri>0){ri--;mountRead()}};$('rNext').onclick=()=>{if(ri<book.pages.length-1){ri++;mountRead()}else theEnd()};
$('rAgain').onclick=()=>mountRead();
