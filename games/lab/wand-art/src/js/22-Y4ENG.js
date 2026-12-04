// ================= YEAR 4 ENGINE (the finale) =================
Object.assign(STORIES,Y4.STORIES); Object.assign(STORY_RESULT,Y4.RESULT); Object.assign(FOES,Y4.FOES);
Y4.CH.forEach(c=>c.missions.forEach(m=>{ if(m.kind==='write'&&!MISSION_BG[m.id]) MISSION_BG[m.id]=m.bg; }));
for(const k in Y4.SPELLS) Y4.SPELLS[k].forEach(w=>ELEM_OF[w]=k);

// ---------- the mirror castle: any background named m-<place> is that place, flipped and tinted
{ const _BG4=BG; BG=function(k){ if(typeof k==='string'&&k.slice(0,2)==='m-') return MIRRORDEF+`<g transform="translate(1024,0) scale(-1,1)"><g filter="url(#mirrorF)">${_BG4(k.slice(2))}</g></g>`; return _BG4(k); };
  if(typeof bgKey==='function'){ const _bk4=bgKey; bgKey=function(k){ return _bk4(typeof k==='string'?k.replace(/^m-/,''):k); }; } }
{ const _rm4=renderMap2; renderMap2=function(){ const r=_rm4.apply(this,arguments); try{ const ch=CH(S.view); document.querySelectorAll('#m2Rooms .room').forEach(b=>{ const m=ch.missions.find(x=>x.id===b.dataset.id); if(m&&/^m-/.test(m.bg)){ b.classList.add('mir'); const pic=b.querySelector('.pic'); if(pic) pic.style.backgroundImage=`url(art/bg-${m.bg.slice(2)}.webp)`; } }); }catch(e){} return r; }; }

// ---------- years
function y3Done(){ return yearOf()===3?!!S.allDone:!!(S.years&&S.years[3]&&S.years[3].allDone); }
{ const _ay4=applyYear; applyYear=function(){ if(yearOf()!==4) return _ay4(); CHAPTERS=Y4.CH; CH_TEXT=Y4.CH_TEXT; document.body.dataset.year=4; }; }
applyYear();
{ const _ry4=renderYears; renderYears=function(){ _ry4(); const b=$('#y4Btn'); if(!b) return; const ok=y3Done(); b.disabled=!ok; b.innerHTML=ok?'📕 Year 4 <small>Ember\'s True Friend</small>':'🔒 Year 4 <small>Finish Year 3 first</small>'; b.classList.toggle('on',yearOf()===4); }; }
$('#y4Btn').onclick=()=>{ if(!y3Done()) return; if(yearOf()!==4){ setYear(4); Snd.sfx('gold'); FX.burst(...FX.center($('#y4Btn')),{n:80,speed:10}); } renderYears(); };
{ const _st4=$('#startBtn').onclick;
  $('#startBtn').onclick=function(){ if(yearOf()!==4) return _st4.apply(this,arguments); FX.burst(...FX.center($('#startBtn')),{n:60,speed:9}); Snd.init(); try{Snd.ctx.resume();}catch(e){} Snd.sfx('chime');
   if(!S.introSeen){ playStory([...Y4.INTRO(),say(null,`Year 4: Ember's True Friend`,Y4CARD('YEAR 4',"Ember's True Friend"),{sfx:'gold'}),say(null,`Chapter 1: ${CH(1).title}`,titleCard(1),{sfx:'gold'})],()=>{ S.introSeen=true; save(); goMap(); },{skippable:true}); } else { S.view=Math.min(S.view||1,S.ch,CHAPTERS.length); goMap(); } }; }

// ---------- writing pools (never a phrase she has written before; borrow from other Year 4 pools if one runs dry)
const Y4_WRITE=Object.keys(Y4.POOLS_W);
function y4Pick(k,n=5){ const un=L=>shuffle(L.filter(w=>!S.seen.includes(w))); let out=un(Y4.POOLS_W[k]).slice(0,n);
 if(out.length<n) for(const o of Y4_WRITE){ if(o===k) continue; out=out.concat(un(Y4.POOLS_W[o]).filter(w=>!out.includes(w))).slice(0,n); if(out.length>=n) break; }
 if(!out.length) out=shuffle(Y4.POOLS_W[k].slice()).slice(0,n);
 return out; }
Y4_WRITE.forEach(k=>{ POOLS[k]=()=>y4Pick(k); });

