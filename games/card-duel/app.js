'use strict';
const $=id=>document.getElementById(id), esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const types=['無','草','火','水','雷','超','鬥','惡','鋼','龍','無色','妖精'];
const effects=[
['火焰噴射','火','ray','flamethrower|火焰放射|噴射火焰|かえんほうしゃ'],['火球','火','burst','fireball|fire blast|大字爆炎|だいもんじ'],['烈焰旋風','火','ring','fire spin|火焰旋渦|火焰漩渦|ほのおのうず'],['燃燒衝撞','火','slash','flare blitz|閃焰衝鋒'],['熔岩爆裂','火','burst','lava|magma|熔岩|岩漿'],['火花散射','火','burst','ember|spark|火花'],['炎柱','火','ray','inferno|flame pillar|炎柱'],['水槍','水','ray','water gun|水槍|みずでっぽう'],['水砲','水','ray','hydro pump|水炮|水砲|ハイドロポンプ'],['巨浪','水','ring','surf|tidal|衝浪|なみのり'],['泡沫','水','burst','bubble|泡沫|あわ'],['水流尾','水','slash','aqua tail|水流尾'],['水流噴射','水','ray','aqua jet|水流噴射'],['漩渦','水','ring','whirlpool|漩渦|うずしお'],['冰凍光束','冰','ray','ice beam|冰凍光束|れいとうビーム'],['暴風雪','冰','burst','blizzard|暴風雪|ふぶき'],['冰錐','冰','ray','icicle|冰錐|冰柱'],['寒霜','冰','ring','freeze|frost|寒霜|凍結'],['雷電','雷','ray','thunderbolt|十萬伏特|10まんボルト'],['落雷','雷','ray','thunder|打雷|落雷|かみなり'],['電球','雷','burst','electro ball|電球'],['電網','雷','ring','electroweb|電網'],['電光衝刺','雷','slash','volt tackle|伏特攻擊|ボルテッカー'],['電磁脈衝','雷','ring','discharge|放電|ほうでん'],['藤鞭','草','slash','vine whip|藤鞭|つるのムチ'],['飛葉','草','slash','razor leaf|飛葉快刀|はっぱカッター'],['種子炸彈','草','burst','seed bomb|種子炸彈'],['陽光束','草','ray','solar beam|日光束|ソーラービーム'],['花瓣風暴','草','ring','petal|花瓣'],['寄生種子','草','burst','leech|寄生'],['草原旋風','草','ring','leaf storm|飛葉風暴'],['精神光束','超','ray','psybeam|psybeam|精神光線|サイケこうせん'],['念力','超','ring','psychic|confusion|念力|精神強念|ねんりき'],['暗影球','幽靈','burst','shadow ball|暗影球|シャドーボール'],['暗影爪','幽靈','slash','shadow claw|暗影爪'],['幻影波','超','ring','illusion|幻影|幻象'],['催眠','超','ring','hypnosis|sleep|催眠|睡眠|さいみん'],['精神衝擊','超','ray','psyshock|精神衝擊'],['能量吸收','超','burst','drain|absorb|吸收'],['拳擊','鬥','slash','punch|拳|パンチ'],['飛踢','鬥','slash','kick|踢|キック'],['地震','地','ring','earthquake|地震|じしん'],['岩石投擲','岩','burst','rock throw|rock slide|落石|岩崩'],['沙塵暴','地','ring','sandstorm|沙暴|沙塵'],['撞擊','無色','slash','tackle|撞擊|たいあたり'],['重踏','地','ring','stomp|重踏'],['連續抓擊','鬥','slash','fury swipes|scratch|亂抓|抓|ひっかく'],['斬擊','鋼','slash','slash|cut|斬|劈開'],['鋼鐵光束','鋼','ray','steel beam|metal beam|鋼鐵光束'],['金屬爪','鋼','slash','metal claw|金屬爪'],['鐵頭','鋼','slash','iron head|鐵頭'],['磁力場','鋼','ring','magnet|磁力'],['龍之波動','龍','ray','dragon pulse|龍之波動'],['龍息','龍','ray','dragon breath|龍息'],['流星群','龍','burst','draco meteor|流星群'],['龍爪','龍','slash','dragon claw|龍爪'],['毒霧','毒','ring','poison gas|毒霧'],['毒刺','毒','ray','poison sting|毒針|毒刺'],['毒液','毒','burst','venom|sludge|毒液|污泥'],['咬擊','惡','slash','bite|crunch|咬住|咬碎|かみつく'],['暗黑波','惡','ray','dark pulse|惡之波動'],['旋風','風','ring','gust|twister|whirlwind|旋風|起風|かぜおこし'],['空氣斬','風','slash','air slash|空氣斬'],['疾速攻擊','風','slash','quick attack|電光一閃|でんこうせっか'],['音波','風','ring','sound|supersonic|音波'],['妖精光芒','妖精','ray','fairy|dazzling|妖精|魔法閃耀'],['月光','妖精','ring','moon|月光|月亮'],['治療之光','療','ring','heal|recover|治癒|回復|療傷'],['防護屏障','鋼','ring','protect|barrier|防護|屏障'],['高速星星','無色','burst','swift|高速星星'],['能量爆發','無色','burst','energy|blast|能量|爆發'],['普通衝擊','無色','slash','hit|slam|拍擊|重擊']
,['岩石爆擊','岩','meteor','岩石爆擊|岩石封鎖|rock tomb|がんせきふうじ'],['蟲絲天網','蟲','ring','蟲絲|吐絲|蟲鳴|蟲咬|蟲之抵抗|bug buzz|bug bite|string shot|むしのさざめき|いとをはく'],['幽靈夜襲','幽靈','burst','幽靈|幽魂|鬼火|暗夜魔影|night shade|phantom force|たたりめ|ナイトヘッド'],['一般・高速衝擊','無色','slash','一般・高速衝擊|高速度衝擊|body slam|泰山壓頂'],['飛行・暴風','風','ring','飛行・暴風|暴風$|hurricane|ぼうふう'],['地面・大地之力','地','ring','大地之力|earth power|だいちのちから']];
const colors={'火':'#ff612c','水':'#29abff','冰':'#a5f4ff','雷':'#ffe653','草':'#71ef69','超':'#d97dff','鬥':'#f49e54','地':'#d4a474','鋼':'#d3e6ff','龍':'#ff8de5','毒':'#b2f045','惡':'#b588f3','風':'#e1faff','妖精':'#ffc0ed','療':'#81ffe0','無色':'#fff'};
const names={};
function battleName(key,name,card){
 try{const alias=localStorage.getItem('cardAlias:'+key);if(alias)return alias}catch{}
 if(card?.stats?.status==='verified'&&(card.stats.nameZh||card.stats.nameOriginal))return card.stats.nameZh||card.stats.nameOriginal;
 if(/^me55[|]/.test(key))return '週年紀念卡 #'+(card?.number||'?');
 return Object.hasOwn(names,name)?names[name]:name
}
document.addEventListener('click',e=>{
 const i=e.target.closest('[data-rename]')?.dataset.rename;if(i==null)return;
 const card=s.players[i].active;if(!card?.binderKey)return;
 const value=prompt('輸入卡面名稱，這台裝置會記住。',card.name)?.trim();if(!value)return;
 const label=value.slice(0,40);
 try{localStorage.setItem('cardAlias:'+card.binderKey,label)}catch{}
 for(const pl of s.players)for(const c of [pl.active,...pl.bench])if(c?.binderKey===card.binderKey)c.name=label;
 render()
});
const KIN={水:['水','冰'],鬥:['鬥','地','岩'],超:['超','幽靈','妖精'],惡:['惡','毒','幽靈'],草:['草','蟲','毒'],火:['火'],雷:['雷'],鋼:['鋼'],龍:['龍'],妖精:['妖精'],無色:['無色','風']};
function fxFor(move,type){
 const name=String(move),kin=KIN[type]||KIN.無色,exact=effects.find(e=>e[0]===name);
 const best=exact||effects.map(e=>({e,m:name.match(new RegExp(e[3],'i'))})).filter(x=>x.m).sort((a,b)=>(b.m[0].length-a.m[0].length)||Number(b.e[1]===type)-Number(a.e[1]===type))[0]?.e;
 if(best)return type==='無色'||kin.includes(best[1])||!['鬥','鋼','無色','惡','風','地'].includes(best[1])?best:[best[0],kin[0],best[2],best[3]];
 const mine=effects.filter(e=>e[1]===type),own=(mine.length>3?mine:effects.filter(e=>kin.includes(e[1]))).filter(e=>e[0]!=='催眠');let h=7;for(const c of name)h=(h*31+c.codePointAt(0))>>>0;
 return own[h%own.length]
}
const bigLimit=()=>{try{return localStorage.getItem('bigLimit')==='on'}catch{return false}};
const emptyPlayer=n=>({name:n,active:null,bench:[],prizes:6,turns:0,drawn:false,attached:false,retreated:false,supporter:false});
const fresh=()=>({family:true,mode:'family',teamSize:5,binder:true,players:[emptyPlayer('Nora'),emptyPlayer('Lucas')],turn:0,first:0,setup:0,log:[],winner:null,said:''});
let s=fresh(),history=[],voice=true,stream=null,autoTimer=null,reading=false,photo='',attackMove=null;
try{const saved=localStorage.getItem('referee-v1');if(saved){s=JSON.parse(saved);if(![4,5].includes(s.teamSize))s.teamSize=s.setup>0&&s.players.some((p,i)=>Number(!!p.active)+p.bench.length+(s.scans?.[i]?.length||0)>4)?5:4;if(s.family&&s.setup>0&&s.setup<6)s.setup=1;if(s.players[0].name===s.players[1].name){s.players[0].name='Nora';s.players[1].name='Lucas'}}}catch{}
if(!s.binder){s=fresh()}
const welcome='歡迎訓練家！從同步的收藏卡冊各挑五張寶可夢卡，不需要相機或能量卡。';
const familySteps=[welcome,'請每人準備四張卡。四張並排，一次拍照，第一張先上場。','先攻第一回合只能充能，不能攻擊。','各放一張在戰鬥區、其餘放在備戰區。請依照剛才的順序排好卡片。','每回合可以給一隻寶可夢一個萬用能量。家庭對戰的攻擊會用掉能量。先擊倒三隻獲勝。','確認兩隊的卡片。缺少所需卡片的招式可改用一能量的練習撞擊，造成十點傷害。'];
const steps=['歡迎兩位訓練家！先輸入你們的訓練家名稱，並各自準備一副六十張卡的牌組，分開洗牌。','猜拳或擲硬幣決定先攻玩家。選擇先攻後，每人抽七張手牌。','檢查初階寶可夢。沒有初階寶可夢時，展示手牌，重新洗牌再抽七張；對手可依規則補抽。','每位玩家將一張初階寶可夢背面朝上放在戰鬥區，最多五張初階寶可夢放在備戰區。','各自從牌庫頂端放六張獎賞卡，背面朝上，不要查看。','一起翻開戰鬥區及備戰區的卡片。請逐張掃描或輸入卡片，讓裁判認識它們！'];
function persist(){try{localStorage.setItem('referee-v1',JSON.stringify(s))}catch{$('ocrStatus').textContent='儲存空間不足，請勿重新整理，否則可能遺失本場進度。'}}
function snapshot(){history.push(JSON.stringify(s)); if(history.length>30)history.shift()}
const spoken=t=>String(t).replace(/\s*[δ★]/g,'').replace(/屬性：空/g,'屬性空').replace(/&/g,'和').replace(/([\u3400-\u9fff！，。：])\s+|\s+(?=[\u3400-\u9fff])/g,'$1');
let narrator=null;
function pickNarrator(){const all=window.speechSynthesis?.getVoices()||[],tw=all.filter(v=>v.lang.replace('_','-')==='zh-TW');narrator=tw.find(v=>/premium|高級|高品質|高音質/i.test(v.name))||tw.find(v=>/enhanced|增強/i.test(v.name))||tw.find(v=>/mei-?jia|美佳/i.test(v.name))||tw[0]||all.find(v=>/^(zh|cmn)/i.test(v.lang)&&!/HK|yue|MO$/i.test(v.lang))||null}
pickNarrator();window.speechSynthesis?.addEventListener?.('voiceschanged',pickNarrator);
const dice=()=>(window.Dice||Math.random)();
function readAloud(t){return new Promise(ok=>{if(!window.speechSynthesis)return ok();if(!narrator)pickNarrator();const u=new SpeechSynthesisUtterance(spoken(t));u.lang='zh-TW';u.rate=.95;u.pitch=.95;u.volume=window.Levels?.voice??1;if(narrator)u.voice=narrator;const end=()=>{clearTimeout(late);ok()},late=setTimeout(end,3000+t.length*400);u.onend=u.onerror=end;speechSynthesis.speak(u);setTimeout(()=>{if(!speechSynthesis.speaking&&!speechSynthesis.pending)end()},1500)})}
function hush(){window.Clips?.stop();window.speechSynthesis?.cancel()}
function speak(t,event,card,attack){if(!voice||window.Quiet?.())return;if(event?window.Clips?.event(event,card,attack,readAloud):window.Clips?.play(t,readAloud))return;hush();readAloud(t)}
function say(t,record=true){s.said=t;$('narration').textContent=t;if(record){s.log.unshift(t);s.log=s.log.slice(0,35)}speak(t);persist()}
function remaining(c){return Math.max(0,c.hp-c.damage)}
const staging=()=>s.family&&s.setup===1
const queue=i=>s.scans?.[i]||[]
const count=i=>Number(!!s.players[i].active)+s.players[i].bench.length
const total=i=>count(i)+queue(i).length
const teamSize=()=>5;
const scanner=()=>[0,1].find(i=>total(i)<teamSize())
const reviewer=()=>[0,1].find(i=>queue(i).length)
function cue(){let i=scanner();return i==null?'兩隊卡片到齊！確認隊伍後開始對戰。':s.players[i].name+'，請從自己的卡冊選擇五張卡。'}
function lineup(){return window.SetupUI?.lineup()||''}

