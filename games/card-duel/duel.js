'use strict';
/* Tablet against tablet. Each child picks five cards from the Top 100 saved on this tablet, the tablets join with a
   four-digit number, and both run the same battle: every press is sent as a numbered action with a dice seed, and each
   side plays it in the same order. After every action the two compare a fingerprint; if they ever differ, the
   tablet that made the room wins. The engine files (rules, effects, arena, panel) are the MacBook game's own. */
(()=>{
const NAMES={nora:'幼晴',lucas:'陸晨',milo:'Milo',tester:'Tester'},PER=9,TEAM=5;
const root=document.createElement('div');root.id='duel';document.body.append(root);
const wait=document.createElement('div');wait.id='duelWait';wait.hidden=true;document.body.append(wait);
const query=new URLSearchParams(location.search);
const zh=(t,en)=>'<span class="zh">'+t+'</span>'+(en?'<span class="en">'+en+'</span>':'');
const recall=k=>{try{return JSON.parse(localStorage.getItem('card-duel:'+k))}catch{return null}},keep=(k,v)=>{try{localStorage.setItem('card-duel:'+k,JSON.stringify(v))}catch{}};
/* The background of the next battle: -1 is a surprise. Only the tablet that makes the room chooses; every battle starts at the surprise again. */
let fieldPick=-1,theirField=null;
let screen='',kid='',binder=null,facts=new Map(),page=0,look=null,team=[],urls=new Map(),note='',step=0,mode='family';
let watching=false,side=-1,mine=null,theirs=null,ready=false,game=null;   // game: {id,n,acts,queue,sums}

/* ---------- pictures ---------- */
const url=(key,blob)=>{if(!urls.has(key))urls.set(key,URL.createObjectURL(blob));return urls.get(key)};
const cuts=new Map(),blank='data:image/gif;base64,R0lGODlhAQABAAAAACwAAAAAAQABAAA=';
// A character that has not arrived is shown as its card, never as an empty (black) picture.
window.cutoutURL=k=>cuts.get(k)||[mine,theirs].flatMap(d=>d?.cards||[]).find(c=>c.key===k)?.photo||blank;
const toData=b=>new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=()=>no(r.error);r.readAsDataURL(b)});
const toBlob=async d=>{const [head,body]=d.split(','),type=head.match(/^data:(image\/(?:webp|png));base64$/)?.[1];if(!type)throw Error('picture');return new Blob([Uint8Array.from(atob(body),c=>c.charCodeAt(0))],{type})};
async function small(blob){const im=new Image(),u=URL.createObjectURL(blob);try{im.src=u;await im.decode();const c=document.createElement('canvas');c.width=300;c.height=Math.round(300*im.naturalHeight/im.naturalWidth);c.getContext('2d').drawImage(im,0,0,c.width,c.height);return c.toDataURL('image/jpeg',.8)}finally{URL.revokeObjectURL(u)}}