// ---------- battles: Year 4 spells and shields; Echo and the mirror monsters
{ const _sp4=spellCards; spellCards=function(weak){ if(yearOf()!==4) return _sp4(weak); const want=[weak,...shuffle(Object.keys(Y4.SPELLS).filter(k=>k!==weak))], out=[];
   for(const el of want){ const w=shuffle(Y4.SPELLS[el].filter(x=>!S.seen.includes(x)))[0]||shuffle((Y3.SPELLS[el]||[]).filter(x=>!S.seen.includes(x)))[0]; if(w) out.push(w); if(out.length>=3) break; }
   if(out.length<3) for(const el of want){ const w=shuffle(Y4.SPELLS[el].filter(x=>!out.includes(x)))[0]; if(w) out.push(w); if(out.length>=3) break; }
   return shuffle(out); }; }
{ const _pw4=pickWords; pickWords=function(themes,n){ if(yearOf()===4&&themes&&themes[0]===DEFEND_W){ let un=shuffle(Y4.SHIELD.filter(w=>!S.seen.includes(w))); if(!un.length) un=shuffle(Y4.SHIELD.slice()); return un.slice(0,n); } return _pw4(themes,n); }; }
{ const _fb4=foeBody; foeBody=function(f,state,x,y,k){ let out;
   if(f.kind==='echo'){ const hurt=state==='hurt'; out=`<g transform="translate(${x},${y}) scale(${k})" filter="url(#soft)"><ellipse cx="0" cy="10" rx="215" ry="250" fill="${f.shield}" opacity="${hurt?.45:.22}" stroke="${f.shield}" stroke-width="6"/><g transform="translate(0,-150)${hurt?' rotate(-6)':''}">${MIRROR(0,0,1.05,{arm:'wand',expr:hurt?'sad':'smirk',flip:true})}</g></g>`; }
   else out=_fb4(f,state,x,y,k);
   if(f.mirror) out=MIRRORDEF+`<g filter="url(#mirrorF)">${out}</g>`;
   return out; }; }

// ---------- reading: friends' handwriting, which-note-is-real, and backwards writing
const HAND={nora:{c:'#3b2f5c',sk:0,sw:1},mirror:{c:'#3b2f5c',sk:0,sw:1},bree:{c:'#1864ab',sk:-14,sw:1.35},mei:{c:'#c2255c',sk:4,sw:1.4},opal:{c:'#5f3dc4',sk:8,sw:1.15},
 celeste:{c:'#1971c2',sk:-8,sw:1},gran:{c:'#862e9c',sk:-12,sw:.9},wren:{c:'#495057',sk:-20,sw:.85},lola:{c:'#e8590c',sk:2,sw:1.5},saffron:{c:'#2b8a3e',sk:-6,sw:1.1},
 granite:{c:'#5c5f66',sk:0,sw:1.8},wick:{c:'#6b3a1e',sk:16,sw:.75,small:true},
 finn:{c:'#a61e4d',sk:10,sw:1.6},
 theo:{c:'#364fc7',sk:4,sw:.9,small:true}};
function handHTML(lines,who){ const h=HAND[who]||HAND.nora;
 return `<div class="y4Ink${h.small?' small':''}" style="transform:skewX(${-h.sk}deg)">`+lines.map(l=>`<div class="y4Line">${cursiveSVG(l,{unit:46,color:h.c,sw:5.5*h.sw,pad:.25})}</div>`).join('')+'</div>'; }
function y4Box(){ let b=$('#y4Box'); if(!b){ b=document.createElement('div'); b.id='y4Box'; $('#rdWord').after(b); } return b; }
function y4Mode(on){ $('#read').classList.toggle('y4',!!on); }
const RD_PROMPT4=$('.rdPrompt').textContent;
{ const _sr4=startRead; startRead=function(m,n){ if(!(m.ask||m.note||m.mirror)){ y4Mode(false); return _sr4(m,n); }
   const seen=S.readSeen||[]; let items;
   if(m.mirror){ items=shuffle(Y4.BACK.filter(w=>!seen.includes('b:'+w))).slice(0,5); if(items.length<5) items=items.concat(shuffle(Y4.BACK.filter(w=>!items.includes(w))).slice(0,5-items.length)); }
   else { const L=m.ask?Y4.ASK[m.ask]:Y4.NOTE[m.note]; items=shuffle(L.filter(q=>!seen.includes(q.id))).slice(0,5); if(items.length<5) items=items.concat(shuffle(L.filter(q=>!items.includes(q))).slice(0,5-items.length)); }
   R={m,n,items,i:0,tries:0,pts:0,good:0,y4:m.mirror?'back':m.ask?'ask':'note'};
   y4Mode(R.y4!=='back'); $('#read').classList.toggle('y4back',R.y4==='back');
   $('#rdTtl').textContent=`${m.icon} ${m.title} — ${m.goal}`; show('read'); $('#rdFb').textContent=m.intro; Voice.say(m.intro); readItem(); }; }
