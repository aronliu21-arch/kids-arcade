'use strict';

window.Clips=(()=>{
let volume=1,rows=[],load=null,run=0,busy=false,node=null,vol=null,playing=null,until=0;const last=new Map(),decoded=new Map();
const bare=t=>String(t||'').replace(/[\sδ★·・]/g,'').toLowerCase();
function use(list,get){rows=(list||[]).map(r=>({...r,c:bare(r.card),a:bare(r.attack)}));load=get;decoded.clear()}

function pick(event,card='',attack=''){
 const c=bare(card),a=bare(attack);let best=-1,fit=[];
 for(const r of rows){if(r.event!==event||r.c&&r.c!==c||r.a&&r.a!==a)continue;const n=(r.a?2:0)+(r.c?1:0);if(n>best){best=n;fit=[]}if(n===best)fit.push(r)}
 if(fit.length>1)fit=fit.filter(r=>r.id!==last.get(event));
 return fit[Math.random()*fit.length|0]||null
}

const SAID=[
 [/^對戰開始/,()=>['battle_start']],
 [/^(.+) 派出 (.+)$/,m=>['summon',m[2]]],
 [/^(?:.*輪到 .+|.+ 先攻)$/,()=>['turn_start']],
 [/^.+ 結束回合$/,()=>['',,,true]],
 [/^第一回合先充能/,()=>['',,,true]],
 [/^.+ 充能成功$/,()=>['energy']],
 [/^.+ 得到 \d+ 個能量$/,()=>['energy']],
 [/^現在有 \d+ 個能量$/,()=>['',,,true]],
 [/^.+，回來休息$/,()=>['',,,true]],
 [/^(.+)，上場$/,m=>['switch_in',m[1]]],
 [/^(.+)，使用(.+)$/,m=>['attack',m[1],m[2]]],
 [/^(.+)，特性 (.+)$/,m=>['ability',m[1],m[2]]],
 [/^打中弱點$/,()=>['weakness']],
 [/^有抵抗/,()=>['resistance']],
 [/^命中$/,()=>['hit']],
 [/^造成 \d+ 點傷害$/,()=>['',,,true]],
 [/^招式沒有造成傷害$/,()=>['no_damage']],
 [/^(.+) 剩下 (\d+) 點生命$/,(m,low)=>low(m[1],+m[2])?['low_hp',m[1],'',true]:['',,,true]],
 [/^(.+) 被擊倒$/,m=>['knockout',m[1]]],
 [/^這隻算 \d+ 次擊倒$/,()=>['',,,true]],
 [/^.+ 的擊倒數是 (\d+)$/,m=>+m[1]===(window.refereeState?Rules.goal(window.refereeState()):3)-1?['last_knockout_needed','','',true]:['',,,true]],
 [/贏得這場精彩對戰$/,()=>['victory']],
 [/^請將一張備戰寶可夢移到戰鬥區$/,()=>['choose_next']],
 [/恢復 \d+ 點 HP$/,()=>['heal']],
 [/^(.+) (?:中毒|灼傷|睡眠|麻痺|混亂)(?:、.+)?了$/,m=>['status',m[1]]],
 [/^(?:睡著了|麻痺了|這回合不能|這招|這種招式|還差 \d|先選一隻寶可夢|先攻的第一回合不能攻擊|沒有備戰寶可夢可以拿能量)/,()=>['turn_blocked']],
 [/^(?:正面|[1-9]\d* 個正面)$/,()=>['coin_heads']],[/^0 個正面$/,()=>['coin_tails']],[/^反面$/,()=>['coin_tails']]];
const low=(name,left)=>{const c=window.refereeState?.().players.flatMap(p=>[p.active,...p.bench]).find(c=>c&&bare(c.name)===bare(name)&&c.hp-c.damage===left);return !!c&&left>0&&left<=c.hp*.3};
const BRIEF=['attack','energy','switch_in','victory'];
const YOURS=['turn_start','choose_next'];
function plan(text){
 const bits=[];
 for(const part of text.match(/[^。！]+[。！]*/g)||[]){
  const t=part.replace(/[。！]+$/,'').trim();if(!t)continue;let hit=null,extra=false,yours=false;
  for(const [r,f] of SAID){const m=r.exec(t);if(m){const [event,card,attack,x]=f(m,low);extra=!!x;hit=event&&pick(event,card,attack);yours=!!hit&&YOURS.includes(event)&&!!me.others?.();break}}
  bits.push(yours?{clip:hit,yours}:hit?{clip:hit}:{say:part,extra})
 }
 for(const order of [bits,[...bits].reverse()]){let near=false;for(const b of order){if(b.clip)near=true;else if(b.extra&&near)b.skip=true;else near=false}}
 const out=[];for(const b of bits){const p=out[out.length-1];if(b.clip)out.push(b);else if(!b.skip){if(p?.say)p.say+=b.say;else out.push({say:b.say})}}
 return out
}
const sound=(ctx,r)=>{if(!decoded.has(r.id)){if(decoded.size>30)decoded.delete(decoded.keys().next().value);decoded.set(r.id,load(r).then(b=>b.arrayBuffer()).then(b=>ctx.decodeAudioData(b)))}return decoded.get(r.id)};

function pause(b){const d=b.getChannelData(0),n=b.sampleRate*.02|0,e=[];let top=0;for(let i=0;i+n<=d.length&&i<n*70;i+=n){let x=0;for(let j=i;j<i+n;j++)x+=d[j]*d[j];e.push(Math.sqrt(x/n));top=Math.max(top,e.at(-1))}
 let best=[0,0],from=-1;for(let i=25;i<e.length;i++){if(e[i]<top*.07){if(from<0)from=i;if(i-from+1>best[0])best=[i-from+1,i]}else from=-1}
 return best[0]>=3&&best[1]<e.length-5?Math.max(0,best[1]*.02-.02):0}
function clip(ctx,r,mine,rest){return new Promise(async(ok,no)=>{try{
 const b=await sound(ctx,r);if(run!==mine)return ok();
 const n=ctx.createBufferSource();const g=vol=ctx.createGain();g.gain.value=volume;n.buffer=b;n.connect(g).connect(ctx.destination);const skip=rest?pause(b):0,ms=(b.duration-skip)*1000,end=()=>{clearTimeout(t);if(node===n)node=null;ok()},t=setTimeout(end,ms+1500);n.onended=end;node=n;n.start(0,skip);until=performance.now()+ms;last.set(r.event,r.id);
 dispatchEvent(new CustomEvent('narrator',{detail:rest?String(r.text||'').replace(/^請說，/,''):r.text||''}));dispatchEvent(new CustomEvent('narrator-line',{detail:r.event}))
}catch(e){decoded.delete(r.id);no(e)}})}
function stop(){run++;until=0;busy=false;try{node?.stop()}catch{}node=null;dispatchEvent(new CustomEvent('narrator',{detail:''}))}

function start(steps,tts,cut){
 let ctx=window.GameAudio?.context();if(!load||!ctx&&!window.GameAudio?.state?.()||document.hidden||!steps.some(x=>x.clip))return false;
 if(cut)stop();else run++;window.speechSynthesis?.cancel();
 me.left=steps.some(x=>x.yours);steps=steps.filter(x=>!x.yours);
 for(const e of ['low_hp','hit','heal','status'])if(steps.filter(x=>x.clip).length>3)steps=steps.filter(x=>x.clip?.event!==e);
 const mine=run;busy=true;
 if(ctx)for(const x of steps)if(x.clip)sound(ctx,x.clip).catch(()=>{});
 (async()=>{await playing;if(!ctx)ctx=await window.GameAudio.wake(2500);for(const x of steps){if(run!==mine)return;
  if(x.clip&&!ctx)await tts(x.clip.text||'');else if(x.clip)try{await(playing=clip(ctx,x.clip,mine,x.rest))}catch{playing=null;if(run===mine)await tts(x.clip.text||'')}
  else{dispatchEvent(new CustomEvent('narrator',{detail:''}));await tts(x.say)}}
  await new Promise(ok=>setTimeout(ok,250));if(run===mine)stop()})();
 return true
}

function lead(card,attack){if(window.GameAudio?.context()?.state!=='running')return 0;const r=pick('attack',card,attack);return r?.seconds?Math.max(0,until-performance.now())/1000+r.seconds:0}

const warm=(card,attacks)=>{const ctx=window.GameAudio?.context();if(load&&ctx)for(const a of attacks){const r=pick('attack',card,a);if(r)sound(ctx,r).catch(()=>decoded.delete(r.id))}};
const me={get volume(){return volume},set volume(v){volume=v;if(vol)vol.gain.value=v},warm,use,pick,plan,stop,lead,left:false,others:null,brief:null,get on(){return busy},get count(){return rows.length},
 play:(text,tts)=>{me.left=false;if(!rows.length)return false;const all=plan(text),few=me.brief?.()&&all.some(x=>x.clip)?all.filter(x=>BRIEF.includes(x.clip?.event)):all;return !few.length&&!!all.length||start(few,tts)},
 pause,list:(steps,tts)=>{me.left=false;let n=0;return start(steps.map(x=>x.clip&&n++?{...x,rest:true}:x),tts,true)},
 event:(name,card,attack,tts)=>{me.left=false;const r=rows.length&&pick(name,card,attack);return !!r&&start([{clip:r}],tts,true)}};
return me
})();
