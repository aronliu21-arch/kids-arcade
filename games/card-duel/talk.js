'use strict';
/* Playing by voice. Pressing a button shows and says its words; saying them does it. Words can also be said without pressing.
   It listens only on the tablet of the child whose turn it is, and never while either tablet is talking.
   After three misses, or where the browser cannot listen (a Home Screen app, no microphone), a press does it.
   What was heard is compared by sound, so homophones, simplified characters and a child's 充能/充呢 still match. */
window.Talk=(()=>{
const SR=window.SpeechRecognition||window.webkitSpeechRecognition,$=id=>document.getElementById(id);
const ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||/Macintosh/.test(navigator.userAgent)&&navigator.maxTouchPoints>1;
const home=ios&&(navigator.standalone===true||matchMedia('(display-mode: standalone)').matches);

/* ---------- matching ---------- */
const syllables=t=>{const out=[];for(const w of String(t).toLowerCase().match(/[a-z]+|\d|[\u3400-\u9fff]/g)||[]){const p=/[a-z\d]/.test(w)?w:Pinyin.get(w);if(p)out.push(p)}return out};
// Sounds that are easily swapped in Taiwanese Mandarin count as the same.
const split=p=>{let [,i,f]=/^(zh|ch|sh|[bpmfdtnlgkhjqxrzcsyw]?)(.*)$/.exec(p);i={zh:'z',ch:'c',sh:'s',n:'l',r:'l'}[i]||i;return [i,f.replace(/ng$/,'n')]};
const near=(a,b)=>{if(a===b)return 1;const [i,f]=split(a),[j,g]=split(b);return i===j&&f===g?.95:i===j?.5:f===g?.45:0};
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
  if(o.strict?s<(asked?.8:.9)||h.length>v.length+3:asked?s<(v.length<2?.45:.58):s<.8||v.length<2||h.length>v.length+4)continue;
  best=Math.max(best,s+v.length/1e3)
 }
 return best
}
// Said without pressing: one clear winner, or nothing (two of the same on the bench: press one).
function choose(texts,options){
 const list=[];for(const t of texts)for(const o of options){const s=score(t,o);if(s)list.push([s,o])}
 list.sort((a,b)=>b[0]-a[0]);const a=list[0],other=a&&list.find(x=>x[1]!==a[1]);
 return a&&(!other||a[0]-other[0]>.0005)?a[1]:null
}

/* ---------- the ear: start, notice when it stops by itself, start again ---------- */
let rec=null,wake=0,quiet=0,quick=0,stuck=0,works=false,dead=home?'home':SR?'':'none',tapFirst=false,finger=false,local=null;
// Chrome can listen without sending anything out; use that where it is already installed. Safari has no such switch.
(async()=>{let l='';try{if(SR&&'processLocally' in SR.prototype&&SR.available)for(const x of ['zh-TW','zh-CN'])if(!l&&await SR.available({langs:[x],processLocally:true})==='available')l=x}catch{}local=l})();
function hush(){clearTimeout(wake);clearTimeout(quiet);const r=rec;rec=null;if(r){r.onresult=r.onerror=r.onend=r.onstart=null;try{r.abort()}catch{}}}
function open(){
 const r=rec=new SR(),began=Date.now();let err='',said=[],opened=false;
 const alive=ms=>{clearTimeout(wake);wake=setTimeout(()=>{if(rec!==r)return;hush();if(!opened&&++stuck>3){stuck=0;tapFirst=true}},ms)};
 const finish=()=>{if(rec!==r)return;hush();if(said.length)heard(said,true)};
 r.lang=local||'zh-TW';if(local)r.processLocally=true;r.interimResults=true;r.maxAlternatives=5;r.continuous=!!local;
 r.onstart=()=>{opened=true;stuck=0;alive(12000)}; // a quiet child is not a broken microphone
 r.onresult=e=>{
  if(rec!==r)return;works=true;stuck=quick=0;alive(8000);
  const parts=[...e.results],line=parts.map(x=>x[0].transcript).join(''),was=said[0];
  said=[line,...[...parts.at(-1)].slice(1).map(x=>x.transcript)].filter(x=>x.trim());if(!said.length)return;
  if(heard(said,false))return;
  // Browsers can take seconds to call a result final, so words that stop changing are finished.
  if(said[0]!==was){clearTimeout(quiet);quiet=setTimeout(finish,850)}
  if(parts.at(-1).isFinal&&!local)finish()
 };
 r.onerror=e=>{err=e.error||'error'};
 r.onend=()=>{
  if(rec!==r)return;if(said.length)return finish();hush();
  // Some browsers only open the microphone from a finger tap; only when that fails too is it really blocked.
  if(/not-allowed/.test(err)){if(works||!finger)tapFirst=true;else dead='blocked';return}
  if(err==='audio-capture'){dead='nomic';return}
  if(err==='network'||err==='language-not-supported'){dead='network';return}
  if(Date.now()-began<700&&++quick>=3){quick=0;tapFirst=true}
 };
 alive(5000);try{r.start()}catch{hush();tapFirst=true}
}

