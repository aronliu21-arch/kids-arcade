'use strict';

(()=>{
const DOT={草:'#58b947',火:'#f0663a',水:'#3aa5e8',雷:'#f5c926',超:'#b265c9',鬥:'#c9713a',惡:'#4c5a72',鋼:'#94a7b5',龍:'#b59a3c',無色:'#e8edf2',妖精:'#ee85b5'};
const zy=t=>window.Zhuyin?Zhuyin.html(t):esc(t); // words the children say
let view='moves',viewKey='',ask=null;

const question=q=>new Promise(done=>{ask={...q,picked:[],done,s:window.refereeState()};render()});
window.askPlayer=q=>{window.refereeSpeak(window.refereeState().players[q.side].name+'，'+q.title);return question(q)};
window.tossCoins=async n=>{
 const flip=()=>dice()<.5,coins=[];
 if(n==='tails')do coins.push(flip());while(coins.at(-1)&&coins.length<20);else for(let i=0;i<n;i++)coins.push(flip());
 const heads=coins.filter(Boolean).length,mine=question({coins});
 setTimeout(()=>{if(ask?.coins===coins){ask.shown=true;window.Sfx?.play('land');window.refereeSpeak(coins.length===1?(heads?'正面！':'反面！'):heads+'個正面！');render()}},1000);
 setTimeout(()=>{if(ask?.coins===coins)answer(coins)},2500);
 return mine
};
function answer(v){const {done}=ask;ask=null;render();done(v)}
function askHtml(){
 if(ask.coins)return '<section class="cardPanel"><div class="cpTitle"><b>擲硬幣</b></div><div class="coins">'+ask.coins.map(h=>'<span class="coin '+(ask.shown?(h?'heads':'tails'):'spin')+'">'+(ask.shown?(h?'正':'反'):'？')+'</span>').join('')+'</div></section>';
 const who=window.refereeState().players[ask.side].name,rest=ask.n-ask.picked.length;
 const body=ask.labels?'<div class="cpButtons">'+ask.labels.map((t,i)=>'<button data-ask="'+i+'">'+zy(t)+'</button>').join('')+'</div>'
  :'<div class="benchPick">'+ask.cards.map((c,i)=>{const n=ask.picked.filter(x=>x===i).length;return '<button data-ask="'+i+'"'+(n&&!ask.repeat?' disabled':'')+'>'+(picture(c)?'<img src="'+esc(picture(c))+'" alt="">':'')+'<b>'+esc(c.name)+'</b><small>HP '+remaining(c)+(n?'・已選 '+n:'')+'</small></button>'}).join('')+'</div>';
 return '<section class="cardPanel"><div class="cpTurn"><span>'+esc(who)+'</span><span>'+(ask.n>1?'還要選 '+rest+' 次':'')+'</span></div><div class="cpTitle"><b>'+esc(ask.title)+'</b></div>'+body+'</section>'
}
const dots=(n,costs)=>Array.from({length:n},(_,i)=>'<i class="dot" style="--dot:'+(DOT[costs?.[i]]||DOT.無色)+'">★</i>').join('');
const picture=c=>c.photo||'';
const OURS='<i class="ours" title="這是我們自己的翻譯，不是官方中文">譯</i>',ours=x=>x?OURS:'';
const house=t=>'<small class="house"><i>家庭版</i>'+esc(t)+'</small>';
const useButton=(u,i,who='')=>'<button class="useAbility'+(u.why?'':' ready')+'" data-ability="'+i+'"'+(u.why?' disabled':'')+'>'+(who?esc(who)+'：':'')+'使用「'+esc(u.a.name)+'」'+(u.why?'　'+esc(u.why):'')+'</button>';
function ability(a,u,i){
 const tag=!a.k?'<em class="abOff">遊戲不計算'+(a.why?'（'+esc(a.why)+'）':'')+'</em>':a.use?'':'<em class="abOn">自動生效</em>';
 return '<div class="abilityRow" title="按一下看全文"><span><em class="abTag">'+zy('特性')+'</em><b>'+esc(a.name)+'</b>'+ours(a.nameOurs)+tag+'</span><small class="abText">'+esc(a.text)+ours(a.textOurs)+'</small>'+(a.family?house(a.family):'')+(u?useButton(u,i):'')+'</div>'
}
const benchAbilities=(list,c)=>list.map((u,i)=>u.c===c||u.why?'':'<div class="abilityRow bench">'+useButton(u,i,u.c.name)+(u.a.family?house(u.a.family):'')+'</div>').join('');
function moveRow(s,m,i){
 const reason=Rules.why(s,m),notes=[];
 if(m.desc)notes.push('<small>'+esc(m.desc)+ours(m.descOurs)+(m.ignored?'<em class="skipped">附加效果不計算'+(m.whyNot?'（'+esc(m.whyNot)+'）':'')+'，只算基礎傷害。</em>':'')+'</small>');
 if(m.family)notes.push(house(m.family));
 if(m.extra)notes.push('<small class="printed">遊戲加的招式，卡面上沒有</small>');
 if(!m.rules&&m.text&&m.text!==String(m.damage))notes.push('<small class="printed">卡面傷害 '+esc(m.text)+'</small>');
 if(reason)notes.push('<small class="reason">'+esc(reason)+'</small>');
 return '<button class="moveRow'+(reason?' off':'')+'" data-move="'+i+'"'+(reason?' aria-disabled="true"':'')+'><span class="cost" aria-label="需要 '+m.cost+' 個能量">'+(dots(m.cost,m.costs)||'<small>免費</small>')+'</span><span class="what"><span><b>'+zy(m.name)+'</b>'+ours(m.nameOurs)+'</span>'+notes.join('')+'</span><strong>'+esc(m.rules?m.text:m.damage||'')+plus(s,m)+'</strong></button>';
}
function plus(s,m){const w=Effects.weakHit(s,m),c=s.players[s.turn].cheer==='on'&&Effects.hurts(m)&&!Rules.why(s,m);return (w?'<em class="plus weak">弱點 '+w+'</em>':'')+(c?'<em class="plus cheer">加油 ＋'+Rules.CHEER+'</em>':'')}
const grit=p=>[p.active,...p.bench].filter(c=>c?.grit).map(c=>'<div class="gritRow">💪 '+esc(c.name)+' 撐住了！剩 '+remaining(c)+' HP'+house('用掉自己的能量，不會讓自己倒下')+'</div>').join('');window.gritNote=grit;
function cheerRow(s,p){
 if(!Rules.house(s)||s.tutorial)return '';if(p.cheer==='used')return '<div class="cheerRow used">📣 加油：這場用過了</div>';
 if(p.cheer==='on')return '<div class="cheerRow on">📣 加油中！現在攻擊 ＋'+Rules.CHEER+'<small>結束回合就沒有了</small></div>';
 const why=Rules.whyCheer(s);return '<div class="cheerRow"><button data-act="cheer" '+(why?'disabled':'')+'>📣 <b>'+zy('加油')+'</b> ＋'+Rules.CHEER+'</button><small class="house"><i>家庭版</i>'+(why||'一場一次，只加在這回合的攻擊')+'</small></div>'
}

function clues(s,side,c){
 const foe=s.players[1-side].active,out=[];if(!foe)return out;
 const at=(turn,a,d)=>({...s,turn,players:s.players.map((p,i)=>({...p,active:i===turn?a:d}))}),open=x=>x.moves.filter(m=>!m.blocked),mine=at(side,c,foe),theirs=at(1-side,foe,c);
 const more=open(c).map(m=>Effects.weakHit(mine,m)).find(Boolean),less=open(foe).map(m=>Effects.weakHit(theirs,m)).find(Boolean);
 if(more)out.push(['good','💥 打牠會更痛 '+more]);if(less)out.push(['bad','⚠️ 小心，會被打痛 '+less]);
 if(!less&&foe.type!=='無'&&foe.type===c.resist&&open(foe).some(m=>Effects.hurts(m)&&!Effects.pierces(m)))out.push(['safe','🛡 比較不怕牠 −'+c.resistN]);
 const need=Math.min(...open(c).filter(m=>Effects.attacks(m)).map(m=>m.cost-c.energy.length)),own=s.turn===side,ready=own?!!s.players[1-side].active&&open(c).some(m=>Effects.attacks(m)&&!Rules.why(mine,m)):true;
 if(need<=0)out.push(['go',ready&&!(own&&!s.players[side].active)?'⚡ 可以馬上攻擊':'⚡ 能量夠了']);else if(need<99)out.push(['wait',need===1&&!s.players[side].attached?'⚡ 充能 1 次就能攻擊':'⚡ 還差 '+need+' 個能量']);
 return out
}
window.benchClues=clues;
function bench(p,attr){
 const s=window.refereeState(),side=s.players.indexOf(p),foe=s.players[1-side]?.active;
 if(window.TABLET)return (foe?'<div class="foeBar">'+(picture(foe)?'<img src="'+esc(picture(foe))+'" alt="">':'')+'<span>對手</span><b>'+esc(foe.name)+'</b><span>'+esc(foe.type)+'・HP '+remaining(foe)+'</span><span>弱點 '+(foe.weak==='無'?'—':esc(foe.weak))+'</span></div>':'')+
  '<div class="benchPick clued">'+p.bench.map((c,j)=>'<button '+attr(j)+'>'+(picture(c)?'<img src="'+esc(picture(c))+'" alt="">':'')+'<span class="who"><b>'+zy(c.name)+'</b><small>'+esc(c.type)+'・HP '+remaining(c)+'・能量 '+c.energy.length+'</small></span><span class="clues">'+clues(s,side,c).map(([k,t])=>'<i class="'+k+'">'+esc(t)+'</i>').join('')+'</span></button>').join('')+'</div>';
 return '<div class="benchPick">'+p.bench.map((c,j)=>'<button '+attr(j)+'>'+(picture(c)?'<img src="'+esc(picture(c))+'" alt="">':'')+'<b>'+zy(c.name)+'</b><small>'+esc(c.type)+'・HP '+remaining(c)+'・能量 '+c.energy.length+'</small></button>').join('')+'</div>';
}
const statusTags=c=>(c.status||[]).map(x=>' <span class="tag status">'+esc(x)+'</span>').join('');
function weakness(c){
 if(c.weak==='無')return '弱點 —';
 const printed=c.official?.weak?.value||'';
 return '弱點 '+esc(c.weak)+' '+(c.weakAdd?'+'+c.weakAdd+(printed.includes('+'+c.weakAdd)?'':'<em>（卡面 '+esc(printed)+'）</em>'):'×'+c.mult);
}
const marked=c=>c.moves.some(m=>m.nameOurs||m.descOurs)||(c.official?.abilities||[]).some(a=>a.nameOurs||a.textOurs);
function html(s){
 if(ask&&ask.s!==s)ask=null;
 const other=window.DuelPanel?.(s,ask);if(other)return other;
 if(ask)return askHtml();
 if(s.winner)return s.tutorial?'':'<section class="cardPanel"><div class="cpTitle"><b>'+esc(s.winner)+' 獲勝！</b></div><div class="cpButtons"><button data-act="replay">重播頒獎動畫</button><button class="primary" data-act="again">再玩一場</button></div></section>';
 const missing=s.players.findIndex(p=>!p.active);
 if(missing>=0)return '<section class="cardPanel"><div class="cpTitle"><b>'+esc(s.players[missing].name)+'，派誰上場？</b></div>'+bench(s.players[missing],j=>'data-promote="'+missing+','+j+'"')+'</section>';
 const p=s.players[s.turn],c=p.active,key=[s.turn,p.turns,c.id].join(':');
 if(key!==viewKey){viewKey=key;view='moves'}
 const head='<div class="cpTurn"><span>'+esc(p.name)+' 的回合</span><span>'+Rules.mode(s).label+'</span></div><div class="cpTitle"><b>'+esc(c.name)+'</b><span class="cpHP">HP <b>'+remaining(c)+'</b><small> / '+c.hp+'</small></span></div>';
 const buttons=(...b)=>'<div class="cpButtons">'+b.join('')+'</div>';
 if(view==='bench')return '<section class="cardPanel">'+head+'<p class="cpNote">換誰上場？'+(c.retreat?'換人會用掉 '+c.retreat+' 個能量。':'換人免費。')+'換完還可以攻擊。</p>'+bench(p,j=>'data-swap="'+j+'"')+buttons('<button data-act="back">'+zy('返回招式')+'</button>')+'</section>';
 const foe=s.players[1-s.turn].active,held=Effects.stuck(s,c),swapWhy=held||(p.retreated?'這回合換過了':!p.bench.length?'沒有備戰寶可夢':c.energy.length<c.retreat?'換人要 '+c.retreat+' 個能量':'');
 const canAttack=c.moves.some(m=>!Rules.why(s,m)),powers=foe?Abilities.usable(s):[];
 const menu=window.DuelMenu?.(s,powers,swapWhy,head);if(menu)return menu;
 return '<section class="cardPanel" style="--type:'+(DOT[c.type]||DOT.無色)+'">'+head+
 '<p class="cpNote">'+(c.lesson?'<span class="tag practice">教學用的練習卡</span>':c.practice?'<span class="tag practice">練習數值</span> 這張卡還沒有核對過的資料':'<span class="tag printed">卡面數值</span>')+(c.prize>1?' <span class="tag big">擊倒算 '+c.prize+' 隻</span>':'')+statusTags(c)+'</p>'+(foe?.status?.length?'<p class="cpNote">對手 '+esc(foe.name)+statusTags(foe)+'</p>':'')+
 '<div class="cpEnergy"><span>能量</span><span class="have">'+(c.energy.length?dots(c.energy.length):'<small>還沒有</small>')+'</span><button class="'+(p.attached?'':'primary glow')+'" data-act="attach" '+(p.attached?'disabled':'')+'>'+(p.attached?'已充能':zy('充能')+' ＋1')+'</button></div>'+grit(p)+cheerRow(s,p)+
 (c.official?.abilities||[]).map(a=>{const i=powers.findIndex(u=>u.c===c&&u.a===a);return ability(a,powers[i],i)}).join('')+benchAbilities(powers,c)+'<div class="cpMoves">'+c.moves.map((m,i)=>moveRow(s,m,i)).join('')+'</div>'+
 '<div class="cpFoot"><span>'+weakness(c)+'</span><span>抵抗 '+(c.resist==='無'?'—':esc(c.resist)+' −'+c.resistN)+'</span><span>換人 '+(c.retreat?c.retreat+' 能量':'免費')+'</span>'+(marked(c)?'<span>'+OURS+'＝我們自己的翻譯，不是官方中文</span>':'')+'</div>'+
 (window.DuelFold?.()||'')+buttons('<button data-act="bench" '+(swapWhy?'disabled':'')+'>'+(swapWhy||zy('換人'))+'</button>','<button data-act="end" class="'+(p.attached&&!canAttack?'primary glow':'')+'">'+zy('結束回合')+'</button>')+'</section>';
}
window.battlePanel=html;window.Asking=()=>ask;
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-ask]');if(!b||!ask||ask.coins)return;
 ask.picked.push(+b.dataset.ask);if(ask.picked.length>=ask.n)answer(ask.picked);else render()
});
const stars=p=>{const goal=Rules.goal(window.refereeState()),n=Math.min(goal,6-p.prizes);return '<span class="stars" aria-label="擊倒 '+n+' 隻">'+Array.from({length:goal},(_,i)=>i).map(i=>'<i class="'+(i<n?'on':'')+'">★</i>').join('')+'</span>'};
window.battleHUD=s=>{if(s.family&&s.setup>=6)Abilities.tune(s);const root=$('battleHUD'),live=s.setup>=6,score=$('score');score.hidden=!live;
 if(live)score.innerHTML='<b class="'+(s.turn===0&&!s.winner?'now':'')+'">'+esc(s.players[0].name)+'</b>'+stars(s.players[0])+'<small>先擊倒 '+Rules.goal(s)+' 隻</small>'+stars(s.players[1])+'<b class="'+(s.turn===1&&!s.winner?'now':'')+'">'+esc(s.players[1].name)+'</b>';root.hidden=!live;root.innerHTML=live?html(s):''};
document.addEventListener('click',e=>{
 if(!e.target.closest('.useAbility'))e.target.closest('.abilityRow')?.classList.toggle('open');
 const act=e.target.closest('button')?.dataset.act;
 if(act==='bench'||act==='back'){view=act==='bench'?'bench':'moves';render()}
 if(act==='replay')window.CardArena?.replayFinale();
 if(act==='again')$('reset').click();
});
})();