/* ---------- screens ---------- */
const go=(name,t='')=>{screen=name;note=t;draw()};
const top=(back,title,right='')=>'<header><button class="back" data-d="'+back+'" aria-label="返回 Back">◀</button><h1>'+title+'</h1>'+right+'</header>';
const SEE='<button data-d="watch">👀 '+zh('觀戰','Watch')+'</button><button data-d="ear">🎤 '+zh('測試','Voice test')+'</button>';
const keypad=()=>'<div class="code" aria-label="房間號碼">'+[0,1,2,3].map(i=>'<b>'+(digits[i]||'·')+'</b>').join('')+'</div><div class="keys">'+[1,2,3,4,5,6,7,8,9,'⌫',0].map(n=>'<button data-key="'+n+'">'+n+'</button>').join('')+'</div>';
const PLAN={
 home:()=>top('arcade',zh('卡牌對戰','Card Duel'),SEE)+'<div class="center"><p class="big">'+zh('你是誰？','Who is playing?')+'</p><div class="who">'+kidsHere.map(k=>'<button data-kid="'+k+'">'+esc(NAMES[k]||k)+'</button>').join('')+'</div></div>',
 empty:()=>top('arcade',zh('卡牌對戰','Card Duel'),SEE)+'<div class="center"><p class="big">'+zh('這台平板還沒有儲存最愛100','No Top 100 is saved on this tablet yet')+'</p><p>'+zh('卡冊存在平常開遊戲的地方。請從平常的圖示打開，或在 MacBook 開著時複製一份。','Your binder is saved where you usually open the arcade. Open it from the usual icon, or copy it while the MacBook is on.')+'</p><p class="big">'+zh('從 MacBook 複製最愛100','Copy the Top 100 from the MacBook')+'</p><div class="who">'+(NAMES[kidAsked()]&&kidAsked()!=='tester'?[kidAsked()]:['nora','lucas']).map(k=>'<button class="main" data-copy="'+k+'">'+esc(NAMES[k])+'</button>').join('')+'</div><button data-d="reload">'+zh('再看一次','Check again')+'</button></div>',
 facts:()=>top('kids',zh('戰鬥資料','Battle data'),SEE)+'<div class="center"><p class="big">'+zh('還需要卡片的招式資料','The cards need their battle numbers')+'</p><p>'+zh('請把 MacBook 打開，連同一個 Wi-Fi，按下面的按鈕。只要做一次，有新卡再做。','Turn the MacBook on, same Wi-Fi, then press the button. Once now, and again after new cards.')+'</p><button class="main" data-copy="">'+zh('從 MacBook 取得','Get from the MacBook')+'</button></div>',
 receive:()=>top('arcade',zh('接收戰鬥資料','Receiving battle data'))+'<div class="center"><p class="big" id="recv">'+zh('正在從 MacBook 拿卡片和聲音…','Getting cards and voices from the MacBook…')+'</p><p id="recvTip">'+zh('先不要關掉任何分頁。','Keep every tab open for now.')+'</p></div>',
 pick:pickScreen,
 watch:()=>top('unwatch',zh('觀戰','Watch a battle'))+'<div class="center linkup"><section><h2>'+zh('房間號碼','Room number')+'</h2>'+keypad()+'</section></div>'+say2(),
 link:()=>top('pick',zh('找對手','Find the other player'),SEE)+'<div class="center linkup"><section><h2>'+zh('開房間','Make a room')+'</h2><div class="modes">'+Object.entries(Rules.MODES).map(([k,m])=>'<button data-m="'+k+'" aria-pressed="'+(k===mode)+'"><b>'+m.label+'</b><small>'+m.note+'</small></button>').join('')+'</div><div class="hostRow">'+sceneButton()+'<button class="main" data-d="host">'+zh('開房間','Make a room')+'</button></div></section><section><h2>'+zh('加入房間','Join a room')+'</h2>'+keypad()+'</section></div>'+say2(),
 room:()=>top('unlink',zh('房間','Room'))+'<div class="center"><p class="big">'+zh('告訴對手這個號碼','Tell the other player this number')+'</p><div class="code huge">'+(CBNet.code?[...CBNet.code].map(c=>'<b>'+c+'</b>').join(''):'<b>…</b>')+'</div><p>'+zh('等對手加入…','Waiting…')+'</p></div>'+say2(),
 meet:()=>top('unlink',zh('準備對戰','Getting ready'))+'<div class="center"><div class="versus">'+[side?theirs:mine,side?mine:theirs].map(d=>'<div><b>'+esc(d?.name||'？')+'</b><div class="five">'+(d?d.cards.map(c=>'<img src="'+esc(c.photo)+'" alt="'+esc(c.name)+'">').join(''):'<i>…</i>')+'</div></div>').join('<strong>VS</strong>')+'</div><p class="big">'+zh('交換卡片中…','Swapping cards…')+'</p>'+(side===0||theirField!==null?'<p>🏟️ '+zh('背景：'+placeName(side===0?fieldPick:theirField),'Background')+'</p>':'')+'</div>'+say2()
};
PLAN.ear=()=>top('earOut',zh('聲音測試','Voice test'))+'<div class="center"><p class="big" id="earSay">'+zh('按開始。每次看到「請說」，就大聲說：充能','Press Start. Each time 請說 shows, say 充能 (chōng néng) out loud')+'</p><p id="earGot"></p><button class="main" data-d="earGo">'+zh('開始','Start')+'</button></div>';
const say2=()=>'<p class="note" role="status">'+esc(note)+'</p>';
let kidsHere=[],digits='';
function draw(){root.hidden=screen==='battle';root.dataset.screen=screen;if(screen!=='battle')root.innerHTML=PLAN[screen]();else root.innerHTML=''}
const slots=()=>binder?.slots||[],pages=()=>Math.max(1,Math.ceil(slots().length/PER));
const fact=k=>facts.get(k),stats=k=>fact(k)?.stats||null,label=k=>{const st=stats(k);return st&&(st.nameZh||st.nameOriginal)||binder.cards[k]?.name||''};
const fights=k=>{const t=stats(k)?.supertype;return !t||/^pok/i.test(t)};
const kidAsked=()=>(query.get('kid')||'').toLowerCase(),when=t=>{const d=new Date(t);return t===1?'先前':(d.getMonth()+1)+'/'+d.getDate()+' '+d.getHours()+':'+String(d.getMinutes()).padStart(2,'0')};
function pickScreen(){
 const list=slots().slice(page*PER,(page+1)*PER),k=look,c=k&&binder.cards[k],n=team.indexOf(k),o=c&&Rules.official(stats(k));
 const grid=Array.from({length:PER},(_,i)=>{const key=list[i],x=key&&binder.cards[key];if(!x)return '<span class="slot none"></span>';const t=team.indexOf(key);
  return '<button class="slot'+(key===look?' on':'')+(t>=0?' in':'')+(fights(key)?'':' no')+'" data-look="'+esc(key)+'" aria-label="'+esc(label(key))+'"><img src="'+url(key,x.image)+'" alt="">'+(t>=0?'<i>'+(t+1)+'</i>':'')+'</button>'}).join('');
 const act=!c?'':!fights(k)?'<button class="main" disabled>'+zh('這張不能上場','Not a Pokémon card')+'</button>':n>=0?'<button class="main drop" data-d="toggle">'+zh('不選這張','Take it out')+'</button>':team.length>=TEAM?'<button class="main" disabled>'+zh('已經選滿五張','Team is full')+'</button>':'<button class="main" data-d="toggle">'+zh('選這張上場','Pick this card')+'</button>';
 // The team so far, on every page. A tap shows that card large, so it can be taken out without finding its page.
 const tray='<div class="tray" role="group" aria-label="已選 '+team.length+' 張，還有 '+(TEAM-team.length)+' 個空位">'+Array.from({length:TEAM},(_,i)=>{const key=team[i],tag=i?i+1:'先鋒';return key?'<button class="pickd'+(key===look?' on':'')+'" data-look="'+esc(key)+'" aria-label="'+tag+' '+esc(label(key))+'"><img src="'+url(key,binder.cards[key].image)+'" alt=""><i>'+tag+'</i></button>':'<span class="pickd empty"><i>'+tag+'</i></span>'}).join('')+'</div>';
 return top('kids',esc(NAMES[kid]||kid)+' '+zh('選五張卡','Pick five cards'),(CBNet.live&&side===0?sceneButton():CBNet.live||!cast()?'':'<button class="learn'+(recall('lesson:'+kid)?'':' new')+'" data-d="lesson">🎓 '+zh('教學','Lesson')+'</button>')+tray+'<button class="main go" data-d="link"'+(team.length===TEAM?'':' disabled')+'>'+zh('好了','Ready')+' '+team.length+' / 5</button>')+
 '<div class="book"><section class="leaf"><div class="grid">'+grid+'</div><nav><button data-d="prev"'+(page?'':' disabled')+' aria-label="上一頁 Previous">◀</button><span>'+(page+1)+' / '+pages()+'</span>'+(binder.copied?'<button class="copied" data-copy="'+kid+'">🔄 '+when(binder.copied)+' 複製<small>'+(!Clips.count?'🔊 有新聲音，按這裡更新 Update':reads()?'有新卡？按這裡更新 Update':'🆕 有注音了，按這裡更新 Update')+'</small></button>':Clips.count&&reads()?'':'<button class="copied voices" data-copy="">'+(Clips.count?'🆕 取得注音<small>MacBook 要開著 Get the zhuyin</small>':'🔊 取得新聲音<small>MacBook 要開著 Get the voices</small>')+'</button>')+'<button data-d="next"'+(page<pages()-1?'':' disabled')+' aria-label="下一頁 Next">▶</button></nav></section>'+
 '<section class="large">'+(c?'<div class="pic"><img src="'+url(k,c.image)+'" alt="'+esc(label(k))+'"></div><p class="name"><b>'+esc(label(k))+'</b><small>'+(o?'HP '+o.hp:'練習數值')+(n===0?'・先鋒':n>0?'・第 '+(n+1)+' 隻':'')+'</small></p>'+act:'<p class="big">'+zh('點一張卡，看大圖','Tap a card to see it big')+'</p>')+'</section></div>'
}
// Do this tablet's cards already bring their 注音?
const reads=()=>!facts.size||[...facts.values()].some(c=>c.stats?.zy);
const placeName=i=>Fields.FIELDS[i]?.name||'隨機';
const sceneButton=()=>'<button class="scene" data-d="scene"'+(fieldPick<0?'':' style="--pic:url(fields/small-'+Fields.FIELDS[fieldPick].key+'.webp)"')+'>🏟️ '+zh('背景：'+placeName(fieldPick),'Background')+'</button>';
window.FieldNote=()=>{const m=game?.meta;return !m||game.solo?null:[m.picked?both()[0].name+' 選的背景':'隨機背景',Fields.name]};
const ACT={
 scene(){wait.innerHTML='<div class="scenes"><p class="big">'+zh('選這場的背景','Pick the background')+'</p><div>'+[-1,...Fields.FIELDS.keys()].map(i=>'<button data-scene="'+i+'" aria-pressed="'+(i===fieldPick)+'"'+(i<0?'>🎲 ':' style="--pic:url(fields/small-'+Fields.FIELDS[i].key+'.webp)">')+'<b>'+placeName(i)+'</b></button>').join('')+'</div></div>';wait.hidden=false},
 arcade(){location.href='../../'+(kid?'?kid='+encodeURIComponent(kid):'')},reload(){boot()},kids(){if(CBNet.live){Wire.send({t:'quit'});setTimeout(leave,250)}if(kidsHere.length>1&&(!query.get('kid')||query.get('kid')==='tester'))go('home');else ACT.arcade()},
 prev(){page--;look=null;draw()},next(){page++;look=null;draw()},
 toggle(){const i=team.indexOf(look);if(i>=0)team.splice(i,1);else if(team.length<TEAM&&fights(look))team.push(look);keep('team:'+kid,team);draw()},
 pick(){go('pick')},link(){if(team.length!==TEAM)return;if(CBNet.live){introduce();return look2()}digits='';go('link')},
 host(){side=0;meet();CBNet.host();go('room')},unlink(){leave();digits='';go('link')},
 back(){const r=recall('game');side=r.side;meet();CBNet.back(r.code,side===0);go('meet','回到剛才的對戰…')},
 stay(){wait.hidden=true;if(!CBNet.live)CBNet.back(CBNet.code,side===0)},quit(){Wire.send({t:'quit'});setTimeout(()=>{leave();home()},250)}
};
function home(){wait.hidden=true;game=null;mine=theirs=null;ready=false;s=fresh();document.querySelector('.camera').classList.remove('stageLive');render();go('pick')}
function leave(){fieldPick=-1;theirField=null;if(watchers||CBWatch.isHost){tellWatchers({t:'quit'});setTimeout(()=>{if(!game||watching)CBWatch.leave()},400);watchers=false}CBNet.leave();Wire.forget();mine=theirs=null;ready=false;keep('game',null)}
document.addEventListener('click',e=>{
 const b=e.target.closest('#duel button,#duelWait button');if(!b)return;const d=b.dataset;e.stopPropagation();
 if(d.d)ACT[d.d]();
 else if(d.kid)enter(d.kid);
 else if(d.copy!==undefined)copyTop(d.copy);
 else if(d.scene!==undefined){fieldPick=+d.scene;wait.hidden=true;draw()}
 else if(d.look){look=d.look;draw()}
 else if(d.m){mode=d.m;draw()}
 else if(d.key){if(d.key==='⌫')digits=digits.slice(0,-1);else if(digits.length<4)digits+=d.key;note='';draw();if(digits.length===4){if(screen==='watch')return look3();side=1;meet();CBNet.join(digits);go('meet','找房間 '+digits+'…')}}
},true);

/* ---------- start ---------- */
async function boot(){
 if(query.get('ear')&&!earRun)return go('ear');
 if(query.get('watch')){digits=/^\d{4}$/.test(query.get('watch'))?query.get('watch'):'';go('watch');if(digits)look3();return}
 const nonce=query.get('sync');
 if(nonce||query.get('file')){Store.kids().then(x=>{kidsHere=x.filter(k=>NAMES[k])}).catch(()=>{});go('receive');if(!nonce)return recvEnd();try{recvEnd(await Store.receive(nonce,t=>{$('recv').textContent=t}))}catch(e){recvEnd(null,e)}return}
 try{kidsHere=(await Store.kids()).filter(k=>NAMES[k])}catch(e){kidsHere=[];note=e.message}
 if(!kidsHere.length)return go('empty');
 const rules=await Store.rules();if(!rules)return go('facts');window.CardRules=rules;Clips.use(await Store.voice(),Store.clip);
 const k=(query.get('kid')||'').toLowerCase();
 if(kidsHere.includes(k))return enter(k);if(k&&k!=='tester')return go('empty');if(kidsHere.length===1)return enter(kidsHere[0]);go('home')
}
/* Off to the Mac's card store page, in this same tab like the pack opener's own button; it comes back with ?sync. k: also copy that child's Top 100 (no binder here).
   After the # are the cards of the binder on this tablet, so the page knows which ones to get. The part after # is never sent over the network. */
