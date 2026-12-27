function mvCard(k){return '<div class="mr'+(k==="summon"||k==="santa"?" team":"")+'" data-k="'+k+'">'+SVGI[k]+'<div class="mt"><b>'+SPELLS[k].nm+'</b> <span class="mn" lang="zh-Hant">'+SPELLS[k].zh.map(function(z){return z[0];}).join("")+'</span></div><span class="dd"><i class="d0"></i><i class="d1"></i><i class="d2"></i></span></div>';}
function lifeCard(si){return '<div class="life" id="life'+si+'" role="meter" aria-label="Player '+(si+1)+' health" aria-valuemin="0" aria-valuemax="'+PLAYER_MAX_HP+'"><span>P'+(si+1)+'</span><span class="life-track" aria-hidden="true">'+'<i></i>'.repeat(PLAYER_MAX_HP)+'</span><span class="life-count"></span></div>';}
function positionThreeLives(B){
  var width=Math.max(88,Math.min(172,W*.12)),half=width/2,edge=10;
  var cards=B.sl.map(function(slot,si){
    var hasHead=S.camOK&&Number.isFinite(slot.ny)&&Number.isFinite(slot.headX);
    var x=hasHead?slot.headX:!S.camOK&&slot.x?slot.x:W*(si+1)/4;
    var top=hasHead?slot.ny-slot.sw*.7-51:Math.min(H*.23,112);
    return {el:$("life"+si),x:Math.max(half+edge,Math.min(W-half-edge,x)),top:Math.max(50,top)};
  }).sort(function(a,b){return a.x-b.x;});
  var spacing=Math.min(width+7,(W-width-2*edge)/2);
  for(var i=1;i<cards.length;i++)cards[i].x=Math.max(cards[i].x,cards[i-1].x+spacing);
  cards[2].x=Math.min(cards[2].x,W-half-edge);
  for(var i=1;i>=0;i--)cards[i].x=Math.min(cards[i].x,cards[i+1].x-spacing);
  cards.forEach(function(c){c.el.style.left=c.x+"px";c.el.style.top=c.top+"px";});
}
function renderLife(){
  if(S.bt.sl.length===3)positionThreeLives(S.bt);

  S.bt.sl.forEach(function(slot,si){
    var card=$("life"+si),hp=Math.max(0,Math.min(PLAYER_MAX_HP,slot.hp));
    if(card.dataset.hp===String(hp))return;
    card.dataset.hp=hp;
    card.setAttribute("aria-valuenow",hp);
    card.setAttribute("aria-valuetext",hp===1?"只剩一顆心 · One heart left":hp+"/"+PLAYER_MAX_HP);
    card.querySelector(".life-count").textContent=hp+"/"+PLAYER_MAX_HP;
    Array.from(card.querySelectorAll(".life-track i")).forEach(function(segment,i){segment.classList.toggle("on",i<hp);});
  });
}
$("mv").innerHTML='<div class="mvc">'+lifeCard(0)+KEYS.slice(0,5).map(mvCard).join("")+'</div><div class="mvc r">'+lifeCard(1)+KEYS.slice(5).map(mvCard).join("")+'</div>'+lifeCard(2);

