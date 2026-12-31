'use strict';

window.Sfx=(()=>{
const HIT=.56; // the arena lands a hit at this share of the attack animation
let list=null;const cache=new Map();
const ready=fetch('sfx/sfx.json').then(r=>r.json()).then(j=>{list=j}).catch(()=>{});
function load(ctx,name){
 const f=list?.sounds[name]?.file;if(!f)return Promise.reject();
 if(!cache.has(name))cache.set(name,fetch('sfx/'+f).then(r=>{if(!r.ok)throw Error();return r.arrayBuffer()}).then(b=>ctx.decodeAudioData(b)).catch(e=>{cache.delete(name);throw e}));
 return cache.get(name)
}
async function play(name,delay=0,gain=.8){
 const ctx=window.GameAudio?.context(),loud=window.Levels?.sfx??1;if(!ctx||!loud)return;
 const at=ctx.currentTime+delay;
 try{
  await ready;const buf=await load(ctx,name),begin=at-list.sounds[name].sync,when=Math.max(ctx.currentTime,begin),skip=delay?when-begin:0;
  if(skip>=buf.duration)return;
  const n=ctx.createBufferSource(),g=ctx.createGain();n.buffer=buf;g.gain.value=gain*loud;n.connect(g).connect(ctx.destination);n.start(when,skip)
 }catch{}
}
async function attack(a){
 if(!a)return;await ready;if(!list)return;
 const [,kind,shape]=a.preset,type=list.types[kind]||'normal',hit=a.duration*HIT/1000-(performance.now()-Math.max(a.start,a.hold||0))/1000;
 if(type==='heal')return play('heal',hit);
 const release=hit-list.sounds[type+'-cast'].sync;
 play(type+'-charge',release);play(type+'-cast',hit);if(list.sounds['shape-'+shape])play('shape-'+shape,hit,.5);
 play(type+'-hit',hit);window.GameAudio?.dip(hit);
 if(a.damage)play(a.weak?'damage-weakness':a.damage>=100?'damage-heavy':'damage-light',hit,.6);
 if(a.knockout)play(a.final?'knockout-final':'knockout',hit+.9)
}
return {play,attack};
})();
