function tutNext(){var B=S.bt;B.step++;B.stepOk=0;B.pt=25;B.tutH="";var keys=lessonKeys(B);if(B.step>=keys.length)finishTut(false);else if(B.solo)soloLesson();else showHint(keys[B.step]);}
function finishTut(skipped){var B=S.bt;if(!B||B.ph!=="tut")return;T.bt.tut=skipped?"skipped":"done";if(!B.solo){try{localStorage.setItem("mp.tut","1");}catch(e){}}
  else{B.en=[];B.fb=[];B.tor=[];B.met=[];B.sl[0].hp=PLAYER_MAX_HP;Object.values(SOLO_COOLDOWN).forEach(function(key){B.sl[0][key]=0;});B.sl[0].shieldUntil=0;B.sl[0].shield=false;}
  $("says").classList.remove("solo-lesson");
  $("skipT").style.display="none";startWarmup();}
function startWarmup(){
  var B=S.bt;
  B.ph="warmup";B.pt=B.solo?7:5.5;B.countdown="";
  $("tmp").textContent=B.solo||B.level===2?"第二關 · Level 2":"熱身 · Warm up";
  $("says").style.display="block";
  updateWarmup(0);
}
function updateWarmup(dt){
  var B=S.bt;
  B.pt-=dt;
  if(B.pt<=-.6){startIntro(1,true);return;}
  var step=B.pt>3?"warm":B.pt>0?String(Math.ceil(B.pt)):"go";
  if(step===B.countdown)return;
  B.countdown=step;
  var message=step==="warm"?(B.solo?"先熱身！<br>"+(S.camOK?"舉一隻手 · Raise one hand":"按閃電 · Tap Zap"):"先熱身！<br>Warm up! Roll your shoulders."):step==="go"?"開始！<br>Start!":step;
  $("says").innerHTML=message;
  if(step==="warm"){tabVoice(S.camOK?"warmCamera":"warmTap");}
  else tabVoice(step==="go"?"go":"c"+step);
}
function startIntro(w,ready){var B=S.bt;B.wave=w;B.ph="intro";B.pt=ready?0:2.8;B.en=[];B.orbs=[];B.fb=[];S.scene=B.level===2?2:w>=3?1:w-1;T.bt.reach="w"+w;
  B.sl.forEach(function(s){if(s.ko){s.ko=false;s.hp=1;}else if(w===1)s.hp=PLAYER_MAX_HP;});
  if(!B.solo)setWaveGoal(w);
  $("tmp").textContent=B.solo?"第二關 · "+w+"/"+SOLO_WAVES.length:(B.level===2?"第二關 · ":"🌊 ")+w+"/"+(B.level===2?2:3);var el=$("says");el.style.display=ready?"none":"block";
  var gtxt=B.goal?("<br><span style='color:#ffd43b;font-size:.85em'>🎯 "+B.goal.txt+"</span>"):"";
  el.innerHTML=(B.solo?SOLO_WAVES[w-1].title+"<br>輪流放不同法術 · Switch spells between casts":B.level===2?"第二關 · Crystal Sanctum<br>"+(w===1?"晶翼蛾與晶洞蟹 · Prism Moths and Geode Crabs":"先打極光種靈 · Target the Aurora Seed"):w===1?"🌊 Wave 1<br>"+PEMO.fire+" One minion at a time!":w===2?"🌊 Wave 2<br>They shoot! "+PEMO.shield+" Shield!":"🌊 Wave 3<br>Two at a time! "+PEMO.summon+" Summon!")+gtxt;
  if(!ready){say(B.solo?SOLO_WAVES[w-1].title:"🌊 Wave "+w);tabVoice("wave"+w);}}
