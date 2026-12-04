function setupFun(){
 $("beatBtn").innerHTML='<i class=art-drum></i>'+T("Beat adventure","拍子探險");$("beatBtn").onclick=beatLesson;$("beatBack").onclick=map;
 $("metroToggle").innerHTML=T("Metronome","節拍器");$("metroToggle").onclick=function(){if(metroOn)stopMetro();else startMetro();};$("metroSpeed").onchange=function(){if(metroOn)startMetro();};$("metroCountLabel").innerHTML=T("Count in","預備拍");
 $("roomBtn").innerHTML='<i class=art-star></i>'+T("Room","房間");
 $("composeBtn").innerHTML='<i class=art-notes></i>'+T("Compose","作曲");
 $("concertBtn").innerHTML='<i class=art-piano></i>'+T("Concert","音樂會");
 $("roomBtn").onclick=room;$("composeBtn").onclick=composer;$("roomBack").onclick=map;
 $("concertBtn").onclick=function(){concertPick=true;library();};
}

function map(){
  concertPick=false;document.body.classList.remove("concertMode");stopMission();music(!KAKit.muted());show("sMap");
  $("mapT").innerHTML=T("Piano Pals","小小鋼琴家");$("mapKid").innerHTML=petArt(petFor(kid),"petMini")+"<span>"+KIDN[kid]+"</span>";$("playPet").innerHTML=petArt(petFor(kid),"petMini");$("mascot").innerHTML=petArt(petFor(kid),"petMini");
  var next=M.slice(0,CORE).findIndex(function(m,i){return unlocked(i)&&!kd.master[m.id]&&!(kd.best[m.id]>=2);});
  $("grid").innerHTML=M.slice(0,CORE).map(function(m,i){var b=kd.best[m.id]||0,lk=!unlocked(i);
    return '<button class="ms'+(lk?" lock":"")+(i===next?" next":"")+'" data-i="'+i+'"><span class="ic">'+(lk?"<i class=art-lock></i>":m.ic)+'</span><span>'+zyHTML(m.zh)+'</span><span class="en">'+m.en+'</span><span class="st">'+(b?"★★★".slice(0,b)+"☆☆☆".slice(b):"")+'</span></button>';}).join("");
}
$("grid").onclick=function(e){var b=e.target.closest(".ms");if(!b)return;var i=+b.dataset.i;if(!unlocked(i)){KAKit.sfx("buzz");return;}start(i);};

/* ---------- keyboard ---------- */
var KEYS={};
(function buildKb(){var kb=$("kb"),h="";
  NOTES.forEach(function(n){h+='<div role="button" tabindex="0" aria-label="Piano '+label(n)+'" class="wk" data-n="'+n+'" style="--c:'+COL[n]+'"><span class="dot"><span class="lt">'+label(n)+'</span></span><span class="lt lt2">'+label(n)+'</span></div>';});
  kb.innerHTML=h;
  [["C#",0],["D#",1],["F#",3],["G#",4],["A#",5]].forEach(function(b){var d=document.createElement("div");d.className="bk";d.dataset.n=b[0];d.tabIndex=0;d.setAttribute("role","button");d.setAttribute("aria-label",b[0]);d.style.left="calc(4px + (100% - 8px)*"+((b[1]+1)/8-0.0375)+")";d.style.width="calc((100% - 8px)*0.075)";kb.appendChild(d);});
  kb.querySelectorAll("[data-n]").forEach(function(el){KEYS[el.dataset.n]=el;});
  kb.addEventListener("click",function(e){if(e.detail!==0)return;var el=e.target.closest("[data-n]");if(el)press(el.dataset.n);});kb.addEventListener("keydown",function(e){if(e.key==="Enter"||e.key===" "){var el=e.target.closest("[data-n]");if(el){e.preventDefault();press(el.dataset.n);}}});kb.addEventListener("pointerup",function(){keysAudio(true);}); // iOS unlocks audio on touch end too
  var pendingKeys={};function playKey(el){el.classList.add("down");schedule(function(){el.classList.remove("down");},160);press(el.dataset.n);}
  // iPhone: a touch only wakes audio on release. If the sound is asleep, the note is played on release (once) instead.
  kb.addEventListener("pointerdown",function(e){var el=e.target.closest("[data-n]");if(!el)return;e.preventDefault();var ac=keysAudio(false);
    if(e.pointerType!=="mouse"&&(!ac||ac.state!=="running")){pendingKeys[e.pointerId]=el;el.classList.add("down");return;}playKey(el);});
  kb.addEventListener("pointerup",function(e){var el=pendingKeys[e.pointerId];if(!el)return;delete pendingKeys[e.pointerId];keysAudio(true);playKey(el);});
  kb.addEventListener("pointercancel",function(e){var el=pendingKeys[e.pointerId];if(el)el.classList.remove("down");delete pendingKeys[e.pointerId];});
})();
function kbMode(o){NOTES.forEach(function(n){var k=KEYS[n];k.classList.toggle("col",!!o.col);k.classList.toggle("lab",!!o.lab);
  k.querySelector(".dot .lt").style.display=o.col?"":"none";k.querySelector(".lt2").style.display=o.col?"none":"";});}
