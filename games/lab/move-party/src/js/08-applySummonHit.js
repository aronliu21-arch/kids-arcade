function applySummonHit(B,a,target){
  var animal=ANN[a.k],label="",extra=0;
  if(animal==="bear"||animal==="panda"){
    var slot=B.sl[a.si];activateShield(B,slot);label="守護 · Guard";
  }else if(animal==="eagle"||animal==="owl"){
    target.stun=Math.max(target.stun||0,1);
    if(target.boss&&B.blast){B.blast=null;B.bossT=Math.max(3,B.bossT);target.st="idle";}
    else if(target.charge)target.charge.left=Math.max(1.25,target.charge.left);
    label="打斷 · Interrupt";
  }else if(animal==="dragon"||animal==="dolphin"){
    B.en.slice().forEach(function(other){
      if(other!==target&&other.hp>0&&!other.boss)hitEnemy(other,a.si,"summon",1);
    });
    label="範圍攻擊 · Splash";
  }else if(animal==="fox"||animal==="wolf"){
    target.charge=null;if(!target.boss&&target.type!=="bonus")target.y=Math.max(H*.2,target.y-H*.12);
    label="擊退 · Knockback";
  }else{
    extra=1;label="重擊 · Heavy hit";
  }
  if(label)spellCombo(target,label,"255,213,99","#ffe59d");
  if(target.hp>0)hitEnemy(target,a.si,"summon",SUMMON_DMG+extra);
}
var SUMMON_DMG=2; // each summoned animal hits for 2x a normal spell
function summonBusy(B){return B.ani.some(function(a){return !a.hit||a.out>a.attackFor-.55;});}
function castSummon(si,ox,oy){var B=S.bt;if(!B||B.ph==="over")return;var s=B.sl[si];if(s.ko||s.cdS>0||summonBusy(B)||!okc(s,"summon"))return;
  // ONE animal at a time: it runs to an enemy, attacks (2x damage) and makes its sound
  s.cdS=10;s.mh=0;s.lc="summon";T.bt.castsS[si]++;if(B.ph==="tut")B.tut.done[si].summon=1;
  var animal=pickAnimal(B),sx=ox!=null?ox:(s.x||W/2),sy=oy!=null?oy:(s.y||H*.7);
  spellEffect("seal",sx,sy+Math.min(W,H)*.10,.72);
  B.ani.push({k:animal,x:sx,y:sy,tg:null,si:si,d:0,t:0,hit:false,out:0,fx:1});
  animalSnd(ANN[animal],1);spSnd("summon");tint("255,214,102",.2);ring(sx,sy,"255,214,102",150,.5,12);fxp(sx,sy,"#ffe066",30,600,8,.6,0);
  if(ox==null)S.calls.push({txt:"🐯 SUMMON!",x:sx,y:sy-70,t:1,c:"#ffd43b"});}
function castWind(si,ch){var B=S.bt;if(!B||B.ph==="over")return;var s=B.sl[si];if(s.ko||s.cdW>0||!okc(s,"wind"))return;
  s.cdW=B.solo?1.4:4;s.wh=0;s.lc="wind";B.wc++;if(ch)chg(si,s.x||W/2,s.y||H*.7);T.bt.castsW[si]++;if(B.ph==="tut")B.tut.done[si].wind=1;
  B.en.slice().forEach(function(e,j){B.tor.push({x:s.x||W/2,y:s.y||H*.7,x0:s.x||W/2,y0:s.y||H*.7,tg:e,si:si,m:ch?1.25:1,t:-j*.07,T:.55});});
  B.orbs.forEach(function(o){burst(o.x,o.y,"#74c0fc",10);});B.orbs=[];
  if(B.blast){B.blast=null;B.bossT=3;say("🌪️ Blown away!");}else if(B.boss)B.bossT+=1.5;
  B.winds.push({t:.7,x:s.x||W/2,y:s.y||H*.6});spSnd("wind");tint("116,192,252",.22);fxp(s.x||W/2,s.y||H*.6,"#b2f2bb",36,900,7,.9,-30);fxp(s.x||W/2,s.y||H*.6,"#e7f5ff",26,1000,5,.8,0);
  S.calls.push({txt:"🌪️ WIND!",x:s.x||W/2,y:(s.y||H*.7)-70,t:1,c:"#74c0fc"});}
