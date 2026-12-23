/* Permanent, local-only cosmetic reward state — no real-money wallet or question score changes. */
const BUDDY_SHOP=[
 {name:'Kangaroo',zh:'袋鼠',price:0},
 {name:'Fox',zh:'狐狸',price:6},
 {name:'Panda',zh:'貓熊',price:8},
 {name:'Rabbit',zh:'兔子',price:6},
 {name:'Owl',zh:'貓頭鷹',price:8},
 {name:'Capybara',zh:'水豚',price:10},
 {name:'Professor Duck',zh:'鴨教授',price:12}
];
const MINI_GAMES=[
 {id:'firefly',name:'Firefly Chase',zh:'追逐螢火蟲',desc:'Catch glowing fireflies before the lantern fades. Every catch is a little celebration.',descZh:'捕捉會發亮的螢火蟲，每一隻都是小小的成功。',icon:5,buddy:4,voice:'Tap the glowing firefly as it flies around the forest. Every catch counts.'},
 {id:'runes',name:'Woodland Rune Match',zh:'森林符文配對',desc:'Turn over enchanted cards and find their matching twins. No rush!',descZh:'翻開魔法卡片，找出一樣的圖案，不用著急！',icon:6,buddy:5,voice:'Turn over two cards and remember their pictures. Find all the matching pairs. Take your time.'}
];
function rewardInt(v){return Number.isSafeInteger(v)&&v>=0?v:0}
const rSaved=(db.forestRewards&&typeof db.forestRewards==='object')?db.forestRewards:{};
const rewards={gems:rewardInt(rSaved.gems),passes:rewardInt(rSaved.passes),sessions:rewardInt(rSaved.sessions),bonusPlayed:rewardInt(rSaved.bonusPlayed),owned:Array.from(new Set([0,...(Array.isArray(rSaved.owned)?rSaved.owned.filter(i=>Number.isInteger(i)&&i>=0&&i<BUDDY_SHOP.length):[])])),equipped:0};
rewards.equipped=rewards.owned.includes(rSaved.equipped)?rSaved.equipped:0;
db.forestRewards=rewards;
let rewardNotice='',bonusReturn='home',activeMini=null,miniToken=null,miniObserver=null,miniResultData=null;
function rewardPicture(i,cls='art pixelBuddy'){return i===6?duckSprite(cls):pixelCompanion(i,cls)}
function rewardBuddy(cls='art pixelBuddy'){return rewardPicture(rewards.equipped,cls)}
function rewardCount(){return rewards.owned.length}
function awardSessionReward(){
 if(!s||s.rewardGrant)return;
 const base=s.questions.length>=24?12:6,mastery=Math.floor(Math.max(0,s.first||0)/3),gems=base+mastery;
 s.rewardGrant={gems,base,mastery,pass:1};
 rewards.gems+=gems;rewards.passes++;rewards.sessions++;
}
function rewardButton(){return '<button class="rewardHeaderButton" id="openLodge" aria-label="Open forest lodge and rewards"><span>'+pixelIcon(3,'rewardHeaderIcon')+'<b>'+rewards.gems+'</b></span><small>寶物 Rewards</small></button>'}
function gemChip(n){return '<span class="gemChip">'+pixelIcon(3,'gemIcon')+'<b>'+n+'</b></span>'}
function passChip(n){return '<span class="passChip">'+pixelIcon(4,'gemIcon')+'<b>'+n+'</b></span>'}
function cleanMini(){if(miniObserver){miniObserver.disconnect();miniObserver=null}if(activeMini){activeMini.cleanup?.();activeMini=null}miniToken=null}
function goLodge(){cleanMini();stopTeacher();mode='rewards';rewardNotice='';render()}
function openBonus(from='home'){cleanMini();stopTeacher();bonusReturn=from;mode='bonus';render()}
function backFromBonus(){cleanMini();stopTeacher();if(bonusReturn==='result'&&s?.complete){mode='result';render()}else if(bonusReturn==='rewards'){mode='rewards';render()}else goHome()}
function buyOrEquip(i){
 if(!Number.isInteger(i)||i<0||i>=BUDDY_SHOP.length)return;
 const item=BUDDY_SHOP[i],owned=rewards.owned.includes(i);
 if(!owned){if(rewards.gems<item.price){rewardNotice='You need '+(item.price-rewards.gems)+' more gems. 還需要 '+(item.price-rewards.gems)+' 顆寶石。';render();return}
   rewards.gems-=item.price;rewards.owned.push(i);rewardNotice='New friend unlocked! 新夥伴解鎖！';playForestSound('win');
 }else{rewardNotice=item.name+' joins your adventure! '+item.zh+'加入冒險！';playForestSound('discover')}
 rewards.equipped=i;db.save();render();
}
function rewardPanel(){
 const rank=rewards.sessions>=10?['Forest Master','森林大師']:rewards.sessions>=5?['Rune Explorer','符文探險家']:rewards.sessions>=1?['Trail Friend','森林之友']:['New Adventurer','新探險家'];
 root.innerHTML=top(false)+'<section class="rewardLodge panel"> <div class="rewardHead"><div><h2>Forest Lodge 森林小屋</h2><div class="rewardRank">'+pixelIcon(6,'rankIcon')+'<span>'+rank[0]+' · '+rank[1]+'</span></div></div><div class="rewardBalances"><div>'+gemChip(rewards.gems)+'<small>Gems 寶石</small></div><div>'+passChip(rewards.passes)+'<small>Bonus passes 遊戲券</small></div></div></div><div class="rewardIntro"><span class="rewardIntroText">Choose a friend to travel with you. 選一個陪你冒險的夥伴。</span><span class="rewardCount">'+rewardCount()+'/'+BUDDY_SHOP.length+' unlocked 已解鎖</span></div><div class="rewardGrid">'+BUDDY_SHOP.map((item,i)=>{const owned=rewards.owned.includes(i),on=rewards.equipped===i,can=owned||rewards.gems>=item.price;return '<button class="rewardCard '+(on?'equipped':owned?'owned':can?'available':'locked')+'" data-buddy="'+i+'" aria-label="'+esc(item.name)+(on?' equipped':owned?' equip':' unlock for '+item.price+' gems')+'">'+rewardPicture(i,'rewardAnimal')+'<span class="rewardAnimalName">'+esc(item.name)+'<small>'+item.zh+'</small></span><span class="rewardPrice">'+(on?'✓ Traveling 同行':owned?'Equip 選擇':gemChip(item.price)+' Unlock 解鎖')+'</span></button>'}).join('')+'</div><div class="rewardNotice" aria-live="polite">'+esc(rewardNotice||'Earn gems by finishing math rounds. 完成數學回合就能獲得寶石。')+'</div><div class="rewardFooter"><button class="rewardSecondary" id="lodgeBack">Adventure 返回冒險</button><button class="rewardPrimary" id="lodgeBonus" '+(rewards.passes<1?'disabled':'')+'>Bonus games 遊戲券 '+rewards.passes+'</button></div></section>';
 bind('back',goHome);bind('lodgeBack',goHome);bind('lodgeBonus',()=>openBonus('rewards'));root.querySelectorAll('[data-buddy]').forEach(b=>b.addEventListener('click',()=>buyOrEquip(Number(b.dataset.buddy))));
}
function bonusPanel(){
 root.innerHTML=top(false)+'<section class="bonusHub panel"><div class="rewardHead"><div><h2>Forest Playground 森林遊樂場</h2><div class="rewardRank"><span>Choose one bonus game · 選一個獎勵遊戲</span></div></div><div class="rewardBalances"><div>'+passChip(rewards.passes)+'<small>Passes 遊戲券</small></div><div>'+gemChip(rewards.gems)+'<small>Gems 寶石</small></div></div></div><div class="bonusChoices">'+MINI_GAMES.map(g=>'<button class="bonusCard" data-bonus="'+g.id+'" '+(rewards.passes<1?'disabled':'')+'><div class="bonusArt">'+forestSVG('bonusForest')+rewardPicture(g.buddy,'bonusAnimal')+pixelIcon(g.icon,'bonusIcon')+'</div><div class="bonusText"><strong>'+g.name+'<small>'+g.zh+'</small></strong><p>'+g.desc+'<small>'+g.descZh+'</small></p><span>▶ Play 遊玩</span></div></button>').join('')+'</div><div class="rewardNotice">'+(rewards.passes>0?'One pass per completed game. +2 gems just for playing. 完成遊戲就得兩顆寶石。':'Finish a math round to earn a bonus pass. 完成數學回合可得遊戲券。')+'</div><button class="rewardSecondary" id="bonusBack">Back 返回</button></section>';
 bind('back',backFromBonus);bind('bonusBack',backFromBonus);root.querySelectorAll('[data-bonus]').forEach(b=>b.addEventListener('click',()=>startMini(b.dataset.bonus)));
}
function startMini(id){
 if(rewards.passes<1||!MINI_GAMES.some(g=>g.id===id))return;
 cleanMini();stopTeacher();miniToken={id,done:false};mode='mini';render();
}
function renderMini(){
 const token=miniToken,g=MINI_GAMES.find(x=>x.id===token?.id);if(!g||rewards.passes<1){mode='bonus';render();return}
 root.innerHTML=top(false)+'<section class="miniHost" id="miniHost"></section>';
 bind('back',()=>{cleanMini();stopTeacher();mode='bonus';render()});
 const host=document.getElementById('miniHost');
 const api={host,older,onFinish:payload=>finishMini(token,payload),forestSVG,pixelIcon,pixelCompanion,sound:playForestSound};
 activeMini=g.id==='firefly'?renderFirefly(api):renderRuneMatch(api);
 if(typeof MutationObserver==='function'){
  miniObserver=new MutationObserver(()=>{if(!miniObserver||!host.isConnected)return;miniObserver.disconnect();zhuyin(host);miniObserver.observe(host,{childList:true,subtree:true})});
  miniObserver.observe(host,{childList:true,subtree:true});
 }
 teacherTalk(g.voice);
}
function finishMini(token,payload){
 if(!token||miniToken!==token||token.done||mode!=='mini'||rewards.passes<1)return;
 token.done=true;
 // Do not spend a pass until the game completes. Abandoning or backgrounding returns the unused pass.
 rewards.passes--;rewards.gems+=2;rewards.bonusPlayed++;
 miniResultData={game:MINI_GAMES.find(g=>g.id===token.id),score:rewardInt(payload?.score),detail:String(payload?.detail||''),gems:2};
 db.save();cleanMini();stopTeacher();mode='miniResult';render();
}
function renderMiniResult(){
 const d=miniResultData;if(!d){mode='bonus';render();return}
 root.innerHTML=top(false)+'<section class="summary bonusResult"><div class="eyebrow">BONUS COMPLETE · 獎勵完成</div><div class="bonusCelebration">'+forestSVG('bonusForest')+rewardBuddy('bonusCelebrateBuddy')+pixelIcon(3,'bonusCelebrateGem')+'</div><h1>Well played! 太棒了！</h1><div class="bonusResultDetail">'+esc(d.game.name)+' · '+esc(d.game.zh)+'<br>'+esc(d.detail)+'</div><div class="rewardEarned">'+pixelIcon(3,'gemIcon')+' <span>+2 gems earned 獲得寶石</span></div><div class="rewardFooter"><button class="rewardSecondary" id="miniresLodge">Forest Lodge 森林小屋</button><button class="rewardPrimary" id="miniresNext">'+(rewards.passes>0?'More games 再玩一次':'New adventure 新冒險')+'</button></div></section>';
 bind('back',backFromBonus);bind('miniresLodge',goLodge);bind('miniresNext',()=>{if(rewards.passes>0){mode='bonus';render()}else goHome()});
}
window.addEventListener('pagehide',()=>cleanMini());
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden'&&mode==='mini'){cleanMini();stopTeacher();mode='bonus';render()}});