function glow(ns){Object.keys(KEYS).forEach(function(n){KEYS[n].classList.toggle("glow",ns.indexOf(n)>=0);});}
function flash(n,cls){var k=KEYS[n];if(!k)return;k.classList.add(cls);schedule(function(){k.classList.remove(cls);},350);}

/* ---------- staff (SVG) ---------- */
var STEP={C:0,D:1,E:2,F:3,G:4,A:5,B:6,c:7,"A#":6};
var CLEF='<path d="M21 90 Q14 95 11 89 Q10 84 16 84 Q20 85 19 90 L15 22 Q14 9 21 8 Q28 11 23 25 Q18 36 9 45 Q2 55 7 65 Q13 74 22 71 Q30 67 28 59 Q26 51 18 52 Q11 54 14 63" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>';
function staff(ns,o){o=o||{};var gap=o.gap||34,x0=o.timeSig&&o.meter?66:52,W=x0-6+ns.length*gap+12,s='<svg viewBox="0 0 '+W+' 100" style="color:#63465c;height:100%;width:'+W*2.2+'px">';
  for(var l=0;l<5;l++)s+='<line x1="2" x2="'+(W-4)+'" y1="'+(30+l*10)+'" y2="'+(30+l*10)+'" stroke="#775a70" stroke-width="1.2"/>';
  s+=CLEF;
  var acc=o.beat0||0;if(o.meter&&o.timeSig)s+='<text x="40" y="49" font-size="17" font-weight="900" text-anchor="middle" fill="#63465c">'+o.meter+'</text><text x="40" y="69" font-size="17" font-weight="900" text-anchor="middle" fill="#63465c">4</text>';
  ns.forEach(function(n,i){var x=x0+i*gap,y=70-(STEP[n]-2)*5,c=i<(o.done||0)?"#337b4d":(i===o.now?"#a96a12":(o.col?({C:"#b54654",D:"#b46a21",E:"#a47b12",F:"#367e48",G:"#257a8d",A:"#4656a5",B:"#8c409c",c:"#b54654","A#":"#7846a6"}[n]||"#63465c"):"#63465c"));
    if(n==="A#")s+='<text x="'+(x-13)+'" y="'+(y+4)+'" font-size="14" fill="#63465c">♭</text>';if(n==="C")s+='<line x1="'+(x-10)+'" x2="'+(x+10)+'" y1="80" y2="80" stroke="#775a70" stroke-width="1.4"/>';
    var dur=o.durations?o.durations[i]:1,up=STEP[n]<6;if(dur<4)s+='<line x1="'+(up?x+6:x-6)+'" x2="'+(up?x+6:x-6)+'" y1="'+y+'" y2="'+(up?y-30:y+30)+'" stroke="'+c+'" stroke-width="1.6"/>';
    s+='<ellipse cx="'+x+'" cy="'+y+'" rx="6.6" ry="4.8" transform="rotate(-20 '+x+' '+y+')" fill="'+(dur>=2?"none":c)+'" stroke="'+c+'" stroke-width="1.4"/>';
    if((dur%1===.5&&dur>=1)||dur===3)s+='<circle cx="'+(x+10)+'" cy="'+y+'" r="1.6" fill="'+c+'"/>';if(dur<1)s+='<path d="M'+(up?x+6:x-6)+' '+(up?y-30:y+30)+' q 12 9 5 15" fill="none" stroke="'+c+'" stroke-width="2"/>';if(o.meter&&o.durations){acc+=dur;if(Math.abs(acc/o.meter-Math.round(acc/o.meter))<1e-6)s+='<line x1="'+(x+gap/2)+'" x2="'+(x+gap/2)+'" y1="30" y2="70" stroke="#4d3547" stroke-width="2"/>';}if(o.names)s+='<text x="'+x+'" y="97" fill="'+COL[n]+'" font-size="9" font-weight="800" text-anchor="middle">'+label(n)+'</text>';});
  return s+"</svg>";}

