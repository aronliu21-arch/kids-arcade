'use strict';

(root=>{
const E=root.Effects,own=c=>(c?.official?.abilities||[]).filter(a=>a.k),has=(c,k)=>own(c).some(a=>a.k===k);
const team=p=>[p.active,...p.bench].filter(Boolean),nameOf=c=>c.official?.name||c.name;
const isV=c=>/\s?(V|VMAX|VSTAR|V-UNION)$/.test(nameOf(c)),isGX=c=>/[- ](GX|EX)$/.test(nameOf(c));

function tune(s){
 s.players.forEach((p,i)=>{const foe=s.players[1-i],grass=team(p).some(c=>has(c,'tune'));
  for(const c of team(p)){if(!c.official)continue;
   c.base??={hp:c.hp,retreat:c.retreat};let {hp,retreat}=c.base;const n=c.energy.length;
   if(has(c,'stonewall')&&foe.prizes<=4)hp=Math.max(hp,200);
   if(has(c,'adrenaline')&&n)hp+=100;
   if(has(c,'metalskin'))hp+=20*n;
   if(grass&&c.type==='草'&&!has(c,'tune'))hp+=40;
   if(has(c,'freeretreat')&&n||has(c,'fastflight')&&team(foe).some(isGX))retreat=0;
   if(c.owed){const back=c.damage?Math.min(c.owed,Math.max(0,hp-c.hp)):0;c.damage+=back;c.owed-=back;if(!c.owed||!c.damage)delete c.owed}
   c.hp=hp;c.retreat=retreat}})
}
const bonus=a=>has(a,'adrenaline')&&a.energy.length?100:0;

const wards=(s,a,d)=>has(d,'barrier')&&isGX(a)?'all':has(d,'miracle')&&isV(a)?'damage':'';

function shelters(s,a,h,pierce){
 const i=s.players.findIndex(p=>team(p).includes(h.c)),mine=i===s.turn,p=s.players[i];
 if(!mine&&!pierce){const w=wards(s,a,h.c);if(w==='all'||w&&!h.mark)return true}
 if(h.mark||h.c===p.active)return false;
 return has(h.c,'snowed')||!mine&&team(p).some(c=>has(c,'veil'))
}

const takers=(to,me,x)=>to==='active'?[me.active]:to==='bench'?me.bench:to==='v'?team(me).filter(isV):to==='named'?team(me).filter(c=>x.names.includes(nameOf(c))):to==='type'?team(me).filter(c=>c.type===x.type):team(me);
const key=(c,a)=>c.id+'|'+a.name;
const open=s=>team(s.players[1-s.turn]).filter(c=>!has(c,'lustrous'));

function why(s,c,a){
 const p=s.players[s.turn],foe=s.players[1-s.turn];
 if(!a.use||s.winner||!p.active||!foe.active||!team(p).includes(c))return '現在不能用';
 if(a.use==='vstar'&&p.used?.includes('vstar'))return 'VSTAR 力量用過了';
 if(a.use==='turn'&&p.abTurn?.includes(key(c,a)))return '這回合用過了';
 if(a.use==='battle'&&p.abGame?.includes(key(c,a)))return '這場用過了';
 if(a.bench&&c===p.active)return '在備戰區才能用';
 if(a.from==='spent'&&!p.spent)return '還沒有用掉的能量';
 if(a.k==='charge'&&!takers(a.to,p,a).length)return '沒有可以拿能量的寶可夢';
 if(a.k==='gust'&&(!foe.bench.some(x=>!has(x,'lustrous'))||has(foe.active,'lustrous')))return '對手沒有可以換的寶可夢';
 if(a.k==='witch'&&!team(p).some(x=>x.damage>0))return '自己的寶可夢沒有受傷';
 if(a.k==='witch'&&has(foe.active,'lustrous')||a.k==='counters'&&!open(s).length)return '對手的特性擋住了';
 return ''
}
const usable=s=>{const p=s.players[s.turn];return team(p).flatMap(c=>own(c).filter(a=>a.use).map(a=>({c,a,why:why(s,c,a)})))};

function* resolve(s,c,a){
 const side=s.turn,p=s.players[side],foe=s.players[1-side],plan={side,c,a,does:[]};
 function* pick(cards,n,title,repeat=false){
  if(!cards.length)return [];if(cards.length===1)return Array(repeat?n:1).fill(cards[0]);
  return (yield {pick:{side,cards,n,title,repeat}}).map(i=>cards[i])}
 if(a.k==='charge'){const n=a.from==='spent'?Math.min(a.n,p.spent||0):a.n;for(const x of yield* pick(takers(a.to,p,a),n,'要給誰能量？',true))plan.does.push({k:'energy',c:x,spent:a.from==='spent'})}
 if(a.k==='counters'){const [x]=yield* pick(open(s),1,'要打哪一隻？'+a.n*10+' 點傷害');plan.does.push({k:'hurt',c:x,n:a.n*10})}
 if(a.k==='witch'){const free=new Map(team(p).map(x=>[x,x.damage]));for(let j=0;j<a.n;j++){
  const [x]=yield* pick(team(p).filter(x=>free.get(x)>0),1,'要把誰身上的 10 點傷害丟過去？');if(!x)break;free.set(x,free.get(x)-10);plan.does.push({k:'move',from:x,c:foe.active,n:10})}}
 if(a.k==='gust'){const [x]=yield* pick(foe.bench.filter(x=>!has(x,'lustrous')),1,'要叫對手的哪一隻上場？');plan.does.push({k:'gust',c:x})}
 return plan
}

function apply(s,{side,c,a,does}){
 const p=s.players[side],foe=s.players[1-side],got=new Map(),hit=new Map(),lines=[];
 if(a.use==='vstar')(p.used??=[]).push('vstar');
 if(a.use==='turn')(p.abTurn??=[]).push(key(c,a));
 if(a.use==='battle')(p.abGame??=[]).push(key(c,a));
 for(const x of does){
  if(x.k==='energy'){x.c.energy.push('萬用');if(x.spent)p.spent--;got.set(x.c,(got.get(x.c)||0)+1)}
  if(x.k==='move')x.from.damage-=x.n;
  if(x.k==='hurt'||x.k==='move'){x.c.damage+=x.n;hit.set(x.c,(hit.get(x.c)||0)+x.n)}
  if(x.k==='gust'){const old=foe.active,j=foe.bench.indexOf(x.c);E.clear(old);foe.bench[j]=old;foe.active=x.c;lines.push(x.c.name+'，上場！')}
 }
 for(const [x,n] of got)lines.push(x.name+' 得到 '+n+' 個能量！');
 for(const [x,n] of hit)lines.push(x.name+' 受到 '+n+' 點傷害！');
 return lines
}

const kiss=p=>team(p).some(c=>has(c,'kiss'));
root.Abilities={tune,bonus,wards,shelters,takers,isV,why,usable,resolve,apply,kiss,has};
})(globalThis);
