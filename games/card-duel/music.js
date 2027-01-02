(()=>{
const names={menu:'主選單',select:'隊伍集結',tutorial:'教學',intro:'訓練家登場',battle:'對戰',forest:'翠瀑遺跡',sea:'珊瑚海灣',lava:'熔岩火山',ice:'極光冰谷',crystal:'水晶洞窟',underwater:'海底競技場',thunder:'雷雨競技場',haunted:'月夜幽森',floating:'天空浮島',stadium:'冠軍殿堂',lowhp:'體力告急',final:'決勝時刻',win:'冠軍誕生'}
const slider=$('musicLevel'),buttons=[$('musicSwitch'),$('stageMusic')]
let enabled=true,ctx,bus,duck,source,wanted='',serial=0,level=-1,retry=0,lastScene
const cache=new Map()
let tracks={}
fetch('music/tracks.json').then(r=>r.json()).then(t=>{tracks=t}).catch(()=>{})
let loops={}
fetch('music/loops.json').then(r=>r.ok?r.json():{}).then(t=>{loops=t}).catch(()=>{})
const BAR=240/180
try{enabled=localStorage.getItem('music11')!=='off';slider.value=localStorage.getItem('level11')||'48'}catch{}
function label(){buttons.forEach(b=>{b.textContent='音樂：'+(enabled?'開':'關');b.title=names[wanted]||'背景音樂';b.setAttribute('aria-pressed',String(enabled))})}
const choose=()=>{const c=cue();return tracks[c]?c:tracks.battle?'battle':''}
function cue(){
 const s=window.refereeState(),scene=CardArena.scene()
 if(scene==='victory'||s.winner)return 'win'
 if(scene==='opening')return CardArena.sceneTime()<3100?'intro':Fields.theme
 if($('lessonDialog').open||document.querySelector('.tutPick[open]')||s.tutorial&&s.players.every(p=>p.prizes>7-Rules.goal(s)))return 'tutorial'
 if(s.setup<6)return s.setup?'select':'menu'
 if(s.players.some(p=>p.prizes<=7-Rules.goal(s)))return 'final'
 if(s.players.some(p=>p.active&&remaining(p.active)<=p.active.hp*.25))return 'lowhp'
 return Fields.theme
}
function load(n){
 if(!cache.has(n)&&cache.size>6)cache.delete(cache.keys().next().value)
 if(!cache.has(n))cache.set(n,fetch('music/'+(tracks[n]||n+'.mp3')).then(r=>{if(!r.ok)throw Error();return r.arrayBuffer()}).then(b=>ctx.decodeAudioData(b)).catch(e=>{cache.delete(n);throw e}))
 return cache.get(n)
}
function fade(t=ctx.currentTime){
 if(!source)return
 const g=source.g.gain
 g.cancelScheduledValues(t);g.setTargetAtTime(0,t,.12);source.node.stop(t+.72);source=null
}
async function switchTo(n){
 const id=++serial;wanted=n;label()
 if(!n){fade();return}
 try{
 const buf=await load(n)
 if(id!==serial)return
 const now=ctx.currentTime,t=source?.bars&&loops[n]?source.start+Math.ceil((now+.05-source.start)/BAR)*BAR:now
 fade(t)
 const node=ctx.createBufferSource(),g=ctx.createGain()
 node.buffer=buf;if(loops[n]){node.loopStart=loops[n].loopStart;node.loopEnd=loops[n].loopEnd}
 node.loop=!['win','lose'].includes(n)
 node.connect(g);g.connect(bus);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(1,t+(loops[n]?.03:node.loop?.55:.08))
 node.start(t);source={node,g,start:t,bars:!!loops[n]}
 }catch{if(id===serial){fade();wanted='';retry=Date.now()+5000;buttons.forEach(b=>b.textContent='音樂重試中')}}
}
function tick(){
 if(!ctx)return
 const scene=CardArena.scene(),n=enabled?choose():''
 const v=!enabled||document.hidden?0:(low=>window.Talk?.ios&&$('mic').textContent.includes('停止')?0:low?Math.min(slider.value/100,.48)*.18:slider.value/100*.68)(window.Clips?.on||window.speechSynthesis?.speaking||window.speechSynthesis?.pending||$('mic').textContent.includes('停止')) // while someone speaks or the game listens it is low, however loud it is set
 if(level!==v){bus.gain.setTargetAtTime(v,ctx.currentTime,v<level?.045:.35);level=v}
 if((n!==wanted||scene==='victory'&&lastScene!==scene)&&Date.now()>retry)switchTo(n)
 lastScene=scene
}
function unlock(){
 try{if(!ctx){ctx=new (window.AudioContext||window.webkitAudioContext)();bus=ctx.createGain();bus.gain.value=0;duck=ctx.createGain();bus.connect(duck);duck.connect(ctx.destination)}
 if(ctx.state!=='running')ctx.resume().catch(()=>{})
 tick()}catch{buttons.forEach(b=>b.textContent='音樂無法播放')}
}
for(const e of ['pointerdown','keydown'])document.addEventListener(e,unlock,true)
buttons.forEach(b=>b.onclick=()=>{enabled=!enabled;if(enabled&&!+slider.value)slider.value=48;save();unlock();tick()})
const again=()=>{if(ctx&&ctx.state!=='running'&&!document.hidden)ctx.resume().catch(()=>{})};setInterval(again,1000);
window.GameAudio={state:()=>ctx?.state||'',async wake(ms){const end=Date.now()+ms;again();while(ctx&&ctx.state!=='running'&&Date.now()<end)await new Promise(ok=>setTimeout(ok,80));return ctx?.state==='running'&&!document.hidden?ctx:null},context:()=>ctx?.state==='running'&&!document.hidden?ctx:null,dip(delay){if(!ctx)return;const t=ctx.currentTime+Math.max(0,delay),g=duck.gain;g.cancelScheduledValues(t);g.setTargetAtTime(.45,t,.015);g.setTargetAtTime(1,t+.3,.12)}}
function save(){label();try{localStorage.setItem('level11',slider.value);localStorage.setItem('music11',enabled?'on':'off')}catch{}}
slider.oninput=()=>{enabled=+slider.value>0;save();unlock();tick()}
document.addEventListener('visibilitychange',tick);label();setInterval(tick,100)
})()