function y4Dots(){ $('#rdDots').innerHTML=R.items.map((_,k)=>`<i class="${k<R.i?'ok':k===R.i?'cur':''}"></i>`).join(''); }
{ const _ri4=readItem; readItem=function(){ if(!R||!R.y4) return _ri4(); R.tries=0; R.lock=false; y4Dots(); $('#rdHint').textContent='';
   if(R.y4==='back'){ const w=R.items[R.i]; $('.rdPrompt').textContent='🪞 This word is backwards. Type it the right way round.';
    $('#rdWord').innerHTML=cursiveSVG(w,{unit:70,color:'#5f3dc4',lines:true,fullLines:true,sw:5,mirror:true}); const inp=$('#rdIn'); inp.value=''; inp.disabled=false; setTimeout(()=>{ try{inp.focus({preventScroll:true});}catch(e){} },300); return; }
   const it=R.items[R.i], box=y4Box();
   if(R.y4==='ask'){ $('.rdPrompt').textContent='📬 Read the letter, then tap the answer.';
    const ans=shuffle(it.a.map((t,k)=>({t,ok:k===0})));
    box.innerHTML=`<div class="y4Card y4Letter">${handHTML(it.lines,it.who)}</div><div class="y4Side"><div class="y4Q">${escapeHTML(it.q)}</div><div class="y4Ans">${ans.map((a,k)=>`<button class="btn y4A" data-ok="${a.ok?1:0}">${escapeHTML(a.t)}</button>`).join('')}</div></div>`;
    box.querySelectorAll('.y4A').forEach(b=>b.onclick=()=>y4Pickd(b)); setTimeout(()=>{ if(R&&R.items[R.i]===it) Voice.say(it.q); },M_I_DELAY()); return; }
   // note: which one is real?
   $('.rdPrompt').textContent=`🔍 Which note did ${N} really write?`;
   const two=shuffle([{l:it.real,ok:true},{l:it.fake,ok:false}]);
   box.innerHTML=`<div class="y4Notes">${two.map((x,k)=>`<button class="y4Card y4Note" data-ok="${x.ok?1:0}"><span class="y4Tag">${'AB'[k]}</span>${handHTML(x.l,'nora')}</button>`).join('')}</div>`;
   box.querySelectorAll('.y4Note').forEach(b=>b.onclick=()=>y4Pickd(b)); }; }
