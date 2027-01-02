'use strict';

(root=>{
const STATUS={poisoned:'中毒',burned:'灼傷',asleep:'睡眠',paralyzed:'麻痺',confused:'混亂'},LIMITS=['睡眠','麻痺','混亂'];
const EN={Grass:'草',Fire:'火',Water:'水',Lightning:'雷',Psychic:'超',Fighting:'鬥',Darkness:'惡',Metal:'鋼',Dragon:'龍',Colorless:'無色',Fairy:'妖精'};
const OPS=new Set('flip flip_until_tails flip_per if may fail bonus bonus_per damage_per minus_per set_damage cap_bonus cap_count ignore status poison_strength recoil heal heal_all heal_one discard_energy discard_energy_per_heads bench_damage spread_damage choose_target target_damage counters switch_self switch_opp no_retreat prevent_damage_next prevent_small_next reduce_next increase_taken_next weaken_next boost_next later_counters thorns extra_turn attach second_first_turn spend_damage v_damage volley echo swap_counters shift_counters ko_lowest self_cant_attack self_cant_use defender_cant_attack defender_attack_coin lock_attack once_per_game'.split(' '));
const WHEN=/^(heads|tails|all_heads|all_tails|any_tails|heads_exactly|heads_at_least|chosen|self_damaged|bench_damaged|self_extra_energy_at_least|own_bench_has|defender_(damaged|ex|v|status|poisoned|asleep|burned|confused|not_asleep|counters_at_least|type_\w+))$/;
const PER=/^(heads|self_counters|self_energy(_\w+)?|self_extra_energy(_\w+)?|team_energy(_\w+)?|both_energy|defender_(energy|counters|retreat|statuses)|own_bench|opp_bench|all_bench|own_in_play|own_prizes|opp_prizes|own_hurt|own_named|opp_abilities|took)$/;
const can=list=>Array.isArray(list)&&list.every(e=>OPS.has(e.op)&&!e.else&&(!e.per||PER.test(e.per))&&(!e.when||WHEN.test(e.when))&&(e.op!=='status'||e.on!=='defender_new')&&(!e.do||can(e.do)));

const tick=s=>s.players[0].turns+s.players[1].turns;
const mark=(s,c,k)=>c?.marks?.find(m=>m.k===k&&m.at===tick(s));
const left=c=>Math.max(0,c.hp-c.damage);
const lose=(p,c,n)=>{const k=Math.min(n,c.energy.length);c.energy.splice(0,k);p.spent=(p.spent||0)+k;return k};

function spend(s,p,c,n){
 root.Abilities.tune(s);const was=c.hp,k=lose(p,c,n);if(!Rules.house(s))return k;
 root.Abilities.tune(s);if(c.hp<was&&c.damage<was&&c.damage>=c.hp){c.owed=(c.owed||0)+c.damage-(c.hp-10);c.damage=c.hp-10;c.grit=true}
 return k
}
const clear=c=>{c.status=[];c.marks=[];delete c.poison};
const onceKey=m=>/VSTAR/i.test(m.desc)?'vstar':'gx';

const flat=r=>(r||[]).flatMap(e=>[e,...flat(e.do),...flat(e.else)]);
const hurts=m=>m.damage>0||flat(m.rules).some(e=>['bonus','bonus_per','damage_per','set_damage'].includes(e.op));
const weakText=c=>c.weakAdd?'＋'+c.weakAdd:'×'+c.mult;

function weakHit(s,m){
 const a=s.players[s.turn].active,d=s.players[1-s.turn].active;
 if(!a||!d||a.type==='無'||a.type!==d.weak||!hurts(m)||flat(m.rules).some(e=>e.op==='ignore'&&e.weakness||e.op==='choose_target')||mark(s,d,'prevent')||root.Abilities.wards(s,a,d))return '';
 return weakText(d)
}

function blocked(s,m){
 const p=s.players[s.turn],c=p.active,st=c.status||[];
 if(st.includes('睡眠'))return '睡著了，不能攻擊。按「結束回合」，擲硬幣看會不會醒。';
 if(st.includes('麻痺'))return '麻痺了，這回合不能攻擊。結束回合就會好。';
 if(mark(s,c,'cant'))return '這回合不能使用招式。';
 if(mark(s,c,'cantUse')?.v===m.name)return '這招要休息一回合。';
 if(mark(s,c,'lock')?.v===m.name)return '這招被對手封住了，這回合不能用。';
 if(m.rules?.some(e=>e.op==='second_first_turn')&&(s.turn===s.first||p.turns>0))return '這招只有後攻的人在第一回合能用。';
 if(m.rules?.some(e=>e.op==='attach'&&e.to==='bench')&&!p.bench.length)return '沒有備戰寶可夢可以拿能量。';
 if(m.rules?.some(e=>e.op==='once_per_game')&&p.used?.includes(onceKey(m)))return '這種招式一場對戰只能用一次。';
 return ''
}
const stuck=(s,c)=>(c.status||[]).some(x=>x==='睡眠'||x==='麻痺')?'睡眠或麻痺時不能換人':mark(s,c,'noRetreat')?'這回合不能換人':'';

function* resolve(s,m){
 const side=s.turn,me=s.players[side],foe=s.players[1-side],a=me.active,d=foe.active,rule=Rules.mode(s),rules=m.rules||[];
 const paid=rule.spendEnergy?m.cost:0,energy=a.energy.length,spare=Math.max(0,energy-m.cost);
 const plan={side,move:m,paid,coins:[],hits:[],acts:[],lines:[],failed:false,confused:false,hit:0,weak:false};
 function* toss(q){const r=yield {coin:q};plan.coins.push(...r);return r}
 function stop(line){plan.failed=true;plan.hit=0;plan.hits=[];plan.acts=[];plan.lines=[line];return plan}
 if((a.status||[]).includes('混亂')&&!(yield* toss(1))[0]){plan.confused=true;stop(a.name+' 混亂了，打到自己！');plan.hits.push({c:a,n:30});return plan}
 if(mark(s,a,'coin')&&!(yield* toss(1))[0])return stop('硬幣是反面，招式失敗了！');
 let heads=0,flips=0,base=m.damage,bonus=0,last=null,failed=false,chosen=false,targets=[],used=0;const ignore={};
 const abil=root.Abilities,nameOf=c=>c.official?.name||c.name;
 const count=(per,e={})=>{
  const counters=c=>Math.floor(c.damage/10),en=c=>c.energy.length,team=p=>[p.active,...p.bench];
  if(per==='heads')return heads;
  if(per==='self_counters')return counters(a);
  if(per==='own_hurt')return team(me).filter(c=>c.damage>0).length;
  if(per==='own_named')return team(me).filter(c=>e.names.includes(nameOf(c))).length;
  if(per==='opp_abilities')return team(foe).filter(c=>c.official?.abilities?.length).length;
  if(per==='took')return mark(s,a,'took')?.v||0;
  if(per.startsWith('self_extra_energy'))return spare;
  if(per.startsWith('self_energy'))return energy;
  if(per.startsWith('team_energy'))return team(me).reduce((n,c)=>n+en(c),0);
  return {both_energy:energy+en(d),defender_energy:en(d),defender_counters:counters(d),defender_retreat:d.retreat,defender_statuses:(d.status||[]).length,own_bench:me.bench.length,opp_bench:foe.bench.length,all_bench:me.bench.length+foe.bench.length,own_in_play:me.bench.length+1,own_prizes:6-me.prizes,opp_prizes:6-foe.prizes}[per]||0
 };
 const when=e=>{
  const w=e.when,st=d.status||[],nm=d.official?.name||d.name;
  if(w.startsWith('defender_type_'))return d.type===EN[w.slice(14)];
  if(w==='own_bench_has')return e.names.every(n=>me.bench.some(c=>nameOf(c)===n&&(!e.hurt||c.damage>0)));
  return {heads:heads>0,tails:flips>0&&heads===0,all_heads:flips>0&&heads===flips,all_tails:flips>0&&heads===0,any_tails:heads<flips,heads_exactly:heads===e.n,heads_at_least:heads>=e.n,chosen,
   self_damaged:a.damage>0,bench_damaged:me.bench.some(c=>c.damage>0),self_extra_energy_at_least:spare>=e.n,
   defender_damaged:d.damage>0,defender_ex:/ex$/i.test(nm),defender_v:/\s?(V|VMAX|VSTAR|V-UNION)$/.test(nm),defender_status:st.length>0,defender_poisoned:st.includes('中毒'),defender_asleep:st.includes('睡眠'),defender_burned:st.includes('灼傷'),defender_confused:st.includes('混亂'),defender_not_asleep:!st.includes('睡眠'),defender_counters_at_least:d.damage>=10*e.n}[w]
 };
 function* pick(from,n,title,more={}){
  if(!from.length||n<1)return [];
  if(!more.repeat&&from.length<=n)return from.slice();
  if(more.repeat&&from.length===1)return Array(n).fill(from[0]);
  const r=yield {pick:{side,cards:from,n,title,...more}};return r.map(i=>from[i])
 }
 const toActive=n=>{
  if(n<=0)return 0;
  let x=Rules.damage(n,a,{...d,weak:ignore.weakness?'無':d.weak,resist:ignore.resistance?'無':d.resist});
  if(!ignore.weakness&&a.type!=='無'&&a.type===d.weak)plan.weak=true;
  if(!ignore.resistance&&a.type!=='無'&&a.type===d.resist&&!plan.weak)plan.resisted=true;
  if(ignore.effects)return x;
  x+=(mark(s,d,'increase')?.v||0)-(mark(s,d,'reduce')?.v||0);x=Math.max(0,x);
  if(abil.wards(s,a,d)){plan.lines.push(d.name+' 的特性擋住了傷害！');return 0}
  if(mark(s,d,'prevent')||x<=(mark(s,d,'small')?.v||0)){plan.lines.push(d.name+' 擋住了傷害！');return 0}
  return x
 };
 const strike=(c,n)=>c===d?{c,n:0,active:n}:{c,n};
 const shielded=()=>!ignore.effects&&(mark(s,d,'prevent')?.v==='all'||abil.wards(s,a,d)==='all');
 function* run(list,optional){
  for(const e of list){
   if(failed)return;
   const own=e.side==='own',foes=[d,...foe.bench],mine=[a,...me.bench];
   switch(e.op){
   case 'flip':case 'flip_per':{const n=e.op==='flip'?e.n:count(e.per);if(n>0){const r=yield* toss(n);heads=r.filter(Boolean).length;flips=r.length}break}
   case 'flip_until_tails':{const r=yield* toss('tails');heads=r.filter(Boolean).length;flips=r.length;break}
   case 'if':if(when(e))yield* run(e.do||[]);break;
   case 'may':{
    const cost=(e.do||[]).find(x=>x.op==='discard_energy'&&x.from==='self');
    if(cost&&!cost.free&&energy-paid<(cost.count==='all'?1:cost.count))break;
    if((e.do||[]).some(x=>x.op==='switch_self')&&!me.bench.length)break;
    chosen=(yield {pick:{side,labels:['要','不要'],n:1,title:'要使用附加效果嗎？'}})[0]===0;if(chosen)yield* run(e.do,true);break}
   case 'fail':failed=true;break;
   case 'bonus':bonus+=e.amount;break;
   case 'bonus_per':last={amount:e.amount,count:count(e.per,e)};bonus+=last.amount*last.count;break;
   case 'damage_per':base=e.amount*count(e.per,e);break;
   case 'minus_per':bonus-=e.amount*count(e.per);break;
   case 'set_damage':base=e.amount;bonus=0;break;
   case 'cap_bonus':bonus=Math.min(bonus,e.max);break;
   case 'cap_count':if(last&&last.count>e.max)bonus-=last.amount*(last.count-e.max);break;
   case 'ignore':for(const k of ['weakness','resistance','effects'])if(e[k])ignore[k]=true;break;
   case 'choose_target':targets=yield* pick(e.bench?foe.bench:foes,e.count,'要打哪一隻？');break;
   case 'target_damage':for(const c of targets)plan.hits.push(strike(c,e.amount));break;
   case 'bench_damage':for(const p of e.side==='both'?[foe,me]:[own?me:foe]){const all=e.count==='all'?p.bench:yield* pick(p.bench,e.count,p===me?'自己的哪一隻備戰寶可夢會受傷？':'要打哪一隻備戰寶可夢？');for(const c of all)plan.hits.push({c,n:e.amount})}break;
   case 'spread_damage':{const from=own?mine:foes,all=e.count==='all'?from:yield* pick(from,e.count,own?'自己的哪一隻會受傷？':'要打哪一隻？');for(const c of all)plan.hits.push(strike(c,e.amount));break}
   case 'counters':if(e.on==='choose')for(const c of yield* pick(foes,e.count,'把傷害放在誰身上？每次 10 點',{repeat:true}))plan.hits.push({c,n:10,mark:true});else plan.hits.push({c:d,n:10*e.count,mark:true});break;
   case 'recoil':plan.hits.push({c:a,n:e.amount});break;
   case 'heal':plan.acts.push({k:'heal',c:[a],n:e.amount});break;
   case 'heal_all':plan.acts.push({k:'heal',c:e.both?[...mine,...foes]:mine,n:e.amount});break;
   case 'heal_one':plan.acts.push({k:'heal',c:yield* pick((e.bench?me.bench:mine).filter(c=>c.damage>0),1,'要幫誰恢復 HP？'),n:e.amount});break;
   case 'discard_energy':case 'discard_energy_per_heads':{const n=e.op==='discard_energy'?e.count:e.count*heads,self=e.from==='self';let x=n==='all'?99:n;if(self&&!optional){const c=Math.min(paid-used,x);used+=c;x-=c}if(x>0&&!(e.from==='defender'&&shielded()))plan.acts.push({k:'discard',c:self?a:d,n:x});break}
   case 'status':for(const c of e.on==='both'?[a,d]:[e.on==='self'?a:d])if(!(c===d&&shielded()))plan.acts.push({k:'status',c,v:e.status.map(x=>STATUS[x]).filter(Boolean)});break;
   case 'poison_strength':if(!shielded())plan.acts.push({k:'poison',c:d,n:10*e.counters});break;
   case 'switch_self':{const [c]=yield* pick(me.bench,1,'換誰上場？');if(c)plan.acts.push({k:'switch',p:side,c});break}
   case 'switch_opp':{if(shielded())break;const mine=/選擇1隻對手的備戰/.test(m.desc),[c]=yield* pick(foe.bench,1,mine?'要叫對手的哪一隻上場？':foe.name+'，換誰上場？',mine?{}:{side:1-side});if(c)plan.acts.push({k:'switch',p:1-side,c});break}
   case 'lock_attack':{const list=d.moves.filter(x=>!x.blocked),r=list.length>1?yield {pick:{side,labels:list.map(x=>x.name),n:1,title:'要封住對手的哪一招？'}}:[0];if(list.length&&!shielded())plan.acts.push({k:'mark',c:d,m:'lock',v:list[r[0]].name,t:1});break}
   case 'once_per_game':plan.acts.push({k:'once'});break;
   case 'second_first_turn':break;
   case 'extra_turn':plan.acts.push({k:'again'});break;
   case 'later_counters':if(!shielded())plan.acts.push({k:'mark',c:d,m:'bomb',t:1,v:10*e.count});break;
   case 'thorns':plan.acts.push({k:'mark',c:a,m:'thorns',t:1,v:10*e.count});break;
   case 'attach':for(const c of yield* pick(abil.takers(e.to,me,e),e.count,'要給誰能量？',e.each?{}:{repeat:true}))plan.acts.push({k:'attach',c});break;
   case 'spend_damage':{const all=mine.reduce((n,c)=>n+c.energy.length,0),list=[];for(let n=Math.min(e.max,all);n>=Math.max(1,paid);n--)list.push(n);
    const n=list.length>1?list[(yield {pick:{side,labels:list.map(n=>n+' 個能量，'+n*e.amount+' 點傷害'),n:1,title:'要用掉幾個能量？'}})[0]]:list[0]||0;base=e.amount*n;
    const free=new Map(mine.map(c=>[c,c.energy.length-(c===a?paid:0)]));
    for(let k=n-paid;k>0;k--){const [c]=yield* pick(mine.filter(c=>free.get(c)>0),1,'要用掉誰的能量？');if(!c)break;free.set(c,free.get(c)-1);plan.acts.push({k:'discard',c,n:1})}break}
   case 'v_damage':for(const c of foes)if(abil.isV(c)&&!(c===d&&mark(s,d,'prevent')))plan.hits.push({c,n:e.amount});break;
   case 'volley':for(const c of yield* pick(foes,e.count,'要打哪一隻？每次 '+e.amount+' 點',{repeat:true}))if(!(c===d&&mark(s,d,'prevent')))plan.hits.push({c,n:e.amount});break;
   case 'echo':{const [c]=yield* pick(me.bench.filter(c=>c.damage>0),1,'要把誰身上的傷害丟過去？');if(c&&!shielded()){plan.hits.push({c:d,n:c.damage,mark:true});plan.acts.push({k:'heal',c:[c],n:'all'})}break}
   case 'swap_counters':if(!shielded())plan.acts.push({k:'swapDamage'});break;
   case 'shift_counters':{const [from]=yield* pick(foes.filter(c=>c.damage>0),1,'要拿走誰身上的傷害？');if(!from)break;const [to]=yield* pick(foes.filter(c=>c!==from),1,'要放到誰身上？');if(!to)break;
    const list=[...new Set([from.damage,left(to),100,50,30,10])].filter(n=>n>0&&n<=from.damage),n=list.length>1?list[(yield {pick:{side,labels:list.map(n=>n===from.damage?'全部 '+n+' 點':n+' 點'),n:1,title:'要移動多少傷害？'}})[0]]:list[0];
    if([from,to].some(c=>c===d&&shielded()))break;plan.acts.push({k:'shift',from,c:to,n});break}
   case 'ko_lowest':{const all=[...foes,...me.bench],low=Math.min(...all.map(left)),[c]=yield* pick(all.filter(c=>left(c)===low),1,'剩下的 HP 一樣少，要選誰？');if(!(c===d&&shielded()))plan.hits.push({c,n:left(c),mark:true});break}
   default:{
    const M={prevent_damage_next:['prevent',a,1],prevent_small_next:['small',a,1],reduce_next:['reduce',a,1],increase_taken_next:['increase',a,1],no_retreat:['noRetreat',d,1],weaken_next:['weaken',d,1],defender_cant_attack:['cant',d,1],defender_attack_coin:['coin',d,1],self_cant_attack:['cant',a,2],self_cant_use:['cantUse',a,2],boost_next:['boost',a,2]}[e.op];
    if(M[1]===d&&shielded())break;
    plan.acts.push({k:'mark',c:M[1],m:M[0],t:M[2],v:e.op==='prevent_damage_next'?(/效果/.test(m.desc)?'all':'damage'):e.op==='self_cant_use'?m.name:e.op==='boost_next'?{name:m.name,n:e.amount}:e.op==='prevent_small_next'?e.max:e.amount||true})}
   }
  }
 }
 yield* run(rules);
 if(failed)return stop('硬幣是反面，招式失敗了！');
 const boost=mark(s,a,'boost');
 let n=base>0||bonus>0?base+bonus:0;
 if(n>0&&boost?.v.name===m.name)n+=boost.v.n;
 if(n>0)n+=abil.bonus(a);
 let cheer=me.cheer==='on'?Rules.CHEER:0;if(n>0&&cheer){n+=cheer;cheer=0;plan.cheer=true}
 if(n>0)n-=mark(s,a,'weaken')?.v||0;
 plan.hit=toActive(Math.max(0,n));
 for(const h of plan.hits)if(h.active){if(cheer){h.active+=cheer;cheer=0;plan.cheer=true}plan.hit+=toActive(h.active);delete h.active}
 if(plan.hit>0&&mark(s,d,'thorns'))plan.hits.push({c:a,n:mark(s,d,'thorns').v,mark:true});
 plan.hits=plan.hits.filter(h=>h.n>0&&!abil.shelters(s,a,h,ignore.effects&&h.c===d));
 return plan
}


function apply(s,plan){
 const me=s.players[plan.side],foe=s.players[1-plan.side],a=me.active,d=foe.active,lines=[...plan.lines],sum=new Map(),got=new Map();
 if(plan.paid)spend(s,me,a,plan.paid);
 if(me.cheer==='on')me.cheer='used';
 if(plan.hit>0)d.marks=[...(d.marks||[]).filter(m=>m.at>=tick(s)),{k:'took',v:plan.hit,at:tick(s)+1}];
 d.damage+=plan.hit;
 for(const h of plan.hits){h.c.damage+=h.n;sum.set(h.c,(sum.get(h.c)||0)+h.n)}
 for(const [c,n] of sum)lines.push(c.name+(c===d?' 再':' 也')+'受到 '+n+' 點傷害！');
 for(const x of plan.acts){
  if(x.k==='heal')for(const c of x.c){const n=x.n==='all'?c.damage:Math.min(c.damage,x.n);if(n>0&&left(c)>0){c.damage-=n;lines.push(c.name+' 恢復 '+n+' 點 HP！')}}
  if(x.k==='discard'){const n=x.c===a?spend(s,me,a,x.n):lose([d,...foe.bench].includes(x.c)?foe:me,x.c,x.n);if(n){lines.push(x.c.name+' 失去 '+n+' 個能量！')}}
  if(x.k==='status'&&left(x.c)>0&&x.v.length){
   x.c.status??=[];for(const v of x.v){if(LIMITS.includes(v))x.c.status=x.c.status.filter(y=>!LIMITS.includes(y));if(!x.c.status.includes(v))x.c.status.push(v)}
   if(x.v.includes('中毒'))delete x.c.poison;lines.push(x.c.name+' '+x.v.join('、')+'了！')}
  if(x.k==='attach'){x.c.energy.push('萬用');got.set(x.c,(got.get(x.c)||0)+1)}
  if(x.k==='swapDamage'){[a.damage,d.damage]=[d.damage,a.damage];lines.push(a.name+' 和 '+d.name+' 交換身上的傷害！')}
  if(x.k==='shift'){x.from.damage-=x.n;x.c.damage+=x.n;lines.push(x.n+' 點傷害從 '+x.from.name+' 移到 '+x.c.name+'！')}
  if(x.k==='again')s.again=true;
  if(x.k==='poison')x.c.poison=x.n;
  if(x.k==='mark'){x.c.marks=(x.c.marks||[]).filter(m=>m.at>=tick(s));x.c.marks.push({k:x.m,v:x.v,at:tick(s)+x.t})}
  if(x.k==='once')(me.used??=[]).push(onceKey(plan.move));
 }
 for(const [c,n] of got)lines.push(c.name+' 得到 '+n+' 個能量！');
 return lines
}

function switches(s,plan){
 const lines=[];
 for(const x of plan.acts)if(x.k==='switch'){const p=s.players[x.p],j=p.bench.indexOf(x.c),old=p.active;if(j<0||!old)continue;clear(old);p.bench[j]=old;p.active=x.c;lines.push(x.c.name+'，上場！')}
 return lines
}

function checkup(s,i,flip){
 const c=s.players[i].active,lines=[],bomb=i===s.turn&&mark(s,c,'bomb');
 if(bomb){c.damage+=bomb.v;lines.push(c.name+' 受到寒氣的 '+bomb.v+' 點傷害')}
 if(!c?.status?.length)return lines;
 if(c.status.includes('中毒')){const n=c.poison||10;c.damage+=n;lines.push(c.name+' 中毒，受到 '+n+' 點傷害')}
 if(c.status.includes('灼傷')){c.damage+=20;const h=flip();lines.push(c.name+' 灼傷，受到 20 點傷害'+(h?'，硬幣是正面，灼傷好了':''));if(h)c.status=c.status.filter(x=>x!=='灼傷')}
 if(c.status.includes('睡眠')){const h=flip();lines.push(c.name+(h?' 醒來了':' 還在睡覺'));if(h)c.status=c.status.filter(x=>x!=='睡眠')}
 if(i===s.turn&&c.status.includes('麻痺')){c.status=c.status.filter(x=>x!=='麻痺');lines.push(c.name+' 不再麻痺')}
 return lines
}
const pierces=m=>flat(m.rules).some(e=>e.op==='ignore'&&e.resistance||e.op==='choose_target');
const attacks=m=>hurts(m)||flat(m.rules).some(e=>['counters','target_damage','spread_damage','volley','ko_lowest'].includes(e.op)&&e.side!=='own');
root.Effects={pierces,attacks,hurts,weakHit,weakText,can,resolve,apply,switches,checkup,blocked,stuck,clear,mark,tick,lose,spend};
})(globalThis);