var last=performance.now();
function frame(now){
  var dt=Math.min(.05,(now-last)/1000),t=now/1000;last=now;DT=dt;
  handUI();if(window.KACam&&S.camOK)KACam.tick(vid);detect();
  S.flash=Math.max(0,S.flash-dt*2);S.shake=Math.max(0,S.shake-dt);
  S.bossShake=Math.max(0,(S.bossShake||0)-dt*2.7);
  var recoil=S.bossShake*S.bossShake, rumble=S.shake*(BOSS_REDUCED_MOTION?2:9);
  cx.save();
  if(recoil||rumble)cx.translate(Math.sin(t*92)*(rumble+recoil*17),Math.cos(t*117)*(rumble*.62+recoil*23));
  if((S.bgCam||S.bt)&&S.camOK&&vid.readyState>=2){var d=vdim();cx.save();cx.translate(W,0);cx.scale(-1,1);cx.drawImage(vid,d.ox,d.oy,d.dw,d.dh);cx.restore();cx.fillStyle=S.bt?"rgba(10,12,30,.12)":"rgba(18,22,58,.35)";cx.fillRect(0,0,W,H);}
  else drawEnv(t,dt,S.mode==="play"?S.scene:0);
  if(S.mode==="play"){
    if(S.bt){updBT(dt);renderLife();}else{
    S.left-=dt;if(S.left<=0){S.left=0;endGame();}
    $("tm").textContent=Math.ceil(S.left);
    var sc=Math.min(2,Math.floor((ROUND-S.left)/20));if(sc!==S.scene){S.scene=sc;say(SCENES[sc]);}
    S.spawnT-=dt;if(S.spawnT<=0){spawn();S.spawnT=Math.max(.45,1.0-S.players.length*.12);}
    for(var i=S.bubbles.length-1;i>=0;i--){var b=S.bubbles[i];b.y-=b.vy*dt;b.ph+=dt*2;b.x+=Math.sin(b.ph)*14*dt;
      if(hits(b)){popB(b);S.bubbles.splice(i,1);}else if(b.y<-b.r*2)S.bubbles.splice(i,1);}
    }
    var sg=stopGeo(),on=false;
    if(S.ptr&&nearStop(sg,S.ptr.x,S.ptr.y,10))on=true;
    S.players.forEach(function(pl){[25,26].forEach(function(n){var q=pl[n];if(q&&q.v>.4&&nearStop(sg,q.x,q.y,sg.rect?26:20))on=true;});});
    S.hold=on?S.hold+dt:Math.max(0,S.hold-dt*2);
    if(!S.bt)updSays(dt);
  }
  // players: real body silhouette from the mask (or skeleton fallback) + ninja costume
  S.players.forEach(function(p,pi){if(S.bt)return;var ci=(S.bt&&S.slotMap[pi]>=0)?S.slotMap[pi]:pi,c=COLORS[ci%COLORS.length];var has=S.seg&&drawBody(pi,c);drawNinja(p,c,t,has);});
  if(S.ptr){cx.beginPath();cx.arc(S.ptr.x,S.ptr.y,20,0,6.283);cx.fillStyle="#fff";cx.globalAlpha=.7;cx.fill();cx.globalAlpha=1;}
  if(S.mode==="play"){   // STOP target
    var g=stopGeo();if(g.rect){if(S.hold>0){var fr=Math.min(1,S.hold/2);cx.fillStyle="#ffd43b";cx.fillRect(g.x-g.w/2,g.y+g.h/2+3,g.w*fr,6);}if(S.hold>=2){S.hold=0;T.stopped=1;endGame();}}else{
    cx.beginPath();cx.arc(g.x,g.y,g.r,0,6.283);cx.fillStyle="rgba(224,49,49,.55)";cx.fill();cx.lineWidth=5;cx.strokeStyle="#fff";cx.stroke();
    if(S.hold>0){cx.beginPath();cx.arc(g.x,g.y,g.r+9,-1.5708,-1.5708+6.283*Math.min(1,S.hold/(S.bt?2:1.2)));cx.lineWidth=9;cx.strokeStyle="#ffd43b";cx.stroke();}
    cx.font=(g.r*.8)+"px system-ui";cx.textAlign="center";cx.textBaseline="middle";cx.fillStyle="#fff";cx.fillText("⏹",g.x,g.y-g.r*.12);
    cx.font="700 "+Math.max(11,g.r*.28)+"px system-ui";cx.fillText("🦵 STOP",g.x,g.y+g.r*.55);
    if(S.hold>=(S.bt?2:1.2)){S.hold=0;T.stopped=1;endGame();}}
  }
  // targets
  S.bubbles.forEach(function(b){var k=KINDS[b.k];
    if(b.k==="bomb"){cx.beginPath();cx.arc(b.x,b.y,b.r,0,6.283);cx.fillStyle="#212529";cx.fill();cx.lineWidth=5;cx.strokeStyle="#ff6b00";cx.stroke();}
    else{var rr=[1,.72,.44,.18],cc=["#fff",k.color,"#fff","#e03131"];for(var n=0;n<4;n++){cx.beginPath();cx.arc(b.x,b.y,b.r*rr[n],0,6.283);cx.fillStyle=cc[n];cx.fill();}
      cx.beginPath();cx.arc(b.x,b.y,b.r,0,6.283);cx.lineWidth=5;cx.strokeStyle="#111";cx.stroke();}
    cx.font=(b.r*(b.k==="bomb"?1.1:.8))+"px system-ui";cx.textAlign="center";cx.textBaseline="middle";cx.fillStyle="#000";cx.fillText(k.icon,b.x,b.y+b.r*.05);});
  if(S.bt)drawBT(t);
  if(S.mode==="play"&&S.bt){
    if(S.bt.solo)renderSoloSpells(S.bt);
    $("reviveCue").hidden=S.bt.solo||!S.bt.sl.some(function(slot){return slot.ko;})||S.bt.sl.every(function(slot){return slot.ko;});
    var ids=S.bt.sl.flatMap(function(slot,si){return slot.hp===1&&S.bt.t<slot.lowUntil?[S.bt.solo?"Milo":"P"+(si+1)]:[];});
    if(ids.length){cx.save();cx.font="900 "+Math.max(15,Math.min(27,H*.04))+"px system-ui";cx.textAlign="center";cx.lineJoin="round";cx.lineWidth=6;cx.strokeStyle="#450e22";cx.fillStyle="#ffdee5";var cue=ids.join(" + ")+" · 只剩一顆心！ 1 heart left!";cx.strokeText(cue,W/2,H*(S.bt.solo?.72:.86),W*.65);cx.fillText(cue,W/2,H*(S.bt.solo?.72:.86),W*.65);cx.restore();}
  }
  // particles
  for(var j=S.parts.length-1;j>=0;j--){var q=S.parts[j];q.t-=dt;if(q.t<=0){S.parts.splice(j,1);continue;}
    if(q.g)q.vy+=q.g*dt;q.x+=q.vx*dt;q.y+=q.vy*dt;cx.globalAlpha=Math.min(1,q.t*2);if(q.l)cx.globalCompositeOperation="lighter";cx.fillStyle=q.c;cx.beginPath();cx.arc(q.x,q.y,q.r||7,0,6.283);cx.fill();cx.globalCompositeOperation="source-over";cx.globalAlpha=1;}
  for(j=S.rings.length-1;j>=0;j--){var rg=S.rings[j];rg.t-=dt;if(rg.t<=0){S.rings.splice(j,1);continue;}var rk=1-rg.t/rg.t0;cx.beginPath();cx.arc(rg.x,rg.y,rg.r1*rk,0,6.283);cx.lineWidth=rg.w*(1-rk)+2;cx.strokeStyle="rgba("+rg.c+","+(1-rk)+")";cx.stroke();}
  if(S.tint&&S.tint.a>0){cx.fillStyle="rgba("+S.tint.c+","+S.tint.a+")";cx.fillRect(-60,-60,W+120,H+120);S.tint.a=Math.max(0,S.tint.a-dt*1.6);}
  // action callouts (bigger text for important events)
  for(var k2=S.calls.length-1;k2>=0;k2--){var cl=S.calls[k2];cl.t-=dt;if(cl.t<=0){S.calls.splice(k2,1);continue;}cl.y-=(cl.damage?42:cl.big?90:70)*dt;
    var fs=Math.max(22,Math.min(W,H)*.06)*(cl.big?1.35:1),x2=Math.max(90,Math.min(W-90,cl.x)),y2=Math.max(Math.max(44,.09*H)+2.5*Math.max(18,Math.min(40,.046*H))+50,cl.y);
    cx.globalAlpha=Math.min(1,cl.t*2);cx.font="900 "+fs+"px system-ui";cx.textAlign="center";cx.textBaseline="middle";cx.lineWidth=cl.big?10:7;cx.strokeStyle="#111";var maxLabel=2*Math.min(x2-8,W-8-x2);cx.strokeText(cl.txt,x2,y2,maxLabel);cx.fillStyle=cl.c;cx.fillText(cl.txt,x2,y2,maxLabel);cx.globalAlpha=1;}
  // combo meter + wave goal HUD
  if(S.bt&&(S.bt.ph==="wave"||S.bt.ph==="boss")&&S.bt.combo>=2){var cm=S.bt.combo,cx0=W/2,cy0=H*.12;cx.font="900 "+Math.max(18,Math.min(W,H)*.05)+"px system-ui";cx.textAlign="center";cx.lineWidth=6;cx.strokeStyle="#111";cx.fillStyle=cm>=5?"#ff6b6b":"#ffd43b";var ct="COMBO x"+cm;cx.strokeText(ct,cx0,cy0);cx.fillText(ct,cx0,cy0);}
  if(S.bt&&S.bt.goal&&!S.bt.goalDone&&(S.bt.ph==="wave"||S.bt.ph==="boss")){var g=S.bt.goal;cx.font="700 "+Math.max(13,Math.min(W,H)*.028)+"px system-ui";cx.textAlign="center";cx.fillStyle="#ffe066";cx.strokeStyle="rgba(0,0,0,.7)";cx.lineWidth=4;var gt=g.txt+"  "+g.got+"/"+g.need;cx.strokeText(gt,W/2,H*.165);cx.fillText(gt,W/2,H*.165);}
  if(S.bt&&S.bt.killFlash>0){cx.fillStyle="rgba(255,240,180,"+(S.bt.killFlash*.35)+")";cx.fillRect(0,0,W,H);}
  cx.restore();
  requestAnimationFrame(frame);
}