/* ---------- play ---------- */
var P=null;
function later(fn,ms){var me=P;schedule(function(){if(P&&P===me)fn();},ms);}
function setProg(f){$("prog").firstChild.style.width=Math.round(f*100)+"%";}
function prompt(en,zh,speak){$("stage").classList.toggle("fixedNotes",!!P&&(P.phase==="q"||P.phase==="song"));$("prompt").innerHTML=T(en,zh);P.say=[en,zh];if(speak)say(en,zh);}
function msg(en,zh){$("msg").innerHTML=en?T(en,zh):"";}
$("sayBtn").onclick=function(){if(P&&P.phase==="guided"){if(!P.busy)guidedDemo(true);return;}if(P&&P.say)say(P.say[0],P.say[1]);};
$("playBack").onclick=function(){if(P&&P.fromLibrary)library();else map();};

function start(i,fromLibrary,lightsOff){if(!M[i]||(!fromLibrary&&!TEST&&!unlocked(i)))return;var m=M[i];if(fromLibrary&&i<CORE)m=Object.assign({},m,{id:"practice-"+m.id});music(false);stopMission();
  P={firstSteps:kid==="milo"&&i===0,lightsOff:lightsOff===true,i:i,m:m,pts:0,max:0,phase:"",busy:false,fromLibrary:!!fromLibrary};
  show("sPlay");document.body.classList.toggle("concertMode",!!fromLibrary&&concertPick);if(concertPick&&fromLibrary)$("concertAudience").innerHTML=Object.keys(PETS).filter(p=>p!==petFor(kid)).slice(0,4).map(p=>petArt(p,"audiencePet")).join("");$("playT").innerHTML=zyHTML(m.zh)+" · "+m.en;msg();setProg(0);glow([]);
  kbMode({col:kid!=="nora",lab:kid==="milo"});
  if(P.firstSteps)drill();else if(m.kind==="drill")teach();else if(m.unit!==undefined)theoryIntro();else song();}

