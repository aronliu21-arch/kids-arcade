var FORCE=null,TIPS={bat:"🦇 蝙蝠 Bat zigzags · 🌪️ Wind = CRIT",slime:"🟢 史萊姆 Slime splits · burn it with 🔥",ghost:"👻 幽靈 Ghost · fire passes through, use ⚡",knight:"🛡️ 騎士 Knight · 🌪️ Wind or ☄️ Meteor breaks the armor",bomber:"💣 炸彈客 Bomber · 🛡️ Shield or 🌪️ Wind stops bombs",healer:"💚 治療師 Healer · beat it first!"};
function pickType(){var B=S.bt,w=B.wave,n=B.toSpawn;if(FORCE)return FORCE;
  if(B.solo){var roster=SOLO_WAVES[w-1].roster;return roster[(n-1)%roster.length];}
  if(B.level===2)return (w===1?["ram","crab","moth"]:["wisp","ram","moth","seed","crab"])[n%(w===1?3:5)];
  if(w===1)return n%3===0?"slime":"imp";
  if(w===2)return ["imp","bat","knight","ghost","bomber","slime"][n%6];
  return ["bat","bomber","knight","ghost","healer","slime","imp"][n%7];}
function spawnMinion(){var B=S.bt,r=Math.max(26,Math.min(W,H)*.055),ty=pickType(),w=B.wave,n=B.toSpawn,
  e={boss:false,type:ty,x:W/2,y:H*.24,r:r*1.25,hp:w>=2?3:2,hpMax:0,shoot:(w>=3||(w===2&&n%2===0)),vx:(n%2?-1:1)*W*.06,vy:H*(w===1?.055:.05),flash:0,sT:(w>=3?1.6:2.4)+Math.random()*1.6,ph:Math.random()*6};
  if(ty==="bat"){e.r=r*1.05;e.hp=2;e.vx*=2;e.vy=H*.06;e.shoot=false;}
  else if(ty==="slime"){e.r=r*1.3;e.hp=2;e.vy=H*.042;e.shoot=false;}
  else if(ty==="ghost"){e.r=r*1.25;e.hp=2;e.vy=H*.04;e.shoot=false;}
  else if(ty==="knight"){e.r=r*1.45;e.hp=4;e.armor=1;e.vy=H*.032;e.shoot=false;}
  else if(ty==="bomber"){e.r=r*1.3;e.hp=3;e.vy=H*.04;e.shoot=true;e.sT=2.5+Math.random()*1.5;}
  else if(ty==="healer"){e.r=r*1.2;e.hp=2;e.vy=H*.04;e.shoot=false;e.hT=3;}
  if(B.level===2&&CRYSTAL_ENEMIES[ty]){
    e.crystal=CRYSTAL_ENEMIES[ty];e.hp=e.crystal.hp;e.vy*=e.crystal.speed;
    e.shoot=ty==="moth"||ty==="wisp";e.sT=ty==="wisp"?2.4:3.7;
    if(ty==="crab")e.vx*=.65;
    if(ty==="seed")e.hT=.65;
  }
  if(B.solo){var stage=SOLO_WAVES[w-1];e.hp=stage.hp;e.shoot=false;e.vx=0;e.vy=H*stage.speed;}
  e.hpMax=e.hp;
  if(ty!=="imp"&&!B.seen[ty]){B.seen[ty]=1;say(e.crystal?e.crystal.name+" · "+e.crystal.tip:TIPS[ty]);}
  B.en.push(e);}