// ---------- wiring ----------
function unlock(){try{KAKit.ac();}catch(e){}musicStart();}

function readyHandCamera(){
  if(S.camOK)return Promise.resolve(true);
  if(handMenu.loading)return handMenu.loading;
  var generation=++handMenu.generation;
  handMenu.busy=true;handUI();
  handMenu.loading=startCamera(generation).catch(function(e){
    if(generation!==handMenu.generation)return false;
    stopGameCamera();throw e;
  }).finally(function(){
    if(generation===handMenu.generation){handMenu.loading=null;handMenu.busy=false;handUI();}
  });
  return handMenu.loading;
}
function autoMenuCamera(){
  if(!handMenu.auto||S.mode==="play"||S.camOK||handMenu.loading||document.hidden)return;
  readyHandCamera().then(function(ok){if(ok&&S.mode!=="play")status("");},function(){
    handMenu.auto=false;
    status("Camera unavailable. Click or tap, or retry Hand controls. 攝影機無法使用，可點選或重試手勢選單。");
  });
}
function selectMode(kind){
  if(handMenu.auto||S.camOK){goCamera(kind);return;}
  handMenu.request++;unlock();stopGameCamera();newGame(kind);
}
async function goCamera(kind){
  unlock();
  var request=++handMenu.request;
  handMenu.auto=true;
  try{if(await readyHandCamera()&&request===handMenu.request){
      await landmarker.setOptions({numPoses:playerCount(kind)});
      if(request===handMenu.request)newGame(kind);
    }}
  catch(e){
    if(request!==handMenu.request)return;
    handMenu.auto=false;
    stopGameCamera();newGame(kind);
    say("攝影機無法使用 · Click or tap the spell buttons");

  }
}
$("handToggle").onclick=function(){
  if(S.mode==="play")return;
  if(S.camOK||handMenu.loading){handMenu.auto=false;handMenu.request++;stopGameCamera();status("");handUI();return;}
  handMenu.auto=true;autoMenuCamera();
};
$("goOne").onclick=function(){selectMode("one");};
$("goBat").onclick=function(){selectMode("battle");};
$("goThree").onclick=function(){selectMode("three");};
function stopGameCamera(){
  handReset();handMenu.generation++;handMenu.loading=null;handMenu.busy=false;
  if(vid.srcObject){
    vid.srcObject.getTracks().forEach(function(track){track.stop();});
    vid.srcObject=null;
  }
  S.camOK=false;S.players=[];S.lastVT=-1;
  if(landmarker){try{landmarker.close();}catch(e){}landmarker=null;}
}
$("goSolo").onclick=function(){selectMode("solo");};
$("soloTap").innerHTML=SOLO_KEYS.map(function(k){
  var spell=SPELLS[k],zh=spell.zh.map(function(letter){return letter[0];}).join("");
  return '<button type="button" data-spell="'+k+'" aria-label="'+zh+' '+spell.nm+'"><i>'+spell.icon+'</i>'+zh+'<br>'+spell.nm+'</button>';
}).join("");
var soloButtons=Array.from($("soloTap").children);
soloButtons.forEach(function(button){button.onclick=function(){castSolo(button.dataset.spell);};});
function renderSoloSpells(B){
  var lesson=B.ph==="tut",key=lesson?SOLO_KEYS[B.step]:null;
  $("soloTap").dataset.lesson=lesson;
  S.mv.forEach(function(dots){var card=dots[0].closest(".mr");card.dataset.hint=card.dataset.k===(key||B.sl[0].pose);});
  soloButtons.forEach(function(button){
    var k=button.dataset.spell;
    button.hidden=lesson&&key!==k;
    button.disabled=!soloSpellAvailable(B,k);
    var wait=lesson?0:B.sl[0][SOLO_COOLDOWN[k]]||0;
    button.dataset.wait=wait>0?String(Math.ceil(wait)):"";
    button.dataset.cue=key===k||B.sl[0].pose===k;
  });
}
