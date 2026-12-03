const routines=[
 // Each pose sets horizontal travel, jump height, tilt, turn, and paw spread.
 ['彩紙雙連跳','Confetti double hop','#ffc5cd','#fff1da',[[0,5,0,0,15],[0,-42,-6,0,-44],[0,6,1,0,18],[0,-74,7,0,-80],[0,6,0,0,12]]],
 ['音符旋轉舞','Musical twirl','#bfb5fe','#ffdfeb',[[-12,3,-10,0,15],[0,-28,0,80,-55],[10,-42,0,185,-85],[15,-23,0,280,-55],[8,3,4,360,12]]],
 ['星光左右跳','Starlight side hops','#a6ddec','#fff1bd',[[-38,-36,-12,0,-48],[-40,4,-4,0,8],[0,-24,3,0,-20],[38,-46,12,0,-70],[40,3,3,0,10]]],
 ['派對踢踏舞','Party kick step','#ffc68d','#ffddec',[[-18,0,-8,0,35],[-18,-12,-5,0,-24],[14,2,7,0,28],[20,-18,10,0,-38],[5,2,-4,0,12]]],
 ['彩虹飛躍','Rainbow leap','#b6ebc8','#fbe0f5',[[-40,6,-10,0,18],[-29,-36,-12,0,-45],[0,-77,0,0,-105],[32,-40,13,0,-64],[43,6,5,0,14]]],
 ['煙火旋轉謝幕','Firework spin and bow','#abbbef','#efcdf3',[[0,5,-9,0,15],[0,-55,0,110,-90],[0,-42,0,250,-70],[0,2,0,360,-20],[0,7,12,360,38]]]
];