/* Short bilingual teaching cards retain every concept, one step at a time. */
var TEACH_CARDS={
 milo:{m1:[["Red C, orange D.","紅色 C、橘色 D。"],["Yellow E.","黃色 E。"]],m3:[["Green F, light blue G.","綠色 F、淺藍色 G。"]],m6:[["Blue A, purple B.","藍色 A、紫色 B。"],["Red high C.","紅色高音 C。"]]},
 lucas:{m1:[["C is left of two black keys.","C 在兩個黑鍵左邊。"],["Then D and E.","接著是 D 和 E。"],["Sit tall; relax your shoulders.","坐直，肩膀放鬆。"]],m3:[["F is left of three black keys.","F 在三個黑鍵左邊。"],["G comes next.","接著是 G。"],["Right thumb on C.","右手大拇指放 C。"],["Fingers 2–5 on D E F G.","第 2 到 5 指放 D E F G。"]],m6:[["After G: A and B.","G 後面是 A 和 B。"],["Then high C.","接著是高音 C。"],["Move your hand, don't stretch.","移動手，不要用力拉開手指。"]]},
 nora:{m1:[["C: line below the staff.","C：五線譜下方的小線。"],["D: below the first line.","D：第一線下方。"],["E: on the first line.","E：第一線上。"],["Sit tall; relax your shoulders.","坐直，肩膀放鬆。"],["Find C left of two black keys.","C 在兩個黑鍵左邊。"]],m3:[["F: first space.","F：第一間。"],["G: second line.","G：第二線。"],["Right thumb on C.","右手大拇指放 C。"],["Fingers 2–5 on D E F G.","第 2 到 5 指放 D E F G。"]],m6:[["A: second space.","A：第二間。"],["B: third line.","B：第三線。"],["High C: third space.","高音 C：第三間。"],["Move your hand, don't stretch.","移動手，不要用力拉開手指。"]]}
};
function teach(){P.phase="teach";P.learn=0;P.teachPage=0;teachPage();}
function teachPage(){var m=P.m,cards=TEACH_CARDS[kid][m.id],t=cards[P.teachPage],fresh=m.fresh.split(""),last=P.teachPage===cards.length-1;
 msg();$("prompt").innerHTML=T(t[0],t[1]);P.say=t;
 var visual=kid==="milo"?'<div class="bub">'+fresh.map(function(n){return '<span style="--c:'+COL[n]+'">'+label(n)+'</span>';}).join("")+'</div>':staff(fresh,{names:true,col:kid==="lucas",gap:40});
 $("show").innerHTML='<div class="teach teacherCard"><div class="teacherVisual">'+visual+'</div><div class="teacherNav"><span class="teachCount">'+(P.teachPage+1)+' / '+cards.length+'</span><button class="cta" id="teachGo">'+T(last?"Start":"Next",last?"開始":"下一步")+'</button></div></div>';
 glow(fresh);say(t[0],t[1]);$("teachGo").onclick=function(){hush();if(!last){P.teachPage++;teachPage();return;}glow([]);P.phase="guided";P.learn=0;guide();};}
function guide(){var a=P.m.fresh.split(""),n=a[P.learn];if(!n){$("stage").classList.remove("guidedLayout");glow([]);drill();return;}
 $("stage").classList.add("guidedLayout");kbMode({col:true,lab:true});glow([n]);setProg(P.learn/a.length);
 $("show").innerHTML=kid==="milo"?'<div class="big" style="--c:'+COL[n]+'">'+label(n)+'</div>':staff([n],{names:true,col:true});
 prompt("Listen, then play "+label(n),"先聽，再彈 "+label(n),false);guidedDemo(true);}
function guidedDemo(withSpeech){var p=P,n=p.m.fresh[p.learn],token=(p.guideToken||0)+1;p.guideToken=token;p.busy=true;msg("Listen","先聽");var started=false;
 function demo(){if(started||P!==p||p.phase!=="guided"||p.guideToken!==token)return;started=true;glow([n]);tone(n,0,.28,.45,.18);
 later(function(){if(p.guideToken!==token)return;p.busy=false;msg("Your turn!","換你！");},620);}
 if(withSpeech){say("Listen, then play "+label(n)+".","先聽，再彈 "+label(n)+"。",demo);later(function(){if(!started&&p.guideToken===token)demo();},6000);/* safety only: never cuts the voice */}else demo();}