async function copyTop(k){
 const want=new Set();for(const x of kidsHere)for(const c of (await Store.binder(x).catch(()=>null))?.slots||[])if(c)want.add(c);
 location.href=(window.TEST_MAC||Store.MAC)+'/?battle=1'+(k?'&top='+k:'')+(kid||kidAsked()?'&kid='+(kid||kidAsked()):'')+'#'+encodeURIComponent([...want].join('\n'))
}
/* The end of a copy: play, or the reason with a short code for a photo, and the ways that are left. Without either: choose the saved file. */
function recvEnd(done,e){
 const k=kidAsked(),name=NAMES[k]&&k!=='tester'?NAMES[k]:'',tip=$('recvTip'),play='<button class="main" data-d="played">'+zh('開始玩','Play')+'</button>',pick='<label class="main fileIn">'+zh('選檔案','Choose the file')+'<input type="file" hidden></label>';
 if(done){$('recv').textContent='✓ '+done.cards+' 張卡 · 🔊 '+done.clips;tip.outerHTML='<div class="who">'+play+'</div>';return}
 const ua=navigator.userAgent,home=navigator.standalone===true,code=e?(e.code||'C9')+' · v'+(/Version\/([\d.]+)/.exec(ua)?.[1]||'?')+' · '+(home?'ICON':'TAB')+' · '+(window.opener?'O1':'O0'):'';
 $('recv').textContent=e?'⚠ '+e.message:'選剛才存的 card-duel 檔案 Choose the card-duel file';
 tip.outerHTML='<div class="recvEnd">'+(e?'<p>'+zh((name?name+' 的':'')+'卡片或聲音還沒有存到這台平板。','Not saved on this tablet yet.')+'</p><div class="who"><button class="main" data-copy="'+(kidsHere.length?'':k)+'">'+zh('再試一次','Try again')+'</button>'+pick+'</div><p>'+zh('也可以打開「卡包開開」，連上 MacBook，它會自己存卡片。','Or open Card Pack Opener with the MacBook on: it saves the cards by itself.')+'</p><p><code>'+esc(code)+'</code></p>':'<div class="who">'+pick+'</div>')+'</div>';
 $('duel').querySelector('.fileIn input').onchange=async ev=>{const f=ev.target.files[0];if(!f)return;go('receive');try{recvEnd(await Store.unpack(f,t=>{$('recv').textContent=t}))}catch(x){recvEnd(null,x)}}
}
ACT.played=()=>{const k=kidAsked();location.replace(location.pathname+(NAMES[k]?'?kid='+k:''))};
async function enter(k){
 kid=k;binder=await Store.binder(k);if(!binder)return go('empty');for(const u of urls.values())URL.revokeObjectURL(u);urls=new Map();facts=new Map();
 await Promise.all([...new Set(slots().filter(Boolean))].map(async key=>{const c=await Store.card(key);if(c){facts.set(key,c);Zhuyin.learn(c.stats)}}));
 team=(recall('team:'+kid)||[]).filter(x=>slots().includes(x)&&fights(x)).slice(0,TEAM);page=0;look=team[0]||slots().find(Boolean)||null;if(look)page=Math.max(0,Math.floor(slots().indexOf(look)/PER));
 const r=recall('game');go('pick');
 if(r&&r.kid===kid&&Date.now()-r.at<36e5){wait.innerHTML='<div><p class="big">'+zh('回到剛才的對戰？','Go back to the battle?')+'</p><button class="main" data-d="back">'+zh('回去','Yes')+'</button><button data-d="forget">'+zh('不要','No')+'</button></div>';wait.hidden=false}
}
ACT.forget=()=>{wait.hidden=true;keep('game',null)};

/* ---------- joining and swapping teams ---------- */
async function deck(){
 return {kid,name:NAMES[kid]||kid,cards:await Promise.all(team.map(async k=>{const f=fact(k);return {key:k,name:label(k),photo:await small(binder.cards[k].image),stats:f?.stats||null,motion:f?.motion||null,cut:f?.cut?{facing:f.facing,h:f.h}:null}}))}
}
function safe(d){ // the other tablet's team: right shape, pictures only as pictures
 return !!d&&typeof d.name==='string'&&Array.isArray(d.cards)&&d.cards.length===TEAM&&new Set(d.cards.map(c=>c.key)).size===TEAM&&d.cards.every(c=>typeof c.key==='string'&&typeof c.name==='string'&&/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(c.photo)&&c.photo.length<2e5)
}
function meet(){Wire.forget();mine=theirs=null;ready=false;wait.hidden=true;for(const k of cuts.values())URL.revokeObjectURL(k);cuts.clear()}
async function introduce(){if(!mine)mine=await deck();Wire.send({t:'deck',v:Rules.V,d:mine,field:side===0?fieldPick:null,game:game?.id||null,rules:hash(JSON.stringify(CardRules))});if(screen!=='battle')go('meet')}
/* Look through the other team, and ask for the characters this tablet does not hold. */
async function look2(){
 if(!theirs||!mine&&screen==='pick'&&!game)return;const d=theirs;lacking=1;const need=await wanted(d);if(d!==theirs)return;lacking=need.length;if(need.length)Wire.send({t:'need',keys:need});
 if(!mine)mine=await deck();for(const c of mine.cards){const f=fact(c.key);if(f?.cut&&!cuts.has(c.key))cuts.set(c.key,URL.createObjectURL(f.cut))}
 if(!game&&screen!=='battle')go('meet');maybeStart()
}
const hash=t=>{let h=2166136261;for(let i=0;i<t.length;i++)h=Math.imul(h^t.charCodeAt(i),16777619);return h>>>0};
async function wanted(d){ // cutouts of the other team that this tablet does not hold
 const need=[];for(const c of d.cards){if(!c.cut||cuts.has(c.key))continue;const own=await Store.card(c.key);if(own?.cut&&own.h===c.cut.h)cuts.set(c.key,URL.createObjectURL(own.cut));else need.push(c.key)}return need
}
let lacking=0,theyReady=false,theirRules=0;
function maybeStart(){
 if(watching||!mine||!theirs||lacking||game||pendingCopy)return;if(!ready){ready=true;Wire.send({t:'ready'})}
 if(side===0&&theyReady){const m={t:'start',id:Math.random().toString(36).slice(2,10),mode,first:Math.random()<.5?0:1,field:fieldPick>=0?fieldPick:Math.floor(Math.random()*Fields.FIELDS.length),picked:fieldPick>=0};if(theirRules!==hash(JSON.stringify(CardRules)))m.rules=CardRules;Wire.send(m);start(m)}
}
function build(d,i,m){for(const c of d.cards)Zhuyin.learn(c.stats);const cs=d.cards.map((c,n)=>({id:m.id+'-'+i+'-'+n,name:c.name,damage:0,energy:[],status:[],...Rules.build(c.stats,m.mode),photo:c.photo,binderKey:c.key,...(c.cut?{cutout:true,facing:c.cut.facing==='left'?-1:1}:{})}));
 return {...emptyPlayer(names2()[i]),active:cs[0],bench:cs.slice(1),drawn:true}}
/* Both teams as they started, for the end of the battle; not part of the shared state. */
const teamsOf=x=>x.players.map(p=>[p.active,...p.bench].map(({id,name,type,photo,binderKey,cutout,facing})=>({id,name,type,photo,binderKey,cutout,facing})));
window.Teams=()=>game?.teams||null;
// The free height for the cards: under the names, over the buttons (or the watching screen's caption).
window.FinaleRoom=()=>{const box=$('arena').getBoundingClientRect(),y=e=>e.getBoundingClientRect(),low=game?.solo?null:watching?$('watchSaid'):$('battleHUD').querySelector('.cardPanel'),r=low&&y(low);
 return {top:Math.max(8,...board.filter(e=>!e.hidden).map(e=>y(e).bottom-box.top)),bottom:(r?.height?r.top-box.top:game?.solo?box.height-Math.max(84,box.height*.13):box.height)-8}};
// 打得好！ is said once a recording of it exists.
addEventListener('finale',async()=>{const g=game;if(!g||g.solo||watching||talker!==side||g.praised)return;g.praised=true;for(let i=0;i<60&&talking();i++)await new Promise(ok=>setTimeout(ok,150));if(game===g&&Clips.pick('good_battle'))window.refereeSpeak('打得好！精彩的對戰！','good_battle')});
const both=()=>side?[theirs,mine]:[mine,theirs],names2=()=>{const [a,b]=both().map(d=>String(d.name).slice(0,18));return a===b?[a,b+'二']:[a,b]};
function rigs(){for(const d of both())for(const c of d.cards)if(c.motion)window.Rigs[c.key]=c.motion}
function stage(m){rigs();$('fieldMode').value='world';$('fieldPick').value='fixed';Fields.choose(m.field%Fields.FIELDS.length);screen='battle';draw();sounds.hidden=true;Clips.stop();window.speechSynthesis?.cancel()}
function start(m){
 if(m.rules)window.CardRules=m.rules;
 fieldPick=-1;game={id:m.id,meta:m,n:0,acts:[],queue:[],sums:new Map()};talker=m.first;stage(m);
 const next=fresh();Object.assign(next,{mode:Rules.MODES[m.mode]?m.mode:'family',setup:6,first:m.first,turn:m.first});next.players=both().map((d,i)=>build(d,i,m));game.teams=teamsOf(next);s=next;
 update('對戰開始！'+s.players.map(p=>p.name+' 派出 '+p.active.name+'！').join('')+s.players[s.turn].name+' 先攻。第一回合先充能，再結束回合。');saveGame();
 // Two tablets playing the same music a moment apart sound bad: only the one that made the room starts with music.
 if(!watching)showWatchers();
 if(side===1&&!recall('music')){keep('music',1);if($('stageMusic').getAttribute('aria-pressed')==='true')$('stageMusic').click()}
}
const online=()=>!!game?.solo||CBNet.live;
const saveGame=()=>watching||game?.solo||keep('game',{kid,side,code:CBNet.code,at:Date.now()});