var BOSS_ENTRY={reveal:.85,impact:1.65,title:1.85,bar:2.15,roar:2.95,end:3.55};
function bossBeat(value){return Math.max(0,Math.min(1,value));}
function bossPosition(boss){
  boss.r=Math.min(W,H)*.13;
  boss.x=W/2;
  boss.y=Math.max(H*.3,84+boss.r*1.55);
}
function startBossIntro(form){
  var B=S.bt;
  B.boss=null;B.blast=null;B.counterUntil=0;B.hero=-1;
  B.bossEntry={t:0,form:form||1,reduced:matchMedia("(prefers-reduced-motion: reduce)").matches,
    sprite:{boss:true,flash:0,ph:0,crystalBoss:B.level===2?form||1:0}};
  B.ph="bossintro";
  B.orbs=[];
  S.calls=[];
  B.sl.forEach(function(slot){slot.fh=slot.lh=slot.wh=slot.ih=slot.mp=slot.qh=slot.hh=0;slot.pose="";});
  S.flash=S.shake=S.bossShake=0;
  $("msg").style.opacity=0;
}
function bossEntrySound(kind){
  if(S.muted)return;
  try{
    var a=ctxA();if(!a)return;
    var now=a.currentTime+.015;
    if(kind==="roar"){
      bmGong(a,now);
      [78,117].forEach(function(freq){
        var voice=a.createOscillator(),gain=a.createGain();
        voice.type="triangle";
        voice.frequency.setValueAtTime(freq,now);
        voice.frequency.exponentialRampToValueAtTime(freq*.62,now+.44);
        gain.gain.setValueAtTime(.001,now);
        gain.gain.linearRampToValueAtTime(.15,now+.07);
        gain.gain.exponentialRampToValueAtTime(.001,now+.48);
        voice.connect(gain);gain.connect(bmOut(a));voice.start(now);voice.stop(now+.5);
      });
    }else bmDrum(a,now,kind==="impact"?48:34,kind==="impact"?.8:.48,.55);
  }catch(e){}
}
function updateBossIntro(dt){
  var B=S.bt,entry=B.bossEntry,prev=entry.t;
  entry.t+=dt;
  if(prev<.27&&entry.t>=.27)bossEntrySound("rumble");
  if(prev<BOSS_ENTRY.impact&&entry.t>=BOSS_ENTRY.impact)bossEntrySound("impact");
  if(prev<BOSS_ENTRY.roar&&entry.t>=BOSS_ENTRY.roar)bossEntrySound("roar");
  if(entry.t<BOSS_ENTRY.end)return;
  var form=entry.form,base=B.level===2?(form===2?60:44):BOSSHP;
  var hp=B.solo?24:Math.round(base*(B.sl.length===1?.72:B.sl.length===3?1.25:1));
  var boss={boss:true,hp:hp,hpMax:hp,flash:0,t:0,ph:0,crystalBoss:B.level===2?form:0,angry:form===2};
  if(boss.crystalBoss)boss.partMax=boss.partHP=boss.crystalBoss===1?7:9;
  bossPosition(boss);
  B.bossY=boss.y;
  B.boss=boss;
  B.en.push(boss);
  B.bossEntry=null;
  B.bossT=3;B.aimT=2.5;B.blast=null;
  B.ph="boss";
  S.scene=2;T.bt.reach="boss";
  $("tmp").textContent=B.level===2?"第二關 · "+form+"/2":"👹 BOSS";
  say("開戰！ Battle!");
  musBoss();
}
function spellCombo(e,label,rgb,color){
  ring(e.x,e.y,rgb,e.r*3.4,.6,9);
  fxp(e.x,e.y,color,22,540,8,.65,170);
  S.calls.push({txt:label,x:e.x,y:e.y-e.r*1.7,t:1.4,c:color,big:1});
}
function crystalWardHint(e){
  return e.crystalBoss===1?"破晶甲：地震或隕石 · Quake or Meteor":
    "破龍盾：冰→火 或 風→雷 · Ice → Fire or Wind → Lightning";
}
function crystalWardAllows(B,e,k){
  if(!e.ward)return true;
  var breaks=e.crystalBoss===1?k==="quake"||k==="meteor":
    (k==="fire"&&e.frozen>0)||(k==="light"&&e.gustUntil>B.t);
  if(breaks){e.ward=false;spellCombo(e,"護盾碎裂！ · Ward shattered","156,229,255","#d6fcff");return true;}
  if(e.crystalBoss===2){
    if(k==="wind")e.gustUntil=B.t+4.5;
    if(k==="ice")e.frozen=Math.max(e.frozen||0,4.5);
  }
  if(!(e.nextWardHint>B.t)){e.nextWardHint=B.t+1.25;say(crystalWardHint(e));}
  return false;
}
function hitEnemy(e,si,k,m){var B=S.bt,ty=e.type,sk=k,tc=(ty==="bat"&&k==="wind")||(ty==="ghost"&&k==="light");
  if(e.practice){e.flash=.25;return;}
  if(e.type==="bonus"){
    if(e.hp<=0)return;
    e.hp=0;B.en.splice(B.en.indexOf(e),1);
    burst(e.x,e.y,"#ffd97b",15);
    if(!B.en.some(function(target){return target.type==="bonus";})){
      B.challengeUntil=0;
      B.sl.forEach(function(slot){if(!slot.ko)slot.hp=Math.min(PLAYER_MAX_HP,slot.hp+1);});
      say("挑戰成功！ · Challenge cleared! +1 ♥");sfx("win");
    }
    return;
  }
  if(hasEnemyBarrier(B,e)){
    if(k==="light"){
      e.barrierUntil=0;ring(e.x,e.y,"148,255,223",e.r*2.4,.4,8);
      S.calls.push({txt:"護盾破裂 · Barrier broken",x:e.x,y:e.y-e.r,t:1.1,c:"#a5ffda"});
    }else{
      burst(e.x,e.y,"#82fbd0",10);
      S.calls.push({txt:"吸收 · Absorbed",x:e.x,y:e.y-e.r,t:1,c:"#a5ffda"});
      return;
    }
  }
  if(B.solo&&e.boss&&B.soloGuard>0)return;
  if(e.crystalBoss&&!crystalWardAllows(B,e,k))return;
  if(ty==="ghost"&&(k==="fire"||k==="quake")){e.flash=.1;S.calls.push({txt:"👻 passes through!",x:e.x,y:e.y-e.r,t:.8,c:"#e7f5ff"});return;}
  if(ty==="knight"&&e.armor>0){if(k==="wind"||k==="meteor"||k==="summon"){e.armor=0;S.calls.push({txt:"🛡️ ARMOR BROKEN!",x:e.x,y:e.y-e.r*1.3,t:1.1,c:"#ffd43b",big:1});spSnd("crit");S.shake=Math.max(S.shake,.35);fxp(e.x,e.y,"#ffd43b",20,550,8,.6,0);goalProg("armor",k);}else{e.flash=.1;S.calls.push({txt:"🛡️ CLANK!",x:e.x,y:e.y-e.r,t:.8,c:"#ced4da"});spSnd("clank");return;}}
  var crit=!B.solo&&((k&&k===B.weak&&B.ph!=="tut")||tc);var baseDmg=(crit?2:1)*(m||1);if(e.frozen>0&&k!=="ice"){e.frozen=0;baseDmg+=1;
    if(k==="fire")spellCombo(e,"冰火碎擊 · Frostfire","255,161,111","#d2fdff");S.calls.push({txt:"💎 SHATTER +1",x:e.x,y:e.y-e.r*1.3,t:.95,c:"#a5d8ff",big:1});fxp(e.x,e.y,"#d0ebff",22,600,9,.7,0);}
  if(e.boss&&B.counterUntil>B.t&&k!=="hero")baseDmg*=1.25;
  if(e.type!=="bonus"&&k==="wind")e.gustUntil=B.t+2;
  if(e.type!=="bonus"&&k==="light"&&e.gustUntil>B.t){
    e.gustUntil=0;baseDmg+=1;e.stun=Math.max(e.stun||0,.65);
    spellCombo(e,"風雷合擊 · Storm combo","117,223,255","#bbfbff");
  }
  if(e.crystalBoss&&!e.wardShown){
    var wardAt=Math.ceil(e.hpMax*(e.crystalBoss===1?.62:.56));
    if(e.hp-baseDmg<=wardAt){
      baseDmg=Math.max(0,e.hp-wardAt);e.wardShown=true;e.ward=true;say(crystalWardHint(e));
    }
  }
  e.hp-=baseDmg;e.flash=.22;var mult=bumpCombo(k,e.x,e.y);teamSyn(k,e.x,e.y,si);goalProg("spells",k);
  if(crit){if(k==="fire")spellEffect("dragon",e.x,e.y,.58,{radius:e.r});spSnd("crit");T.bt.crits++;S.calls.push({txt:"💥 CRIT x2!",x:e.x,y:e.y-e.r*1.1,t:1,c:"#ff6b6b",big:1});S.shake=Math.max(S.shake,.45);S.flash=Math.max(S.flash,.55);}
  else{S.shake=Math.max(S.shake,e.boss?.4:.18);}
  sfx("pop");burst(e.x,e.y,crit?"#ff6b6b":"#ff922b",e.boss?18:14+Math.min(10,B.combo||0));
  S.calls.push({damage:true,txt:(crit?"★ ":"")+"−"+Number(baseDmg.toFixed(2)),x:e.x,y:e.y-e.r*.55,t:1.35,c:crit?"#ffb0a0":"#fff3bf",big:1});
  if(e.hp>0){if(e.crystalBoss)crystalPartHit(B,e,baseDmg);S.score+=Math.round(2*mult);$("sc").textContent=S.score;return;}
  // KILL
  var idx=B.en.indexOf(e);if(idx>=0)B.en.splice(idx,1);
  if(e.crystalBoss===1){startBossIntro(2);return;}
  B.killFlash=.55;S.flash=Math.max(S.flash,.7);S.shake=Math.max(S.shake,e.boss?1:.55);
  ring(e.x,e.y,"255,212,59",e.boss?320:180,.55,18);fxp(e.x,e.y,"#ffd43b",e.boss?50:28,900,12,.75,0);fxp(e.x,e.y,"#fff",e.boss?30:16,700,8,.5,0);
  if(B.solo)B.sl[0].hp=Math.min(PLAYER_MAX_HP,B.sl[0].hp+1);
  if(e.boss){
    if(B.level===1&&!B.solo){
      levelTwoUnlocked=true;
      try{localStorage.setItem("mp.level2","1");}catch(err){}
      refreshLevelChoice();
    }
    S.score+=Math.round(100*mult);B.ph="over";B.res="win";B.pt=3.2;T.bt.res="win";B.orbs=[];B.blast=null;burst(e.x,e.y,"#ffd43b",80);S.flash=1;S.shake=1.2;sfx("win");say("🥷 YOU WIN!");tabVoice("win");S.calls.push({txt:"👑 BOSS DEFEATED!",x:W/2,y:H*.35,t:2,c:"#ffd43b",big:1});}
  else{if(e.type==="slime"&&!e.small&&sk!=="fire"){[-1,1].forEach(function(d){B.en.push({boss:false,type:"slime",small:1,x:e.x+d*e.r*.6,y:e.y,r:e.r*.65,hp:1,hpMax:1,shoot:false,vx:d*W*.07,vy:e.vy*1.25,flash:0,sT:9,ph:Math.random()*6});});S.calls.push({txt:"🟢 SPLIT!",x:e.x,y:e.y-e.r,t:.8,c:"#8ce99a"});}
    var pts=Math.round(10*mult);S.score+=pts;T.bt.kills++;B.ks=(B.ks||0)+1;if(B.ks%6===0)spawnHeart();goalProg("kill");
    S.calls.push({txt:"+"+pts+(mult>1?" ★":""),x:e.x,y:e.y,t:1,c:"#ffd43b",big:mult>1?1:0});}
  $("sc").textContent=S.score;}
