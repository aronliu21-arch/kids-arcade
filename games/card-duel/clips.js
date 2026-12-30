'use strict';

window.Clips=(()=>{
let rows=[],load=null,run=0,busy=false,node=null;const last=new Map(),decoded=new Map();
const bare=t=>String(t||'').replace(/[\sδ★·・]/g,'').toLowerCase();
function use(list,get){rows=(list||[]).map(r=>({...r,c:bare(r.card),a:bare(r.attack)}));load=get;decoded.clear()}

function pick(event,card='',attack=''){
 const c=bare(card),a=bare(attack);let best=-1,fit=[];
 for(const r of rows){if(r.event!==event||r.c&&r.c!==c||r.a&&r.a!==a)continue;const n=(r.a?2:0)+(r.c?1:0);if(n>best){best=n;fit=[]}if(n===best)fit.push(r)}
 if(fit.length>1)fit=fit.filter(r=>r.id!==last.get(event));
 const r=fit[Math.random()*fit.length|0]||null;if(r)last.set(event,r.id);return r
}

const SAID=[
 [/^對戰開始/,()=>['battle_start']],
 [/^(.+) 派出 (.+)$/,m=>['summon',m[2]]],
 [/^(?:.*輪到 .+|.+ 先攻)$/,()=>['turn_start']],
 [/^.+ 結束回合$/,()=>['',,,true]],
 [/^第一回合先充能/,()=>['',,,true]],
 [/^.+ 充能成功$/,()=>['energy']],
 [/^現在有 \d+ 個能量$/,()=>['',,,true]],
 [/^.+，回來休息$/,()=>['',,,true]],
 [/^(.+)，上場$/,m=>['switch_in',m[1]]],
 [/^(.+)，使用(.+)$/,m=>['attack',m[1],m[2]]],
 [/^(.+)，特性 (.+)$/,m=>['ability',m[1],m[2]]],
 [/^打中弱點$/,()=>['weakness']],
 [/抵抗/,()=>['resistance']],
 [/^命中$/,()=>['hit']],
 [/^造成 \d+ 點傷害$/,()=>['',,,true]],
 [/^招式沒有造成傷害$/,()=>['no_damage']],
 [/^(.+) 剩下 (\d+) 點生命$/,(m,low)=>low(m[1],+m[2])?['low_hp',m[1],'',true]:['',,,true]],
 [/^(.+) 被擊倒$/,m=>['knockout',m[1]]],
 [/^這隻算 \d+ 次擊倒$/,()=>['',,,true]],
 [/^.+ 的擊倒數是 (\d+)$/,m=>+m[1]===2?['last_knockout_needed','','',true]:['',,,true]],
 [/贏得這場精彩對戰$/,()=>['victory']],
 [/^請將一張備戰寶可夢移到戰鬥區$/,()=>['choose_next']],
 [/恢復 \d+ 點 HP$/,()=>['heal']],
 [/^(.+) (?:中毒|灼傷|睡眠|麻痺|混亂)(?:、.+)?了$/,m=>['status',m[1]]],
 [/^(?:睡著了|麻痺了|這回合不能|這招要休息)/,()=>['turn_blocked']],
 [/^正面$/,()=>['coin_heads']],[/^反面$/,()=>['coin_tails']]];
const low=(name,left)=>{const c=window.refereeState?.().players.flatMap(p=>[p.active,...p.bench]).find(c=>c&&bare(c.name)===bare(name)&&c.hp-c.damage===left);return !!c&&left>0&&left<=c.hp*.3};
function plan(text){
 const bits=[];
 for(const part of text.match(/[^。！]+[。！]*/g)||[]){
  const t=part.replace(/[。！]+$/,'').trim();if(!t)continue;let hit=null,extra=false;
  for(const [r,f] of SAID){const m=r.exec(t);if(m){const [event,card,attack,x]=f(m,low);extra=!!x;hit=event&&pick(event,card,attack);break}}
  bits.push(hit?{clip:hit}:{say:part,extra})
 }
 for(const order of [bits,[...bits].reverse()]){let near=false;for(const b of order){if(b.clip)near=true;else if(b.extra&&near)b.skip=true;else near=false}}
 const out=[];for(const b of bits){const p=out[out.length-1];if(b.clip)out.push(b);else if(!b.skip){if(p?.say)p.say+=b.say;else out.push({say:b.say})}}
 return out
}
const sound=(ctx,r)=>{if(!decoded.has(r.id)){if(decoded.size>30)decoded.delete(decoded.keys().next().value);decoded.set(r.id,load(r).then(b=>b.arrayBuffer()).then(b=>ctx.decodeAudioData(b)))}return decoded.get(r.id)};
function clip(ctx,r,mine){return new Promise(async(ok,no)=>{try{
 const b=await sound(ctx,r);if(run!==mine)return ok();
 const n=ctx.createBufferSource();n.buffer=b;n.connect(ctx.destination);const end=()=>{clearTimeout(t);if(node===n)node=null;ok()},t=setTimeout(end,b.duration*1000+1500);n.onended=end;node=n;n.start();
 dispatchEvent(new CustomEvent('narrator',{detail:r.text||''}))
}catch(e){decoded.delete(r.id);no(e)}})}
function stop(){run++;busy=false;try{node?.stop()}catch{}node=null;dispatchEvent(new CustomEvent('narrator',{detail:''}))}

function start(steps,whole,tts){
 stop();const ctx=window.GameAudio?.context();if(!load||!ctx||ctx.state!=='running'||!steps.some(x=>x.clip))return false;
 const mine=run;busy=true;
 for(const x of steps)if(x.clip)sound(ctx,x.clip).catch(()=>{});
 (async()=>{for(const x of steps){if(run!==mine)return;
  if(x.clip)try{await clip(ctx,x.clip,mine)}catch{if(run===mine)await tts(x.clip.text||'')}
  else{dispatchEvent(new CustomEvent('narrator',{detail:''}));await tts(x.say)}}
  if(run===mine)stop()})();
 return true
}
return {use,pick,plan,stop,get on(){return busy},get count(){return rows.length},
 play:(text,tts)=>!!rows.length&&start(plan(text),text,tts),
 event:(name,card,attack,text,tts)=>{const r=rows.length&&pick(name,card,attack);return !!r&&start([{clip:r}],text,tts)}}
})();
