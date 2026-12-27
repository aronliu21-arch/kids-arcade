// ---------- game ----------
function newGame(kind){handReset();T.errs=[];T.roundStarted=performance.now();kind=["one","three","solo"].includes(kind)?kind:"battle";S.kind=kind;S.hold=0;
  T.frames=T.withP=T.detMs=T.detN=T.fpsSum=T.fpsN=T.maxPl=T.plSum=T.bombs=T.segMs=T.segN=T.stopped=0;T.fpsMin=999;fps=0;fpsN=0;fpsT=performance.now();T.pops={hand:0,head:0,knee:0};T.body={hand:0,head:0,knee:0};T.act={slash:0,jump:0,kick:0,up:0,duck:0};T.says={asked:0,hit:0};T.mode=S.camOK?"camera":"mouse";
  S.score=0;S.left=ROUND;S.bubbles=[];S.parts=[];S.rings=[];S.tint=null;S.calls=[];S.pops=0;S.spawnT=0;S.scene=0;S.base=[];S.says={state:"idle",act:"",t:0,next:7,done:{},last:""};$("says").style.display="none";
  $("sc").textContent=0;if($("tm"))$("tm").textContent=ROUND;S.mode="play";initKind(kind);
  $("start").classList.remove("on");$("end").classList.remove("on");$("hud").classList.add("on");}
function endGame(){if(S.mode==="end")return;handReset();S.mode="end";$("reviveCue").hidden=true;handMenu.roundCamera=S.camOK;$("soloTap").classList.remove("on");$("nextStage").hidden=!(S.bt&&!S.bt.solo&&S.bt.level===1&&S.bt.res==="win");$("mv").classList.remove("on");$("cb").classList.remove("on");$("skipT").style.display="none";$("hud").classList.remove("on");$("says").style.display="none";$("endS").textContent=S.score;var rp=buildReport();$("rep").textContent=rp;saveReport(rp);uploadRoundReport();$("end").classList.add("on");sfx("win");autoMenuCamera();}
function spawn(){
  var r=Math.max(44,Math.min(W,H)*(Math.min(W,H)<500?.12:.09)),keys=["hand","hand","hand","head","knee"],k=keys[Math.random()*keys.length|0];if(ROUND-S.left>6&&Math.random()<.14)k="bomb";
  S.bubbles.push({x:r+Math.random()*(W-2*r),y:H+r,r:r,vy:H*(.10+Math.random()*.06),k:k,ph:Math.random()*6.28});
}
function popB(b){
  if(b.k==="bomb"){T.bombs++;S.score=Math.max(0,S.score-3);$("sc").textContent=S.score;sfx("buzz");say("Boom! 💥");S.shake=.35;burst(b.x,b.y,"#ff6b00",18);return;}
  if(T.pops[b.k]!=null)T.pops[b.k]++;S.score++;S.pops++;$("sc").textContent=S.score;sfx("pop");S.flash=Math.min(1,S.flash+.5);
  for(var i=0;i<14;i++)S.parts.push({x:b.x,y:b.y,vx:(Math.random()-.5)*420,vy:(Math.random()-.5)*420,t:.6,c:KINDS[b.k].color});
  if(S.pops%10===0){say("忍者大師！ Ninja!");sfx("ding");}
}
function hits(b){
  var pad=22,i,j,p,lm;
  if(S.ptr&&Math.hypot(S.ptr.x-b.x,S.ptr.y-b.y)<b.r+pad)return 1;
  lm=KINDS[b.k].lm;
  for(i=0;i<S.players.length;i++){p=S.players[i];
    for(j=0;j<lm.length;j++){var q=p[lm[j]];if(q&&q.v>.4&&Math.hypot(q.x-b.x,q.y-b.y)<b.r+pad)return 1;}}
  return 0;
}
function stopGeo(){if(S.bt){try{var b=$("stopb").getBoundingClientRect();if(b.width)return{rect:1,x:b.left+b.width/2,y:b.top+b.height/2,w:b.width,h:b.height,r:Math.max(b.width,b.height)/2};}catch(e){}}var r=Math.max(44,Math.min(W,H)*.08);return{r:r,x:S.bt?W-r-16:r+16,y:H*.6};}
function nearStop(g,x,y,pad){return g.rect?(Math.abs(x-g.x)<g.w/2+pad&&Math.abs(y-g.y)<g.h/2+pad):Math.hypot(x-g.x,y-g.y)<g.r+pad;}

