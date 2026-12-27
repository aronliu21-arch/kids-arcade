function startFromResults(){
  unlock();
  if(handMenu.roundCamera){if(!S.camOK)goCamera(S.kind);else{handMenu.request++;newGame(S.kind);}}
  else{handMenu.request++;stopGameCamera();newGame(S.kind);}
}
$("again").onclick=function(){startFromResults();};
$("nextStage").onclick=function(){if(this.hidden)return;battleLevel=2;startFromResults();};
(function(){var ic={fire:"🔥",shield:"🛡️",light:"⚡",wind:"🌪️",summon:"🐯",santa:"🎅",ice:"❄️",meteor:"☄️",quake:"🌍",leaf:"🌿"};
  $("cb").innerHTML=[0,1,2].map(function(si){return '<div class="cbr">'+KEYS.map(function(k){return '<button class="p'+si+'" data-s="'+si+'" data-a="'+k+'" type="button">'+ic[k]+'</button>';}).join("")+'</div>';}).join("");})();
[].forEach.call(document.querySelectorAll("#cb button"),function(b){var si=+b.dataset.s,a=b.dataset.a;
  b.addEventListener("pointerdown",function(e){e.preventDefault();if(!S.bt||S.bt.ph==="bossintro"||S.bt.ph==="warmup")return;var s=S.bt.sl[si];if(!s)return;var FN={santa:castSanta,fire:castFire,light:castLight,wind:castWind,summon:castSummon,ice:castIce,meteor:castMeteor,quake:castQuake,leaf:castLeaf};if(FN[a])FN[a](si);else{activateShield(S.bt,s);s.mouseSh=true;}});
  var up=function(){if(S.bt&&S.bt.sl[si]&&a==="shield")S.bt.sl[si].mouseSh=false;};b.addEventListener("pointerup",up);b.addEventListener("pointerleave",up);b.addEventListener("pointercancel",up);});
$("copy").onclick=function(){copyReport($("copy"),$("rep").textContent);};
$("copy0").onclick=function(){copyReport($("copy0"),buildReport());};
$("stopb").onclick=function(){if(S.mode==="play"){T.stopped=1;endGame();}};
$("bgb").onclick=function(){S.bgCam=!S.bgCam;try{localStorage.setItem("mp.bgcam",S.bgCam?"1":"0");}catch(e){}say(S.bgCam?"🎥 Camera background":"🌙 Dojo background");};
addEventListener("keydown",function(e){if(e.key==="Escape"&&S.mode==="play"){T.stopped=1;endGame();}});
function showGameMenu(){
  handMenu.request++;
  handReset();
  if(S.mode==="play"){T.stopped=1;endGame();}
  battleLevel=directLevel?2:1;refreshLevelChoice();
  S.mode="idle";S.bt=null;S.slotMap=[];S.ptr=null;S.hold=0;S.scene=0;
  S.calls=[];S.parts=[];S.rings=[];S.tint=null;S.shake=S.flash=S.bossShake=0;
  vstop();try{KAVoice.stop();}catch(e){}
  if(bm.tm){clearInterval(bm.tm);bm.tm=null;}
  $("says").classList.remove("solo-lesson");
  $("end").classList.remove("on");
  $("start").classList.add("on");
  status("");autoMenuCamera();
}
function arcadeHomeURL(href){
  var current=new URL(href),home=new URL("../../../",current);
  var kid=current.searchParams.get("kid");
  if(kid)home.searchParams.set("kid",kid);
  return home.href;
}
$("gameMenu").onclick=$("back").onclick=showGameMenu;
$("home").onclick=function(){handMenu.request++;stopGameCamera();location.href=arcadeHomeURL(location.href);};
addEventListener("pointerdown",function(){if(S.mode!=="play")handReset();},true);
addEventListener("pagehide",stopGameCamera);
document.addEventListener("visibilitychange",function(){if(S.mode==="play")return;if(document.hidden){handMenu.request++;stopGameCamera();}else autoMenuCamera();});
addEventListener("pageshow",autoMenuCamera);
autoMenuCamera();
$("mute").onclick=function(){S.muted=!S.muted;if(S.muted)vstop();$("mute").textContent=S.muted?"🔇":"🔊";try{KAKit.muted(S.muted);}catch(e){}};
cv.addEventListener("pointermove",function(e){S.ptr={x:e.clientX,y:e.clientY};});
cv.addEventListener("pointerdown",function(e){
  S.ptr={x:e.clientX,y:e.clientY};
  if(!S.bt||(!S.bt.solo&&(S.camOK||!heroReady(S.bt,S.bt.hero))))return;
  var enemy=S.bt.en.find(function(target){
    return Math.hypot(target.x-e.clientX,target.y-e.clientY)<=Math.max(24,target.r*(target.boss?1.65:1.25));
  });
  if(enemy===S.bt.boss&&(S.bt.solo||!S.camOK)&&heroPunch(S.bt,S.bt.hero)||soloHit(enemy))e.preventDefault();
});
cv.addEventListener("pointerup",function(e){if(e.pointerType==="touch")S.ptr=null;});
cv.addEventListener("pointerleave",function(){S.ptr=null;});