/* ---------- the shared battle ---------- */
let dice=0,talker=0;
window.Dice=()=>{dice=dice+0x6D2B79F5|0;let t=Math.imul(dice^dice>>>15,1|dice);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
// Both tablets lie in one room, so only the one whose player is acting talks.
// "Your turn" is said by the tablet of the child it is for.
Clips.others=()=>!!game&&(!!game.solo||actor()>=0&&actor()!==side);
Clips.brief=()=>!!game?.solo;
window.Quiet=()=>watching||!!game&&!game.solo&&talker!==side;
const KINDS={act:['attach','end','cheer'],move:1,swap:1,ability:1,promote:1,ask:1};
/* whose press the game is waiting for: 0, 1, or -1 for nobody */
function actor(){if(!game||s.winner)return -1;const a=window.Asking();if(a)return a.coins?-1:a.side;const gone=s.players.findIndex(p=>!p.active);return gone>=0?gone:s.turn}
// An answer (coins, a choice) takes effect just after its press, so the action is not over within the same step.
let mulling=false;
const idle=()=>!mulling&&!window.CardArena.isBusy()&&(!window.Asking()||!window.Asking().coins);
const kindOf=d=>Object.keys(KINDS).find(k=>d[k]!==undefined&&(k!=='act'||KINDS.act.includes(d.act)));
let replay=false,spoken=false;
/* The battle buttons that can be pressed or said right now. */
const bare=n=>String(n).replace(/\s*(ex|gx|v|vmax|vstar|legend|δ|★|c|g)$/i,'').trim()||String(n);
const NUM='一二三四五';
function sayable(){
 const out=[];for(const b of document.querySelectorAll('#battleHUD button')){
  const d=b.dataset,name=(b.querySelector('b')?.textContent||b.textContent).trim();if(b.disabled)continue;
  const add=(k,say,strict,or)=>out.push({sel:'#battleHUD [data-'+k+'="'+d[k]+'"]',say:or?[...say,or]:say,or,strict,kind:k==='act'?d.act:k,name});
  // A number does as well as a hard name: the place in the row of cards, or the attack's place on the card.
  const nth=b.closest('.benchPick')?NUM[[...b.parentNode.children].indexOf(b)]:'',card=nth&&nth+'號';
  if(d.act==='attach')add('act',['充能','我要充能']);else if(d.act==='cheer')add('act',['加油','我要加油']);else if(d.act==='bench')add('act',['換人','我要換人']);else if(d.act==='end')add('act',['結束回合','結束這回合'],true);else if(d.act==='back')add('act',['返回招式','返回']);
  else if(d.move!==undefined)add('move',[bare(name)],false,NUM[d.move]&&'招式'+NUM[d.move]);else if(d.swap!==undefined)add('swap',[bare(name)],false,card);else if(d.promote!==undefined)add('promote',[bare(name)],false,card);
  else if(d.ability!==undefined)add('ability',['特性']);else if(d.ask!==undefined)add('ask',[bare(name)],false,card)
 }return game?.solo?out.filter(o=>o.sel===game.want):out
}
/* How loud each kind of sound is, 0 to 1; the narrator's and the effects' steps are kept on this tablet. */
const LOUD=[0,.15,.35,.6,1],loud=k=>LOUD[recall('loud:'+k)??4]??1;
window.Levels={voice:loud('voice'),sfx:loud('sfx')};Clips.volume=Levels.voice;
const say1=readAloud,say0=t=>Levels.voice?say1(t):Promise.resolve();readAloud=t=>Talk.careful?Talk.clear().then(()=>say0(t)):say0(t);
const talking=()=>soundOpen()||talkingNow();
const talkingNow=()=>Clips.on||!!Talk.state().clearing||!!(window.speechSynthesis&&(speechSynthesis.speaking||speechSynthesis.pending));
// The other tablet may still be saying what happened; its words must not play this tablet's turn.
const theirsDone=()=>game.solo||!game.by||game.by-1===side||game.heard>=game.n||Date.now()-(game.over||0)>12000;
const canSay=()=>!!game&&!document.hidden&&wait.hidden&&online()&&(!game.solo||!!game.want)&&actor()===side&&idle()&&!game.queue.length&&(!pending||!!window.Asking())&&!!document.querySelector('#battleHUD button');
document.addEventListener('click',e=>{
 if(!game||replay)return;const b=e.target.closest('button');if(!b||b.closest('#duel,#duelWait'))return;
 if(watching&&b.id==='stageExit'){stopIt(e);return unwatch()}
 if(watching&&!['stageMusic','skipCinema'].includes(b.id)){if(b.closest('#battleHUD'))stopIt(e);return}
 if(game.solo&&b.id==='stageExit'){stopIt(e);return endLesson()}
 if(game.solo&&b.closest('#battleHUD')&&!b.matches(game.want||'x')){stopIt(e);return}
 if(b.id==='stageExit'){stopIt(e);wait.innerHTML='<div><p class="big">'+zh('離開這場對戰？','Leave this battle?')+'</p><button data-d="hideWait">'+zh('繼續玩','Keep playing')+'</button><button class="main drop" data-d="quit">'+zh('離開','Leave')+'</button></div>';wait.hidden=false;return}
 if(b.dataset.act==='again'){stopIt(e);Wire.send({t:'again'});again();return}
 const k=kindOf(b.dataset),view=['bench','back'].includes(b.dataset.act);if(!k&&!view)return;
 if(k==='move'&&Rules.why(s,s.players[s.turn].active?.moves[+b.dataset.move]||{}))return; // cannot be used: the game says why, on this tablet only
 if(!spoken&&canSay()&&b.closest('#battleHUD')){const o=sayable().find(x=>document.querySelector(x.sel)===b);if(o&&Talk.press(o)){stopIt(e);return}}
 if(view)return;
 stopIt(e);if(!online()||actor()!==side||!idle()||game.queue.length)return;
 const a={n:game.acts.length,k,v:b.dataset[k],seed:Math.random()*2**31|0,by:side};Wire.send({t:'act',a});take(a)
},true);
Talk.start({playing:()=>!!game,
 // The microphone is let go after a battle, and iPadOS can leave it deaf until the page is left: start afresh on the card page. Everything is saved.
 released:()=>{if(screen==='pick')location.reload()},
 ready:canSay,turn:()=>!!game&&actor()===side,options:sayable,talking:()=>talking()||!theirsDone()||owed(),
 press(sel){const b=document.querySelector(sel);if(!b)return;spoken=true;try{b.click()}finally{spoken=false}},
 say(o,asked){if(o.kind==='cheer'&&!Clips.pick('say_cheer')){if(coaching||asked)window.Sfx?.play('energy-attach');return} // no recording yet: a sound, and the word on the screen
  const [event,card,attack]=lineOf(o);
  coachSay(asked,o.kind==='ability'?'要用特性，請說：特性！':'請說：'+o.say[0]+'！',event,card,attack)},
 event(name){if(Clips.pick(name))coachSay(false,'',name)}});
/* The spoken instructions. Off: they stay on the screen, and the narrator still calls Pokémon and attacks. Each tablet keeps its own setting.
   asked: the child pressed 再聽一次, so it is said anyway. Listening does not depend on it: talk.js gives its own short sound first. */
let coaching=recall('coach')!==false,line='';
addEventListener('narrator-line',e=>{line=e.detail});
/* 🔊 聲音: music, narrator and battle sounds in five steps, and the instructions on or off. Everything goes through WebAudio gains,
   because iPadOS ignores the volume of a plain audio element. While it is open the game does not listen (soundOpen is part of talking). */
const soundB=document.createElement('button'),sounds=document.createElement('div');soundB.id='stageSound';soundB.type='button';soundB.textContent='🔊 聲音';soundB.title='聲音 Sound';sounds.id='soundPanel';sounds.hidden=true;sounds.setAttribute('role','dialog');sounds.setAttribute('aria-label','聲音 Sound');document.querySelector('.camera').append(soundB,sounds);
const MUSIC=[0,20,48,72,100],near=(list,v)=>list.reduce((a,x,i)=>Math.abs(x-v)<Math.abs(list[a]-v)?i:a,0);
const steps={music:()=>$('stageMusic').getAttribute('aria-pressed')==='true'?near(MUSIC,+$('musicLevel').value):0,voice:()=>near(LOUD,Levels.voice),sfx:()=>near(LOUD,Levels.sfx)};
const ROWS=[['music','🎵 音樂','Music'],['voice','🗣️ 旁白','Narrator'],['sfx','💥 音效','Effects']];
function drawSound(){sounds.innerHTML='<h2>🔊 '+zh('聲音','Sound')+'</h2>'+ROWS.map(([k,t,en])=>{const at=steps[k]();return '<div class="row"><b>'+zh(t,en)+'</b><span role="group" aria-label="'+t+'">'+LOUD.map((x,i)=>'<button type="button" data-loud="'+k+','+i+'" aria-pressed="'+(i===at)+'" class="'+(i&&i<=at?'on':'')+'" aria-label="'+(i?i+' / 4':'關 Off')+'">'+(i?'<i style="height:'+(8+i*7)+'px"></i>':'🔇')+'</button>').join('')+'</span></div>'}).join('')+
 '<div class="row"><b>'+zh('💬 提示','Coaching')+'</b><button type="button" id="stageCoach" aria-pressed="'+coaching+'">'+(coaching?'開 On':'關 Off')+'</button></div>'+(Clips.count?'':'<p>🔊 '+zh('錄音還沒存到這台平板：回到選卡片，按「取得新聲音」。','The recordings are not on this tablet yet.')+'</p>')+'<code>'+esc(Talk.diag())+'</code><button type="button" class="main" data-loud="close">'+zh('好了','Done')+'</button>'}
function soundOpen(){return !sounds.hidden&&!!game}
function setLoud(k,i){
 if(k==='music'){const m=$('musicLevel');keep('music',1);m.value=MUSIC[i];m.oninput();return}
 Levels[k]=LOUD[i];keep('loud:'+k,i);if(k==='sfx')return void window.Sfx?.play('damage-light');
 Clips.volume=Levels.voice;if(i&&!talkingNow()&&!Clips.event('hit','','',readAloud))readAloud('命中！')
}
soundB.addEventListener('click',e=>{e.stopPropagation();sounds.hidden=!sounds.hidden;if(!sounds.hidden)drawSound()});
sounds.addEventListener('click',e=>{e.stopPropagation();const b=e.target.closest('button');if(!b)return;if(b.id==='stageCoach')flipCoach();else if(b.dataset.loud==='close'){sounds.hidden=true;return}else{const [k,i]=b.dataset.loud.split(',');setLoud(k,+i)}drawSound()});
function flipCoach(){coaching=!coaching;keep('coach',coaching);if(!coaching&&Clips.on&&/^(say_|lesson_|try_|tap_)/.test(line))Clips.stop()}
const coachSay=(asked,...x)=>{if(coaching||asked)tell(...x)};
function tell(...x){const was=talker;talker=side;window.refereeSpeak(...x);talker=was}
const clipSaid=document.createElement('p');clipSaid.id='clipSaid';clipSaid.hidden=true;document.querySelector('.camera').append(clipSaid);
addEventListener('narrator',e=>{clipSaid.textContent=e.detail;clipSaid.hidden=!e.detail||watching});
ACT.hideWait=()=>{wait.hidden=true};
/* The two tablets have different rules: no battle until the older one is opened again. */
ACT.renew=()=>location.reload();
function unlike(mineOld){wait.innerHTML='<div><p class="big">'+zh('兩台平板的遊戲版本不一樣','The two tablets have different versions')+'</p><p>'+(mineOld?zh('這台是舊的。按「重新整理」。','This one is older. Press Update.'):zh('另一台是舊的。把它的遊戲關掉，再打開一次。','The other one is older. Close its game and open it again.'))+'</p>'+(mineOld?'<button class="main" data-d="renew">'+zh('重新整理','Update')+'</button>':'<button class="main" data-d="hideWait">'+zh('好','OK')+'</button>')+'</div>';wait.hidden=false}
const stopIt=e=>{e.preventDefault();e.stopImmediatePropagation()};
function take(a){if(a.n!==game.acts.length)return;game.acts.push(a);game.queue.push(a);tellWatchers({t:'act',a});pump()}
/* Play the next action once the last one, with its animation, is over. */
function pump(){
 if(!game||!game.queue.length||document.hidden)return;const a=game.queue[0];
 if(!idle()||(a.k==='ask')!==!!window.Asking()||actor()!==a.by)return stuck();
 since=0;settle();game.queue.shift();game.by=a.by+1;if(a.k!=='ask'){dice=a.seed;talker=a.by}
 if(a.k==='ask'){mulling=true;setTimeout(()=>{mulling=false})}
 const b=document.createElement('button');b.dataset[a.k]=a.v;b.hidden=true;document.body.append(b);replay=true;try{b.click()}finally{replay=false;b.remove()}
 game.n=a.n+1;pending=true
}
// Two sides can only disagree on whose move it is if they drifted apart; ask for the other's copy.
let since=0,pending=false;
function stuck(){if(!idle())return since=0;since||=Date.now();if(Date.now()-since>4000){since=0;if(watching)return askAgain();if(side===0)give();else Wire.send({t:'where',id:game.id,n:-1})}}
const plain=(k,v)=>['photo','log','said'].includes(k)?undefined:v;
const print=()=>hash(JSON.stringify(s,plain));
/* The action is completely over: remember the fingerprint and tell the other tablet. */
function settle(){if(!pending||!idle()||window.Asking())return;pending=false;game.over=Date.now();const h=print();game.sums.set(game.n,h);game.still={n:game.n,s:JSON.stringify(s,plain)};if(!watching)Wire.send({t:'sum',id:game.id,n:game.n,h});tellWatchers({t:'sum',id:game.id,n:game.n,h});check(game.n)}
function check(n){const a=game.sums.get(n),b=game.other?.get(n);if(a===undefined||b===undefined)return;if(a!==b){console.warn('duel: copies differ after action',n);if(watching)askAgain();else if(side===0)give()}}
function give(){settle();const st=game.still||{n:0,s:null};Wire.send({t:'copy',meta:game.meta,n:st.n,s:st.s,acts:game.acts})}
function accept(m){ // the other tablet's copy of the battle, and the actions since then
 const kept=JSON.parse(m.s||'null'),photo=new Map(both().flatMap((d,i)=>d.cards.map((c,n)=>[m.meta.id+'-'+i+'-'+n,c.photo])));
 start(m.meta);if(kept){kept.log=[];kept.said='';for(const p of kept.players)for(const c of [p.active,...p.bench])if(c)c.photo=photo.get(c.id);s=kept;talker=s.turn;$('skipCinema').click();render()}
 game.acts=m.acts.slice(0,m.n);game.n=m.n;game.still={n:m.n,s:m.s};for(const a of m.acts.slice(m.n))take(a)
}
function again(){if(!game||!s.winner)return;tellWatchers({t:'again'});game=null;keep('game',null);theyReady=false;ready=false;home2()}
function home2(){s=fresh();document.querySelector('.camera').classList.remove('stageLive');mine=theirs=null;render();go('pick','')}
/* Each child's name and knockouts over their own Pokémon; whose turn it is glows. */
const board=[0,1].map(i=>{const e=document.createElement('div');e.className='side side'+i;document.querySelector('.camera').append(e);return e});
function score(){document.querySelector('.camera').classList.toggle('won',!!game&&!!s.winner);const live=!!game&&s.setup>=6,who=live?actor():-1;board.forEach((e,i)=>{const p=s.players[i],goal=Rules.goal(s),ko=p?Math.min(goal,6-p.prizes):0,k=live&&p?[p.name,ko,goal,who===i].join('|'):'';if(e.dataset.k===k)return;e.dataset.k=k;e.hidden=!k;if(!k)return;
 e.classList.toggle('now',who===i);e.innerHTML='<b>'+esc(p.name)+'</b><span class="ko" role="img" aria-label="擊倒 '+ko+' / '+goal+'"><small>擊倒</small>'+Array.from({length:goal},(_,n)=>n).map(n=>'<i class="'+(n<ko?'on':'')+'">★</i>').join('')+'</span>'+(i===side&&!watching?'<u>你</u>':'')+(who===i&&i!==side?'<em>出招中</em>':'')});
 // Whose turn it is, in one look: the own screen is bright, the other one is dim and has nothing to press.
 const cam=document.querySelector('.camera'),on=live&&!watching&&!s.winner&&who>=0,mineNow=on&&who===side;
 cam.classList.toggle('mineTurn',mineNow);cam.classList.toggle('theirTurn',on&&!mineNow);cam.classList.toggle('acting',!!game&&!idle());
 whose.hidden=!on;if(on&&whose.textContent!==s.players[side].name+' 的平板')whose.textContent=s.players[side].name+' 的平板';
 if(!on||!mineNow){if(on)hadTurn=false;yours.hidden=true}
 else if(!hadTurn&&idle()&&!document.hidden){hadTurn=true;if(!game.solo&&s.players[side].active){yours.innerHTML='<b>'+Zhuyin.html('換你了！')+'</b>';yours.hidden=false;clearTimeout(yours.t);yours.t=setTimeout(()=>yours.hidden=true,1900);chime([660,880,1320])}}
}
let hadTurn=false;
const yours=document.createElement('div');yours.id='yours';yours.hidden=true;const whose=document.createElement('p');whose.id='whose';whose.hidden=true;const notYet=document.createElement('div');notYet.id='notYet';notYet.setAttribute('role','status');notYet.hidden=true;
document.querySelector('.camera').append(yours,whose,notYet);
function chime(notes){const c=window.GameAudio?.context(),v=window.Levels?.sfx??1;if(!c||!v)return;notes.forEach((f,i)=>{const o=c.createOscillator(),g=c.createGain(),t=c.currentTime+i*.13;o.type='triangle';o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.22*v,t+.02);g.gain.exponentialRampToValueAtTime(.001,t+.5);o.connect(g).connect(c.destination);o.start(t);o.stop(t+.55)})}
// A press at the wrong time is answered: a gentle shake, and whom to wait for.
document.querySelector('.camera').addEventListener('pointerdown',e=>{
 if(!game||watching||game.solo||s.winner||e.target.closest('#stageSound,#stageExit,#soundPanel,#duelWait,#duel,#skipCinema'))return;const who=actor();if(who<0||who===side)return;
 notYet.innerHTML='<b>'+Zhuyin.html('還沒換你')+'</b><span>'+Zhuyin.html('等')+' '+Zhuyin.html(s.players[who].name)+'！</span>';notYet.hidden=false;clearTimeout(notYet.t);notYet.t=setTimeout(()=>notYet.hidden=true,1700);
 const p=document.querySelector('#battleHUD .waitSign');for(const x of [notYet,p])if(x){x.classList.remove('shake');void x.offsetWidth;x.classList.add('shake')}chime([300,240])
},true);
// For the arena: whose Pokémon gets the 你 mark, and how far down the name boxes reach, as a share of its height.
window.DuelMine=()=>game&&!watching&&s.setup>=6?s.players[side]?.active:null;
window.PlateTop=right=>{const e=game&&board[right?1:0];if(!e||e.hidden)return 0;const a=$('arena').getBoundingClientRect(),r=e.getBoundingClientRect(),tag=e.querySelector('em')?.offsetHeight||0;return a.height?(r.bottom+tag+5-a.top)/a.height:0};
/* The panel is drawn as large as fits, so a six-year-old can read it, and a long card never needs scrolling for the buttons. */
function fit(){if(watching)return;const hud=$('battleHUD'),panel=hud.querySelector('.cardPanel');if(!panel||panel.dataset.fit===innerWidth+'x'+innerHeight||!hud.clientHeight)return;let z=panel.style.zoom=Math.min(innerWidth,innerHeight)<560?1.1:innerHeight>innerWidth?1.6:panel.matches('.waiting')?1:1.35;while(z>(innerHeight<480?.5:.62)&&hud.scrollHeight>hud.clientHeight+1)panel.style.zoom=z=Math.round((z-.04)*100)/100;panel.dataset.fit=innerWidth+'x'+innerHeight}
setInterval(()=>{if(pendingCopy&&mine&&theirs&&!lacking&&!CardArena.isBusy()){const c=pendingCopy;pendingCopy=null;accept(c)}score();if(!game)return;const up=s.players[side]?.active;if(up&&!watching&&game.warm!==up.id){game.warm=up.id;Clips.warm(up.name,up.moves.map(m=>m.name))}pump();settle();fit();
 if(!watching&&talker===side&&idle()&&!pending&&game.said!==game.n){if(talking())game.calm=0;else if((game.calm=(game.calm||0)+1)>3){game.said=game.n;Wire.send({t:'said',n:game.n,turn:Clips.left})}}
 if(!watching&&game.greet===game.n&&game.greeted!==game.n&&actor()===side&&idle()&&!pending&&!document.hidden){if(!talking()){game.greeted=game.n;if(s.players[side].active)tell('輪到 '+s.players[side].name+'！','turn_start');else tell('請將一張備戰寶可夢移到戰鬥區。','choose_next')}}
 if(!owed()||talking()||!theirsDone()||game.greet===game.n&&game.greeted!==game.n)calmed=0;else if(++calmed>2)tellChoices();
 if(watching)return watchTick();
 if(game.solo)light();
 const off=!online();if(off&&wait.hidden){wait.innerHTML='<div><p class="big">'+zh('正在重新連線…','Reconnecting…')+'</p><p>'+zh('請把兩台平板都打開，靠近 Wi-Fi。','Keep both tablets awake and on Wi-Fi.')+'</p>'+(gaveUp?'<button class="main" data-d="retry">'+zh('再試一次','Try again')+'</button>':'')+'<button data-d="quit">'+zh('離開','Leave')+'</button></div>';wait.hidden=false;wait.dataset.off='1'}
 else if(!off&&wait.dataset.off){wait.hidden=true;delete wait.dataset.off}
},120);
let gaveUp=false,pendingCopy=null;
ACT.retry=()=>{gaveUp=false;wait.hidden=true;CBNet.back(CBNet.code,side===0)};
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&game&&!CBNet.live&&gaveUp)ACT.retry()});
document.addEventListener('keydown',e=>{if(watching&&e.key==='Escape')e.stopImmediatePropagation();if(!['watch','link'].includes(screen)||!wait.hidden)return;const k=e.key==='Backspace'?'⌫':e.key;root.querySelector('[data-key="'+CSS.escape(k)+'"]')?.click()},true);