function castIce(si,ch){var B=S.bt;if(!B||B.ph==="over")return;var s=B.sl[si];if(s.ko||s.cdI>0||!okc(s,"ice"))return;
  var tg=B.en.filter(function(e){return e.hp>0;});if(!tg.length)return;
  s.cdI=B.solo?1.8:7;s.ih=0;s.lc="ice";T.bt.nc.ice[si]++;if(B.ph==="tut")B.tut.done[si].ice=1;var sx=s.hx||s.x||W/2,sy=s.hy||s.y||H*.7;if(ch)chg(si,sx,sy);
  if(B.blast){B.blast=null;B.bossT=3;if(B.boss)B.boss.st="idle";say("❄️ Frozen solid!");}
  tg.forEach(function(e){e.frozen=ch?4:3;ring(e.x,e.y,"150,220,255",e.r*3,.5,10);fxp(e.x,e.y,"#d0ebff",16,400,7,.7,0);});
  var nr=nearestEnemy(sx,sy);if(nr)hitEnemy(nr,si,"ice",ch?1.25:1);
  spSnd("ice");tint("150,220,255",.3);S.calls.push({txt:"❄️ FREEZE!",x:sx,y:sy-60,t:1,c:"#a5d8ff"});}
function castMeteor(si,ch){var B=S.bt;if(!B||B.ph==="over")return;var s=B.sl[si];if(s.ko||s.cdM>0||!okc(s,"meteor"))return;
  var tg=B.en.filter(function(e){return e.hp>0;});if(!tg.length)return;
  s.cdM=B.solo?2.3:9;s.mp=0;s.lc="meteor";T.bt.nc.meteor[si]++;if(B.ph==="tut")B.tut.done[si].meteor=1;if(ch)chg(si,s.x||W/2,s.y||H*.7);
  var t=(B.boss&&B.boss.hp>0)?B.boss:tg.slice().sort(function(a,b){return b.hp-a.hp;})[0],sx=t.x+(t.x>W*.6?-1:1)*W*.25;
  B.met.push({tg:t,si:si,m:ch?1.25:1,t:0,T:.75,tx:t.x,ty:t.y,x0:sx,y0:-80,x:sx,y:-80});
  spSnd("meteor");tint("255,120,40",.2);S.calls.push({txt:"☄️ METEOR!",x:s.x||W/2,y:(s.y||H*.7)-70,t:1,c:"#ff922b"});}
function castQuake(si,ch){var B=S.bt;if(!B||B.ph==="over")return;var s=B.sl[si];if(s.ko||s.cdQ>0||!okc(s,"quake"))return;
  var tg=B.en.filter(function(e){return e.hp>0;});if(!tg.length)return;
  s.cdQ=B.solo?2.5:10;s.qh=0;s.lc="quake";T.bt.nc.quake[si]++;if(B.ph==="tut")B.tut.done[si].quake=1;if(ch)chg(si,s.x||W/2,s.y||H*.7);
  S.shake=.9;spSnd("quake");tint("160,110,60",.25);
  tg.forEach(function(e){if(e.boss){e.stun=2;B.bossT+=1.5;if(B.blast){B.blast=null;B.bossT=3;e.st="idle";}hitEnemy(e,si,"quake",2*(ch?1.25:1));}
    else{if(!hasEnemyBarrier(B,e)){e.stun=2;e.charge=null;e.y=Math.max(H*.2,e.y-H*.12);}hitEnemy(e,si,"quake",ch?1.25:1);}
    var floorY=Math.min(H*.92,e.y+e.r);
    spellEffect("quake",s.x||W/2,Math.min(H*.93,(s.y||H*.7)+(s.tor||72)*.65),.74,{tx:e.x,ty:floorY});
    fxp(e.x,floorY,"#c08457",14,350,8,.7,200);});
  S.calls.push({txt:"🌍 QUAKE!",x:s.x||W/2,y:(s.y||H*.7)-70,t:1,c:"#e8c39e"});}