function petDance(id){
  var pet=$(id||"playPet").firstElementChild;
  if(!pet||!pet.animate||window.matchMedia("(prefers-reduced-motion: reduce)").matches)return;
  pet.getAnimations().forEach(function(a){a.cancel();});
  pet.animate([{transform:"none"},{transform:"translateY(-4px) rotate(-10deg)"},{transform:"rotate(5deg)"},{transform:"translateY(-3px) rotate(10deg)"},{transform:"none"}],{duration:600,easing:"ease-in-out"});
}
function guidedPress(n){var p=P,want=p.m.fresh[p.learn];if(n!==want){msg("Try the lit key","彈發光的鍵");return;}p.busy=true;petDance();msg("Great job!","很棒！");flash(n,"ok");later(function(){p.learn++;guide();},kid==="milo"?800:650);}

function phraseBank(set){var a=set.split(""),out=[];a.forEach(function(x){a.forEach(function(y){a.forEach(function(z){if(!(x===y&&y===z))out.push({id:P.m.id+":"+x+y+z,ns:[x,y,z]});});});});return out;}
function drill(){var m=P.m,set=m.set.split("");P.phase="q";P.ri=0;
  if(kid==="nora"){var a=m.set.split("");var singles=a.map(function(x){return{id:m.id+":one:"+x,ns:[x]};});var pairs=a.flatMap(function(x){return a.map(function(y){return{id:m.id+":two:"+x+y,ns:[x,y]};});});P.rounds=kd.master[m.id]?KAKit.pickUnseen(phraseBank(m.set),kd.seen,6):KAKit.pickUnseen(singles,kd.seen,3).concat(KAKit.pickUnseen(pairs,kd.seen,3));}
  else{var n=P.firstSteps?3:kid==="milo"?6:8,last="",r=[],pool=set.concat(m.fresh.split(""));  // new notes come up more often
    for(var k=0;k<n;k++){var x;if(P.firstSteps&&!P.lightsOff)x=m.fresh[k%m.fresh.length];else do{x=pool[Math.random()*pool.length|0];}while(x===last);last=x;r.push({id:m.id+":"+x+k,ns:[x]});}P.rounds=r;}
  P.max=P.rounds.length*2;ask();}
function ask(){var q=P.rounds[P.ri];P.tryNo=1;P.pos=0;P.busy=false;msg();setProg(P.ri/P.rounds.length);glow([]);
  kbMode({col:kid==="milo",lab:kid==="milo"||(kid==="lucas"&&(!kd.master[P.m.id]||P.ri<2))||(kid==="nora"&&q.ns.length===1)});
  if(kid==="milo"){var n=q.ns[0];$("show").innerHTML='<div class="big" style="--c:'+COL[n]+'">'+label(n)+'</div>';
    prompt("Listen!","聽！");P.busy=true;
    later(function(){if(P.rounds[P.ri]!==q)return;glow([n]);tone(n,0,.28,.45,.18);
      later(function(){if(P.rounds[P.ri]!==q)return;if(!P.firstSteps||P.lightsOff)glow([]);P.busy=false;if(P.firstSteps&&!P.lightsOff){prompt("Tap the glowing key.","彈亮亮的琴鍵。",true);return;}prompt("Your turn! Play "+CNAME[n][0]+" "+(n==="c"?"C":label(n))+".","換你！彈"+CNAME[n][1]+" "+(n==="c"?"C":label(n))+"。",true);},620);},220);}
  else if(kid==="lucas"){var n2=q.ns[0];$("show").innerHTML='<div style="display:flex;gap:18px;align-items:center;height:100%"><div class="big">'+label(n2)+'</div><div style="height:100%;max-height:150px">'+staff([n2])+'</div></div>';
    prompt("Find "+label(n2),"找到 "+label(n2),true);}
  else{$("show").innerHTML=staff(q.ns,{now:0,gap:40,names:q.ns.length===1});prompt("Read and play","看譜彈出來",true);}
}