/* ---------- messages ---------- */
Wire.on=async(kind,m)=>{
 if(kind==='room'){openWatch();return screen==='room'&&draw()}
 if(kind==='waiting'||kind==='linking')return;
 if(kind==='noroom'){if(game)return gaveUp=true,wait.hidden=true;digits='';leave();return go('link','找不到這個房間，請再看一次號碼。')}
 if(kind==='net'){if(game)return gaveUp=true,wait.hidden=true;leave();return go('link',m?.off?'這台平板沒有網路。':'連不上網路，請再試一次。')}
 if(kind==='lost'){if(game){gaveUp=!m?.bye;wait.hidden=true;if(m?.bye)setTimeout(()=>game&&!CBNet.live&&CBNet.back(CBNet.code,side===0),1500);return}leave();return screen==='pick'?0:go('link','對手離線了。')}
 if(kind==='fresh'){openWatch();theyReady=false;ready=false;lacking=1;if(game)Wire.send({t:'where',id:game.id,n:game.n});if(screen!=='pick'||game)await introduce();return}
 if(kind!=='msg')return;
 if(m.t==='deck'){
  if(!safe(m.d))return;if((m.v||1)!==Rules.V)return unlike((m.v||1)>Rules.V);theirs=m.d;theirField=side===1&&Number.isInteger(m.field)?m.field:null;theirRules=m.rules;if(screen==='pick'&&!game)return;
  if(game&&!m.game)give();await look2()
 }
 else if(m.t==='need'){for(const k of m.keys.slice(0,TEAM)){const f=team.includes(k)&&fact(k);Wire.send({t:'cut',key:k,d:f?.cut?await toData(f.cut):null})}}
 else if(m.t==='cut'){if(theirs?.cards.some(c=>c.key===m.key)){try{if(m.d)cuts.set(m.key,URL.createObjectURL(await toBlob(m.d)))}catch{}lacking=Math.max(0,lacking-1);maybeStart()}}
 else if(m.t==='ready'){theyReady=true;maybeStart()}
 else if(m.t==='start'&&side===1&&!game&&mine&&theirs)start(m);
 else if(m.t==='act'){if(game&&m.a&&m.a.by===1-side&&KINDS[m.a.k])take(m.a)}
 else if(m.t==='said'){if(game){game.heard=m.n;if(m.turn)game.greet=m.n}}
 else if(m.t==='sum'){if(game?.id===m.id){(game.other||=new Map()).set(m.n,m.h);check(m.n)}}
 else if(m.t==='where'){if(game?.id===m.id&&(m.n<0||m.n<game.n)&&(m.n>=0||side===0))give()}
 else if(m.t==='copy'){if(!game||game.id!==m.meta.id||m.acts.length>game.acts.length||side===1)pendingCopy=m}
 else if(m.t==='again')again();
 else if(m.t==='quit'){const on=!!game;leave();if(on){home();note=''}go('pick');wait.innerHTML='<div><p class="big">'+zh('對手離開了','The other player left')+'</p><button class="main" data-d="hideWait">'+zh('好','OK')+'</button></div>';wait.hidden=false}
};