/* ---------- the game's side. api: {ready(), options(), press(selector), say(option), talking()} ---------- */
let api=null,ask=null,given=0,note='',shown='',until=0,told=0;
const box=document.createElement('div');box.id='talk';box.setAttribute('role','status');box.hidden=true;
const chip=document.createElement('button');chip.id='talkChip';chip.type='button';chip.hidden=true;
const tapping=()=>!!dead||given>=2; // two actions in a row needed the backup: stop asking until the child turns it on again
const WHY={home:'從主畫面圖示打開時不能用說的，請用 Safari 打開。現在用點的。',none:'這個瀏覽器不能用說的，用點的就好。',blocked:'麥克風沒有打開，用點的就好。',nomic:'找不到麥克風，用點的就好。',network:'現在聽不到，用點的就好。'};
const find=sel=>api.options().find(o=>o.sel===sel);
function miss(t){if(!ask)return;ask.misses++;ask.since=Date.now();note=t;if(ask.misses===3)note='';if(ask.misses<=3)api.event?.(ask.misses===3?'tap_instead':'try_again')}
function heard(texts,done){ // true when it was understood
 if(!api.ready())return false;
 if(ask){
  const o=find(ask.sel);if(o&&texts.some(t=>score(t,o,true))){act(o);return true}
  if(done)miss('聽到「'+texts[0].slice(0,14)+'」，再說一次！');return false
 }
 if(!done)return false;const o=choose(texts,api.options());if(o){act(o);return true}
 note='聽到「'+texts[0].slice(0,14)+'」';until=Date.now()+2500;return false
}
function act(o){given=0;ask=null;note='';hush();api.press(o.sel)}
/* A press on a battle button. true: the words come first. false: the press itself does it. */
function press(o){
 if(tapping())return false;
 if(ask?.sel===o.sel&&(ask.misses>=3||tapFirst)){given++;ask=null;hush();return false}
 tapFirst=false;if(ask?.sel!==o.sel)ask={sel:o.sel,word:o.say[0],misses:0,since:Date.now()};
 ask.since=Date.now();note='';hush();api.say(o);return true
}
box.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b||!ask)return;e.stopPropagation();const o=find(ask.sel);
 if(b.dataset.t==='do'){given++;ask=null;hush();if(o)api.press(o.sel)}
 else if(b.dataset.t==='again'){if(o){tapFirst=false;hush();ask.since=Date.now();api.say(o)}}
 else{ask=null;note='';hush()}
});
chip.addEventListener('click',e=>{e.stopPropagation();tapFirst=false;given=0;if(['blocked','network','nomic'].includes(dead)){dead='';told=0}hush();finger=true;if(!dead&&api.ready()&&!api.talking()&&local!==null)open()});
function draw(on){
 const w=!on?'':tapping()?'👆 用點的':tapFirst?'🎤 點我，開麥克風':rec?'🎤 請說…':'🎤 等一下…';
 chip.hidden=!on;if(chip.textContent!==w)chip.textContent=w;chip.classList.toggle('live',!!rec);
 if(on&&dead&&!told)told=Date.now()+8000;
 const free=ask&&ask.misses>=3,t=!on?'':ask?'<small>'+(free?'沒關係，點一下就好':'說出來')+'</small><b>'+esc(ask.word)+'</b>'+
  (free?'<button data-t="do" class="do">就用這個 ✓</button>':'<span class="dots" aria-label="還有 '+(3-ask.misses)+' 次">'+[0,1,2].map(i=>'<i class="'+(i<ask.misses?'x':'')+'"></i>').join('')+'</span>')+
  '<em>'+esc(note||(rec?'我在聽…':'　'))+'</em><div><button data-t="again">🔊 再聽一次</button><button data-t="no">✕ 不要</button></div>'
  :Date.now()<until?'<em>'+esc(note)+'</em>':dead&&Date.now()<told?'<em>'+WHY[dead]+'</em>':'';
 if(t!==shown){shown=t;box.innerHTML=t;box.classList.toggle('ask',!!ask)}box.hidden=!t
}
function tick(){
 const on=api.ready();if(!on){ask=null;note='';if(rec)hush();$('mic').textContent='語音指令';return draw(false)}
 if(ask&&!find(ask.sel))ask=null;
 if(api.talking()){if(rec)hush();if(ask)ask.since=Date.now()}
 else{
  if(tapping()||tapFirst||local===null||ask?.misses>=3){if(rec)hush()}else if(!rec)open();
  if(ask&&ask.misses<3&&Date.now()-ask.since>8000)miss('我沒有聽到，再說一次！')
 }
 // The music goes down while the microphone is open (music.js looks at this label).
 $('mic').textContent=rec?'停止聆聽':'語音指令';draw(true)
}
// The microphone closes the moment a line starts, not at the next tick.
addEventListener('narrator',e=>{if(e.detail&&rec)hush()});
return {start(a){api=a;document.querySelector('.camera').append(box,chip);setInterval(tick,140)},press,score,choose,syllables,
 state:()=>({on:!!rec,ask:ask&&{...ask},dead,tapFirst,given,tapping:tapping(),local})}
})();