// ---------- ninja drawing ----------
function drawBody(pi,c){
  var m=S.maskC[pi];if(!m)return false;var d=vdim();
  cx.save();cx.translate(W,0);cx.scale(-1,1);cx.shadowColor=c;cx.shadowBlur=22;cx.imageSmoothingEnabled=true;cx.drawImage(m,d.ox,d.oy,d.dw,d.dh);cx.restore();return true;
}
function drawNinja(p,c,t,hasMask){
  var ok=function(i){return p[i]&&p[i].v>.4;};
  if(!ok(11)||!ok(12))return;
  var sw=Math.hypot(p[11].x-p[12].x,p[11].y-p[12].y),lw=Math.max(10,sw*.24);
  cx.lineCap="round";cx.lineJoin="round";
  if(!hasMask){   // fallback when the body mask is not available: black suit drawn from the skeleton
    cx.strokeStyle="#16181d";cx.fillStyle="#16181d";cx.globalAlpha=.95;
    if(ok(23)&&ok(24)){cx.beginPath();cx.moveTo(p[11].x,p[11].y);cx.lineTo(p[12].x,p[12].y);cx.lineTo(p[24].x,p[24].y);cx.lineTo(p[23].x,p[23].y);cx.closePath();cx.fill();}
    cx.lineWidth=lw;[[11,13],[13,15],[12,14],[14,16],[23,25],[25,27],[24,26],[26,28]].forEach(function(e){if(ok(e[0])&&ok(e[1])){cx.beginPath();cx.moveTo(p[e[0]].x,p[e[0]].y);cx.lineTo(p[e[1]].x,p[e[1]].y);cx.stroke();}});
    cx.globalAlpha=1;
  }
  // scarf
  var nx=(p[11].x+p[12].x)/2,ny=(p[11].y+p[12].y)/2,w2=Math.sin(t*6)*10;cx.strokeStyle="#e03131";cx.lineWidth=Math.max(8,lw*.45);cx.beginPath();cx.moveTo(nx,ny);cx.quadraticCurveTo(nx-sw*.6,ny+w2,nx-sw*1.1,ny-6+w2*1.5);cx.stroke();
  // red sash
  if(ok(23)&&ok(24)){cx.strokeStyle="#e03131";cx.lineWidth=Math.max(6,lw*.5);cx.beginPath();cx.moveTo(p[23].x,p[23].y);cx.lineTo(p[24].x,p[24].y);cx.stroke();
    var mx=(p[23].x+p[24].x)/2,my=(p[23].y+p[24].y)/2,w=Math.sin(t*6)*8;cx.lineWidth=Math.max(5,lw*.35);cx.beginPath();cx.moveTo(mx,my);cx.lineTo(mx-12+w,my+lw*1.4);cx.stroke();}
  // gloves + knee wraps in the player's color (these pop the targets)
  [15,16,25,26].forEach(function(n){if(ok(n)){cx.beginPath();cx.arc(p[n].x,p[n].y,Math.max(14,lw*.8),0,6.283);cx.fillStyle=c;cx.shadowColor=c;cx.shadowBlur=18;cx.fill();cx.shadowBlur=0;}});
  // head: hood, eye slit, headband
  if(ok(0)){var hx=p[0].x,hy=p[0].y,ear=(ok(7)&&ok(8))?Math.hypot(p[7].x-p[8].x,p[7].y-p[8].y):sw*.5,r=Math.max(sw*.28,ear*.7)*(hasMask?1.12:1);
    var ang=(ok(2)&&ok(5))?Math.atan2(p[5].y-p[2].y,p[5].x-p[2].x):0;if(Math.cos(ang)<0)ang+=Math.PI;
    cx.save();cx.translate(hx,hy-r*.1);cx.rotate(ang);
    cx.fillStyle="#16181d";cx.beginPath();cx.arc(0,0,r,0,6.283);cx.fill();
    cx.fillStyle="#f1c9a0";cx.beginPath();cx.roundRect(-r*.78,-r*.28,r*1.56,r*.42,r*.2);cx.fill();
    cx.fillStyle="#fff";[-1,1].forEach(function(k){cx.beginPath();cx.ellipse(k*r*.36,-r*.07,r*.17,r*.12,0,0,6.283);cx.fill();});
    cx.fillStyle="#111";[-1,1].forEach(function(k){cx.beginPath();cx.arc(k*r*.36,-r*.07,r*.07,0,6.283);cx.fill();});
    cx.fillStyle=c;cx.fillRect(-r*1.02,-r*.72,r*2.04,r*.3);
    var wv=Math.sin(t*7)*r*.18;cx.strokeStyle=c;cx.lineWidth=r*.24;cx.beginPath();cx.moveTo(-r*.95,-r*.57);cx.quadraticCurveTo(-r*1.6,-r*.5+wv,-r*2.1,-r*.2-wv);cx.stroke();
    cx.beginPath();cx.moveTo(-r*.95,-r*.5);cx.quadraticCurveTo(-r*1.5,-r*.2-wv,-r*1.95,r*.2+wv);cx.stroke();
    cx.restore();}
}