/* ---------- watching ----------
   Another screen (the MacBook, or a TV it casts to) can follow by room number. The tablet that made the room keeps a second,
   separate line open for it, so nothing the watcher does, or does not do, can touch the battle. */
let watchers=false;
const tellWatchers=o=>{if(watchers&&!watching&&side===0)Watch.send(o)};
function openWatch(){if(side===0&&!watching&&CBNet.code&&!(CBWatch.isHost&&CBWatch.code===CBNet.code&&CBWatch.info()))CBWatch.back(CBNet.code,true)}
function showWatchers(){if(watching||side!==0)return;openWatch();setTimeout(()=>{if(!watchers||!mine||!theirs)return;const st=game?.still||{n:0,s:null};Watch.send({t:'watch',v:Rules.V,decks:both(),rules:CardRules,game:game&&{meta:game.meta,n:st.n,s:st.s,acts:game.acts}})})}
Watch.on=async(kind,m)=>{
 if(!watching){ // the tablet that is playing
  if(kind==='fresh'){watchers=true;showWatchers()}
  else if(kind==='lost'){watchers=false;setTimeout(()=>{if(!watching&&side===0&&CBNet.code&&(CBNet.live||game||screen==='room'||theirs)&&!CBWatch.live)CBWatch.back(CBNet.code,true)},3000)}
  else if(kind==='msg'&&m.t==='need'&&Array.isArray(m.keys))for(const k of m.keys.slice(0,TEAM*2)){let d=null;try{if(cuts.has(k))d=await toData(await (await fetch(cuts.get(k))).blob())}catch{}if(watchers)Watch.send({t:'cut',key:k,d})}
  else if(kind==='msg'&&m.t==='where')showWatchers();
  return
 }
 if(kind==='noroom'||kind==='lost'||kind==='net'){if(kind!=='lost'&&!game)go('see',kind==='net'?'連不上網路，再試一次…':'還沒找到房間 '+digits+'，再找一次…');return void setTimeout(()=>{if(watching&&!CBWatch.live)rejoin()},kind==='lost'?1200:2500)}
 if(kind!=='msg')return;
 if(m.t==='watch'){
  if(!Array.isArray(m.decks)||m.decks.length!==2||!m.decks.every(safe)||!m.rules?.attacks)return;if((m.v||1)!==Rules.V)return go('see','遊戲版本不一樣，請把兩邊都重新打開');asked=0;
  window.CardRules=m.rules;[mine,theirs]=m.decks;const need=[...new Set(m.decks.flatMap(d=>d.cards).filter(c=>c.cut&&!cuts.has(c.key)).map(c=>c.key))];lacking=need.length;if(lacking){Watch.send({t:'need',keys:need});clearTimeout(slowCut);slowCut=setTimeout(()=>{lacking=0},20000)}
  if(m.game)pendingCopy=m.game;if(!game)go('see',m.game?'準備中…':'等兩位訓練家準備好…')
 }
 else if(m.t==='cut'){if(lacking&&[mine,theirs].some(d=>d?.cards.some(c=>c.key===m.key))){try{if(m.d)cuts.set(m.key,URL.createObjectURL(await toBlob(m.d)))}catch{}lacking=Math.max(0,lacking-1)}}
 else if(m.t==='act'){const a=m.a;if(pendingCopy){if(a.n===pendingCopy.acts.length)pendingCopy.acts.push(a)}else if(game&&KINDS[a?.k]){if(a.n>game.acts.length||game.queue.length>5)askAgain();else take(a)}}
 else if(m.t==='sum'){if(game?.id===m.id){(game.other||=new Map()).set(m.n,m.h);check(m.n)}}
 else if(m.t==='again'){game=pendingCopy=null;clearStage();go('see','等下一場對戰…')}
 else if(m.t==='quit'){game=pendingCopy=null;clearStage();go('see','對戰結束了，等下一場…')}
};
let slowCut=0,asked=0,muted=false;
PLAN.see=()=>top('unwatch',zh('觀戰','Watching'))+'<div class="center"><div class="code huge">'+[...digits].map(c=>'<b>'+c+'</b>').join('')+'</div><p class="big" role="status">'+esc(note)+'</p></div>';
const clearStage=()=>{s=fresh();document.querySelector('.camera').classList.remove('stageLive');render()};
const rejoin=()=>{Watch.forget();CBWatch.back(digits,false)};
function askAgain(){if(Date.now()-asked<4000)return;asked=Date.now();Watch.send({t:'where'})}
function look3(){watching=true;side=0;document.body.classList.add('watching');meet();Watch.forget();CBWatch.join(digits);go('see','找房間 '+digits+'…')}
function unwatch(){watching=false;side=-1;game=pendingCopy=null;mine=theirs=null;digits='';document.body.classList.remove('watching');delete wait.dataset.off;wait.hidden=true;CBWatch.leave();Watch.forget();clearStage();boot()}
let earRun=0;
ACT.ear=()=>go('ear');ACT.earOut=()=>{earRun++;boot()};
ACT.earGo=async()=>{const run=++earRun,marks=Talk.TRIES.map(()=>'・');root.querySelector('[data-d=earGo]').hidden=true;GameAudio.context();
 const show=(big,small)=>{if(run!==earRun||screen!=='ear')return;$('earSay').innerHTML=big;$('earGot').textContent=marks.join(' ')+(small?'　'+small:'')};
 const x=await Talk.ear((i,what,text)=>{if(what==='ok'||what==='no')marks[i]=what==='ok'?'✓':'✕';show(what==='say'?'🎤 '+zh('請說：充能','Say it now'):what==='wait'?zh('等一下…','Wait…'):what==='no'?zh('沒有聽到','Nothing heard'):'✓ '+esc(text),(i+1)+' / '+marks.length)},()=>run!==earRun);
 if(!x||run!==earRun)return;show((x.best?'✓ '+zh('可以用說的！','Voice works here'):zh('這裡要用點的','Voice did not work here'))+'<code>'+esc(x.code)+'</code>');$('earGot').insertAdjacentHTML('afterend','<p>'+zh('請拍下這個畫面，傳給 Claude','Please send Claude a photo of this screen')+'</p>')};