function updateBonusChallenge(B){
  if(B.challengeUntil&&B.t>=B.challengeUntil){
    B.challengeUntil=0;B.en=B.en.filter(function(e){return e.type!=="bonus";});
  }
  if(B.challengeOffered||B.wave!==1||B.toSpawn>0||B.en.length)return;
  B.challengeOffered=true;
  B.challengeUntil=B.t+15;
  for(var i=0;i<3;i++){
    B.en.push({type:"bonus",hp:1,hpMax:1,x:W*(.32+i*.18),y:H*.35,r:Math.min(W,H)*.043,ph:i*2.1,lane:i,flash:0});
  }
  say("擊中三顆星！ · Hit three stars!");
}
function updBT(dt){
  var B=S.bt,i,e;B.t+=dt;
  if(B.ph==="wave")T.bt.phaseSecs[B.wave-1]+=dt;
  else if(B.ph==="boss")T.bt.phaseSecs[3]+=dt;
  var panels=$("mv").children,leftPanel=panels[0].getBoundingClientRect(),rightPanel=panels[1].getBoundingClientRect();
  var arenaLeft=leftPanel.width?leftPanel.right+4:0,arenaRight=rightPanel.width?rightPanel.left-4:W;
  B.sl.forEach(function(s,si){
    var cooldownStep=s.slowUntil>B.t?dt*.45:dt;
    s.cd=Math.max(0,s.cd-cooldownStep);s.cdL=Math.max(0,s.cdL-cooldownStep);s.cdW=Math.max(0,s.cdW-cooldownStep);s.cdS=Math.max(0,s.cdS-dt);s.sup=Math.max(0,(s.sup||0)-dt);s.cdI=Math.max(0,s.cdI-dt);s.cdM=Math.max(0,s.cdM-dt);s.cdQ=Math.max(0,s.cdQ-dt);s.cdH=Math.max(0,s.cdH-dt);s.inv=Math.max(0,s.inv-dt);
    if(!S.camOK){s.act=true;s.x=W*(.5+(si-(B.sl.length-1)/2)*.40);s.y=H*.74;s.hx=s.x;s.hy=s.y+H*.05;s.sw=Math.max(40,Math.min(W,H)*.14);s.tor=s.sw*1.2;if(s.mouseSh){activateShield(B,s);s.sh+=dt;}else s.sh=0;}
    else if(!isPres(s)){s.fh=s.lh=s.wh=s.rh=0;s.sh=0;s.pose="";s.soloHold=0;s.soloPrevious="";trackHeal(B,s,si,"",dt);}
    s.shield=!s.ko&&B.t<(s.shieldUntil||0);
    if(s.shield)T.bt.shS[si]+=dt;
    if(S.mv)KEYS.forEach(function(k,ki){S.mv[ki][si].style.opacity=(s.pose===k||(k==="shield"&&s.shield))?1:.18;});});
  if(B.sl.length>1&&(B.ph==="wave"||B.ph==="boss"||B.ph==="tut"))teamSum(dt);
  if(B.ph==="wave"||B.ph==="boss"){if(B.sl.some(function(q){return q.ko;})){B.hT+=dt;if(B.hT>=12){B.hT=0;spawnHeart();}}else{B.hT=0;B.hearts=[];}
    B.hearts.forEach(function(h){h.life-=dt;if(h.y<H*.42)h.y+=H*.25*dt;});B.hearts=B.hearts.filter(function(h){return h.hp>0&&h.life>0;});}
  if(B.ph==="stand"||B.ph==="tut"||B.ph==="intro")chkFrame(dt);else if(B.fi)B.fi.on=false;
  if(B.ph==="stand")updStand(dt);
  else if(B.ph==="tut"){if(!B.solo)B.pt-=dt;var k0=lessonKeys(B)[B.step];
    B.sl.forEach(function(s,si){if(k0==="shield"&&s.sh>=1)B.tut.done[si].shield=1;});
    var need=B.solo?[B.sl[0]]:B.sl.filter(function(s){return s.act&&isPres(s);});
    if(!B.stepOk&&need.length&&need.every(function(s){return B.tut.done[B.sl.indexOf(s)][k0];})){B.stepOk=B.solo?2:1.3;sfx("win");}
    if(B.stepOk){B.stepOk-=dt;if(B.stepOk<=0)tutNext();}else if(B.pt<=0)tutNext();
    if(B.ph==="tut"){var h=tutHTML();if(h!==B.tutH){B.tutH=h;$("says").innerHTML=h;}}}
  else if(B.ph==="warmup"){updateWarmup(dt);}
  else if(B.ph==="intro"){B.pt-=dt;if(B.pt<=0){B.ph="wave";$("says").style.display="none";
    if(B.wave===1&&B.level===1&&!B.solo&&!S.camOK){
      B.graceUntil=B.t+OPENING_GRACE;
      say("先練習放法術 · Practice your spells!");
    }
    B.toSpawn=B.solo?SOLO_WAVES[B.wave-1].count:(B.level===2?[6,8]:[6,7,8])[B.wave-1]||8;B.spT=.8;}}
  else if(B.ph==="wave"){
    if(B.toSpawn>0&&B.en.length<(B.wave>=(B.level===2?2:3)?2:1)){B.spT-=dt;if(B.spT<=0){spawnMinion();B.toSpawn--;B.spT=1;}}
    updateBonusChallenge(B);
    if(B.toSpawn<=0&&!B.en.length){if(B.wave<(B.solo?SOLO_WAVES.length:B.level===2?2:3))startIntro(B.wave+1);else startBossIntro();}}
  else if(B.ph==="bossintro"){updateBossIntro(dt);}
  else if(B.ph==="over"){B.pt-=dt;if(B.pt<=0)endBattle();}
  if(!B.solo&&(B.ph==="wave"||B.ph==="boss")){
    B.weakT-=dt;
    if(B.weakT<=0){
      B.weakT=30;B.weak=nextSpellChoice(B.weakPool,B.weakDeck,B.weak);sfx("ding");
      S.calls.push({txt:"★ 雙倍傷害 · Critical: "+SPELLS[B.weak].nm,x:W/2,y:H*.4,t:1.6,c:"#ffd43b"});
    }
  }
  if(S.mv)KEYS.forEach(function(k){var r=document.querySelector('#mv .mr[data-k="'+k+'"]');r.style.outline=(!B.solo&&k===B.weak&&(B.ph==="wave"||B.ph==="boss"))?"3px solid #ffd43b":"none";});
  if(B.visuals)B.visuals=B.visuals.filter(function(v){return v.end>B.t;});
  B.cloud=Math.max(0,B.cloud-dt);B.santaCd=Math.max(0,B.santaCd-dt);
  if(B.comboT>0){B.comboT-=dt;if(B.comboT<=0){B.combo=0;B.lastSpell="";}}
  if(B.killFlash>0)B.killFlash=Math.max(0,B.killFlash-dt*2.2);
  B.tor.forEach(function(o){o.t+=dt;if(o.t<0)return;var g=o.tg;if(g&&g.hp>0){o.x=o.x0+(g.x-o.x0)*Math.min(1,o.t/o.T);o.y=o.y0+(g.y-o.y0)*Math.min(1,o.t/o.T);}
    if(o.t>=o.T){o.done=1;if(g&&g.hp>0){aart("wind",g.x,g.y,.6,60,g.boss?170:110,-50);if(!g.boss&&!hasEnemyBarrier(B,g)){g.y=Math.max(H*.2,g.y-H*.2);g.charge=null;}hitEnemy(g,o.si,"wind",o.m);burst(g.x,g.y,"#b2f2bb",12);}}});
  B.tor=B.tor.filter(function(o){return !o.done;});
  B.met.forEach(function(m){m.t+=dt;var g=m.tg;if(g&&g.hp>0){m.tx=g.x;m.ty=g.y;}var k=Math.min(1,m.t/m.T);m.x=m.x0+(m.tx-m.x0)*k;m.y=m.y0+(m.ty-m.y0)*k;
    if(m.t>=m.T){m.done=1;spellEffect("embers",m.tx,Math.min(H*.90,m.ty+(g?g.r:30)),.68);aart("fire",m.tx,m.ty,.6,90,230);ring(m.tx,m.ty,"255,140,40",260,.6,18);fxp(m.tx,m.ty,"#ffa94d",36,800,12,.7,300);fxp(m.tx,m.ty,"#fff3bf",16,600,8,.5,0);S.shake=Math.max(S.shake,.8);S.flash=Math.max(S.flash,.5);spSnd("fireHit");
      B.en.slice().forEach(function(e){if(e.hp<=0)return;if(e===g)hitEnemy(e,m.si,"meteor",3*m.m);else if(Math.hypot(e.x-m.tx,e.y-m.ty)<e.r+Math.min(W,H)*.18)hitEnemy(e,m.si,"meteor",1);});}});
  B.met=B.met.filter(function(m){return !m.done;});
  if(B.santa){var sa=B.santa;sa.t+=dt;var sk=sa.t/sa.T;sa.x=(W+140)+(-140-(W+140))*sk;sa.y=Math.max(110,H*.2)+Math.sin(sk*9)*14;if(Math.random()<.6)fxp(sa.x+60,sa.y+20,"#fff3bf",1,60,5,.8,0);
    if(!sa.dropped&&sa.t>=.9){sa.dropped=true;B.sl.forEach(function(q,qi){if(!q.act&&S.camOK)return;B.pot.push({x:sa.x,y:sa.y,sx:sa.x,sy:sa.y,tx:q.x||W*(qi?.7:.3),ty:q.y||H*.7,t:0,T:1,si:qi});});}
    if(sk>=1)B.santa=null;}
  B.pot.forEach(function(o){o.t+=dt;var k=Math.min(1,o.t/o.T),q=B.sl[o.si];o.tx=q.x||o.tx;o.ty=q.y||o.ty;o.x=o.sx+(o.tx-o.sx)*k;o.y=o.sy+(o.ty-o.sy)*k-Math.sin(k*Math.PI)*H*.08;
    if(k>=1){o.done=1;var hx=o.tx,hy=o.ty;if(q.ko)revive(o.si,PLAYER_MAX_HP,o.si);else q.hp=PLAYER_MAX_HP;fxp(hx,hy,"#8ce99a",26,500,8,.8,-60);ring(hx,hy,"81,207,102",190,.6,14);spSnd("leaf");S.calls.push({txt:"🧪 FULL HEARTS P"+(o.si+1),x:hx,y:hy-70,t:1.3,c:"#8ce99a"});}});
  B.pot=B.pot.filter(function(o){return !o.done;});
  B.ani.forEach(function(a){a.d-=dt;if(a.d>0)return;a.t+=dt;
    if(!a.hit){if(!a.tg||a.tg.hp<=0){var lv=B.en.filter(function(e){return e.hp>0;});a.tg=lv.length?lv[Math.random()*lv.length|0]:null;}
      if(a.tg){var dx=a.tg.x-a.x,dy=a.tg.y-a.y,d=Math.hypot(dx,dy)||1,sp=Math.max(W,H)*.95*dt;a.fx=dx<0?-1:1;
        if(d<a.tg.r*.7+sp){a.hit=true;var tg=a.tg,profile=AN_ATTACK[ANN[a.k]];a.out=a.attackFor=profile.seconds;a.hitX=tg.x;a.hitY=tg.y;animalSnd(ANN[a.k],.8);aart("fire",tg.x,tg.y,.4,40,100);ring(tg.x,tg.y,"255,214,102",120,.35,10);fxp(tg.x,tg.y,"#ffe066",18,500,7,.5,0);S.shake=Math.max(S.shake,.52);applySummonHit(B,a,tg);}
        else{a.x+=dx/d*sp;a.y+=dy/d*sp+Math.sin(a.t*18)*2;}}
      else{a.y-=H*.8*dt;a.out=Math.max(a.out,0);if(a.y<-60)a.out=-1;}}
    else{
      a.out-=dt;
      var attack=AN_ATTACK[ANN[a.k]];
      if(!a.secondCall&&a.out<=a.attackFor*(1-attack.soundAt)){
        a.secondCall=true;
        if(B.ph==="wave"||B.ph==="boss"||B.ph==="tut"){
          animalSnd(ANN[a.k],.9);
          ring(a.hitX,a.hitY,"255,214,102",Math.min(W,H)*.38,.46,13);
          fxp(a.hitX,a.hitY,attack.color,22,680,7,.55,-80);
          S.shake=Math.max(S.shake,.27);
        }
      }
    }});
  B.ani=B.ani.filter(function(a){return !(a.hit&&a.out<=0)&&a.out!==-1;});
  if(B.art){B.art.forEach(function(a){a.t-=dt;});B.art=B.art.filter(function(a){return a.t>0;});}
  B.bolts.forEach(function(b){b.t-=dt;});B.bolts=B.bolts.filter(function(b){return b.t>0;});
  B.winds.forEach(function(w){w.t-=dt;});B.winds=B.winds.filter(function(w){return w.t>0;});
  // fireballs
  for(i=B.fb.length-1;i>=0;i--){var f=B.fb[i];
    if(!f.tg||f.tg.hp<=0)f.tg=hTarget()||nearestEnemy(f.x,f.y);
    if(f.tg){var dx=f.tg.x-f.x,dy=f.tg.y-f.y,d=Math.hypot(dx,dy)||1,sp=Math.max(W,H)*1.4*dt;
      if(d<f.tg.r*.8+sp){var tg=f.tg;B.fb.splice(i,1);aart("fire",f.x,f.y,.45,50,130);if(tg.heart)heartHit(tg,f.si);else hitEnemy(tg,f.si,"fire",f.m);spSnd("fireHit");fxp(f.x,f.y,"#ff922b",34,700,13,.6,300);fxp(f.x,f.y,"#fff3bf",14,500,8,.4,0);ring(f.x,f.y,"255,170,60",150,.45,16);S.shake=Math.max(S.shake,.2);continue;}
      f.x+=dx/d*sp;f.y+=dy/d*sp;}
    else{f.y-=H*1.2*dt;if(f.y<-30){B.fb.splice(i,1);continue;}}
    for(var tq=0;tq<3;tq++)S.parts.push({x:f.x+(Math.random()-.5)*14,y:f.y+(Math.random()-.5)*14,vx:(Math.random()-.5)*90,vy:-40-Math.random()*120,t:.45,c:["#ffd43b","#ff922b","#ff6b00"][tq],r:11-tq*2,l:1});}
  if(B.ph==="over")return;
  // enemies
  for(i=B.en.length-1;i>=0;i--){e=B.en[i];if(!e)continue;e.flash=Math.max(0,e.flash-dt);
    if(e.type==="bonus"){
      e.x=W*(.32+e.lane*.18)+Math.sin(B.t*1.8+e.ph)*W*.04;
      e.y=H*(.34+Math.sin(B.t*2.1+e.ph)*.07);continue;
    }
    if(e.boss){e.t+=dt;var bh=(e.frozen>0||e.stun>0);if(bh){e.frozen=Math.max(0,(e.frozen||0)-dt);e.stun=Math.max(0,(e.stun||0)-dt);}if(!e.angry&&e.hp<e.hpMax*.5&&e.hp>0){e.angry=true;
      if(!e.crystalBoss&&!B.solo){
        B.blast=null;B.bossT=ENRAGED_RECOVERY;B.aimT=ENRAGED_ORB_DELAY;e.st="idle";e.stT=0;
      }
      S.shake=.6;S.flash=.6;say("😡 ANGRY BOSS!");sfx("buzz");try{bmGong(ctxA(),ctxA().currentTime+.02);}catch(e){}}e.y+=(B.bossY+(e.landedUntil>B.t?H*.13:0)-e.y)*Math.min(1,dt*4);e.x=W/2;if(e.stT>0){e.stT-=dt;if(e.stT<=0)e.st="idle";}if(!B.blast&&e.st==="wind")e.st="idle";
      if(B.ph==="boss"&&B.solo){
        B.soloGuard=Math.max(0,(B.soloGuard||0)-dt);
        if(B.soloGuardWasOn&&B.soloGuard<=0){B.soloGuardWasOn=false;startCounter(B,4);}
        if(e.hp<=e.hpMax*.5&&!B.soloGuardShown){
          B.soloGuardShown=true;B.soloGuardWasOn=true;B.soloGuard=2.2;sfx("ding");
        }
      }
      if(B.ph==="boss"&&!bh&&!B.solo&&e.crystalBoss)updateCrystalBoss(B,e,dt);
      else if(B.ph==="boss"&&!bh&&!B.solo)updateLevelOneBoss(B,e,dt);
      continue;}
    if(e.frozen>0||e.stun>0){e.frozen=Math.max(0,(e.frozen||0)-dt);e.stun=Math.max(0,(e.stun||0)-dt);continue;}
    if(e.type==="seed")updateSeedBarrier(B,e,dt);
    if(e.type==="healer"){e.hT-=dt;if(e.hT<=0){e.hT=3.5;var hl=B.en.filter(function(q){return q!==e&&!q.boss&&q.hp>0&&q.hp<q.hpMax;})[0];if(hl){hl.hp++;e.link={ally:hl,until:B.t+.65};ring(hl.x,hl.y,"81,207,102",hl.r*2.6,.5,8);fxp(hl.x,hl.y,"#8ce99a",10,300,6,.7,-40);S.calls.push({txt:"💚 +1",x:hl.x,y:hl.y-hl.r,t:.8,c:"#8ce99a"});spSnd("heal");}}}
    if(e.charge){
      e.charge.left-=dt;
      if(e.charge.left<=0){
        var target=B.sl[e.charge.target];
        if(target&&!target.ko&&isPres(target)){
          if(e.type==="crab"){spellEffect("claw",target.x,target.y,.44,{radius:e.r});}
          ring(target.x,target.y,"255,151,103",105,.35,8);
          hurt(e.charge.target,e.x,e.y,e.type==="ram"?"ram":e.type==="crab"?"claw":"charge");
        }
        burst(e.x,e.y,"#ff9872",14);B.en.splice(i,1);
      }
      continue;
    }
    var beat=B.t+e.ph;
    if(e.type==="bat")e.x+=Math.sin(beat*6)*W*.24*dt;
    if(e.type==="moth")e.x+=Math.sin(beat*3.3)*W*.18*dt;
    if(e.type==="ghost")e.x+=Math.sin(beat*2.3)*W*.09*dt;
    if(e.type==="crab")e.x+=Math.sin(beat*8)*W*.075*dt;
    e.x+=e.vx*dt;
    var middle=(arenaLeft+arenaRight)/2;
    var minX=Math.min(arenaLeft+e.r,middle),maxX=Math.max(arenaRight-e.r,middle);
    if(e.x<minX){e.x=minX;e.vx=Math.abs(e.vx);}
    else if(e.x>maxX){e.x=maxX;e.vx=-Math.abs(e.vx);}
    var stride=e.type==="slime"?1+.7*Math.sin(beat*7):e.type==="imp"?1+.28*Math.sin(beat*8):1;
    e.y+=e.vy*stride*dt;
    if(e.shoot){
      e.sT-=dt;
      if(e.sT<=0){
        e.sT=(e.type==="moth"?4.4:B.wave>=3?2.4:3)+Math.random()*1.6;e.recoilUntil=B.t+.36;
        shootOrb(e,null,e.type==="moth"?"prism":e.type==="wisp"?"frost":null);
      }
    }
    if(e.y>H*(e.type==="ram"?.53:.68)){
      if(B.solo){
        var ts=targetSlot(e.x);if(ts>=0)hurt(ts,e.x,e.y,"charge");
        burst(e.x,e.y,"#ff6b6b",14);e.y=H*.24;
      }else{
        e.y=H*(e.type==="ram"?.53:.68);
        if(B.t>=(B.graceUntil||0)){
          var ts=targetSlot(e.x);
          if(ts>=0){
            var length=e.type==="ram"?1.8:e.type==="crab"?1.5:ENEMY_WINDUP;
            e.charge={target:ts,left:length,length:length};
            spSnd("clank");
          }
        }
      }
    }}

  // enemy orbs follow their target and land after T seconds
  for(i=B.orbs.length-1;i>=0;i--){var o=B.orbs[i],s=B.sl[o.si];o.t+=dt;var k=Math.min(1,o.t/o.T);
    o.x=o.sx+((s.x||W/2)-o.sx)*k;o.y=o.sy+((s.y||H*.7)-o.sy)*k;
    if(k>=1){B.orbs.splice(i,1);if(o.bomb){S.shake=.5;fxp(o.x,o.y,"#ffa94d",24,500,10,.6,0);ring(o.x,o.y,"255,140,40",200,.5,14);spSnd("fireHit");B.sl.forEach(function(q,qi){if(!q.ko&&isPres(q))hurt(qi,q.x,q.y,"bomb");});}else if(isPres(s)){
      var before=s.hp;
      hurt(o.si,o.x,o.y,o.kind==="frost"?"frost":o.kind==="prism"?"prism":"orb");
      if(o.kind==="frost"&&s.hp<before&&!s.ko){s.slowUntil=B.t+1.5;say("霜球減速 · Frost slows spell recovery");}
    }}}
  var act=B.sl.filter(function(s){return s.act;});
  if(B.ph!=="over"&&B.ph!=="tut"&&act.length&&act.every(function(s){return s.ko;})){B.ph="over";B.res="lose";B.pt=2.2;T.bt.res="lose";B.orbs=[];B.blast=null;say("💥 Defeated");sfx("buzz");}
}