// ---------- spell battle (2 players, co-op): 4 spells, tutorial, 2 minion waves, then the boss ----------
var SPELLS={
  fire:{en:"FIREBALL",nm:"Fireball",how:"hands together, low",zh:[["火","ㄏㄨㄛˇ"],["球","ㄑㄧㄡˊ"]],icon:"🔥"},
  shield:{en:"SHIELD",nm:"Shield",how:"cross arms at face",zh:[["盾","ㄉㄨㄣˋ"],["牌","ㄆㄞˊ"]],icon:"🛡️"},
  light:{en:"LIGHTNING",nm:"Lightning",how:"both arms up high",zh:[["閃","ㄕㄢˇ"],["電","ㄉㄧㄢˋ"]],icon:"⚡"},
  wind:{en:"WIND",nm:"Wind",how:"arms out wide",zh:[["風","ㄈㄥ"]],icon:"🌪️"},
  summon:{en:"SUMMON",nm:"Summon",how:"TEAM: reach toward each other at your own shoulder height, outer hand up",zh:[["召","ㄓㄠˋ"],["喚","ㄏㄨㄢˋ"]],icon:"🐯"},
  santa:{en:"SANTA",nm:"Santa",how:"TEAM: reach toward each other above your own head, outer arms down",zh:[["聖","ㄕㄥˋ"],["誕","ㄌㄠˇ"],["老","ㄌㄠˇ"],["人","ㄖㄣˊ"]],icon:"🎅"},
  ice:{en:"ICE",nm:"Ice",how:"one arm out, other down",zh:[["冰","ㄅㄧㄥ"],["凍","ㄉㄨㄥˋ"]],icon:"❄️"},
  meteor:{en:"METEOR",nm:"Meteor",how:"one arm up, other down",zh:[["隕","ㄩㄣˇ"],["石","ㄕˊ"]],icon:"☄️"},
  quake:{en:"QUAKE",nm:"Quake",how:"both arms out low (∧)",zh:[["地","ㄉㄧˋ"],["震","ㄓㄣˋ"]],icon:"🌍"},
  leaf:{en:"HEAL",nm:"Heal",how:"hands on hips, elbows out",zh:[["治","ㄓˋ"],["療","ㄌㄧㄠˊ"]],icon:"🌿"}};
var KEYS=["fire","shield","light","wind","summon","santa","ice","meteor","quake","leaf"];var TUTK=KEYS.slice(0,5),SOLO_KEYS=KEYS.filter(function(k){return k!=="summon"&&k!=="santa";});
function lessonKeys(B){return B.solo?SOLO_KEYS:B.sl.length===1?TUTK.slice(0,4):TUTK;}
var SVG0='<svg width="36" height="44" viewBox="0 0 60 80" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:middle">';
var SVGI={
  fire:SVG0+'<circle cx="30" cy="22" r="7"/><path d="M30 30v26M30 56l-9 20M30 56l9 20M30 36l10 10 6 12M30 36l16 4 0 18"/><circle cx="49" cy="62" r="7" fill="#ff922b" stroke="#e8590c"/></svg>',
  shield:SVG0+'<ellipse cx="30" cy="48" rx="26" ry="32" stroke="#38d9a9" stroke-width="2.5" stroke-dasharray="5 4"/><circle cx="30" cy="22" r="7"/><path d="M30 30v26M30 56l-9 20M30 56l9 20M30 36l-10 4 16 -20M30 36l10 4 -16 -20"/></svg>',
  light:SVG0+'<circle cx="30" cy="30" r="7"/><path d="M30 38v22M30 60l-9 18M30 60l9 18M30 44l-17 -26M30 44l17 -26"/><path d="M30 2l-5 9h8l-5 9" stroke="#ffd43b" stroke-width="3.5"/></svg>',
  wind:SVG0+'<circle cx="30" cy="22" r="7"/><path d="M30 30v26M30 56l-9 20M30 56l9 20M30 36h-24M30 36h24"/><path d="M3 50q4 -4 8 0t8 0M41 50q4 -4 8 0t8 0M3 62q4 -4 8 0t8 0M41 62q4 -4 8 0t8 0" stroke="#4dabf7" stroke-width="2.5"/></svg>',
  summon:'<svg width="52" height="44" viewBox="0 0 90 88" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" style="vertical-align:middle"><circle cx="24" cy="22" r="7"/><circle cx="66" cy="22" r="7"/><path d="M24 29v26M66 29v26M24 55l-7 19M24 55l7 19M66 55l-7 19M66 55l7 19"/><path d="M24 36h17M66 36h-17"/><path d="M24 36L12 12M66 36L78 12"/><circle cx="12" cy="10" r="3.2" fill="#fff" stroke="none"/><circle cx="78" cy="10" r="3.2" fill="#fff" stroke="none"/><circle cx="45" cy="36" r="5" fill="#ffd43b" stroke="#f08c00" stroke-width="3"/><path d="M45 24v-5M37 27l-3-3M53 27l3-3" stroke="#ffd43b" stroke-width="3"/><g fill="#fff" stroke="none" font-size="11" font-weight="700" text-anchor="middle" font-family="sans-serif"><text x="24" y="87">P1</text><text x="66" y="87">P2</text></g></svg>'};