ACT.unwatch=unwatch;ACT.watch=()=>{digits='';go('watch')};
function watchTick(){const off=!CBWatch.live,w=$('watchBar');const who=actor(),line=off?'正在重新連線…':s.winner?'🏆 '+s.winner+' 獲勝！':s.said||(who<0?'':'輪到 '+s.players[who].name);if(caption.textContent!==line){caption.textContent=line;caption.classList.toggle('long',line.length>34)}document.body.classList.toggle('won',!!s.winner);w.querySelector('[data-w=full]').hidden=!document.documentElement.requestFullscreen}
const caption=document.createElement('p');caption.id='watchSaid';document.querySelector('.camera').append(caption);
const bar2=document.createElement('div');bar2.id='watchBar';bar2.innerHTML='<button data-w="mute" aria-pressed="false">🔊 聲音：開</button><button data-w="full">⛶ 全螢幕</button>';document.querySelector('.camera').append(bar2);
const sound=GameAudio.context;GameAudio.context=()=>watching&&muted?null:sound();
bar2.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;e.stopPropagation();
 if(b.dataset.w==='full')return document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen().catch(()=>{});
 muted=!muted;b.setAttribute('aria-pressed',muted);b.textContent=muted?'🔇 聲音：關':'🔊 聲音：開';if(($('stageMusic').getAttribute('aria-pressed')==='true')===muted)$('stageMusic').click()});
function watchPanel(st){
 const who=actor(),row=c=>'<li><b>'+esc(c.name)+'</b><span>HP '+remaining(c)+' / '+c.hp+(c.status.length?'・'+esc(c.status.join('・')):'')+'</span><i>'+'★'.repeat(Math.min(8,c.energy.length))+'</i></li>';
 return '<section class="cardPanel waiting watch"><div class="cpTitle"><b>'+(who<0?'':'輪到 '+esc(st.players[who].name))+'</b></div><div class="two">'+st.players.map((p,i)=>'<div class="'+(i===who?'now':'')+'"><h3>'+esc(p.name)+'</h3><ul>'+[p.active,...p.bench].filter(Boolean).map(row).join('')+'</ul></div>').join('')+'</div></section>'
}

/* ---------- the lesson ----------
   About a minute against the coach, on this tablet alone, all of it spoken: 充能, 結束回合, 換人, a name, an attack.
   The words of each step come up by themselves, and the microphone opens. The battle's own backup stays: a press after
   three misses, or where the browser cannot listen.
   Three of the child's own cards play with their printed numbers; the chosen team and the binder are only read.
   The other card starts nearly beaten and all stars but one are already lit, so that one attack wins. */
const LINES={lesson_energy:'歡迎來到戰鬥教室！先來充能吧！',lesson_end:'第一回合不能攻擊，先結束回合吧！',lesson_foe:'對手要攻擊了！',lesson_switch:'受傷了！換一隻上場吧！',lesson_name:'想換誰，就說牠的名字！',lesson_attack:'大聲說出招式的名字！',lesson_done:'太棒了！你學會了！去找對手吧！'};
const coach=document.createElement('div');coach.id='coach2';coach.hidden=true;document.querySelector('.camera').append(coach);
let casting=null,lessonRun=0;
/* Cards with a one-energy attack that has no extra rules; a moving character and a recorded attack come first. */
function cast(){
 if(casting?.kid===kid)return casting.three;const list=[];
 for(const k of new Set(slots().filter(Boolean))){const f=fact(k);if(!f?.stats||!fights(k)||!Rules.official(f.stats))continue;const c=Rules.build(f.stats,'family'),i=c.moves.findIndex(m=>m.cost===1&&m.damage>=20&&!m.rules&&!m.blocked);
  if(i<0||c.prize>1||c.official.abilities.some(a=>a.k)||list.some(x=>label(x.k)===label(k)))continue;list.push({k,c,i,n:(f.cut?4:0)+(c.moves[i].extra?0:2)+(Clips.pick('say_attack','',c.moves[i].name)?.a?1:0)})}
 list.sort((a,b)=>b.n-a.n);const hit=(a,b)=>Rules.damage(a.c.moves[a.i].damage,a.c,b.c);let three=null;
 // star: attacks and wins. foe: hits first. early: is hit, then goes back to the bench for the one energy it has.
 for(const star of list){for(const foe of list){if(foe===star||!hit(star,foe))continue;const early=list.find(x=>x!==star&&x!==foe&&x.c.retreat<=1&&hit(foe,x)>0&&hit(foe,x)<x.c.hp);if(early){three=[early,star,foe];break}}if(three)break}
 casting={kid,three};return three
}
async function lesson(){
 const three=cast();if(!three||CBNet.live)return;const run=++lessonRun,on=()=>run===lessonRun&&!!game?.solo;meet();side=0;
 const one=async({k})=>{const f=fact(k);if(f.cut)cuts.set(k,URL.createObjectURL(f.cut));return {key:k,name:label(k),photo:await small(binder.cards[k].image),stats:f.stats,motion:f.motion||null,cut:f.cut?{facing:f.facing,h:f.h}:null}};
 const [a,b,c]=await Promise.all(three.map(one));if(run!==lessonRun||screen!=='pick')return;mine={name:NAMES[kid]||kid,cards:[a,b]};theirs={name:'教練',cards:[c]};
 const m={id:'lesson'+Date.now(),mode:'family',field:Math.random()*Fields.FIELDS.length|0};game={id:m.id,meta:m,n:0,acts:[],queue:[],sums:new Map(),solo:true,want:''};talker=0;stage(m);
 const next=fresh();Object.assign(next,{mode:'family',setup:6,first:0,turn:0,tutorial:true});next.players=both().map((d,i)=>build(d,i,m));
 const star=next.players[0].bench[0],foe=next.players[1].active,my=three[1].i,his=three[2].i;next.players[0].prizes=7-Rules.goal(next);star.energy=['萬用'];foe.energy=['萬用'];foe.damage=foe.hp-Math.min(foe.hp,Rules.damage(star.moves[my].damage,star,foe));game.teams=teamsOf(next);s=next;render();setTimeout(()=>{if(on())$('skipCinema').click()},1500);
 const until=async(f,times=3)=>{let calm=0;while(on()&&calm<times){await new Promise(ok=>setTimeout(ok,80));calm=on()&&f()?calm+1:0}if(!on())throw 0};
 const quiet=()=>until(()=>idle()&&!pending&&!game.queue.length&&!talking()&&!document.hidden);
 const show=async(step,event)=>{await quiet();coach.innerHTML='<small>🎓 '+step+' / 5</small><b>'+esc(LINES[event])+'</b>'+(Talk.state().tapping?'<small>👆 '+zh('現在聽不到，點亮亮的按鈕','Tap the glowing button')+'</small>':'');coach.hidden=false;coachSay(false,LINES[event],event);await new Promise(ok=>setTimeout(ok,coaching?150:1800));await quiet()};
 // The words to say come up by themselves; the step is over when the game has done it.
 const speak=async(sel,done)=>{const n=game.n;game.want='#battleHUD '+sel;const o=sayable()[0];if(o)Talk.press(o);let gone=0;
  // The words never leave the screen before they are said, also after ✕.
  const back=()=>{const v=Talk.state();if(v.ask||v.tapping||talking()||!canSay())gone=0;else if(++gone>6){gone=0;const x=sayable()[0];if(x)Talk.press(x)}};
  await until(()=>{if((done||(()=>game.n>n))())return true;back();return false},1);game.want='';light()};
 try{
  await show(1,'lesson_energy');await speak('[data-act="attach"]');
  await show(2,'lesson_end');await speak('[data-act="end"]');
  await show(3,'lesson_foe');take({n:game.acts.length,k:'move',v:his,seed:Math.random()*2**31|0,by:1});await until(()=>game.n===game.acts.length);
  await show(3,'lesson_switch');await speak('[data-act="bench"]',()=>!!document.querySelector('#battleHUD [data-swap]'));
  await show(4,'lesson_name');await speak('[data-swap="0"]');
  await show(5,'lesson_attack');await speak('[data-move="'+my+'"]');
  keep('lesson:'+kid,1);await show(5,'lesson_done');coach.insertAdjacentHTML('beforeend','<button class="main" data-l="end">'+zh('去選卡','Pick cards')+'</button><button data-l="more">'+zh('再練一次','Once more')+'</button>')
 }catch(e){if(e)console.error('duel: lesson',e)}
}
function endLesson(){lessonRun++;coach.hidden=true;Clips.stop();window.speechSynthesis?.cancel();$('skipCinema').click();home();
 // iPadOS can leave the microphone deaf until the page is left: start the page afresh, the binder and the team are saved.
 const v=Talk.state();if(v.careful&&v.deaf){location.reload();return true}}