const M_I_DELAY=()=>R&&R.i===0?2600:400;
function y4Score(ok){ if(window.KA&&KA.answer) try{ const it=R.items[R.i]; KA.answer({q:'Read: '+(it.q||'Which note is real?'), qid:'r4:'+(it.id||it), given:ok?'right':'wrong', expected:'right', correct:ok, tryNo:R.tries, topic:(R.m&&R.m.title)||'Reading'}); }catch(e){} }
function y4Pickd(b){ if(!R||R.lock) return; R.tries++; const ok=b.dataset.ok==='1', it=R.items[R.i]; y4Score(ok);
 const done=()=>{ R.lock=true; S.readSeen=S.readSeen||[]; S.readSeen.push(it.id); save(); };
 if(ok){ const p=R.tries===1?2:1; R.pts+=p; R.good++; done(); b.classList.add('good'); Snd.sfx('gold'); const c=FX.center(b); FX.burst(c[0],c[1],{n:50,speed:8}); FX.text(c[0],c[1]-30,R.tries===1?(R.y4==='note'?'FAKE CAUGHT!':'GREAT READING!'):'GOT IT!','#ffd43b',44);
  const msg=(R.tries===1?'Yes! ':'Got it! ')+(R.y4==='note'?it.why:`“${it.a[0]}” ✨`)+` +${p}`; $('#rdFb').textContent=msg; Voice.say(R.y4==='note'?it.why:it.a[0]); setTimeout(readNext,R.y4==='note'?2600:1700); return; }
 Snd.sfx('poof'); b.classList.add('bad'); b.disabled=true;
 if(R.tries===1){ const t=R.y4==='note'?'That one is the fake! Read both notes again, word by word.':'Not quite. Read the letter again, slowly. Try again!'; $('#rdFb').textContent=t; Voice.say('Not quite. Try again!'); return; }
 done(); const right=$('#y4Box').querySelector('[data-ok="1"]'); if(right) right.classList.add('good');
 const t=R.y4==='note'?it.why:`The answer is “${it.a[0]}”. Look at the letter once more.`; $('#rdFb').textContent=t; Voice.say(t); setTimeout(readNext,3200); }
{ const _rc4=readCheck; readCheck=function(){ if(!R||R.y4!=='back') return _rc4(); if($('#rdIn').disabled) return; const w=R.items[R.i], v=normW($('#rdIn').value); if(!v){ $('#rdFb').textContent='Type the word the right way round ⌨️'; return; }
   R.tries++; const done=()=>{ S.readSeen=S.readSeen||[]; S.readSeen.push('b:'+w); save(); $('#rdIn').disabled=true; };
   if(v===normW(w)){ const p=R.tries===1?2:1; R.pts+=p; R.good++; done(); Snd.sfx('gold'); const c=FX.center($('#rdWord')); FX.burst(c[0],c[1],{n:50,speed:8}); FX.text(c[0],c[1]-30,R.tries===1?'BACKWARDS? EASY!':'GOT IT!','#ffd43b',44);
    $('#rdWord').innerHTML=cursiveSVG(w,{unit:70,color:'#2b8a3e',lines:true,fullLines:true,sw:5}); $('#rdFb').textContent=(R.tries===1?'Perfect! ':'Well done! ')+`“${w}” ✨ +${p}`; Voice.say(w); setTimeout(readNext,1700); return; }
   Snd.sfx('poof');
   if(v===normW(w.split('').reverse().join(''))){ R.tries--; $('#rdFb').textContent='That\'s the backwards way! Flip it around.'; Voice.say('Flip it around!'); $('#rdIn').select(); return; }
   if(R.tries===1){ $('#rdFb').textContent='Not quite. Start reading from the RIGHT side. Try again!'; $('#rdHint').textContent=`Hint: it starts with “${w[0]}” and has ${w.length} letters.`; Voice.say('Not quite. Try again!'); $('#rdIn').select(); return; }
   $('#rdFb').textContent=`It says “${w}”. In a mirror, writing flips from left to right.`; Voice.say(`It says ${w}.`); done(); $('#rdWord').innerHTML=cursiveSVG(w,{unit:70,color:'#3b2f5c',lines:true,fullLines:true,sw:5}); setTimeout(readNext,2800); }; }
$('#rdGo').onclick=()=>readCheck();
{ const _rn4=readNext; readNext=function(){ const wasY4=R&&R.y4; const r=_rn4.apply(this,arguments); if(wasY4&&!R){ y4Mode(false); $('#read').classList.remove('y4back'); $('.rdPrompt').textContent=RD_PROMPT4; } return r; }; }

// ---------- finale: a line marked finale:true plays Ember's flight video, if it has been made
let Y4VID={src:'art/finale.mp4?v=4'}; // set by the video file: {src:'art/finale.mp4'}
{ const _ss4=stepStory; stepStory=function(){ const L=storyLines[storyIdx]; if(L&&L.finale&&!L._played&&Y4VID){ L._played=true; return playFinaleVideo(()=>_ss4()); } return _ss4(); }; }
function playFinaleVideo(next){ Snd.stopMusic&&Snd.stopMusic(); Voice.stop(); const o=document.createElement('div'); o.id='y4Vid'; o.innerHTML=`<video src="${Y4VID.src}" playsinline autoplay></video><button class="btn ghost sm" id="y4VidSkip">Skip ⏭</button>`; document.body.appendChild(o);
 const v=o.querySelector('video'), end=()=>{ if(!o.parentNode) return; o.remove(); next(); }; v.onended=end; v.onerror=end; o.querySelector('#y4VidSkip').onclick=end; try{ const p=v.play(); if(p&&p.catch) p.catch(()=>{ v.controls=true; }); }catch(e){} }

// ---------- test hook
{ const _solve4=window.__test.solve; window.__test.solve=()=>{ if(current==='read'&&R&&R.y4){ if(R.y4==='back'){ $('#rdIn').value=R.items[R.i]; return readCheck(); } const b=$('#y4Box').querySelector('[data-ok="1"]'); return b&&b.click(); } return _solve4(); }; }
renderYears();