$("skipT").onclick=function(){if(S.bt&&S.bt.ph==="stand")endStand();else finishTut(true);};
// automated playtest hook (harmless for players)
window.__test={
  state:function(){return {screen:S.mode,score:S.score,bubbles:S.bubbles.length,left:Math.round(S.left),says:S.says.state,sayAct:S.says.act,scene:S.scene,seg:S.seg};},
  solve:function(){S.ptr=null;var b;while((b=S.bubbles.pop())){b.k="hand";popB(b);}},
  start:function(){newGame();},
  finish:function(){S.left=.01;},
  act:function(n){onAction(0,n,{x:W/2,y:H*.3});},
  askNow:function(){S.says.next=0;},
  scene:function(n){S.scene=n;},
  startBattle:function(kind){newGame(kind||"battle");},startSolo:function(){newGame("solo");},
  bt:function(){var B=S.bt;if(!B)return null;return {ph:B.ph,level:B.level,players:B.sl.length,form:B.boss?.crystalBoss||B.bossEntry?.form||0,step:B.step,wave:B.wave,en:B.en.length,orbs:B.orbs.length,hp:B.sl.map(function(s){return s.hp;}),ko:B.sl.map(function(s){return s.ko;}),boss:B.boss?B.boss.hp:null,res:B.res,score:S.score,shield:B.sl.map(function(s){return s.shield;}),casts:T.bt.casts,blocks:T.bt.blocks,summons:T.bt.castsS.slice(),types:B.en.map(function(e){return e.type||"imp";}),hpl:B.en.map(function(e){return e.hp;}),santa:!!B.santa,santaCd:B.santaCd,pots:B.pot.length,sat:B.sat,ani:B.ani.length,frozen:B.en.map(function(e){return e.frozen||0;}),nc:T.bt.nc,pose:B.sl.map(function(x){return x.pose;}),tm:B.tm};},
  cast:function(si,k){({fire:castFire,light:castLight,wind:castWind,summon:castSummon,ice:castIce,meteor:castMeteor,quake:castQuake,leaf:castLeaf})[k||"fire"](si);},
  shield:function(si,on){if(S.bt)S.bt.sl[si].mouseSh=!!on;},
  stand:function(pl,dt){S.players=pl;mapSlots();updStand(dt||.1);var D=S.bt.sd;return D?{ph:S.bt.ph,st:D.st,n:D.n,occ:D.occ,lock:S.bt.lock,map:S.slotMap.slice()}:{ph:S.bt.ph};},
  startStand:function(){startStand();},
  cam:function(v){S.camOK=!!v;},
  track:function(pl,dt){S.players=pl;mapSlots();pl.forEach(function(p,pi){spells(pi,p,dt||.05);});return S.slotMap.slice();},
  fi:function(pl,dt,n){S.players=pl;mapSlots();for(var i=0;i<(n||1);i++)chkFrame(dt||.1);var F=S.bt.fi||{};return {on:!!F.on,msg:F.msg||""};},
  force:function(t){FORCE=t;},spread:function(){S.bt.en.forEach(function(e,i){e.x=W*(.18+.13*i);e.y=H*.32;e.vx=0;e.vy=0;});},spawnOne:function(){spawnMinion();},hit:function(i,k,m){var e=S.bt.en[i];hitEnemy(e,0,k,m||1);return {hp:e.hp,armor:e.armor,n:S.bt.en.length};},santaNow:function(){castSanta(0);},skip:function(){var B=S.bt;if(B&&(B.ph==="intro"))B.pt=0;},
  killMinions:function(){var B=S.bt;B.en.slice().forEach(function(e){if(!e.boss){e.hp=0;}});B.en=B.en.filter(function(e){return e.hp>0;});B.toSpawn=0;},
  hurt:function(si){hurt(si,W/2,H/2);},
  tut:function(){tutNext();},finishTut:function(){finishTut(true);},
  feed:function(p,dt,n){S.bt.sl.forEach(function(s){s.cd=0;s.cdL=0;s.cdW=0;s.cdS=0;s.nd="";s.lc="";});S.slotMap[0]=0;for(var i=0;i<(n||1);i++)spells(0,p,dt);var s=S.bt.sl[0];return {pose:s.pose,fh:s.fh,sh:s.sh,shield:s.shield,casts:T.bt.casts[0],fireF:T.bt.fireF[0],shF:T.bt.shF[0]};}
};
requestAnimationFrame(frame);