function castLeaf(si){var B=S.bt;if(!B||B.ph==="over")return;var s=B.sl[si];if(s.ko||s.cdH>0)return;
  var who=s;if(s.hp>=PLAYER_MAX_HP)who=B.sl.filter(function(o){return o!==s&&!o.ko&&o.hp<PLAYER_MAX_HP;}).sort(function(a,b){return a.hp-b.hp;})[0]||s;
  s.hh=0;if(who.hp>=PLAYER_MAX_HP){T.bt.healFull[si]++;s.cdH=B.solo?1:3;S.calls.push({txt:"🌿 Hearts are full!",x:s.x||W/2,y:(s.y||H*.7)-60,t:.9,c:"#8ce99a"});return;}
  s.cdH=B.solo?4:12;s.lc="leaf";T.bt.nc.leaf[si]++;if(B.ph==="tut")B.tut.done[si].leaf=1;who.hp=Math.min(PLAYER_MAX_HP,who.hp+1);
  var hx=who.x||W/2,hy=who.y||H*.7;spellEffect("heal",hx,hy,.67,{slot:who});fxp(hx,hy,"#8ce99a",26,500,8,.8,-60);ring(hx,hy,"81,207,102",170,.6,14);tint("81,207,102",.2);spSnd("leaf");
  S.calls.push({txt:"🌿 +1 ❤️ P"+(B.sl.indexOf(who)+1),x:hx,y:hy-70,t:1.2,c:"#8ce99a"});}
var OPENING_GRACE=12, ENEMY_WINDUP=1.25;
var HIT_SOURCE={
  charge:"衝撞 · Charge", orb:"魔彈 · Magic orb", bomb:"爆炸 · Bomb",
  boss:"魔王攻擊 · Boss blast", ram:"晶角衝刺 · Horn rush", frost:"冰霜彈 · Frost shot", claw:"晶蟹夾擊 · Claw strike", prism:"稜晶彈 · Prism shot", test:"測試 · Test hit"
};
function hurt(si,x,y,source,damage){
  var B=S.bt,s=B&&B.sl[si],bossBlast=source==="boss";
  if(!s||s.ko||s.inv>0||(B.solo&&s.hp<=1)||B.t<(B.graceUntil||0))return;
  var reason=HIT_SOURCE[source]||HIT_SOURCE.test;
  if(s.shield){T.bt.blocks++;T.bt.blocksByPlayer[si]++;if(bossBlast)T.bt.bossBlastBlocks[si]++;S.calls.push({txt:"🛡️ 擋住了 · Blocked",x:s.x||x,y:(s.y||y)-35,t:1.5,c:"#8fffd9",big:1});burst(s.x||x,s.y||y,"#38d9a9",18);spSnd("block");ring(s.x||x,s.y||y,"56,217,169",160,.4,12);fxp(s.x||x,s.y||y,"#c3fae8",18,500,7,.5,0);tint("56,217,169",.2);s.inv=.4;return;}
  var hearts=Math.min(s.hp,damage||1);s.hp-=hearts;s.inv=1.3;
  if(s.hp===1){
    s.lowUntil=B.t+2.5;
  }T.bt.hits[si]++;if(bossBlast)T.bt.bossBlastHits[si]++;S.shake=.3;sfx("buzz");burst(s.x||x,s.y||y,"#ff6b6b",16);
    var impacts=T.bt.impacts||(T.bt.impacts=[]);
  impacts.push("P"+(si+1)+" "+(source||"test")+" "+Math.round(B.t)+"s");
  if(impacts.length>8)impacts.shift();
  S.calls.push({txt:"P"+(si+1)+" −"+hearts+"♥  "+reason,x:s.x||x,y:(s.y||y)-40,t:1.65,c:"#ffaaaa",big:1});
  if(s.hp<=0){s.ko=true;s.shield=false;s.shieldUntil=0;s.fh=s.lh=s.wh=0;say("💤 P"+(si+1)+" down! Partner: 🙆 hands beside ears 2.5 s or shoot ❤️");}}