function render(){if(window.scheduleReads)scheduleReads();const p=s.players[s.turn],live=s.setup>=steps.length&&!s.winner;
$('board').innerHTML=s.players.map((p,i)=>{let c=p.active;let pct=c?remaining(c)/c.hp*100:0;return '<div class="player '+(i===s.turn&&live?'turn':'')+'"><div class="row"><h3>'+esc(p.name)+'</h3><span class="chip">'+(s.family?'擊倒 '+Math.min(Rules.goal(s),6-p.prizes)+' / '+Rules.goal(s):'剩餘獎賞 '+p.prizes+' 張')+'</span></div>'+(c?'<div class="row"><span class="name">'+esc(c.name)+'</span><b>'+remaining(c)+' / '+c.hp+' HP</b></div><div class="health '+(pct<30?'low':'')+'"><div style="width:'+pct+'%"></div></div><span class="chip">'+esc(c.type)+'</span><span class="chip">能量 '+c.energy.length+'</span><span class="chip">'+esc(c.status.join('、')||'正常')+'</span>':'<p class="sub">等待登錄戰鬥區卡片</p>')+'<div class="bench">'+p.bench.map((b,j)=>'<button data-promote="'+i+','+j+'">'+esc(b.name)+' · '+remaining(b)+'</button>').join('')+'</div><div class="controls"><button data-add="'+i+',active">登錄戰鬥區</button><button data-add="'+i+',bench">登錄備戰</button>'+(c?'<button data-adjust="'+i+'">調整 HP</button>'+(c.binderKey?'<button data-rename="'+i+'">更正卡名</button><button data-trace="'+i+'">剪出角色</button><button data-flip="'+i+'">轉身</button>':'<button data-flip="'+i+'">轉身</button>')+'':'')+'</div></div>'}).join('');
$('log').innerHTML=s.log.map(t=>'<div>'+esc(t)+'</div>').join('');
$('narration').textContent=s.said||(s.setup<steps.length?(s.family?familySteps:steps)[s.setup]:'準備開始！');$('next').hidden=s.setup>=steps.length;$('next').textContent=s.setup===steps.length-1?'開始對戰':s.setup===0?'確認名稱，開始準備':'下一步';$('owner').options[0].textContent=s.players[0].name;$('owner').options[1].textContent=s.players[1].name;$('anchor0').textContent='定位 '+s.players[0].name+' 的卡';$('anchor1').textContent='定位 '+s.players[1].name+' 的卡';
let html='';
if(s.setup===0){html='<div class="homeHero"><div class="heroCopy"><span class="eyebrow">收藏卡冊 · 動畫對戰</span><h1>寶可夢卡牌對戰</h1><p>每位訓練家從自己的卡冊選五張卡！</p><div class="trainerPair"><div><span>訓練家一</span><b>'+esc(s.players[0].name)+'</b></div><div><span>訓練家二</span><b>'+esc(s.players[1].name)+'</b></div></div><div class="modePick" role="group" aria-label="對戰模式">'+Object.entries(Rules.MODES).map(([k,m])=>'<button data-mode="'+k+'" aria-pressed="'+(Rules.mode(s)===m)+'"><b>'+m.label+'</b><small>'+m.note+'</small></button>').join('')+'</div><button class="bigAction" id="guide18">第一次玩・教學</button><button class="primary bigAction" id="startFamily">直接對戰</button><button class="bigAction" id="demoBattle">試玩對戰</button><button class="limitPick" data-limit aria-pressed="'+bigLimit()+'">每隊最多一張 ex／V 強卡：<b>'+(bigLimit()?'開':'關')+'</b></button><details class="nameSettings"><summary>修改訓練家名稱</summary><div class="cols"><label>訓練家一<input id="trainerName0" maxlength="18" value="'+esc(s.players[0].name)+'"></label><label>訓練家二<input id="trainerName1" maxlength="18" value="'+esc(s.players[1].name)+'"></label></div></details></div></div>';$('next').hidden=true}
if(staging()){html=lineup();$('next').hidden=true;document.querySelectorAll('[data-add]').forEach(b=>b.hidden=true)}
else if(s.setup===1)html='<div class="panel"><h3>誰先攻？</h3><div class="controls"><button data-first="0">'+esc(s.players[0].name)+'</button><button data-first="1">'+esc(s.players[1].name)+'</button><button id="coin">擲硬幣</button></div><p>目前選擇：'+esc(s.players[s.first].name)+'</p></div>';
if(live){html='<div class="panel"><div class="row"><h3>'+esc(p.name)+' 的第 '+(p.turns+1)+' 回合</h3><span class="chip">'+(p.drawn?'已抽牌':'先抽一張')+'</span></div><div class="actions"><button id="draw" '+(p.drawn?'disabled':'')+'>抽牌</button><button id="attach" '+(!p.drawn||p.attached?'disabled':'')+'>附加能量</button><button id="trainer" '+(!p.drawn?'disabled':'')+'>訓練家／特性</button><button id="evolve" '+(!p.drawn?'disabled':'')+'>進化</button><button id="retreatBtn" '+(!p.drawn||p.retreated?'disabled':'')+'>撤退</button><button id="end" '+(!p.drawn?'disabled':'')+'>結束回合</button></div><h3>可以選擇的招式</h3><div class="actions">'+(p.active?p.active.moves.map((m,i)=>'<button data-move="'+i+'" '+(!p.drawn||(s.turn===s.first&&p.turns===0)?'disabled':'')+'>'+esc(m.name)+' · '+m.damage+'<small> / '+m.cost+' 能量</small></button>').join(''):'請先確認戰鬥區卡片')+'</div><p class="sub">招式文字、能量種類、特殊效果及進化條件需依實體卡片確認。</p></div>'}
if(s.winner)html='<div class="panel"><h2>勝利！'+esc(s.winner)+'</h2><button id="replayWin">重播頒獎動畫</button></div>';if(live&&s.family){html=html.replace('已抽牌',p.attached?'已充能':'可充能').replace('附加能量','附加萬用能量').replace('招式文字、能量種類、特殊效果及進化條件需依實體卡片確認。','每回合可充能一次。'+(s.mode==='original'?'攻擊後保留能量，':'攻擊會用掉能量，')+'未有完整卡牌資料時採用練習數值。')} $('actionArea').innerHTML=html;
if(s.family&&s.setup>=6)$('actionArea').innerHTML=battlePanel(s);
if(s.family&&s.setup>=6){for(let id of ['draw','trainer','evolve'])if($(id))$(id).hidden=true;document.querySelectorAll('[data-add]').forEach(b=>b.hidden=true);}persist();window.CardArena?.sync(s);window.battleHUD?.(s);window.SetupUI?.layout()}
function update(t){say(t);render()}
function next(){if(staging())return;if(s.setup===0){let n0=$('trainerName0')?.value.trim(),n1=$('trainerName1')?.value.trim();if(!n0||!n1||n0===n1){$('trainerName0').closest('details').open=true;return say('請輸入兩個不同的訓練家名稱。',false);}snapshot();s.family=true;s.teamSize=5;s.binder=true;s.players[0].name=n0;s.players[1].name=n1;s.setup++;return update('歡迎 '+n0+' 和 '+n1+'！'+ (s.family?cue():steps[1]))}snapshot();if(s.setup===1)s.first=s.turn;if(s.setup===steps.length-1){if(s.players.some(p=>!p.active)){history.pop();return say('先登錄兩位玩家的戰鬥區卡片，才能開始對戰。',false)}if(s.family&&s.players.some(p=>p.bench.length!==teamSize()-1)){history.pop();return say('請各登錄一張戰鬥卡及其餘備戰卡。',false)}s.setup++;s.turn=s.first;if(s.family){s.players.forEach(p=>{p.drawn=true;for(let c of [p.active,...p.bench])c.prize=1});return update('收藏對戰開始！'+s.players[s.turn].name+' 先攻。請附加一個萬用能量，然後結束回合。')}return update('戰鬥開始！'+s.players[s.turn].name+' 先攻。請抽一張卡。先攻的第一回合不能攻擊，也不能使用支援者卡，除非卡片另有規定。')}s.setup++;update((s.family?familySteps:steps)[s.setup])}
function newMove(name='',damage=0,cost=1){let e=document.createElement('div');e.className='move';e.innerHTML='<div class="cols"><label>中文招式名稱<input class="mn" value="'+esc(name)+'" required></label><label>基礎傷害<input class="md" type="number" min="0" value="'+Number(damage)+'" required></label><label>能量總數<input class="mc" type="number" min="0" value="'+Number(cost)+'" required></label></div><label>特殊效果備註<input class="me" placeholder="依卡片填寫，例如擲硬幣"></label><label>動畫<select class="mf"><option value="">自動搭配</option>'+effects.map((e,i)=>'<option value="'+i+'">'+esc(e[0])+'</option>').join('')+'</select></label>'; $('moves').append(e)}
function options(id){$(id).innerHTML=types.map(t=>'<option>'+t+'</option>').join('')}
['type','weak','resist'].forEach(options);
function editCard(i=s.turn,slot='active',rows=[]){if($('editor').open)return;
$('owner').disabled=$('slot').disabled=staging()
if(staging()){
 i=photo?reviewer():scanner()
 if(i==null)return say(cue(),false)
 slot=s.players[i].active?'bench':'active'
}
$('reviewPic').hidden=!photo;$('reviewPic').src=photo||'';
$('owner').value=i;$('slot').value=slot;$('name').value='';$('hp').value='';$('type').value='無';$('weak').value='無';$('resist').value='無';$('mult').value=2;$('resistN').value=30;$('prize').value=1;$('retreat').value=0;$('moves').innerHTML='';$('raw').textContent=rows.map(r=>r.text).join('\n');const top=rows.filter(r=>r.y<.3);let text=top.map(r=>r.text).join(' '),hp=text.match(/(?:HP|ＨＰ)\s*(\d{2,3})|(\d{2,3})\s*(?:HP|ＨＰ)/i);if(hp)$('hp').value=hp[1]||hp[2];const named=Object.keys(names).find(n=>text.toLowerCase().includes(n.toLowerCase()));if(named)$('name').value=names[named];else{const candidate=top.find(r=>/^[\p{Script=Han}]{2,12}(?:\s*(?:ex|GX|V))?$/u.test(r.text.trim())&&!/初階|基礎|進化|寶可夢/.test(r.text));if(candidate)$('name').value=candidate.text}
let hits=rows.filter(r=>r.y>.25&&r.y<.83).map(r=>({match:r.text.match(/^(.+?)\s+(\d{1,3})[+×x]?$/),text:r.text})).filter(r=>r.match);for(const h of hits.slice(0,3)){let n=h.match[1],f=fxFor(n,'無色');newMove(/[\p{Script=Han}]/u.test(n)?n:effects.some(e=>new RegExp(e[3],'i').test(n))?f[0]:'',h.match[2],1)}if(!hits.length)newMove();delete $('cardForm').dataset.dirty;$('readHint').hidden=!photo;if(photo&&staging()&&window.fillRead)fillRead(jobs.get(photo));$('editor').showModal()}
$('cardForm').onsubmit=e=>{e.preventDefault();let i=+$('owner').value,p=s.players[i],slot=$('slot').value;if(s.family&&s.setup>=6)return say('收藏隊伍已鎖定。請選擇備戰卡換上場。',false);if(slot==='bench'&&p.bench.length>=(s.family?teamSize()-1:5))return say('備戰區已滿，請先確認桌上位置。',false);if(slot==='active'&&p.active&&s.setup>=steps.length&&!confirm('確定要更換戰鬥區的記錄？'))return;let moves=[...$('moves').children].map(m=>({name:m.querySelector('.mn').value,damage:+m.querySelector('.md').value,cost:+m.querySelector('.mc').value,effect:m.querySelector('.me').value,fx:m.querySelector('.mf').value}));if(s.family&&!moves.some(m=>m.name==='練習撞擊'))moves.push({name:'練習撞擊',damage:10,cost:1,effect:'家庭規則：用來代替需要缺少的卡片或無法執行的招式。',fx:''});let c={id:globalThis.crypto?.randomUUID?.()||String(Date.now())+'-'+Math.random(),name:$('name').value,hp:+$('hp').value,damage:0,type:$('type').value,weak:$('weak').value,mult:+$('mult').value,resist:$('resist').value,resistN:+$('resistN').value,prize:+$('prize').value,retreat:+$('retreat').value,energy:[],status:[],moves,photo:photo};snapshot();if(staging()&&photo)queue(i).shift();if(slot==='evolve'&&p.active){c.damage=p.active.damage;c.energy=p.active.energy;p.active=c}else if(slot==='bench')p.bench.push(c);else p.active=c;photo='';$('editor').close();window.CardArena?.registered(i,c,slot);if(staging())return update(c.name+' 已確認。'+cue());update(p.name+' 的 '+c.name+' 登場！最大生命值 '+c.hp+'。')};
$('addMove').onclick=()=>newMove();$('cancel').onclick=()=>{$('editor').close();photo='';window.CardArena?.cancelPending()};
function endStream(){stopAuto();if(stream)stream.getTracks().forEach(t=>t.stop());stream=null;$('video').srcObject=null;$('camera').textContent='啟用相機';$('camHint').textContent='等待桌面俯視畫面';window.CardArena?.sourceChanged('');window.SetupUI?.source('')}
async function useStream(next,kind){if(stream)stream.getTracks().forEach(t=>t.stop());stream=next;$('video').srcObject=stream;await $('video').play();$('camHint').textContent='';$('camera').textContent='關閉相機';$('ocrStatus').textContent=kind.startsWith('desk')?'Desk View 俯視相機已連接。請將實體卡片對準綠框。':'相機已連接。請確認畫面是實體桌面。';window.CardArena?.sourceChanged(kind);window.SetupUI?.source(kind);let track=stream.getVideoTracks()[0];track.addEventListener('ended',()=>{if(stream===next)endStream()},{once:true})}
function isDeskCamera(label){return /desk[\s_-]*view|桌面視圖|桌面视图|桌面俯視|桌上視角|デスクビュー/i.test(label||'')}
function cameraConstraints(deviceId=''){return {audio:false,video:{width:{ideal:1920},height:{ideal:1440},frameRate:{ideal:30,max:30},...(deviceId?{deviceId:{exact:deviceId}}:{})}}}
async function cameraDevices(){
 let devices=(await navigator.mediaDevices.enumerateDevices()).filter(d=>d.kind==='videoinput');
 let selected=$('device').value;
 $('device').innerHTML=devices.map((d,j)=>'<option value="'+esc(d.deviceId)+'">'+esc(d.label||'相機 '+(j+1))+'</option>').join('');
 if(navigator.mediaDevices?.getDisplayMedia)$('device').insertAdjacentHTML('beforeend','<option value="__apple_preview__">Apple 俯視相機預覽（獨立視窗）</option>');
 if(devices.some(d=>d.deviceId===selected)||selected==='__apple_preview__')$('device').value=selected;
 return devices
}
let cameraOpening=false;
async function openCamera(preferDesk=false){
 if(cameraOpening)return;cameraOpening=true;let next=null;
 try{
  if(!navigator.mediaDevices?.getUserMedia)throw Error('這個瀏覽器無法使用相機，請在 Mac 的 Chrome 或 Safari 開啟遊戲。');
  let devices=await cameraDevices(),desk=devices.find(d=>isDeskCamera(d.label)),selected=preferDesk?desk?.deviceId:$('device').value;if(selected==='__apple_preview__')selected='';
  if(preferDesk&&!desk&&stream&&stream.getVideoTracks()[0]?.getSettings().displaySurface===undefined){
   await cameraDevices();
   window.SetupUI?.message('尚未找到 Desk View 俯視相機。請在 Mac 啟用 Desk View，然後再次搜尋。');
   return
  }
  next=await navigator.mediaDevices.getUserMedia(cameraConstraints(selected));
  devices=await cameraDevices();
  let current=next.getVideoTracks()[0];
  desk=devices.find(d=>isDeskCamera(d.label));
  if(preferDesk&&desk&&current.getSettings().deviceId!==desk.deviceId&&!isDeskCamera(current.label)){
   next.getTracks().forEach(t=>t.stop());next=null;
   next=await navigator.mediaDevices.getUserMedia(cameraConstraints(desk.deviceId));
   current=next.getVideoTracks()[0];
  }
  let kind=isDeskCamera(current.label)||devices.some(d=>d.deviceId===current.getSettings().deviceId&&isDeskCamera(d.label))?'desk-camera':'camera';
  await useStream(next,kind);next=null;
  $('device').value=stream.getVideoTracks()[0].getSettings().deviceId||'';
  if(preferDesk&&kind!=='desk-camera')window.SetupUI?.message('已啟用 Mac 相機。請從相機來源選擇俯視相機；若已打開 Apple 獨立俯視視窗，選擇 Apple 俯視相機預覽。');
  return kind
 }catch(e){
  if(next)next.getTracks().forEach(t=>t.stop());
  if(stream===next||stream?.getVideoTracks().every(t=>t.readyState==='ended'))endStream();
  $('ocrStatus').textContent=e.name==='NotAllowedError'?'請允許 Mac 相機權限，再試一次。':'無法啟用相機。請確認相機權限，或改用卡片照片。';
  window.SetupUI?.message($('ocrStatus').textContent)
 }finally{cameraOpening=false}
}
$('camera').onclick=()=>{if(stream)endStream();else if(window.SetupUI&&staging())window.SetupUI.openDefaultCamera();else openCamera(true)};$('device').onchange=()=>{if($('device').value==='__apple_preview__')window.SetupUI?.openDeskWindow();else openCamera(false)};
if(navigator.mediaDevices?.addEventListener)navigator.mediaDevices.addEventListener('devicechange',()=>{if(stream)cameraDevices().catch(()=>{})});
function stopAuto(){document.querySelector('.scanbox').hidden=true;if(autoTimer)clearInterval(autoTimer);autoTimer=null;$('auto').textContent='自動讀取：關'}
$('auto').onclick=()=>{if(autoTimer)return stopAuto();if(!stream)return say('請先開相機。',false);$('auto').textContent='自動讀取：開';document.querySelector('.scanbox').hidden=false;autoTimer=setInterval(()=>{if(!$('editor').open&&!$('attackDialog').open)capture(true)},5000)};
async function capture(automatic=false,selection=null,owner=s.turn){if(staging()&&!window.SetupUI?.cameraReady())return window.SetupUI?.message('請先確認相機畫面是實體桌面。');if(reading||$('editor').open)return;if(!stream){if(staging())return window.SetupUI?.message('請先開啟相機，也可以選擇照片。');photo='';editCard(owner);return}let v=$('video');if(!v.videoWidth)return;reading=true;$('ocrStatus').textContent='正在本機讀取卡片文字⋯';let c=document.createElement('canvas'),r=v.getBoundingClientRect(),box=document.querySelector('.scanbox').getBoundingClientRect(),scale=Math.min(r.width/v.videoWidth,r.height/v.videoHeight);let ox=r.left+(r.width-v.videoWidth*scale)/2,oy=r.top+(r.height-v.videoHeight*scale)/2;let x=Math.max(0,(box.left-ox)/scale),y=Math.max(0,(box.top-oy)/scale),w=Math.min(v.videoWidth-x,box.width/scale),h=Math.min(v.videoHeight-y,box.height/scale);if(selection){x=selection.x*v.videoWidth;y=selection.y*v.videoHeight;w=selection.w*v.videoWidth;h=selection.h*v.videoHeight;}if(w<20||h<20){reading=false;return}c.width=Math.max(1,Math.round(w*Math.min(1,800/w,1160/h)));c.height=Math.round(h*c.width/w);c.getContext('2d').drawImage(v,x,y,w,h,0,0,c.width,c.height);photo=c.toDataURL('image/jpeg',.66);reading=false;
if(staging()){let src=photo;photo='';window.CardArena?.cancelPending();window.SetupUI?.add({photo:src});return}
$('ocrStatus').textContent='已擷取卡面，請輸入卡片資料。照片只保存在這個瀏覽器。';editCard(owner)}
$('capture').onclick=()=>window.CardArena?.select('scan')||capture(false);$('manual').onclick=()=>{if(staging())return window.SetupUI?.add({preset:'practice'});photo='';window.CardArena?.cancelPending();editCard()};
function calc(base,bonus,after,att,def,ignore){let d=Math.max(0,base+bonus);if(d&&!ignore){if(att.type!=='無'&&att.type===def.weak)d*=def.mult;if(att.type!=='無'&&att.type===def.resist)d-=def.resistN}return Math.max(0,Math.round(d+after))}
function checkKO(i,c,j=-1){if(c.damage<c.hp)return '';let p=s.players[i],other=s.players[1-i],lucky='';if(s.family){p.spent=(p.spent||0)+c.energy.length;if(j<0&&Abilities.kiss(other)){const heads=dice()<.5;lucky='奇跡之吻擲硬幣，'+(heads?'正面，多算 1 次擊倒！':'反面。');if(heads)other.prizes=Math.max(0,other.prizes-1)}}other.prizes=Math.max(0,other.prizes-c.prize);if(j>=0)p.bench.splice(j,1);else p.active=null;let t=' '+c.name+' 被擊倒！'+other.name+' 拿取 '+c.prize+' 張獎賞卡。';if(s.family)t=' '+c.name+' 被擊倒！'+(c.prize>1?'這隻算 '+c.prize+' 次擊倒！':'')+lucky+other.name+' 的擊倒數是 '+Math.min(Rules.goal(s),6-other.prizes)+'。';if(other.prizes<=(s.family?6-Rules.goal(s):0)||(!p.active&&!p.bench.length)){s.winner=other.name;t+=' '+other.name+(other.active&&s.family?' 和 '+other.active.name:'')+' 贏得這場精彩對戰！'}else if(!p.active)t+=' 請將一張備戰寶可夢移到戰鬥區。';return t}
function sweep(){if(!s.family)return '';let t='';Abilities.tune(s);for(const i of [1-s.turn,s.turn]){const p=s.players[i];for(const c of [p.active,...p.bench])if(c&&!s.winner)t+=checkKO(i,c,c===p.active?-1:p.bench.indexOf(c))}return t}
function turnEnd(){for(const p of s.players)if(p.cheer==='on')p.cheer='used';if(s.winner)return '';if(s.again){delete s.again;const p=s.players[s.turn];p.attached=p.retreated=false;delete p.abTurn;return ' '+p.name+' 再來一個回合！'}let msgs=[];for(let i=0;i<2;i++){let c=s.players[i].active;if(!c||s.winner)continue;if(s.family){msgs.push(...Effects.checkup(s,i,()=>dice()<.5),checkKO(i,c));continue}if(c.status.includes('中毒')){c.damage+=10;msgs.push(c.name+' 中毒扣十點')}if(c.status.includes('灼傷')){c.damage+=20;msgs.push(c.name+' 灼傷扣二十點，請擲硬幣判定是否解除')}if(c.status.includes('睡眠'))msgs.push(c.name+' 請擲硬幣決定是否醒來');if(i===s.turn&&c.status.includes('麻痺'))c.status=c.status.filter(x=>x!=='麻痺');msgs.push(checkKO(i,c))}msgs.push(sweep());let p=s.players[s.turn];p.turns++;delete p.abTurn;p.drawn=!!s.family;p.attached=p.retreated=p.supporter=false;s.turn=1-s.turn;for(const c of [s.players[s.turn].active,...s.players[s.turn].bench])if(c)delete c.grit;return ' '+msgs.filter(Boolean).join('。')+(s.winner?'':'。輪到 '+s.players[s.turn].name+(s.family?'！':'！請抽一張卡。'))}
function showAttack(i){if(window.CardArena?.isBusy()||s.setup<6||s.winner)return;let a=s.players[s.turn].active,m=a?.moves[i];if(!m)return;if(s.family){const reason=Rules.why(s,m);if(reason){window.Sfx?.play('blocked');return say(reason,false)}return resolveAttack(m)}if(a.status.some(x=>['睡眠','麻痺'].includes(x)))return say(a.name+' 目前不能攻擊。',false);if(a.energy.length<m.cost)return say('能量還不夠！請確認並附加足夠能量。',false);attackMove=m;$('attackTitle').textContent=a.name+'：'+m.name;$('attackHint').textContent=(m.effect||'使用已登錄的數值進行結算。')+(a.status.includes('混亂')?' 混亂時先擲硬幣，若攻擊失敗請手動調整 HP。':'');$('base').value=m.damage;$('bonus').value=0;$('after').value=0;$('ignore').checked=false;$('condition').value='無';$('condition').parentElement.hidden=!!s.family;$('effectOK').checked=false;let op=s.players[1-s.turn];$('target').innerHTML='<option value="-1">戰鬥區：'+esc(op.active.name)+'</option>'+op.bench.map((c,i)=>'<option value="'+i+'">備戰區：'+esc(c.name)+'</option>').join('');if(s.family&&m.damage>0&&(!m.effect||m.name==='練習撞擊')){$('target').value='-1';$('attackForm').onsubmit({preventDefault(){}});return}$('attackDialog').showModal()}
async function resolveAttack(m){
 const game=s,side=s.turn,me=s.players[side],foe=s.players[1-side],a=me.active,def=foe.active,call=a.name+'，使用'+m.name+'！';
 snapshot();say(call,false);
 const steps=Effects.resolve(s,m);let step=steps.next();
 while(!step.done){
  const q=step.value,answer=q.coin?await window.tossCoins(q.coin):await window.askPlayer(q.pick);
  if(s!==game||!answer)return; // undone or restarted while choosing
  step=steps.next(answer)
 }
 const plan=step.value,shown=plan.hit+plan.hits.reduce((n,h)=>n+(h.c===def?h.n:0),0);let result='';
 const impact=()=>{
  const lines=Effects.apply(s,plan);
  result=plan.hit?(plan.weak?'打中弱點！':plan.resisted?'有抵抗！':'命中！')+'造成 '+plan.hit+' 點傷害！':'';
  result+=lines.join('');if(shown&&!plan.failed)result+=def.name+' 剩下 '+remaining(def)+' 點生命。';
  result||='招式沒有造成傷害。';$('narration').textContent=result;render()
 },finish=()=>{
  let t=result;Abilities.tune(s);
  for(const [i,p,active] of [[1-side,foe,def],[side,me,a]])for(const c of [active,...p.bench.slice()])if(!s.winner)t+=checkKO(i,c,c===active?-1:p.bench.indexOf(c));
  if(!s.winner)t+=Effects.switches(s,plan).join('');
  t=(t+turnEnd()).replace(/。\s*。/g,'。').replace(/！\s*。/g,'！');update(t);s.log[0]=call+t;persist()
 };
 if(plan.failed){window.Sfx?.play(plan.confused?'damage-light':'dodge');impact();return finish()}
 animate(a,m,shown,def,impact,finish,plan.weak&&plan.hit?Effects.weakText(def):'',plan.cheer&&plan.hit?'＋'+Rules.CHEER:'')
}
async function runAbility(c,a){
 if(window.CardArena?.isBusy()||s.setup<6||s.winner)return;
 const reason=Abilities.why(s,c,a);if(reason){window.Sfx?.play('blocked');return say(reason+'。',false)}
 const game=s,call=c.name+'，特性 '+a.name+'！';snapshot();say(call,false);
 const steps=Abilities.resolve(s,c,a);let step=steps.next();
 while(!step.done){const answer=await window.askPlayer(step.value.pick);if(s!==game||!answer)return;step=steps.next(answer)}
 const kinds=step.value.does.map(x=>x.k);window.Sfx?.play(kinds.includes('energy')?'energy-attach':kinds.includes('gust')?'switch':'damage-light');
 let t=Abilities.apply(s,step.value).join('')+sweep();if(a.ends)t+=turnEnd();
 update(t);s.log[0]=call+t;persist()
}
function animate(a,move,d,def,impact,finish,weak='',cheer=''){let e=move.fx!==''&&move.fx!==undefined?effects[+move.fx]:fxFor(move.name,a.type),color=colors[e[1]]||'#fff',fx=$('fx');fx.innerHTML='';let seed=effects.findIndex(x=>x[0]===e[0])*7+[...move.name].reduce((n,c)=>n+c.codePointAt(0),0)%97+1;if(window.CardArena?.attack({lead:voice&&window.Clips?.lead(a.name,move.name)||0,a,def,move,damage:d,preset:e,seed,side:s.turn,bench:!s.players[1-s.turn].active||def!==s.players[1-s.turn].active,impact,finish,weak,cheer,knockout:def.damage+d>=def.hp,final:s.players[s.turn].prizes-def.prize<=(s.family?3:0)||!s.players[1-s.turn].bench.length})){window.CardArena.sound(e[1],seed);return}impact();finish()}
$('attackForm').onsubmit=e=>{e.preventDefault();let a=s.players[s.turn].active,opp=s.players[1-s.turn],j=+$('target').value,def=j<0?opp.active:opp.bench[j],d=calc(+$('base').value,+$('bonus').value,+$('after').value,a,def,$('ignore').checked||j>=0);let m=attackMove,cond=s.family?'無':$('condition').value;
$('attackDialog').close();snapshot();let call=a.name+'，使用'+m.name+'！';say(call,false);
let result='';animate(a,m,d,def,()=>{def.damage+=d;if(cond!=='無'&&j<0){if(['睡眠','麻痺','混亂'].includes(cond))def.status=def.status.filter(x=>!['睡眠','麻痺','混亂'].includes(x));if(!def.status.includes(cond))def.status.push(cond)}
result=d?'命中！造成 '+d+' 點傷害！'+def.name+' 剩下 '+remaining(def)+' 點生命。':'招式效果發動！';
$('narration').textContent=result;render();},()=>{let t=call+result+checkKO(1-s.turn,def,j)+turnEnd();update(t.slice(call.length));s.log[0]=t;persist()})};
$('attackCancel').onclick=()=>$('attackDialog').close();
function pickType(){let v=prompt('能量種類：草、火、水、雷、超、鬥、惡、鋼、龍、無色','無色');return v&&types.includes(v)?v:null}
document.addEventListener('click',e=>{let b=e.target.closest('button');if(!b)return;let d=b.dataset,act=d.act||b.id,p=s.players[s.turn],c=p.active;if(d.mode&&s.setup===0&&Rules.MODES[d.mode]){for(const i of [0,1]){const n=$('trainerName'+i)?.value.trim();if(n)s.players[i].name=n}s.mode=d.mode;render();speak(Rules.MODES[d.mode].label)}if(d.limit!==undefined&&s.setup===0){try{localStorage.setItem('bigLimit',bigLimit()?'off':'on')}catch{}render();speak(bigLimit()?'每隊最多一張強卡。':'強卡沒有限制。')}if(d.first!==undefined){snapshot();s.first=s.turn=+d.first;update(s.players[s.first].name+' 先攻。')}if(b.id==='coin'){snapshot();s.first=s.turn=Math.random()<.5?0:1;update(s.players[s.first].name+' 贏得擲硬幣，先攻由你決定！')}if(d.add!==undefined){photo='';let [i,slot]=d.add.split(',');editCard(+i,slot)}if(d.promote!==undefined){let [i,j]=d.promote.split(',').map(Number),pl=s.players[i];if(pl.active)return say('戰鬥區已有寶可夢。若要撤退，請在回合中選擇撤退。',false);snapshot();window.Sfx?.play('switch');pl.active=pl.bench.splice(j,1)[0];update(pl.active.name+'，上場！')}if(d.adjust!==undefined){let i=+d.adjust,card=s.players[i].active;if(!card)return;let amount=prompt('輸入目前累積的傷害（不是剩餘HP）',card.damage);if(amount===null||amount.trim()===''||!Number.isFinite(+amount)||+amount<0)return;snapshot();card.damage=+amount;update(card.name+' 目前剩餘 '+remaining(card)+' 點生命。'+checkKO(i,card))}
if(d.move!==undefined)showAttack(+d.move);if(d.ability!==undefined){const x=Abilities.usable(s)[+d.ability];if(x)runAbility(x.c,x.a)}
if(b.id==='draw'){snapshot();if(!confirm('確定已抽一張卡？')){history.pop();if(confirm('確認牌庫完全沒有卡片，且本回合無法抽牌？')){snapshot();s.winner=s.players[1-s.turn].name;return update('牌庫無法抽牌。'+s.winner+' 獲勝！')}return}p.drawn=true;update(p.name+' 已抽一張卡。可以附加能量、使用訓練家卡或準備攻擊。')}
if(s.family&&s.setup>=6&&['draw','trainer','evolve'].includes(b.id))return;if(act==='attach'){if(!c)return say('請先登錄戰鬥區卡片。',false);if(p.attached||!p.drawn||s.setup<6||s.winner)return;let target=s.family?'0':prompt('附加位置：0 戰鬥區；1 至 5 備戰區。','0');if(target===null)return;let card=+target===0?c:p.bench[+target-1];if(!card)return;let type=s.family?'萬用':pickType();if(!type)return;snapshot();window.Sfx?.play('energy-attach');card.energy.push(type);p.attached=true;update(card.name+(s.family?' 充能成功！現在有 '+card.energy.length+' 個能量。':' 獲得一個 '+type+' 能量！'))}
if(b.id==='trainer'){let kind=prompt('輸入：支援者、道具、場地、特性、解除狀態或調整能量','道具');if(!kind)return;if(kind==='支援者'&&(p.supporter||(s.turn===s.first&&p.turns===0)))return say('目前不能使用支援者卡，除非卡片效果另有規定。',false);snapshot();if(kind==='支援者')p.supporter=true;if(kind==='解除狀態'&&c){let st=prompt('輸入要解除的狀態：中毒、灼傷、睡眠、麻痺、混亂');c.status=c.status.filter(x=>x!==st)}else if(kind==='調整能量'&&c){let n=prompt('目前戰鬥寶可夢的能量總數',c.energy.length);if(n!==null&&Number.isInteger(+n)&&+n>=0&&+n<=30)c.energy=Array(+n).fill('無色')}update(p.name+' 使用 '+kind+'，請依卡片效果操作實體卡牌。')}
if(b.id==='evolve'){if(p.turns===0)return say('第一個回合通常不能進化。請依實體卡片的特殊規定。',false);photo='';editCard(s.turn,'evolve')}
if(b.id==='retreatBtn'){if(!c||!p.bench.length)return say('需要戰鬥區與備戰寶可夢才能撤退。',false);if(c.status.some(x=>['睡眠','麻痺'].includes(x)))return say('睡眠或麻痺不能撤退。',false);if(c.energy.length<c.retreat)return say('撤退能量不足。',false);let j=prompt('請輸入備戰區位置（1 到 '+p.bench.length+'）','1');if(j===null||!p.bench[+j-1])return;snapshot();c.energy.splice(0,c.retreat);c.status=[];p.active=p.bench.splice(+j-1,1)[0];p.bench.push(c);p.retreated=true;update(p.active.name+' 換上戰鬥區！')}
if(d.swap!==undefined){if(s.setup<6||s.winner||!c||p.retreated||c.energy.length<c.retreat||!p.bench[+d.swap]||Effects.stuck(s,c))return;snapshot();window.Sfx?.play('switch');Effects.spend(s,p,c,c.retreat);Effects.clear(c);const j=+d.swap,next=p.bench[j];p.bench[j]=c;p.active=next;p.retreated=true;update(c.name+'，回來休息！'+next.name+'，上場！'+sweep())}
if(act==='cheer'){if(s.setup<6||Rules.whyCheer(s))return;snapshot();p.cheer='on';window.Sfx?.play('summon');const t=c.name+'，加油！這回合的攻擊加 '+Rules.CHEER+' 點傷害！';s.said=t;s.log.unshift(t);$('narration').textContent=t;if(window.Clips?.pick('cheer',c.name))speak(t,'cheer',c.name);persist();render()}
if(act==='end'){if(s.setup<6||s.winner||s.players.some(p=>!p.active))return;snapshot();update(p.name+' 結束回合'+turnEnd())}});
$('next').onclick=next;$('repeat').onclick=()=>speak(s.said||(s.family?familySteps:steps)[s.setup]);$('voice').onclick=()=>{voice=!voice;$('voice').textContent='語音：'+(voice?'開':'關');if(!voice)hush();else speak(s.said||(s.family?familySteps:steps)[s.setup])};$('undo').onclick=$('stageUndo').onclick=()=>{
 if(window.CardArena?.isBusy())return;
 if(!history.length||s.setup>=6&&JSON.parse(history.at(-1)).setup<6)return say('已經是第一步了，不能再復原。',false);
 s=JSON.parse(history.pop());render();say('已復原上一步。',false)};$('reset').onclick=()=>{if(confirm('確定開始新對戰？')){snapshot();endStream();document.querySelector('.camera').classList.remove('stageLive','fullFallback');s=fresh();update(welcome)}};window.refereeSpeak=speak;window.refereeState=()=>s;window.refereeCapture=capture;window.refereeSay=say;window.refereeReading=()=>reading;window.refereeEffects=()=>effects;render();if(!s.said)$('narration').textContent=welcome;
