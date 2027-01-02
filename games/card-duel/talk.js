'use strict';
/* Playing by voice. Pressing a button shows and says its words; saying them does it. Words can also be said without pressing.
   It listens only on the tablet of the child whose turn it is, and never while either tablet is talking.
   After two misses, or where the browser cannot listen (a Home Screen app, no microphone), a press does it.
   What was heard is compared by sound, so homophones, simplified characters and a child's 充能/充呢 still match. */
window.Talk=(()=>{
const SR=window.SpeechRecognition||window.webkitSpeechRecognition,$=id=>document.getElementById(id);
const ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||/Macintosh/.test(navigator.userAgent)&&navigator.maxTouchPoints>1;
const home=ios&&(navigator.standalone===true||matchMedia('(display-mode: standalone)').matches);
/* iPadOS 27. Two things are known. WebKit bug 321436: a session cut with stop() or abort() can leave later ones deaf, without an error,
   and a short phrase from speechSynthesis before a new session helps. And from a real iPad (27, Safari, 2026-12-31): words arrive, but the
   session never ends by itself, so nothing may wait for its end. Which way works in a battle differs, so there are five, best guess first:
   keep   one session stays open; only its new words count (a phrase first, if it did end by itself)
   stop   stop() after each answer, then a plain new session      phrase  the same with a spoken phrase before it
   sound  the same with a short sound before it                   abort   abort() instead of stop()
   A way that brings no words is left for the next one by itself. The voice test (ear() below) tries them all and keeps the first that works. */
const version=+(/Version\/(\d+)/.exec(navigator.userAgent)?.[1]||99),careful=ios&&version>26;
const WAYS=['keep','stop','phrase','sound','abort'];let way='keep',proved=false,round=0;try{const w=localStorage.getItem('card-duel:way');if(WAYS.includes(w)){way=w;proved=true}}catch{}
/* An iPad ignores speechSynthesis.speak() without a word (no error, no event) until one call was made inside a real tap
   (WebKit, SpeechSynthesis.cpp). So taps say an unheard 嗯 until the voice has been seen to start. Without this the game is mute wherever a
   recording is missing, and the phrase that must come before listening is never said. */
let voiced=!ios,tapped=0;const tally={open:0,text:0,prime:'',err:'',errs:0};
function unlock(e){if(voiced||!e.isTrusted||!window.speechSynthesis||speechSynthesis.speaking)return;tapped++;if(rec)hush();
 try{const u=new SpeechSynthesisUtterance('嗯');u.lang='zh-TW';u.volume=0;u.onstart=u.onend=()=>{voiced=true};speechSynthesis.speak(u)}catch{}}
for(const t of ['touchend','click'])addEventListener(t,unlock,true);
/* Resolves once the phrase is over: true, or false when it could not be said. Never waits longer than 4 seconds:
   iPadOS can leave a phrase unfinished, and stops WebAudio while the microphone is in use. */
async function prime(w){let ok=await phrase(w);tally.prime=ok?w:'none';if(!ok&&w!=='clip'&&await phrase('clip')){ok=true;tally.prime='clip!'}return ok}
function phrase(w){return new Promise(done=>{
 const ctx=w==='clip'&&window.GameAudio?.context(),clip=ctx?.state==='running';if(w==='clip'&&!clip)return done(false);let late=0,slow=0;
 const end=ok=>{clearTimeout(late);clearTimeout(slow);done(ok)};late=setTimeout(()=>{if(!clip)try{speechSynthesis.cancel()}catch{}end(false)},clip?1200:4000);
 try{
  if(clip){const o=ctx.createOscillator(),g=ctx.createGain();g.gain.value=.06;o.frequency.value=880;o.connect(g).connect(ctx.destination);o.onended=()=>end(true);o.start();o.stop(ctx.currentTime+.18);return}
  const u=new SpeechSynthesisUtterance(w==='quiet'?'嗯':'我在聽喔');u.lang='zh-TW';u.rate=1.15;u.volume=w==='quiet'?0:1;u.onstart=()=>{voiced=true;clearTimeout(slow)};u.onend=()=>end(true);u.onerror=()=>end(false);speechSynthesis.speak(u);
  slow=setTimeout(()=>{if(!speechSynthesis.speaking){try{speechSynthesis.cancel()}catch{}end(false)}},1200) // ignored: do not leave the child waiting
 }catch{end(false)}})}

/* ---------- matching ---------- */
const syllables=t=>{const out=[];for(const w of String(t).toLowerCase().match(/[a-z]+|\d|[\u3400-\u9fff]/g)||[]){const p=/[a-z]/.test(w)?w:Pinyin.get(/\d/.test(w)?'零一二三四五六七八九'[w]:w);if(p)out.push(p)}return out};
// Sounds that are easily swapped in Taiwanese Mandarin count as the same.
const split=p=>{let [,i,f]=/^(zh|ch|sh|[bpmfdtnlgkhjqxrzcsyw]?)(.*)$/.exec(p);i={zh:'z',ch:'c',sh:'s',n:'l',r:'l'}[i]||i;return [i,f.replace(/ng$/,'n')]};
// A small child's 充能 can come back as 衝難 or 中能: vowels one step apart, and the same sound with more or less breath.
const pair=l=>new Set(l.split(' ').flatMap(x=>{const [a,b]=x.split('/');return [a+b,b+a]}));
const VOWELS=pair('en/an en/in an/ian on/en on/uan e/o e/uo o/uo ei/ai ei/e ao/ou ie/ian ie/e ue/ie un/on un/en uan/an uan/uen iu/ou ui/ei ia/a ua/a ian/in'),BREATH=pair('b/p d/t g/k j/q z/c x/s q/c j/z h/f');
const near=(a,b)=>{if(a===b)return 1;const [i,f]=split(a),[j,g]=split(b);return i===j&&f===g?.95:i===j?VOWELS.has(f+g)?.75:.5:f===g?BREATH.has(i+j)?.7:.45:0};
function likeness(heard,want){ // how well `want` is contained in `heard`; extra words around it are free
 if(!want.length)return 0;let row=Array(heard.length+1).fill(0);
 for(const w of want){const next=[row[0]+.8];for(let j=1;j<=heard.length;j++)next[j]=Math.min(row[j-1]+1-near(heard[j-1],w),row[j]+.8,next[j-1]+.7);row=next}
 return 1-Math.min(...row)/want.length
}
/* o: {sel, say:[words], strict}. asked: the child pressed it, so be generous. A strict one (結束回合) needs a clearer match, most of all when it was not pressed first. */
function score(text,o,asked){
 const h=syllables(text);let best=0;
 for(const w of o.say){
  const v=syllables(w),s=likeness(h,v);
  if(o.strict?s<(asked?.68:.86)||h.length>v.length+3:asked?s<(v.length<2?.3:.42):s<.72||v.length<2||h.length>v.length+4)continue;
  best=Math.max(best,s+v.length/1e3)
 }
 return best
}
// Said without pressing: one clear winner, or nothing (two of the same on the bench: press one).
function choose(texts,options){
 const list=[];for(const t of texts)for(const o of options){const s=score(t,o);if(s)list.push([s,o])}
 list.sort((a,b)=>b[0]-a[0]);const a=list[0],other=a&&list.find(x=>x[1]!==a[1]);
 return a&&(!other||a[0]-other[0]>(a[0]<.8?.14:a[0]<.94?.08:.0005))?a[1]:null // a guess must also be well ahead of the next best
}

/* ---------- the ear: start, notice when it stops by itself, start again ---------- */
const MAX=2; // misses before a tap does it
let rec=null,wake=0,quiet=0,quick=0,stuck=0,works=false,ghost=null,priming=false,deaf=false,begun=false,failed=0,mine=false,dead=SR?'':'none',tapFirst=false,finger=false,local=null;
// Chrome can listen without sending anything out; use that where it is already installed. Safari has no such switch.
(async()=>{let l='';try{if(SR&&'processLocally' in SR.prototype&&SR.available)for(const x of ['zh-TW','zh-CN'])if(!l&&await SR.available({langs:[x],processLocally:true})==='available')l=x}catch{}local=l})();
// ghost: a session that is not listened to now. With "keep" it goes on unheard until it is needed again, otherwise it is on its way out.
function hush(hard){clearTimeout(wake);clearTimeout(quiet);const r=rec||(hard&&ghost);rec=null;if(!r)return;if(!careful||hard){ghost=null;r.onresult=r.onerror=r.onend=r.onstart=null;try{r.abort()}catch{}return}
 if(r.over)return;ghost=r;if(way!=='keep')leave(r)}
function leave(r){try{way==='abort'?r.abort():r.stop()}catch{}setTimeout(()=>{if(ghost===r&&!r.over){r.over=true;ghost=null}},1500)} // its end may never be reported
// No words although the microphone was open: leave this way for the next one. One that has worked gets three chances, a child may just be quiet.
let silent=0;
function unheard(){if(!careful||++silent<(proved?3:1))return;silent=0;proved=false;const i=WAYS.indexOf(way)+1;if(i>=WAYS.length)round++;way=WAYS[i%WAYS.length];deaf=round>0;tally.ways=(tally.ways||'')+way[0];if(rec)hush();else if(ghost&&way!=='keep')leave(ghost)}
let sessions=0;
function open(now){
 if(!careful||now&&!ghost)return listen();if(priming)return;
 if(ghost){if(way!=='keep'||ghost.over)return;rec=ghost;ghost=null;rec.base=rec.line;rec.at=Date.now();rec.used=rec.used||!!rec.told;return rec.again()}
 const w=!sessions||way==='stop'||way==='abort'?'':way==='sound'?'clip':'spoken';
 priming=true;(w?prime(w):Promise.resolve()).then(()=>{priming=false;if(!rec&&!ghost&&api.ready()&&!window.Clips?.on)listen()})
}
function listen(){
 const r=rec=new SR(),began=Date.now();let err='',said=[],opened=false;r.line=r.base='';r.at=0;r.used=!!sessions++;
 const alive=ms=>{clearTimeout(wake);wake=setTimeout(()=>{if(rec!==r)return;if(opened)return careful?0:hush();hush(true);if(careful)unheard();if(careful||++stuck>1){stuck=0;failed++;tapFirst=deaf=true;if(ask)ask.misses=MAX}},ms)};
 const finish=()=>{if(rec!==r)return;hush();if(said.length)heard(said,true)};
 r.lang=local||'zh-TW';if(local)r.processLocally=true;r.interimResults=true;r.maxAlternatives=5;r.continuous=!!local;
 r.again=()=>{said=[];alive(12000)};
 r.onstart=()=>{tally.open++;opened=begun=r.live=true;stuck=0;if(failed){failed=given=0;deaf=false;if(ask?.misses>=MAX){ask.misses=0;ask.since=Date.now()}}if(rec===r)alive(12000)}; // a quiet child is not a broken microphone
 r.onresult=e=>{
  const parts=[...e.results],all=parts.map(x=>x[0].transcript).join('');r.line=all;
  if(!r.told&&all.trim()){r.told=true;tally.text++}if(parts.at(-1).isFinal)tally.fin=1;if(rec!==r)return;
  // The last words of the narrator can still come in just after listening starts again.
  if(Date.now()-r.at<500){r.base=all;return}
  if(all===r.base&&Date.now()-r.at<1500)return;works=true;deaf=false;stuck=quick=0;alive(8000);
  if(all.trim()&&r.used){silent=0;if(!proved){proved=true;try{localStorage.setItem('card-duel:way',way)}catch{}}}
  // Words from before it was listened to again are not the child's answer. An iPad can also rewrite the old words (充滿 became 衝男).
  const old=r.base&&all.length>r.base.length?r.base.length:0,line=all.slice(old),was=said[0];
  said=[line,...(old?all.startsWith(r.base)?[]:[all]:[...parts.at(-1)].slice(1).map(x=>x.transcript))].filter(x=>x.trim());if(!said.length)return;
  if(heard(said,false))return;
  // Browsers can take seconds to call a result final, so words that stop changing are finished.
  if(said[0]!==was){clearTimeout(quiet);quiet=setTimeout(finish,850)}
  if(parts.at(-1).isFinal&&!local)finish()
 };
 r.onerror=e=>{err=e.error||'error';if(err!=='aborted'){tally.err=err;tally.errs++}};
 r.onend=()=>{
  r.over=true;tally.end=1;if(ghost===r)ghost=null;if(rec!==r)return;if(said.length)return finish();hush();
  // Some browsers only open the microphone from a finger tap; only when that fails too is it really blocked.
  if(/not-allowed/.test(err)){if(works||!finger)tapFirst=true;else dead='blocked';return}
  if(err==='audio-capture'){dead='nomic';return}
  if(err==='network'||err==='language-not-supported'){dead='network';return}
  if(Date.now()-began<700&&++quick>=3){quick=0;tapFirst=true}
 };
 alive(begun?5000:careful?8000:12000);try{r.start()}catch(e){tally.err=e.name;tally.errs++;hush();tapFirst=true}
}

/* ---------- the game's side. api: {ready(), options(), press(selector), say(option), talking()} ---------- */
let idle=0,api=null,ask=null,given=0,turns=0,note='',shown='',until=0,told=0;
const box=document.createElement('div');box.id='talk';box.setAttribute('role','status');box.hidden=true;
const chip=document.createElement('button');chip.id='talkChip';chip.type='button';chip.hidden=true;
const tapping=()=>!!dead||given>=2&&(!careful||round>0); // two actions in a row needed the backup: stop asking until the child turns it on again
const WHY={none:'這個瀏覽器不能用說的，用點的就好。',blocked:home?'從這個圖示打開時聽不到，用點的就好。也可以用 Safari 打開。':'麥克風沒有打開，用點的就好。',nomic:'找不到麥克風，用點的就好。',network:'現在聽不到，用點的就好。'};
const find=sel=>api.options().find(o=>o.sel===sel);
function miss(t){if(!ask||ask.misses>=MAX)return;ask.misses++;ask.since=Date.now();note=t;if(ask.misses===MAX)note='';api.event?.(ask.misses===MAX?'tap_instead':'try_again')}
function heard(texts,done){ // true when it was understood
 if(!api.ready())return false;
 if(ask){
  const o=find(ask.sel);if(o&&texts.some(t=>score(t,o,true)||ask.misses&&(o.strict?likeness(syllables(t),syllables(o.say[0]))>=.5:done&&syllables(t).length))){act(o);return true} // pressed, and it is the second try: any words will do
  if(done)miss('聽到「'+texts[0].slice(0,14)+'」，再說一次！');return false
 }
 if(!done)return false;const o=choose(texts,api.options());if(o){act(o);return true}
 note='聽到「'+texts[0].slice(0,14)+'」';until=Date.now()+2500;return false
}
function act(o){given=0;ask=null;note='';hush();api.press(o.sel)}
/* A press on a battle button. true: the words come first. false: the press itself does it. */
function press(o){
 if(tapping())return false;
 if(ask?.sel===o.sel&&(ask.misses>=MAX||tapFirst)){given++;ask=null;hush();return false}
 tapFirst=false;if(ask?.sel!==o.sel)ask={sel:o.sel,word:o.say[0],or:o.or,misses:deaf?MAX:0,since:Date.now()};
 ask.since=Date.now();note='';hush();
 // This iPad only opens the microphone from a finger: do it inside this tap, and listen once the words were read out.
 if(careful&&/not-allowed/.test(tally.err)&&!rec&&!ghost&&!priming){listen();if(way==='keep')hush()}
 api.say(o);return true
}
box.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b||!ask)return;e.stopPropagation();const o=find(ask.sel);
 if(b.dataset.t==='do'){given++;ask=null;hush();if(o)api.press(o.sel)}
 else if(b.dataset.t==='again'){if(o){tapFirst=false;hush();ask.since=Date.now();api.say(o,true)}}
 else{ask=null;note='';hush()}
});
chip.addEventListener('click',e=>{e.stopPropagation();tapFirst=false;given=0;if(['blocked','network','nomic'].includes(dead)){dead='';told=0;stuck=0}failed=0;hush(true);deaf=false;finger=true;if(!dead&&api.ready()&&!api.talking()&&local!==null)open(/not-allowed/.test(tally.err))});
function draw(on){
 const w=!on?'':tapping()?'👆 用點的':tapFirst?'🎤 點我，開麥克風':rec&&(rec.live||!failed)?'🎤 我在聽…':'🎤 等一下…';
 const code=on&&ios&&(tapping()||deaf||tapFirst)?diag():'',all=w+code;chip.hidden=!on;if(chip.dataset.t!==all){chip.dataset.t=all;chip.textContent=w;if(code){const c=document.createElement('code');c.textContent=code;chip.append(c)}}chip.classList.toggle('live',!!rec);
 if(on&&dead&&!told)told=Date.now()+8000;
 const free=ask&&ask.misses>=MAX,t=!on?'':ask?'<small>'+(free?'沒關係，點一下就好':'說出來')+'</small><b>'+Zhuyin.html(ask.word)+'</b>'+(ask.or?'<span class="or">或 '+Zhuyin.html(ask.or)+'</span>':'')+
  (free?'<button data-t="do" class="do">就用這個 ✓</button>':'<span class="dots" aria-label="還有 '+(MAX-ask.misses)+' 次">'+[0,1].map(i=>'<i class="'+(i<ask.misses?'x':'')+'"></i>').join('')+'</span>')+
  '<em>'+esc(note||(rec&&(rec.live||!failed)?'我在聽…':'　'))+'</em><div><button data-t="again">🔊 再聽一次</button><button data-t="no">✕ 不要</button></div>'
  :Date.now()<until?'<em>'+esc(note)+'</em>':dead&&Date.now()<told?'<em>'+WHY[dead]+'</em>':'';
 if(t!==shown){shown=t;box.innerHTML=t;box.classList.toggle('ask',!!ask)}box.hidden=!t
}
function tick(){
 const on=api.ready();if(api.playing())idle=0;else if(careful&&(rec||ghost)&&++idle>12){hush(true);api.released?.()}if(!api.turn())mine=false;
 // The same iPad can fail to open the microphone once and be fine later: each new turn tries again by itself, while a tap still works at once.
 else if(!mine){mine=true;if(careful?++turns<40:failed&&failed<6){tapFirst=false;given=0;if(['blocked','network','nomic'].includes(dead))dead=''}}
 if(!on){ask=null;note='';if(rec)hush();$('mic').textContent='語音指令';return draw(false)}
 if(ask&&!find(ask.sel))ask=null;
 if(api.talking()){if(rec)hush();if(ask)ask.since=Date.now()}
 else{
  if(tapping()||tapFirst||local===null||!careful&&ask?.misses>=MAX){if(rec)hush()}else if(!rec)open();
  if(ask&&ask.misses<MAX&&Date.now()-ask.since>8000){if(careful){deaf=true;ask.misses=MAX-1;unheard()}miss('我沒有聽到，再說一次！')} // a deaf iPad and a silent child look the same: offer the tap at once
 }
 // The music goes down while the microphone is open (music.js looks at this label).
 $('mic').textContent=rec?'停止聆聽':'語音指令';draw(true)
}
// The microphone closes the moment a line starts, not at the next tick.
addEventListener('narrator',e=>{if(e.detail&&rec)hush()});
/* Leaving for another app or tab lets go of the microphone at once: an iPad can turn down or cut the sound of other apps while a page listens. */
let testing=null;const letGo=()=>{hush(true);if(testing)try{testing.abort()}catch{}};
document.addEventListener('visibilitychange',()=>{if(document.hidden)letGo()});addEventListener('pagehide',letGo);
/* ---------- the voice test, for a grown-up, once on each iPad ----------
   The same word seven times, each time after what happens in a battle: a sound, the iPad's voice, or a new session made in one of the ways.
   It never waits for a session to end. The first way that brought words is kept for the battles on this iPad. */