function isPres(s){return !S.camOK||(s.act&&performance.now()-s.last<700);}
// who is who after two people cross: position plus body size (shoulder width), so a taller/closer person keeps their slot
function idCost(sl,c){return Math.abs(sl.x-c.x)+((sl.sw>0&&c.sw>0)?2.5*Math.abs(sl.sw-c.sw):0);}
function mapSlots(){
  if(S.bt.sl.length===1){S.slotMap=S.players.map(function(_,i){return i===0?0:-1;});return;}
  // identities are locked: first time two people are seen they become P1 (left) and P2 (right); after that each person keeps the slot whose last position is nearest
  var B=S.bt,cs=S.players.map(function(p,i){var a=p[11],b=p[12];return {i:i,x:(a&&b)?(a.x+b.x)/2:(p[0]?p[0].x:W/2),sw:(a&&b)?dist(a,b):0};});
  cs.sort(function(a,b){return a.x-b.x;});S.slotMap=[];
  if(B.ph==="stand"&&!B.lock){mapLanes(cs);return;}
  if(B.sl.length===3){mapThree(B,cs);return;}
  var s0=B.sl[0],s1=B.sl[1];
  if(!B.lock){if(cs.length>=2){cs.forEach(function(c,r){S.slotMap[c.i]=r<2?r:-1;});B.lock=true;return;}
    if(cs.length===1){S.slotMap[cs[0].i]=cs[0].x<W/2?0:1;}return;}
  if(cs.length===1){var c=cs[0],sl;
    if(s0.act&&!s1.act)sl=0;else if(s1.act&&!s0.act)sl=1;
    else sl=idCost(s0,c)<=idCost(s1,c)?0:1;S.slotMap[c.i]=sl;return;}
  if(cs.length>=2){var a=cs[0],b=cs[1];
    var keep=idCost(s0,a)+idCost(s1,b),swap=idCost(s1,a)+idCost(s0,b);
    // people close together (crossing): position says nothing, so go by body size alone when the two sizes differ clearly
    if(s0.sw>0&&s1.sw>0&&Math.abs(s0.sw-s1.sw)>.15*Math.max(s0.sw,s1.sw)&&a.sw>0&&b.sw>0&&Math.abs(a.x-b.x)<2.2*Math.max(a.sw,b.sw)){keep=Math.abs(a.sw-s0.sw)+Math.abs(b.sw-s1.sw);swap=Math.abs(a.sw-s1.sw)+Math.abs(b.sw-s0.sw);}
    if(keep<=swap){S.slotMap[a.i]=0;S.slotMap[b.i]=1;}else{S.slotMap[a.i]=1;S.slotMap[b.i]=0;}
    for(var k=2;k<cs.length;k++)S.slotMap[cs[k].i]=-1;}
}
function mapLanes(candidates){
  var zones=standZ().z,used=new Set();
  candidates.forEach(function(c){
    var si=zones.findIndex(function(z){return c.x>=z[0]&&c.x<=z[1];});
    S.slotMap[c.i]=si<0||used.has(si)?-1:si;
    if(S.slotMap[c.i]>=0)used.add(si);
  });
}
function mapThree(B,candidates){
  if(!B.lock){
    mapLanes(candidates);
    if(B.ph!=="stand"&&S.slotMap.filter(function(i){return i>=0;}).length===3)B.lock=true;
    return;
  }
  var people=candidates.slice(0,3),zones=standZ().z,best=Infinity,chosen=[];
  function match(i,assignment,used,cost){
    if(i===people.length){if(cost<best){best=cost;chosen=assignment.slice();}return;}
    B.sl.forEach(function(slot,si){
      if(used.has(si))return;
      var ref=slot.act?slot:{x:(zones[si][0]+zones[si][1])/2,sw:0};
      used.add(si);assignment.push(si);match(i+1,assignment,used,cost+idCost(ref,people[i]));
      assignment.pop();used.delete(si);
    });
  }
  match(0,[],new Set(),0);
  candidates.forEach(function(c,i){S.slotMap[c.i]=chosen[i]??-1;});
}
// held poses. Fireball: hands together, chest-to-hip height. Shield: hands/forearms close together at face height.
// Lightning: both wrists clearly above the head. Wind: arms out wide at shoulder height.
var SOLO_COOLDOWN={fire:"cd",light:"cdL",wind:"cdW",ice:"cdI",meteor:"cdM",quake:"cdQ",leaf:"cdH"};
var SOLO_CASTS={fire:castFire,light:castLight,wind:castWind,ice:castIce,meteor:castMeteor,quake:castQuake,leaf:castLeaf};
function soloSpellAvailable(B,k){
  if(!B||!B.solo)return false;
  if(B.ph==="tut")return k===SOLO_KEYS[B.step]&&!B.stepOk&&!B.tut.done[0][k];
  if(B.ph!=="wave"&&B.ph!=="boss")return false;
  if(B.sl[0].lc===k||SOLO_COOLDOWN[k]&&B.sl[0][SOLO_COOLDOWN[k]]>0)return false;
  return k==="shield"||k==="leaf"||!(B.soloGuard>0);
}
function soloHit(enemy){
  var B=S.bt;
  if(S.mode!=="play"||!B||!B.solo||(B.ph!=="wave"&&B.ph!=="boss")||B.soloGuard>0||
    !enemy||enemy.hp<=0||B.t<(B.nextSoloHit||0))return false;
  B.nextSoloHit=B.t+.35;
  ring(enemy.x,enemy.y,"255,213,99",enemy.r*2.7,.35,7);
  S.calls.push({txt:"擊中！ · Hit!",x:enemy.x,y:enemy.y-enemy.r*1.5,t:1.2,c:"#ffe5a3",big:1});
  hitEnemy(enemy,0,"punch",1);
  return true;
}
function trackPunch(B,slot,p,dt,onPunch){
  if(B.ph!=="wave"&&B.ph!=="boss"){slot.jabs=null;return;}
  var jabs=slot.jabs||(slot.jabs=[0,0]);
  for(var i=0;i<2;i++){
    var wrist=p[15+i],shoulder=p[11+i];
    if(!wrist||wrist.v<.45||!Number.isFinite(wrist.z)||!Number.isFinite(shoulder.z)||
      wrist.y<shoulder.y-slot.tor*.2||wrist.y>shoulder.y+slot.tor*.78){jabs[i]=0;continue;}
    var reach=(shoulder.z-wrist.z)/slot.sw;
    if(reach<.23){jabs[i]=.55;continue;}
    jabs[i]=Math.max(0,jabs[i]-dt);
    if(reach>=.62&&jabs[i]>0){jabs[i]=0;onPunch();}
  }
}
function castSolo(k){
  var B=S.bt;
  if(!soloSpellAvailable(B,k))return;
  var slot=B.sl[0];
  if(k==="shield"){
    if(slot.ko)return;
    activateShield(B,slot);slot.lc="shield";
    if(B.ph==="tut")B.tut.done[0].shield=1;
    return;
  }
  if(SOLO_CASTS[k]&&(k==="leaf"||B.en.some(function(e){return e.hp>0;})))SOLO_CASTS[k](0,false);
}
var SHIELD_DURATION=1.5,SHIELD_POSE_HOLD=.2;
function activateShield(B,slot){
  if(slot.ko)return;
  if(!slot.shield)spSnd("shield");
  slot.shieldUntil=B.t+SHIELD_DURATION;
  slot.shield=true;
}
function trackShieldPose(B,slot,held,dt){
  slot.sh=held&&!slot.ko?slot.sh+dt:0;
  if(slot.sh>=SHIELD_POSE_HOLD)activateShield(B,slot);
}
function trackSoloSpell(B,slot,pose,dt){
  slot.soloHold=pose&&slot.soloPrevious===pose?(slot.soloHold||0)+dt:0;
  slot.soloPrevious=pose;
  slot.sh=pose==="shield"&&soloSpellAvailable(B,"shield")?slot.sh+dt:0;
  if(slot.sh>=SHIELD_POSE_HOLD)castSolo("shield");
  if(pose&&pose!=="shield"&&pose!=="leaf"&&slot.soloHold>=.28)castSolo(pose);
}
function sideArmPose(left,right,ls,rs,center,sw,torso){
  var leftOut=(left.x-center)*(ls.x-center)>0&&Math.abs(left.x-center)>1.12*sw;
  var rightOut=(right.x-center)*(rs.x-center)>0&&Math.abs(right.x-center)>1.12*sw;
  var leftY=(left.y-ls.y)/torso,rightY=(right.y-rs.y)/torso;
  var leftHigh=leftOut&&Math.abs(leftY)<.48,rightHigh=rightOut&&Math.abs(rightY)<.48;
  var leftDown=leftY>.52&&Math.abs(left.x-center)<1.08*sw;
  var rightDown=rightY>.52&&Math.abs(right.x-center)<1.08*sw;
  if((leftHigh&&rightDown)||(rightHigh&&leftDown))return "ice";
  if(leftHigh&&rightHigh&&Math.abs(leftY-rightY)<.42)return "wind";
  return "";
}
var HEAL_HOLD=.8,HEAL_GRACE=.22;
function healPose(p,center,shY,hipY,sw,torso){
  function atHip(w,shoulder){
    var hand=p[w],side=p[shoulder].x<center?-1:1;
    var elbow=p[w-2];
    if(!hand||hand.v<=.3)return false;
    // An upward forearm is never a hand resting on a hip.
    if(elbow&&elbow.v>.3&&elbow.y>hand.y+torso*.12)return false;
    var x=(hand.x-center)*side,y=hand.y;
    return x>=sw*.2&&x<=sw*1.25&&y>shY+torso*.45&&Math.abs(y-hipY)<torso*.58;
  }
  function elbowOut(e,w,shoulder){
    var elbow=p[e],side=p[shoulder].x<center?-1:1;
    return elbow&&elbow.v>.3&&(elbow.x-p[w].x)*side>sw*.18;
  }
  return atHip(15,11)&&atHip(16,12)&&(elbowOut(13,15,11)||elbowOut(14,16,12));
}
function trackHeal(B,slot,si,pose,dt){
  if(pose!=="leaf"){
    slot.healGap=(slot.healGap||0)+dt;
    if(slot.healGap>=HEAL_GRACE||(pose&&pose!=="leaf")){slot.hh=0;slot.healLatched=false;slot.healHint=false;}
    return;
  }
  slot.healGap=0;
  if(slot.ko||slot.sup>0||slot.healLatched||(B.solo&&!soloSpellAvailable(B,"leaf"))){slot.hh=0;return;}
  if(slot.cdH>0){
    if(!slot.healHint){slot.healHint=true;say("治療冷卻 · Heal ready in "+Math.ceil(slot.cdH)+"s");}
    slot.hh=0;return;
  }
  slot.healHint=false;
  slot.hh=Math.min(HEAL_HOLD,slot.hh+dt);
  if(slot.hh>=HEAL_HOLD){slot.healLatched=true;castLeaf(si);}
}
var REVIVE_HOLD=2.5, REVIVE_GAP=.22;
function revivePose(left,right,leftElbow,rightElbow,faceX,faceY,shoulderY,shoulders,torso){
  if(!left||!right)return false;
  var minX=shoulders*.22,maxX=shoulders*1.12;
  var high=faceY-torso*.43,low=faceY+torso*.42;
  var bent=leftElbow&&rightElbow&&leftElbow.v>.3&&rightElbow.v>.3&&
    leftElbow.y-left.y>torso*.24&&rightElbow.y-right.y>torso*.24;
  if(bent){
    minX=shoulders*.07;maxX=shoulders*1.42;
    low=Math.max(low,shoulderY+torso*.12);
    high=Math.min(high,faceY-torso*.65);
  }
  var outerLeft=left.x<right.x?left:right;
  var outerRight=outerLeft===left?right:left;
  return outerLeft.x>=faceX-maxX&&outerLeft.x<=faceX-minX&&
    outerRight.x>=faceX+minX&&outerRight.x<=faceX+maxX&&
    [outerLeft,outerRight].every(function(w){return w.y>=high&&w.y<=low;});
}
function spells(pi,p,dt){
  var si=S.slotMap[pi];if(si==null||si<0||!S.bt)return;
  var s=S.bt.sl[si],ok=function(i){return p[i]&&p[i].v>.5;},okw=function(i){return p[i]&&p[i].v>.3;};
  if(!ok(11)||!ok(12))return;
  T.bt.tracked[si]++;
  s.act=true;s.last=performance.now();
  var sw=Math.max(20,dist(p[11],p[12])),shY=(p[11].y+p[12].y)/2,hipY=(ok(23)&&ok(24))?(p[23].y+p[24].y)/2:shY+sw*1.3,torso=Math.max(20,hipY-shY);
  var noseY=okw(0)?p[0].y:shY-torso*.4,pose="";
  s.x=(p[11].x+p[12].x)/2;s.y=shY+torso*.3;s.sw=sw;s.tor=torso;s.wl=okw(15)?p[15]:null;s.wr=okw(16)?p[16]:null;s.ny=noseY;s.headX=okw(0)?p[0].x:s.x;
  if(S.bt.ph==="bossintro"||S.bt.ph==="warmup")return;
  var pk=S.bt.sl.findIndex(function(o,oi){return oi!==si&&o.ko;});
  if(pk!==s.reviveTarget){s.rh=0;s.reviveGap=0;s.reviveTarget=pk;}
  // Shield crosses the arms. Revive keeps each wrist on its own side of the body.
  var crossed=!!(s.wl&&s.wr&&(s.wr.x-s.wl.x)*(p[12].x-p[11].x)<0);
  var rescue=pk>=0&&!s.ko&&!crossed&&revivePose(s.wl,s.wr,p[13],p[14],s.headX,noseY,shY,sw,torso);
  var continuingRescue=pk>=0&&!crossed&&s.rh>0&&s.reviveGap<REVIVE_GAP;
  // Lightning: each arm up (wrist clearly above the nose, or, if the wrist is out of frame, the elbow above the nose) and roughly above its own shoulder
  var up=function(w,e,sh){if(okw(w)&&p[w].y<noseY-.25*torso&&Math.abs(p[w].x-p[sh].x)<1.1*sw)return true;
    if(!okw(w)&&okw(e)&&p[e].y<noseY-.1*torso&&Math.abs(p[e].x-p[sh].x)<1.1*sw)return true;return false;};
  var lp=!rescue&&up(15,13,11)&&up(16,14,12);
  if(lp){pose="light";if(!(okw(15)&&okw(16))){s.hx=s.x;s.hy=noseY-.6*torso;}}
  if(okw(15)&&okw(16)){var wy=(p[15].y+p[16].y)/2,wd=dist(p[15],p[16]);s.hx=(p[15].x+p[16].x)/2;s.hy=wy;
    var arms=sideArmPose(p[15],p[16],p[11],p[12],s.x,sw,torso),
        sp=!continuingRescue&&!lp&&wd<1.18*sw&&wy>noseY-.48*torso&&wy<shY+.32*torso&&Math.abs(s.hx-s.x)<.6*sw&&Math.abs(p[15].y-p[16].y)<.75*torso,
        fp=wd<.8*sw&&wy>shY+.3*torso&&wy<shY+2*torso;
    if(!lp&&!rescue)pose=!continuingRescue&&healPose(p,s.x,shY,hipY,sw,torso)?"leaf":arms||(sp?"shield":fp?"fire":"");
  }
  if(rescue)pose="rescue";
  // Remaining poses: Meteor = one arm straight up, other down. Quake = both arms out low (a wide upside-down V). Heal = hands on hips with elbows out.
  if(!pose){var wl=okw(15)?p[15]:null,wr=okw(16)?p[16]:null,cxm=s.x,
    dnL=function(w){return !w||(w.y>shY+.65*torso&&Math.abs(w.x-cxm)<1.0*sw);},
    upw=function(w,sh){return !!w&&w.y<noseY-.25*torso&&Math.abs(w.x-p[sh].x)<1.1*sw;};
    if((upw(wl,11)&&dnL(wr))||(upw(wr,12)&&dnL(wl)))pose="meteor";
    else if(wl&&wr&&Math.abs(wl.x-wr.x)>1.9*sw&&wl.y>shY+.5*torso&&wl.y<shY+1.7*torso&&wr.y>shY+.5*torso&&wr.y<shY+1.7*torso&&Math.abs(wl.x-cxm)>.8*sw&&Math.abs(wr.x-cxm)>.8*sw)pose="quake";
  }
  if(S.bt.solo&&S.bt.ph!=="tut"&&!pose&&[s.wl,s.wr].some(function(w){return w&&w.y<shY-torso*.18;}))pose="light";
  s.pose=pose;if(T.bt.nf[pose]!==undefined)T.bt.nf[pose][si]++;
  if(pose==="fire")T.bt.fireF[si]++;else if(pose==="shield")T.bt.shF[si]++;else if(pose==="light")T.bt.lightF[si]++;else if(pose==="wind")T.bt.windF[si]++;else if(pose==="summon")T.bt.sumF[si]++;
  trackHeal(S.bt,s,si,pose,dt);
  if(S.bt.solo){trackPunch(S.bt,s,p,dt,function(){if(!heroPunch(S.bt,si))soloHit(nearestEnemy(s.x,s.y));});trackSoloSpell(S.bt,s,pose,dt);return;}
  var live=!s.ko;
  if(live&&heroReady(S.bt,si))trackPunch(S.bt,s,p,dt,function(){heroPunch(S.bt,si);});
  else s.jabs=null;
  // hold = charge: release the pose to cast, or hold 1.5 s for a charged cast (+25%). The same spell can't be cast twice in a row.
  if(s.sup>0){s.fh=s.lh=s.wh=s.ih=s.mp=s.qh=s.hh=0;}else [["fire","fh","cd",.4,castFire],["light","lh","cdL",.5,castLight],["wind","wh","cdW",.5,castWind],["ice","ih","cdI",.5,castIce],["meteor","mp","cdM",.5,castMeteor],["quake","qh","cdQ",.5,castQuake]].forEach(function(h){var k=h[0],f=h[1],c=h[2],th=h[3],fn=h[4];
    if(pose===k&&live){s[f]=Math.min(1.5,s[f]+dt);
      if(s[f]>=th&&!okc(s,k)&&!s.hintd){s.hintd=1;S.calls.push({txt:"🔁 Switch spell!",x:s.x,y:s.y-s.tor*1.1,t:1,c:"#ffd43b"});}
      if(s[f]>=1.5&&s[c]<=0&&okc(s,k))fn(si,true);}
    else{var switchedSides=(k==="wind"&&pose==="ice")||(k==="ice"&&pose==="wind");
      if(!switchedSides&&s.pp===k&&live&&s[f]>=th&&s[c]<=0&&okc(s,k))fn(si,false);s[f]=0;}});
  if(rescue){
    s.reviveGap=0;s.rh+=dt;T.bt.revFrames=(T.bt.revFrames||0)+1;
    if(s.rh>=REVIVE_HOLD){s.rh=0;T.bt.revPose=(T.bt.revPose||0)+1;revive(pk,1,si);}
  }else{
    s.reviveGap=(s.reviveGap||0)+dt;
    if(s.reviveGap>=REVIVE_GAP)s.rh=0;
  }
  if(pose!==s.pp)s.hintd=0;
  s.pp=pose;
  trackShieldPose(S.bt,s,pose==="shield",dt);
}