SVGI.rescue=SVG0+'<circle cx="30" cy="23" r="7"/><path d="M30 32v24m0 0-10 19m10-19 10 19M29 36 10 42 19 24m12 12 19 6-9-18"/><circle cx="19" cy="24" r="3" fill="#ff9acb" stroke="#ff9acb"/><circle cx="41" cy="24" r="3" fill="#ff9acb" stroke="#ff9acb"/></svg>';
$("reviveCue").innerHTML=SVGI.rescue+'雙手放耳旁，手臂別交叉 · One hand beside each ear, arms uncrossed<br>維持 2.5 秒 · Hold 2.5s';
SVGI.santa='<svg width="52" height="44" viewBox="0 0 90 88" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" style="vertical-align:middle"><circle cx="24" cy="30" r="7"/><circle cx="66" cy="30" r="7"/><path d="M24 37v26M66 37v26M24 63l-7 18M24 63l7 18M66 63l-7 18M66 63l7 18"/><path d="M24 44L45 20M66 44L45 20"/><path d="M24 44l-10 18M66 44l10 18"/><path d="M38 14l7-12 7 12z" fill="#e03131" stroke="#e03131" stroke-width="2"/><circle cx="45" cy="3" r="3" fill="#fff" stroke="none"/><g fill="#fff" stroke="none" font-size="11" font-weight="700" text-anchor="middle" font-family="sans-serif"><text x="24" y="87">P1</text><text x="66" y="87">P2</text></g></svg>';
SVGI.ice=SVG0+'<circle cx="30" cy="22" r="7"/><path d="M30 30v26M30 56l-9 20M30 56l9 20M30 36h-20M30 36l9 22"/><path d="M10 28v16M3 36h14M5 30l10 12M15 30l-10 12" stroke="#74c0fc" stroke-width="2.5"/></svg>';
SVGI.meteor=SVG0+'<circle cx="30" cy="30" r="7"/><path d="M30 38v22M30 60l-9 18M30 60l9 18M30 44l-9 18M30 44l14-20"/><circle cx="50" cy="10" r="6" fill="#ff922b" stroke="#e8590c" stroke-width="2.5"/><path d="M45 14l-6 8" stroke="#ffd43b" stroke-width="2.5"/></svg>';
SVGI.quake=SVG0+'<circle cx="30" cy="22" r="7"/><path d="M30 30v26M30 56l-9 18M30 56l9 18M30 36l-22 20M30 36l22 20"/><path d="M2 77l9-5 8 5 9-5 8 5 9-5 8 5 8-5" stroke="#c08457" stroke-width="3"/></svg>';
SVGI.leaf=SVG0+'<circle cx="30" cy="22" r="7"/><path d="M30 30v26M30 56l-9 20M30 56l9 20M30 36l-14 10 8 8M30 36l14 10-8 8"/><path d="M48 6v14M41 13h14" stroke="#51cf66" stroke-width="4"/></svg>';
var PEMO={fire:"🔥",shield:"🛡️",light:"⚡",wind:"🌪️",summon:"🐯",rescue:"🙆",santa:"🎅",ice:"❄️",meteor:"☄️",quake:"🌍",leaf:"🌿"};
(function(){var g=document.getElementById("posegrid");if(!g)return;g.innerHTML=KEYS.map(function(k){var t=k==="summon"||k==="santa";return '<div class="pg'+(t?' team':'')+'">'+SVGI[k]+'<b>'+SPELLS[k].icon+' '+SPELLS[k].nm+'</b><span class="mn" lang="zh-Hant">'+SPELLS[k].zh.map(function(z){return z[0];}).join("")+'</span><small>'+SPELLS[k].how+'</small></div>';}).join("");})();
var BOSSHP=60, PLAYER_MAX_HP=5;
var SOLO_WAVES=[
  {count:4, roster:["imp"], hp:1, speed:.045, title:"第一波 · Warm-up wave"},
  {count:5, roster:["imp","bat"], hp:2, speed:.061, title:"第二波 · Watch the bats"},
  {count:5, roster:["bat","ghost","imp"], hp:3, speed:.075, title:"第三波 · Keep zapping"}
];