function targetSlot(x){var B=S.bt,best=-1,bd=1e9;B.sl.forEach(function(s,si){if(s.ko||!isPres(s))return;var d=Math.abs(s.x-x);if(d<bd){bd=d;best=si;}});return best;}
function shootOrb(e,si,kind){
  var B=S.bt;
  if(si==null){
    var living=B.sl.map(function(s,i){return !s.ko&&isPres(s)?i:-1;}).filter(function(i){return i>=0;});
    if(!living.length)return;
    si=living[Math.random()*living.length|0];
  }
  if(B.sl[si].ko||!isPres(B.sl[si]))return;
  B.orbs.push({sx:e.x,sy:e.y,x:e.x,y:e.y,si:si,t:0,
    T:kind==="frost"?2.05:kind==="prism"?1.75:kind==="boss-orb"?1.9:e.boss?1.6:e.type==="bomber"?2.6:1.9,bomb:e.type==="bomber",kind:kind});
}
function hasEnemyBarrier(B,e){
  return e.barrierUntil>B.t&&(!e.barrierSource||e.barrierSource.hp>0);
}
function updateSeedBarrier(B,e,dt){
  e.hT-=dt;
  if(e.hT>0)return;
  e.hT=4.7;
  var candidates=B.en.filter(function(other){return other!==e&&!other.boss&&other.type!=="bonus"&&other.hp>0&&!(other.barrierUntil>B.t);});
  var ally=candidates.find(function(other){return other.type==="crab";})||candidates[0];
  if(!ally)ally=e;
  ally.barrierUntil=B.t+3;ally.barrierSource=e;
  e.link={ally:ally,until:ally.barrierUntil};
  ring(ally.x,ally.y,"105,255,204",ally.r*2.5,.5,9);
}
function startCounter(B,duration){
  var active=B.sl.map(function(s,i){return s.act&&!s.ko&&isPres(s)?i:-1;}).filter(function(i){return i>=0;});
  B.counterUntil=B.t+duration;
  B.heroUsed=false;
  B.hero=active.length?active[Math.floor(Math.random()*active.length)]:-1;
  say("反擊！ · Counterattack!");
  sfx("win");
  ring(B.boss.x,B.boss.y,"255,219,122",B.boss.r*2.7,.6,12);
}
function heroReady(B,si){
  var slot=B.sl[si];
  return B.ph==="boss"&&B.boss&&B.boss.hp>0&&!B.boss.ward&&B.counterUntil>B.t&&!B.heroUsed&&si===B.hero&&slot&&!slot.ko&&isPres(slot);
}
function heroPunch(B,si){
  if(!heroReady(B,si))return false;
  B.heroUsed=true;
  var e=B.boss;
  B.soloGuard=0;
  ring(e.x,e.y,"255,222,127",e.r*2.9,.55,10);
  S.calls.push({txt:"破甲！ · Armor broken!",x:e.x,y:e.y-e.r,t:1.3,c:"#ffdc7e",big:1});
  hitEnemy(e,si,"hero",4);
  return true;
}
var ENRAGED_BLAST_WINDUP=2.5, ENRAGED_RECOVERY=4.8, ENRAGED_ORB_DELAY=2.1;
var BOSS_REDUCED_MOTION=matchMedia("(prefers-reduced-motion: reduce)").matches;
function bossWindup(progress){
  var p=Math.max(0,Math.min(1,progress));
  var lift=1-Math.pow(1-Math.min(1,p/.52),3);
  var drop=Math.pow(Math.max(0,(p-.78)/(1-.78)),2);
  return {lift:lift,drop:drop,hover:lift*(1-drop)};
}
function bossImpact(x,y,power,kind){
  S.bossShake=Math.max(S.bossShake||0,BOSS_REDUCED_MOTION?.10:power);
  S.flash=Math.max(S.flash,BOSS_REDUCED_MOTION?.12:.31);
  var size=Math.min(W,H);
  ring(x,y,kind==="aurora"?"232,165,255":"178,227,255",size*(.28+power*.17),.46,12);
  try{
    var a=ctxA();
    if(a&&!S.muted){
      bmDrum(a,a.currentTime+.012,kind==="golem"?44:kind==="aurora"?56:51,.68,.34);
      if(kind==="aurora")bmKa(a,a.currentTime+.04,.24);
    }
  }catch(err){}
}
function updateLevelOneBoss(B,e,dt){
  if(B.blast){
    B.blast.t+=dt;
    if(B.blast.t<B.blast.T)return;
    var targets=B.sl.filter(function(s){return !s.ko&&s.act&&isPres(s);});
    var blocked=targets.length&&targets.every(function(s){return s.shield;});
    B.sl.forEach(function(s,si){if(!s.ko&&isPres(s))hurt(si,s.x,s.y,"boss");});
    B.blast=null;B.bossT=e.angry?ENRAGED_RECOVERY:4.6;B.aimT=ENRAGED_ORB_DELAY;
    bossImpact(e.x,H*.79,.7,"hornflame");e.st="atk";e.stT=.55;
    ring(e.x,e.y,"255,80,60",Math.max(W,H)*.7,.6,18);
    if(blocked)startCounter(B,3.5);
    return;
  }
  B.bossT-=dt;
  if(B.bossT<=0){
    B.blast={t:0,T:e.angry?ENRAGED_BLAST_WINDUP:1.7};
    e.st="wind";say("🛡️ SHIELD!");sfx("buzz");tabVoice("shieldb");
  }else if(e.angry&&B.aimT>0&&!(B.counterUntil>B.t)){
    B.aimT-=dt;
    if(B.aimT<=0&&B.bossT>2.15){
      shootOrb(e,null,"boss-orb");e.st="atk";e.stT=.4;
    }
  }
}
function dragonLaneGeometry(){
  var d=S.camOK?vdim():{ox:0,dw:W};
  return {x:d.ox,width:d.dw/3};
}
function dragonLane(x,grid){
  return Math.min(2,Math.max(0,Math.floor((x-grid.x)/grid.width)));
}
function crystalPartHit(B,e,damage){
  if(!(e.partHP>0)||damage<=0)return;
  e.partHP=Math.max(0,e.partHP-damage);
  if(e.partHP>0)return;
  B.blast=null;e.st="idle";e.stT=0;B.bossT=5;
  e.stun=Math.max(e.stun||0,1);
  if(e.crystalBoss===2)e.landedUntil=B.t+3.5;
  spellCombo(e,e.crystalBoss===1?"晶拳碎裂 · Fist broken":"晶翼碎裂 · Wing broken","157,216,255","#d1f3ff");
  startCounter(B,3.5);
}
function updateCrystalBoss(B,e,dt){
  if(!B.blast){
    B.bossT-=dt;
    if(B.bossT>0)return;
    var targets=B.sl.map(function(s,i){return !s.ko&&isPres(s)?i:-1;}).filter(function(i){return i>=0;});
    if(!targets.length)return;
    var turn=e.volley||0;e.volley=turn+1;
    if(e.crystalBoss===2){
      var grid=dragonLaneGeometry(),lanes=Array.from(new Set(targets.map(function(i){return dragonLane(B.sl[i].x,grid);}))).sort();
      var lane=lanes[turn%lanes.length];
      var follow=e.partHP>0&&e.hp<e.hpMax*.5&&lanes.length>1?lanes[(turn+1)%lanes.length]:null;
      B.blast={t:0,T:2.15,kind:"lane",lane:lane,follow:follow,clean:true};
    }else B.blast={t:0,T:e.partHP>0?1.8:2.4,kind:"slam",targets:[targets[turn%targets.length]]};
    e.st="wind";say(e.crystalBoss===1?"重拳砸地！ · SHIELD: Crystal Hammer!":"極光裂地！ · SHIELD: Aurora Rift!");
    ring(e.x,e.y,e.crystalBoss===1?"118,222,255":"229,146,255",e.r*3.6,.6,13);
    sfx("buzz");tabVoice("shieldb");return;
  }
  B.blast.t+=dt;
  if(B.blast.t<B.blast.T)return;
  var attack=B.blast;
  B.blast=null;B.bossT=e.partHP>0?3.5:5;e.st="atk";e.stT=.55;
  if(attack.kind==="lane"){
    var grid=dragonLaneGeometry(),blocked=0;
    B.sl.forEach(function(slot,si){
      if(slot.ko||!isPres(slot)||dragonLane(slot.x,grid)!==attack.lane)return;
      if(slot.shield&&slot.inv<=0)blocked++;
      if(!slot.shield)attack.clean=false;
      hurt(si,slot.x,slot.y,"boss",2);
    });
    var impactX=grid.x+grid.width*(attack.lane+.5);
    spellEffect("crystalStrike",impactX,H*.83,.75,{radius:grid.width*.42,dragon:true});
    fxp(impactX,H*.78,"#e5b0ff",30,630,10,.8,220);bossImpact(impactX,H*.83,.86,"aurora");
    if(attack.follow!=null){
      B.blast={t:0,T:1.85,kind:"lane",lane:attack.follow,follow:null,clean:attack.clean,blocked:blocked};
      e.st="wind";say("下一道裂地 · Second lane!");tabVoice("shieldb");
    }else if(attack.clean&&(blocked||attack.blocked))startCounter(B,3);
    return;
  }
  attack.targets.forEach(function(si){
    var slot=B.sl[si];
    if(slot.ko||!isPres(slot))return;
    ring(slot.x,slot.y,"118,222,255",Math.min(W,H)*.25,.55,14);
      fxp(slot.x,slot.y,"#b9f3ff",18,410,8,.56,160);
      var blocked=slot.shield;
      hurt(si,slot.x,slot.y,"boss",e.partHP>0?2:1);
    spellEffect("crystalStrike",slot.x,slot.y,.72,{radius:Math.min(W,H)*.19,dragon:false});bossImpact(slot.x,slot.y,.92,"golem");
    if(blocked)startCounter(B,3);
  });
}