function nextDance(profile){
 let remaining=profile.danceBag;
 if(!Array.isArray(remaining)||remaining.length===0||new Set(remaining).size!==remaining.length||remaining.some(i=>!Number.isInteger(i)||!routines[i])){
  remaining=routines.map((_,i)=>i);
  for(let i=remaining.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[remaining[i],remaining[j]]=[remaining[j],remaining[i]];}
  if(remaining[0]===profile.lastDance)[remaining[0],remaining[1]]=[remaining[1],remaining[0]];
 }
 profile.lastDance=remaining.shift();profile.danceBag=remaining;return profile.lastDance;
}
const danceHeads={
 rabbit:[0,350,'#fff6ef','M65 169 Q65 119 119 100 Q118 49 150 22 Q190 -3 205 42 Q206 50 202 59 Q242 14 262 38 Q282 56 251 101 Q271 112 249 141 Q270 198 237 221 Q213 249 145 230 Q65 223 65 169Z'],
 fox:[1,350,'#efaa57','M54 155 L72 136 Q81 83 110 54 Q122 44 145 79 Q179 34 223 69 L232 94 Q257 83 270 94 Q278 126 246 183 L245 210 Q207 240 151 223 Q66 223 54 155Z'],
 dino:[2,350,'#badc73','M95 98 Q79 70 106 68 Q117 68 127 78 Q138 28 165 38 Q182 38 189 60 Q244 57 268 120 Q299 152 262 184 Q236 214 160 220 Q105 234 90 210 Q78 198 91 192 Q49 200 60 165 Q61 155 77 147 Q43 120 75 101Z'],
 capybara:[0,280,'#ebb071','M80 74 Q63 60 77 46 Q94 31 109 54 Q130 47 152 50 Q155 31 174 35 Q195 37 190 59 Q229 75 235 112 Q244 154 207 169 Q151 197 86 176 Q44 161 51 124 Q55 93 80 74Z'],
 cat:[1,280,'#c5b2a6','M36 122 L59 116 Q62 68 84 40 Q98 33 124 66 Q158 53 180 67 Q221 35 228 49 L231 116 Q267 154 230 178 Q172 201 107 184 Q49 176 36 137Z'],
 panda:[2,280,'#55403b','M74 91 Q49 59 72 45 Q95 28 117 54 Q146 48 158 51 Q171 24 195 37 Q219 48 209 79 Q247 117 235 148 Q222 186 149 187 Q73 188 54 151 Q44 116 74 91Z']
};
function puppet(){return `<svg viewBox="-40 -95 365 395" aria-hidden="true"><g class="body" style="transform-origin:143px 257px"><g stroke="#49291f" stroke-width="5" fill="#ebb071"><ellipse class="limb footL" cx="108" cy="245" rx="28" ry="17"/><ellipse class="limb footR" cx="173" cy="245" rx="28" ry="17"/><path fill="#80599d" d="M95 163 Q143 148 186 165 L209 225 Q148 249 66 223Z"/><g clip-path="url(#head)" class="face" style="transform-origin:145px 165px"><use href="#art"/></g><path fill="#ff81a3" d="M148 180 Q111 151 118 187 Q121 203 149 185 Q177 205 181 181 Q183 157 148 180Z"/><g class="limb armL"><path fill="#fff6ec" d="M93 179 Q67 171 72 202 Q80 221 99 202Z"/><circle cx="90" cy="186" r="16"/></g><g class="limb armR"><path fill="#fff6ec" d="M190 179 Q215 170 212 201 Q204 217 187 201Z"/><circle cx="194" cy="186" r="16"/></g></g></g></svg>`;}
function celebrateLesson(pet){
 const stage=$("rMascot"),i=nextDance(kd),[zh,en,sky,glow,steps]=routines[i], [column,size,fur,outline]=danceHeads[pet];
 db.save();stage.classList.add('partyStage');stage.style.setProperty('--sky',sky);stage.style.setProperty('--glow',glow);
 const atlas=getComputedStyle(document.documentElement).getPropertyValue(size===350?'--c-profiles':'--pet-new-atlas').trim().slice(4,-1).replace(/^["']|["']$/g,'');
 const head='<defs><clipPath id="lessonHead"><path d="'+outline+'"/></clipPath></defs><g transform="scale('+280/size+')"><g clip-path="url(#lessonHead)"><image href="'+atlas+'" x="'+(-column*size)+'" width="'+3*size+'" height="'+size+'"/></g></g>';
 stage.innerHTML=puppet().replace('fill="#ebb071"','fill="'+fur+'"').replace('clip-path="url(#head)"','').replace('<use href="#art"/>',head);
 for(let n=0;n<14;n++){const bit=document.createElement('span');bit.className='spark';bit.textContent=['♪','♫','▪','✦'][n%4];bit.style.left=(n*37+5)%95+'%';bit.style.top=(n*19+12)%79+4+'%';stage.prepend(bit);}
 const card=stage;
 const lastTurn=steps[steps.length-1][3];const poses=[[0,0,0,0,0],...steps,[0,0,0,lastTurn,0]];
 function play(){
 stage.getAnimations({subtree:true}).forEach(a=>a.cancel());
 function move(selector,frames){stage.querySelector(selector).animate(frames.map(transform=>({transform,easing:'ease-in-out'})),{duration:2200});}
 move('.body',poses.map(([x,y,tilt,turn])=>'translate('+x+'px,'+y+'px) rotate('+tilt+'deg) scaleX('+Math.cos(turn*Math.PI/180)+') scaleY('+(y>0?.93:1)+')'));
 for(const [index,side] of ['L','R'].entries()){const sign=index?-1:1;
 move('.arm'+side,poses.map(p=>'rotate('+(-sign*p[4])+'deg)'));
 move('.foot'+side,poses.map((p,k)=>'rotate('+(i===3&&k>0&&k<6?(k%2===index?52:-12)*sign:sign*p[1]*.34)+'deg)'));}
 move('.face',poses.map(p=>'rotate('+(-p[2]*.45)+'deg)'));
 stage.querySelectorAll('.spark').forEach((bit,n)=>bit.animate([{transform:'translateY(0)'},{transform:'translate('+((n%3-1)*12)+'px,'+(n%2?-16:18)+'px) rotate('+(n%2?28:-35)+'deg)'},{transform:'translateY(0)'}],{duration:1750,delay:n*22}));
 }
 
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches && stage.animate && stage.getAnimations)play();
}

function finish(){if(!P||P.phase==="result")return;stopMetro();var m=P.m,stars;P.phase="result";P.busy=true;timers.forEach(clearTimeout);timers.clear();hush();
  if(m.kind==="song"){var mx=kid==="nora"?[1,4]:[2,6];stars=P.k<P.notes.length?1:P.miss<=mx[0]?3:P.miss<=mx[1]?2:1;
    try{if(!TEST)KA.answer({q:m.en,qid:m.id,given:P.miss+" misses",expected:"0 misses",correct:stars>=2,tryNo:1,topic:"song"});}catch(e){}}
  else{var f=P.max>0?P.pts/P.max:0;stars=f>=.9?3:f>=.6?2:1;}
  if(kid==="milo"&&m.kind==="song"&&P.k>=P.notes.length){kd.sections=kd.sections||{};kd.sections[m.id]=(P.section+P.notes.length>=P.fullLength)?0:P.section+P.notes.length;}if(P.firstSteps&&!P.fromLibrary&&P.ri>=P.rounds.length)kd.firstStepsDone=true;var completeSong=m.kind!=="song"||(P.k>=P.notes.length&&(kid!=="milo"||P.section+P.notes.length>=P.fullLength));if((stars>=2||kid==="milo"&&m.kind==="song"&&P.k>=P.notes.length)&&completeSong)kd.master[m.id]=true;if(completeSong||m.kind!=="song")kd.best[m.id]=Math.max(kd.best[m.id]||0,stars);db.save();glow([]);
  var name=KIDN[kid];show("sRes");
  $("rMascot").classList.remove("partyStage");$("rMascot").replaceChildren();if(petFor(kid)&&(m.kind==="song"?P.k>=P.notes.length:P.ri>=P.rounds.length))celebrateLesson(petFor(kid));$("rStars").innerHTML=[0,1,2].map(function(i){return '<i class=art-star style="opacity:'+(i<stars?1:.25)+'"></i>';}).join("");
  $("rTitle").innerHTML=T(stars===3?"Amazing, "+name+"!":"Well done, "+name+"!",(stars===3?"太棒了":"很棒")+"，"+name+"！");
  $("rTip").innerHTML="<i class=art-piano></i> "+T("Try it on a real piano: "+m.tip[0],m.tip[1]);if(kid==="milo"&&m.kind==="song"&&m.unit===undefined)$("rTip").innerHTML+=" · "+T("Phrase "+(Math.floor(P.section/5)+1)+" / "+Math.ceil(P.fullLength/5),"小樂句 "+(Math.floor(P.section/5)+1)+" / "+Math.ceil(P.fullLength/5));if(m.kind==="song"&&P.timed>=4){var tpct=P.onTime/P.timed;$("rTip").innerHTML+='<div class="onBeat">'+T("On the beat: "+P.onTime+" / "+P.timed+(tpct>=.8?" · steady!":" · keep counting"),"準確跟拍："+P.onTime+" / "+P.timed+(tpct>=.8?"，很穩！":"，繼續數拍子"))+'</div>';try{if(!TEST)KA.answer({q:m.en+" timing",qid:m.id+":timing",given:P.onTime+"/"+P.timed,expected:P.timed,correct:tpct>=.8,tryNo:1,topic:"song timing"});}catch(e){}}
  if(stars===1&&!P.fromLibrary&&!P.firstSteps&&kid!=="milo")$("rTip").innerHTML+=" · "+T("Practice again to unlock the next mission.","再練習一次，開啟下一關。");
  var nextPhrase=kid==="milo"&&m.kind==="song"&&P.k>=P.notes.length&&P.section+P.notes.length<P.fullLength,fromLibrary=P.fromLibrary,nx=fromLibrary||P.i>=CORE-1?null:M[P.i+1],h='<button class="b2" id="rAgain"><i class=art-repeat></i> '+(nextPhrase?T("Next phrase","下一個樂句"):T("Again","再一次"))+'</button>';
  if(P.firstSteps)h+='<button class="b2" id="rMemory">'+T("Try without lights","試試看不亮燈")+'</button>';
  if(m.kind==="song")h+='<button class="b2" id="rListen"><i class=art-headphones></i> '+T("Hear your song","聽你的歌")+'</button><button class="b2" id="rRhythm"><i class=art-drum></i> '+T("Rhythm lab","節奏練習")+'</button>';
  h+='<button class="b2" id="rMap"><i class=art-map></i> '+T("Map","地圖")+'</button>';
  if(nx&&unlocked(P.i+1))h+='<button class="cta" id="rNext">'+T("Next: "+nx.en,"下一關："+nx.zh)+' <i class=art-play></i></button>';
  $("rBtns").innerHTML=h;var i=P.i;
  if(P.firstSteps)$("rMemory").onclick=function(){start(i,fromLibrary,true);};
  $("rAgain").onclick=function(){start(i,fromLibrary);};$("rMap").onclick=function(){if(fromLibrary)library();else map();};
  if(nx&&$("rNext"))$("rNext").onclick=function(){start(i+1);};
  if($("rListen"))$("rListen").onclick=function(){playSong(m.song);};if($("rRhythm"))$("rRhythm").onclick=function(){extra("rhythm");};
  var tipEN="Try it on a real piano: "+m.tip[0],tipZH=m.tip[1];
  $("rTip").setAttribute("role","button");$("rTip").setAttribute("tabindex","0");$("rTip").setAttribute("aria-label","Read piano tip · 朗讀鋼琴提示");$("rTip").style.cursor="pointer";$("rTip").innerHTML+=" <span aria-hidden=\"true\"><i class=art-speaker></i></span>";
  function readTip(){say(tipEN,tipZH);} $("rTip").onclick=readTip;$("rTip").onkeydown=function(e){if(e.key==="Enter"||e.key===" "){e.preventDefault();readTip();}};
  say((stars===3?"Amazing, ":"Well done, ")+name+"! "+tipEN,(stars===3?"太棒了":"很棒")+"，"+name+"！ "+tipZH);
}
ZY["太"]="ㄊㄞˋ";ZY["確"]="ㄑㄩㄝˋ";ZY["才"]="ㄘㄞˊ";ZY["掉"]="ㄉㄧㄠˋ";ZY["漏"]="ㄌㄡˋ";ZY["穩"]="ㄨㄣˇ";ZY["續"]="ㄒㄩˋ";ZY["整"]="ㄓㄥˇ";ZY["首"]="ㄕㄡˇ";

/* ---------- test hook (harmless for players) ---------- */
if(TEST)window.__test={
  state:function(){return{screen:(document.querySelector(".scr.on")||{}).id,phase:P&&P.phase,round:P&&P.ri,k:P&&P.k,busy:P&&P.busy};},
  solve:function(){if(!P)return;if(P.phase==="teach"){$("teachGo").click();return;}
    if(P.phase==="guided"){press(P.m.fresh[P.learn]);return;}if(P.phase==="q"){if(P.busy)return;var q=P.rounds[P.ri];if(q&&q.ns[P.pos])press(q.ns[P.pos]);return;}
    if(P.phase==="song"&&P.k<P.notes.length)press(P.notes[P.k].n);},
  pickKid:function(k){pickKid(k,true);},start:start,finish:function(){finish();}
};

setupFun();