const TRIES=['first','keep','voice','stop','phrase','sound','abort'];
async function ear(tell,stopped){
 if(!SR)return {got:[],error:'none',code:'NO-VOICE'};
 const got={},nap=ms=>new Promise(ok=>setTimeout(ok,ms));let r=null,error='',end='',fin=0;
 const start=()=>new Promise(ok=>{r=testing=new SR();const me=r;me.line='';me.lang='zh-TW';me.interimResults=true;me.maxAlternatives=5;
  me.onstart=()=>{me.live=true;ok()};me.onresult=e=>{me.news=true;me.line=[...e.results].map(x=>x[0].transcript).join('');if([...e.results].at(-1).isFinal)fin=1};
  me.onerror=e=>{error=e.error||'error'};me.onend=()=>{me.over=true;if(!me.cut&&!end)end='e'+Math.round((Date.now()-me.began)/1000);ok()};me.began=Date.now();
  try{me.start()}catch(e){error=e.name;me.over=true;ok()}setTimeout(ok,5000)});
 const close=async how=>{if(!r||r.over)return;const me=r;me.cut=true;try{how==='abort'?me.abort():me.stop()}catch{}for(let i=0;i<15&&!me.over;i++)await nap(100)};
 for(let i=0;i<TRIES.length;i++){
  if(stopped()){await close('abort');return null}
  const w=TRIES[i];tell(i,'wait','');
  if(w==='keep')await phrase('clip');else if(w==='voice')await phrase('spoken');
  else if(w!=='first'){await close(w);if(w==='phrase')await phrase('spoken');if(w==='sound')await phrase('clip')}
  if(!r||r.over||r.cut)await start();
  await nap(500);const base=r.line;r.news=false;tell(i,'say','');let text='',same=0,t0=Date.now();
  while(Date.now()-t0<8000&&!stopped()){await nap(100);const now=!r.news?'':r.line.length>base.length?r.line.slice(base.length):r.line;if(now.trim()){if(now!==text){text=now;same=Date.now();tell(i,'heard',text)}else if(Date.now()-same>1200)break}else if(r.over)break}
  got[w]=text;tell(i,text?'ok':'no',text||error);await nap(900);if(/not-allowed|capture/.test(error)&&!text&&w==='first')break
 }
 await close('stop');try{r?.abort()}catch{}testing=null;
 // Two in a row with one session still open is the best sign; a new session must have worked on its own.
 const best=got.keep?'keep':WAYS.find(w=>w!=='keep'&&got[w])||'';
 try{if(best){localStorage.setItem('card-duel:way',best);way=best;proved=true}}catch{}
 return {got,error,best,code:[home?'ICON':'SAFARI','v'+(/Version\/([\d.]+)/.exec(navigator.userAgent)?.[1]||'?'),TRIES.map(w=>({sound:'N'}[w]||w[0].toUpperCase())+(w in got?got[w]?1:0:'-')).join(''),'fin'+fin,end||'open',best||'none',error].filter(Boolean).join(' ')}
}
/* The device's own voice can make a session that is still open deaf, so its sentences wait for that one to go. With "keep" it stays: whether that is fine is part of the voice test. */
let clearing=0;
async function clear(){if(!careful||way==='keep')return;clearing++;for(let i=0;i<50&&(rec||ghost||priming);i++){if(rec)hush();await new Promise(ok=>setTimeout(ok,100))}clearing--}
/* One line for a photo: Recordings, Voice started, taps that tried, Phrase before listening, sessions Opened, sessions with Text, sound. */
const diag=()=>['R'+(window.Clips?.count||0),'V'+(voiced?1:0)+'/'+tapped,'W-'+way+(proved?'!':'')+(tally.ways||''),'O'+tally.open,'T'+tally.text,'fin'+(tally.fin||0)+'end'+(tally.end||0),'A-'+(window.GameAudio?.state?.()||'off'),'E-'+(tally.err?tally.err+'x'+tally.errs:'0'),dead||(deaf?'deaf':tapFirst?'tap':'ok'),(home?'ICON':'TAB')+' v'+(/Version\/([\d.]+)/.exec(navigator.userAgent)?.[1]||'?')].join(' · ');
return {diag,clear,ear,TRIES,careful,start(a){api=a;document.querySelector('.camera').append(box,chip);setInterval(tick,140)},press,score,choose,syllables,
 ios,state:()=>({on:!!rec,ask:ask&&{...ask},dead,tapFirst,given,tapping:tapping(),local,careful,way,ghost:!!ghost,priming,deaf,clearing})}
})();
