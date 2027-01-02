'use strict';

(root=>{
const MODES={
 family:{label:'家庭對戰',note:'卡面數值，能量用掉就沒了，弱點 +20，擊倒 5 隻獲勝',spendEnergy:true,weakBonus:20,bigKO:1,stars:5},
 original:{label:'原始數值對戰',note:'卡面數值，能量會保留，弱點照卡面，擊倒 3 隻獲勝',spendEnergy:false,weakBonus:0,bigKO:1,stars:3}
};
const PRACTICE={hp:110,quick:{damage:30,cost:1},strong:{damage:70,cost:2}};
const EXTRA={name:'基本攻擊',damage:20,cost:1};
const TYPES={Grass:'草',Fire:'火',Water:'水',Lightning:'雷',Psychic:'超',Fighting:'鬥',Darkness:'惡',Metal:'鋼',Dragon:'龍',Colorless:'無色',Fairy:'妖精'};
const zhType=t=>TYPES[t]||(Object.values(TYPES).includes(t)?t:'無');
const mode=s=>MODES[s?.mode]||MODES.family;
const number=t=>{const m=String(t??'').match(/\d+/);return m?+m[0]:0};
const move=(name,damage,cost,more={})=>({name,damage,cost,effect:'',fx:'',desc:'',...more});


function official(stats){
 if(stats?.status!=='verified'||!(+stats.hp>=10&&+stats.hp<=999)||!Array.isArray(stats.attacks))return null;
 const attacks=stats.attacks.filter(a=>a&&(a.nameZh||a.nameOriginal)).map(a=>({
  name:a.nameZh||a.nameOriginal,desc:a.descZh||a.descOriginal||'',nameOurs:!!(a.nameZh&&a.nameZhOurs),descOurs:!!(a.descZh&&a.descZhOurs),costs:(a.cost||[]).filter(c=>c!=='Free').map(zhType),
  damage:number(a.damage??a.damageText),text:String(a.damageText||a.damage||''),
  rules:a.effectsComplete===true&&a.effects?.length&&root.Effects.can(a.effects)?a.effects:null})).map(a=>{
   const more=!a.rules&&a.desc&&root.CardRules.attacks[a.desc];return more?{...a,rules:more.rules||null,family:more.family||'',whyNot:more.why||''}:a});
 const pair=(x,value)=>x?.type?{type:zhType(x.type),value:String(x.value||value)}:null;
 const abilities=(stats.abilities||[]).filter(a=>a&&(a.nameZh||a.nameOriginal)).map(a=>({name:a.nameZh||a.nameOriginal,text:a.textZh||'',nameOurs:!!(a.nameZh&&a.nameZhOurs),textOurs:!!(a.textZh&&a.textZhOurs),...root.CardRules.abilities[a.textZh]}));
 return {hp:+stats.hp,type:zhType(stats.type),attacks,abilities,weak:pair(stats.weakness,'×2'),resist:pair(stats.resistance,'-30'),
  retreat:Math.max(0,+stats.retreat||0),name:stats.nameOriginal||'',big:isBig(stats.nameOriginal)};
}
const isBig=name=>/(?:^|[\s-])(?:ex|gx|v|vmax|vstar|v-union|legend)(?: δ)?$/i.test(String(name||'').trim())||/tag team/i.test(name||'');
const hurts=m=>m.damage>0||(m.rules||[]).some(e=>['counters','target_damage','spread_damage','volley','ko_lowest'].includes(e.op)&&e.side!=='own');
function printedMoves(o,family){
 const moves=o.attacks.map(a=>move(a.name,a.damage,a.costs.length,{desc:a.desc,nameOurs:a.nameOurs,descOurs:a.descOurs,costs:a.costs,text:a.text,
  rules:a.rules,family:a.family||'',whyNot:a.whyNot||'',ignored:!!a.desc&&!a.rules&&a.damage>0,blocked:a.damage||a.rules?'':a.whyNot?'這招用不到：'+a.whyNot+'。':'這招只有特殊效果，遊戲還不會計算。'}));
 const usable=moves.filter(m=>!m.blocked);
 if(usable.length<(family?2:1)||!usable.some(hurts))moves.push(move(EXTRA.name,EXTRA.damage,EXTRA.cost,{extra:true}));
 return moves;
}
const overLimit=(cards,on)=>!!on&&cards.filter(c=>c.stats?.status==='verified'&&isBig(c.stats.nameOriginal)).length>1;
function build(stats,modeName){
 const o=official(stats),rule=MODES[modeName]||MODES.family,family=rule===MODES.family;
 if(!o)return {official:null,practice:true,type:'無色',hp:PRACTICE.hp,weak:'無',weakAdd:0,mult:2,resist:'無',resistN:0,retreat:0,prize:1,
  moves:[move('練習衝擊',PRACTICE.quick.damage,PRACTICE.quick.cost),move('能量爆發',PRACTICE.strong.damage,PRACTICE.strong.cost)]};
 const value=o.weak?.value||'',plus=/\+/.test(value);
 return {official:o,practice:false,type:o.type,hp:o.hp,moves:printedMoves(o,family),
  weak:o.weak?.type||'無',weakAdd:rule.weakBonus||(plus?number(value):0),mult:plus?1:number(value)||2,
  resist:o.resist?.type||'無',resistN:number(o.resist?.value)||30,
  retreat:o.retreat,base:{hp:o.hp,retreat:o.retreat},prize:o.big?rule.bigKO:1};
}
function damage(base,att,def){
 let d=base;
 if(!d||att.type==='無')return d;
 if(att.type===def.weak)d=def.weakAdd?d+def.weakAdd:d*def.mult;
 if(att.type===def.resist)d-=def.resistN;
 return Math.max(0,d);
}

function why(s,m){
 const p=s.players[s.turn],c=p.active;
 if(s.winner||s.players.some(x=>!x.active))return '先選一隻寶可夢上場。';
 if(m.blocked)return m.blocked;
 if(s.turn===s.first&&p.turns===0)return '先攻的第一回合不能攻擊，先充能吧！';
 const held=root.Effects.blocked(s,m);if(held)return held;
 const need=m.cost-c.energy.length;
 if(need>0)return '還差 '+need+' 個能量，'+(p.attached?'下一回合再充能。':'先按「充能」！');
 return '';
}

const goal=s=>mode(s).stars; // knockouts that win; a player's prizes start at 6 and go down by one for each
const CHEER=20,house=s=>mode(s)===MODES.family; // s.family is true in both modes: it only means "played with a binder"
function whyCheer(s){
 const p=s.players[s.turn];if(!house(s)||s.tutorial)return '沒有';
 if(p.cheer)return p.cheer==='on'?'加油中':'用過了';
 if(s.winner||s.players.some(x=>!x.active))return '先選一隻寶可夢上場';
 if(s.turn===s.first&&p.turns===0)return '下一回合才能攻擊，到時再喊';
 return p.active.moves.some(m=>root.Effects.hurts(m)&&!why(s,m))?'':p.attached?'能量還不夠攻擊，先別喊':'先充能，可以攻擊時再喊'
}

const V=4;
root.Rules={V,goal,CHEER,house,whyCheer,MODES,PRACTICE,mode,official,build,damage,why,zhType,isBig,overLimit};
})(globalThis);