/* The button that comes next glows. */
function light(){const want=game.want&&wait.hidden?document.querySelector(game.want):null;for(const e of document.querySelectorAll('#battleHUD .lit'))if(e!==want)e.classList.remove('lit');want?.classList.add('lit')}
coach.addEventListener('click',e=>{const d=e.target.closest('button')?.dataset.l;if(!d)return;e.stopPropagation();if(!endLesson()&&d==='more')lesson()});
ACT.lesson=lesson;

/* ---------- what the child can say now ----------
   In place of the full card: only what is possible at this moment, each with its exact words. 🃏 shows the whole card for this turn. */
let fullCard='';const turnKey=st=>game.id+':'+st.turn+':'+st.players[st.turn].turns;
window.DuelFold=()=>game&&!game.solo&&!watching?'<button class="peek" data-menu="list">🎤 '+Zhuyin.html('你可以說')+'…</button>':'';
window.DuelMenu=(st,powers,swapWhy,head)=>{
 if(!game||game.solo||watching||fullCard===turnKey(st))return null;const p=st.players[st.turn],c=p.active,rows=[],later=[];
 const row=(attr,icon,word,side='',or='')=>rows.push('<button class="sayRow" '+attr+'><i>'+icon+'</i><span><b>'+Zhuyin.html(word)+'</b>'+(or?'<small>或 '+Zhuyin.html(or)+'</small>':'')+'</span><strong>'+side+'</strong></button>');
 if(!p.attached)row('data-act="attach"','⚡','充能','＋1');
 if(Rules.house(st)&&!p.cheer&&!Rules.whyCheer(st))row('data-act="cheer"','📣','加油','＋'+Rules.CHEER);
 c.moves.forEach((m,i)=>{const why=Rules.why(st,m);if(why)later.push(esc(m.name)+'：'+esc(why));else row('data-move="'+i+'"','⚔️',m.name,esc(m.rules?m.text:m.damage||''),NUM[i]?'招式'+NUM[i]:'')});
 powers.forEach((u,i)=>{if(!u.why)row('data-ability="'+i+'"','✨','特性','<small>'+esc((u.c===c?'':u.c.name+'：')+u.a.name)+'</small>')});
 if(!swapWhy)row('data-act="bench"','🔄','換人',c.retreat?'<small>用 '+c.retreat+' 能量</small>':'');
 row('data-act="end"','✅','結束回合');
 return '<section class="cardPanel sayMenu">'+head+'<div class="cpEnergy"><span>能量</span><span class="have">'+(c.energy.length?'★'.repeat(c.energy.length):'<small>還沒有</small>')+'</span>'+(c.status.length?'<span class="tag status">'+esc(c.status.join('・'))+'</span>':'')+(p.cheer==='on'?'<span class="tag">📣 ＋'+Rules.CHEER+'</span>':'')+'</div>'+gritNote(p)+
  '<div class="sayHead"><b>🎤 '+Zhuyin.html('你可以說')+'：</b><button class="peek" data-menu="hear" aria-label="再聽一次">🔊</button><button class="peek" data-menu="full">🃏 看卡片</button></div><div class="sayRows">'+rows.join('')+'</div>'+(later.length?'<p class="cpNote later">'+later.join('<br>')+'</p>':'')+'</section>'
};
document.addEventListener('click',e=>{const k=e.target.closest('[data-menu]')?.dataset.menu;if(!k||!game)return;if(k==='hear')return tellChoices(true);fullCard=k==='full'?turnKey(s):'';render()});
/* The words are read out once for each choice, before the microphone opens. One 請說, then only the words. */
let calmed=0;
const lineOf=o=>['ask','swap','promote'].includes(o.kind)&&Clips.pick('say_card',o.name)?['say_card',o.name]:({act:[{充能:'say_energy',換人:'say_switch',結束回合:'say_end_turn',加油:'say_cheer'}[o.say[0]]||'none'],attach:['say_energy'],end:['say_end_turn'],bench:['say_switch'],ask:['say_card',o.say[0]],move:['say_attack','',o.say[0]],swap:['say_card',o.say[0]],promote:['say_card',o.say[0]],ability:['say_ability']})[o.kind]||['none'];
const choices=()=>sayable().filter(o=>o.kind!=='back'&&!document.querySelector(o.sel)?.matches('[aria-disabled=true]'));
const choiceKey=()=>game.n+'|'+choices().map(o=>o.sel+o.say[0]).join();
const owed=()=>coaching&&Levels.voice>0&&!!game&&!game.solo&&!watching&&!Talk.state().ask&&canSay()&&game.told!==choiceKey();
function tellChoices(asked){const list=choices();game.told=choiceKey();if(!list.length)return;
 const steps=list.map(o=>{const r=Clips.pick(...lineOf(o));return r?{clip:r}:o.kind==='cheer'?null:{say:o.say[0]+'。'}}).filter(Boolean);
 if(!Clips.list(steps,readAloud))coachSay(asked,'你可以說：'+list.map(o=>o.say[0]).join('、')+'。')}

/* ---------- the panel while the other player acts ---------- */
window.DuelPanel=(st,ask)=>{
 if(!game||st.winner||ask?.coins)return null;if(watching)return watchPanel(st);const who=actor();if(who===side||who<0)return null;
 const me=st.players[side],foe=st.players[who],pic=c=>'<img src="'+esc(c.photo)+'" alt="">',row=c=>c?'<li>'+pic(c)+'<b>'+esc(c.name)+'</b><meter min="0" max="'+c.hp+'" value="'+remaining(c)+'"></meter><span>HP '+remaining(c)+(c.status.length?'・'+esc(c.status.join('・')):'')+'</span></li>':'';
 return '<section class="cardPanel waiting waitSign"><div class="waitFor">'+(foe.active?pic(foe.active):'')+'<div><b>⏳ '+Zhuyin.html('等')+' '+Zhuyin.html(foe.name)+'</b>'+(foe.active?'<span>'+esc(foe.active.name)+'</span>':'')+'</div></div>'+gritNote(me)+'<p class="cpNote">'+esc(me.name)+' 的隊伍</p><ul>'+row(me.active)+me.bench.map(row).join('')+'</ul></section>'
};
// Nothing of a tablet battle goes into the MacBook game's own save, and there is no undo between two players.
persist=()=>{};snapshot=()=>{};
addEventListener('beforeunload',()=>{if(game)saveGame()});
document.body.dataset.binder='true';document.body.dataset.phase='battle';
window.__test={sayable,want:()=>game?.want,watching:()=>({watching,watchers,live:CBWatch.live,lacking,copy:!!pendingCopy,said:caption.textContent}),why:()=>({side,hidden:document.hidden,wait:wait.hidden,actor:actor(),idle:idle(),pending,queue:game?.queue.length,buttons:document.querySelectorAll('#battleHUD button').length,talking:talking(),theirs:theirsDone(),by:game?.by,heard:game?.heard,n:game?.n,left:Clips.left,said:game?.said,greet:game?.greet,greeted:game?.greeted,talker,over:game?.over&&Date.now()-game.over,solve:__test.solve(),ear:Talk.state(),panel:document.querySelector('#battleHUD').innerText.slice(0,300)}),look:()=>s.players.map(p=>[p.prizes,p.bench.length,p.active&&{n:p.active.name,hp:p.active.hp,d:p.active.damage,e:p.active.energy.length,m:p.active.moves.map(m=>[m.name,m.damage,Rules.why(s,m)])}]),state:()=>({screen,kid,page,look,team:[...team],side,code:CBNet.code,live:CBNet.live,relay:CBNet.relay,game:game&&{id:game.id,n:game.n,acts:game.acts.length,queue:game.queue.length},actor:actor(),idle:idle(),print:game?print():0,winner:s.winner,busy:CardArena.isBusy()}),solve:()=>{const st=s;if(actor()!==side||!idle())return null;const a=window.Asking();if(a)return '[data-ask]:not([disabled])';if(st.players.some(p=>!p.active))return '[data-promote]';if(!Rules.whyCheer(st))return '[data-act=cheer]';const p=st.players[st.turn],foe=st.players[1-st.turn].active,can=p.active.moves.map((x,i)=>[Rules.why(st,x)||game.acts.length>80&&!Rules.damage(Number(x.damage)||0,p.active,foe)?-1:Number(x.damage)||0,i]).filter(x=>x[0]>=0).sort((a,b)=>b[0]-a[0]),m=can.length?can[0][1]:-1;if(!p.attached)return '[data-act=attach]';return m>=0?'[data-move="'+m+'"]':'[data-act=end]'}};
boot()
})();
