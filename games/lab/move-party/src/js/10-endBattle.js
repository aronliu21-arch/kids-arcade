function endBattle(){var B=S.bt,win=B.res==="win";
  var extra=win?(" · Combo max x"+(B.comboMax||0)+(B.goalsN?" · ⭐ Goals "+B.goalsN+"/3":"")):"";
  $("endT").innerHTML=win?zhHTML([["你","ㄋㄧˇ"],["贏","ㄧㄥˊ"],["了","˙ㄌㄜ"]])+" You win! 🥷<br><span style='font-size:.45em;color:#ffd43b'>"+(!B.solo&&B.level===1?"第二關解鎖！ Level 2 unlocked!":"再來一局！ One more round?")+extra+"</span>":zhHTML([["再","ㄗㄞˋ"],["試","ㄕˋ"],["一","ㄧˊ"],["次","ㄘˋ"]])+" Try again!";
  if(win){S.flash=1;S.shake=.8;for(var i=0;i<40;i++)fxp(W/2+(Math.random()-.5)*W*.6,H*.4+(Math.random()-.5)*H*.3,"#ffd43b",1,200+Math.random()*400,6+Math.random()*8,.9,-40);}
  endGame();}
// Articulation masks use normalized coordinates in each original sprite.
var ENEMY_RIGS={
  moth:[
    {pivot:[.44,.49],mask:[0,0,.42,0,.46,.47,.40,.67,.29,1,0,1],move:"wing",side:-1},
    {pivot:[.59,.48],mask:[.63,0,1,0,1,1,.71,1,.60,.61,.57,.49],move:"wing",side:1}],
  bat:[
    {pivot:[.29,.62],mask:[0,.42,.26,.42,.33,.67,.22,.86,0,.88],move:"wing",side:-1},
    {pivot:[.71,.62],mask:[.74,.42,1,.42,1,.88,.78,.86,.67,.67],move:"wing",side:1}],
  crab:[
    {pivot:[.28,.56],mask:[0,0,.37,0,.33,.42,.31,.60,.12,.73,0,.71],move:"claw",side:-1},
    {pivot:[.79,.62],mask:[.77,.33,1,.32,1,.77,.79,.80,.75,.65],move:"claw",side:1}],
  seed:[{pivot:[.48,.60],mask:[.18,.67,.79,.65,.82,1,.20,1],move:"tail",side:1}],
  golem:[
    {pivot:[.24,.63],mask:[0,.51,.12,.51,.22,.56,.32,.62,.34,.82,.28,1,0,1],move:"fist",side:-1},
    {pivot:[.76,.63],mask:[.88,.51,1,.51,1,1,.72,1,.67,.82,.68,.62,.80,.55],move:"fist",side:1}],
  dragon:[
    {pivot:[.43,.46],mask:[0,0,.34,0,.40,.26,.44,.46,.37,.59,.35,.73,0,.77],move:"wing",side:-1},
    {pivot:[.71,.44],mask:[.74,.06,1,.06,1,.72,.71,.73,.71,.55,.66,.41],move:"wing",side:1},
    {pivot:[.50,.69],mask:[.25,.76,.44,.68,.67,.76,.78,1,.15,1],move:"tail",side:-1}],
  knight:[
    {pivot:[.30,.60],mask:[0,.33,.20,.38,.32,.60,.29,.77,0,.75],move:"claw",side:-1},
    {pivot:[.76,.63],mask:[.69,.53,1,.49,1,.83,.80,.93,.72,.79],move:"claw",side:1}],
  bomber:[{pivot:[.77,.58],mask:[.83,0,1,0,1,.70,.82,.72,.73,.58],move:"cast",side:1}],
  healer:[{pivot:[.72,.59],mask:[.78,0,1,0,1,.82,.84,.92,.70,.76],move:"cast",side:1}],
  ghost:[{pivot:[.50,.61],mask:[0,.70,.41,.65,.75,.63,1,.69,1,1,0,1],move:"tail",side:1}],
  imp:[
    {pivot:[.32,.51],mask:[0,.33,.28,.34,.35,.50,.21,.61,0,.63],move:"wing",side:-1},
    {pivot:[.72,.51],mask:[.77,.34,1,.33,1,.60,.81,.62,.69,.50],move:"wing",side:1}],
  shooter:[{pivot:[.50,.61],mask:[.12,.74,.45,.67,.78,.75,.80,1,.10,1],move:"tail",side:-1}]
};
function rigPath(mask,w,h,dy){
  cx.moveTo((mask[0]-.5)*w,mask[1]*h+dy);
  for(var i=2;i<mask.length;i+=2)cx.lineTo((mask[i]-.5)*w,mask[i+1]*h+dy);
  cx.closePath();
}
function enemyPose(e,t){
  if(e.frozen>0||e.stun>0)return {clock:0,wind:0,hit:0};
  var B=S.bt,wind=0,hit=0;
  if(e.charge)wind=1-e.charge.left/e.charge.length;
  if(e.shoot&&e.sT<.9)wind=Math.max(wind,1-e.sT/.9);
  if(e.boss&&B.blast)wind=Math.min(1,B.blast.t/B.blast.T);
  if(e.boss&&e.st==="atk")hit=Math.max(0,e.stT/.55);
  if(e.recoilUntil>B.t)hit=Math.max(hit,(e.recoilUntil-B.t)/.36);
  if(e.link&&e.link.until>B.t)hit=Math.max(hit,(e.link.until-B.t)/.65);
  return {clock:t+(e.ph||0),wind:wind,hit:hit};
}
function drawEnemyRig(sprite,e,key,t,w,h,dy){
  var parts=ENEMY_RIGS[key];
  if(!parts){cx.drawImage(sprite,-w/2,dy,w,h);return;}
  var pose=enemyPose(e,t);
  // Cut the limbs out of the base layer so the resting pose cannot show underneath.
  cx.save();cx.beginPath();cx.rect(-w/2,dy,w,h);
  parts.forEach(function(part){rigPath(part.mask,w,h,dy);});
  cx.clip("evenodd");cx.drawImage(sprite,-w/2,dy,w,h);cx.restore();
  parts.forEach(function(part){
    var side=part.side,clock=pose.clock,a=0,x=0,y=0,scale=1;
    if(part.move==="wing"){
      a=side*(Math.sin(clock*(key==="dragon"?7:15))*.22+pose.wind*.14-pose.hit*.25);
      scale=1+Math.sin(clock*11)*.08;
    }else if(part.move==="claw"){
      a=side*(Math.sin(clock*8)*.075-pose.wind*.31+pose.hit*.38);
      x=side*(pose.wind*.035-pose.hit*.065)*w;
    }else if(part.move==="fist"){
      a=side*(Math.sin(clock*4)*.13+pose.wind*.24-pose.hit*.38);
      y=h*(-pose.wind*.18+pose.hit*.15);
    }else if(part.move==="cast"){
      a=side*(-.22*pose.wind+.32*pose.hit);
      y=h*(-.075*pose.wind+.06*pose.hit);
    }else a=side*Math.sin(clock*6)*.16;
    var px=(part.pivot[0]-.5)*w,py=part.pivot[1]*h+dy;
    cx.save();cx.translate(px+x,py+y);cx.rotate(a);cx.scale(scale,1);cx.translate(-px,-py);
    cx.beginPath();rigPath(part.mask,w,h,dy);cx.clip();
    cx.drawImage(sprite,-w/2,dy,w,h);cx.restore();
  });
}

function oddE(e,t){var r=e.r,fl=e.flash>0,ty=e.type,bob=Math.sin(t*3+(e.ph||0))*r*.06,col={bat:"#7048e8",slime:"#51cf66",ghost:"#e7f5ff",knight:"#adb5bd",bomber:"#343a40",healer:"#38d9a9"}[ty]||"#d9480f";
  var sp=EN[e.crystal?"sanctum-"+ty:ty];if(sp&&aok(sp)){var hh=r*(ty==="slime"?2.1:ty==="bat"?2.3:2.5),ww=hh*sp.naturalWidth/sp.naturalHeight,sx=1,sy=1;
    if(ty==="slime"){sy=1+.07*Math.sin(t*5);sx=1-.05*Math.sin(t*5);}if(ty==="bat"){sy=1+.12*Math.sin(t*14);}
    var moving=e.frozen>0||e.stun>0?0:t,lean=Math.sign(e.vx||1);
    if(ty==="moth"){sx=1+Math.sin(moving*19)*.14;sy=1-Math.sin(moving*19)*.08;}
    if(ty==="crab"){bob+=Math.abs(Math.sin(moving*13))*r*.10;}
    if(ty==="seed"||ty==="healer")bob+=Math.sin(moving*4)*r*.16;
    if(ty==="bomber"&&e.sT<.85){sx*=1.14;sy*=.9;}
    if(e.charge){var wind=1-e.charge.left/e.charge.length;sx*=1+wind*.16;sy*=1-wind*.18;bob-=Math.sin(wind*Math.PI)*r*.20;}
    if(e.recoilUntil>S.bt.t){sy*=1.12;bob-=r*.14;}
    cx.save();cx.translate(e.x+(fl?lean*Math.sin(moving*55)*r*.11:0),e.y+bob);
    if(ty==="bat"||ty==="moth"||ty==="crab")cx.rotate(Math.sin(moving*9)*.09*lean);
    cx.scale(sx,sy);if(ty==="ghost")cx.globalAlpha=.78+.18*Math.sin(t*4);
    drawEnemyRig(sp,e,ty,t,ww,hh,-hh*.5);if(fl){cx.globalCompositeOperation="lighter";cx.globalAlpha=.55;drawEnemyRig(sp,e,ty,t,ww,hh,-hh*.5);}
    cx.restore();
    if(ty==="knight"&&e.armor>0){cx.save();cx.translate(e.x,e.y+bob);cx.beginPath();cx.arc(0,0,r*1.2,0,6.283);cx.lineWidth=Math.max(3,r*.1);cx.strokeStyle="rgba(206,212,218,.85)";cx.setLineDash([r*.3,r*.2]);cx.stroke();cx.restore();}
    return;}
  cx.save();cx.translate(e.x,e.y+bob);cx.lineJoin="round";cx.lineWidth=Math.max(3,r*.07);cx.strokeStyle="#1b1b2f";if(ty==="ghost")cx.globalAlpha=.7+.2*Math.sin(t*4);
  if(ty==="bat"){var f=Math.sin(t*14)*.4;cx.fillStyle=fl?"#fff":"#5f3dc4";[-1,1].forEach(function(k){cx.beginPath();cx.moveTo(k*r*.3,0);cx.quadraticCurveTo(k*r*1.5,-r*(1+f),k*r*1.8,r*.2);cx.quadraticCurveTo(k*r*1.2,r*.1,k*r*1,r*.6);cx.quadraticCurveTo(k*r*.6,r*.2,k*r*.3,r*.55);cx.fill();cx.stroke();});}
  cx.fillStyle=fl?"#fff":col;cx.beginPath();
  if(ty==="slime"){cx.ellipse(0,r*.12,r*1.05,r*(.8+.07*Math.sin(t*5)),0,0,6.283);}
  else if(ty==="ghost"){cx.arc(0,-r*.1,r,Math.PI,0);for(var q=0;q<4;q++)cx.quadraticCurveTo(r-q*r*.5-r*.25,r*(q%2?1.1:.7),r-(q+1)*r*.5,r*.9);cx.closePath();}
  else cx.arc(0,0,r,0,6.283);
  cx.fill();cx.stroke();
  if(ty==="knight"){cx.fillStyle="#495057";cx.fillRect(-r*.72,-r*.38,r*1.44,r*.34);cx.strokeRect(-r*.72,-r*.38,r*1.44,r*.34);if(e.armor>0){cx.beginPath();cx.arc(0,0,r*1.12,0,6.283);cx.lineWidth=r*.16;cx.strokeStyle="rgba(206,212,218,.9)";cx.stroke();}}
  if(ty==="bomber"){cx.strokeStyle="#c08457";cx.lineWidth=r*.12;cx.beginPath();cx.moveTo(0,-r);cx.quadraticCurveTo(r*.3,-r*1.3,r*.5,-r*1.35);cx.stroke();cx.beginPath();cx.arc(r*.5,-r*1.35,r*.14*(1+.4*Math.sin(t*20)),0,6.283);cx.fillStyle="#ff922b";cx.fill();}
  if(ty==="healer"){cx.fillStyle="#fff";cx.fillRect(-r*.1,r*.15,r*.2,r*.55);cx.fillRect(-r*.28,r*.33,r*.56,r*.2);}
  if(ty!=="knight"){cx.fillStyle="#fff";[-1,1].forEach(function(k){cx.beginPath();cx.ellipse(k*r*.36,-r*.15,r*.2,r*.17,0,0,6.283);cx.fill();});
    cx.fillStyle=ty==="ghost"?"#495057":"#111";[-1,1].forEach(function(k){cx.beginPath();cx.arc(k*r*.36,-r*.12,r*.08,0,6.283);cx.fill();});}
  else{cx.fillStyle="#ffd43b";[-1,1].forEach(function(k){cx.beginPath();cx.arc(k*r*.3,-r*.22,r*.07,0,6.283);cx.fill();});}
  cx.restore();}
function oni(e,t){if(e.type&&e.type!=="imp"){oddE(e,t);return;}var r=e.r,b=e.boss,fl=e.flash>0,bob=Math.sin(t*3+(e.ph||0))*r*.06;
  var spr=e.crystalBoss?EN[e.crystalBoss===1?"sanctum-golem":"sanctum-dragon"]:b?((e.st==="wind"&&aok(EN.bossW))?EN.bossW:(e.st==="atk"&&aok(EN.bossK))?EN.bossK:(e.angry?EN.bossA:EN.boss)):(e.shoot?EN.shooter:EN.minion);
  if(aok(spr)){var h=r*(b?3.5:2.5),w=h*spr.naturalWidth/spr.naturalHeight,sx=1,sy=1,ox=0,oy=0,ov=0,B=S.bt;
    if(b){if(e.st==="wind"&&B.blast){
      var k=Math.min(1,B.blast.t/B.blast.T),motion=bossWindup(k);
      sx=1+motion.lift*.10+motion.drop*.09;sy=1+motion.hover*.12-motion.drop*.15;
      oy=BOSS_REDUCED_MOTION?0:r*(-.21*motion.hover+.18*motion.drop);
      ov=.12+k*.25;
    }
      else if(e.st==="atk"){var k2=Math.max(0,e.stT)/.55;sx=1+.12*k2;sy=1-.08*k2;oy=r*.14*k2;}
      else sy=1+Math.sin(t*2)*.015;}
    if(b&&B.counterUntil>B.t){sy*=.84;sx*=1.08;oy+=r*.23;}
    if(e.crystalBoss===2){bob+=Math.sin(t*4)*r*.11;sx*=1+.04*Math.sin(t*7);}
    if(!b){
      var step=Math.sin(t*11+(e.ph||0));bob-=Math.abs(step)*r*.10;
      if(e.charge){var p=1-e.charge.left/e.charge.length;sx*=1+p*.20;sy*=1-p*.14;}
      if(e.recoilUntil>B.t)oy-=r*.12;
    }
    cx.save();cx.translate(e.x+ox,e.y+bob+oy);cx.scale(sx,sy);
    var rig=e.crystalBoss===1?"golem":e.crystalBoss===2?"dragon":b?"":e.shoot?"shooter":"imp";
    drawEnemyRig(spr,e,rig,t,w,h,-h*.52);
    if(fl||ov>0){cx.globalCompositeOperation="lighter";cx.globalAlpha=fl?.55:ov;drawEnemyRig(spr,e,rig,t,w,h,-h*.52);}
    cx.restore();return;}
  cx.save();cx.translate(e.x,e.y+bob);cx.lineJoin="round";
  cx.fillStyle=fl?"#fff":"#ffe8a3";
  [-1,1].forEach(function(k){cx.beginPath();cx.moveTo(k*r*.3,-r*.8);cx.lineTo(k*r*.78,-r*(b?1.55:1.4));cx.lineTo(k*r*.85,-r*.45);cx.fill();});
  cx.fillStyle=fl?"#fff":(b?"#9c1c1c":"#d9480f");cx.beginPath();cx.arc(0,0,r,0,6.283);cx.fill();
  cx.lineWidth=Math.max(3,r*.07);cx.strokeStyle="#2b0a0a";cx.stroke();
  cx.fillStyle="#fff";[-1,1].forEach(function(k){cx.beginPath();cx.ellipse(k*r*.38,-r*.12,r*.22,r*.17,0,0,6.283);cx.fill();});
  cx.fillStyle=b?"#ffd43b":"#111";[-1,1].forEach(function(k){cx.beginPath();cx.arc(k*r*.38+(k*-r*.03),-r*.1,r*.09,0,6.283);cx.fill();});
  cx.strokeStyle="#2b0a0a";cx.lineWidth=Math.max(3,r*.09);cx.lineCap="round";
  [-1,1].forEach(function(k){cx.beginPath();cx.moveTo(k*r*.7,-r*.5);cx.lineTo(k*r*.12,-r*.28);cx.stroke();});
  cx.fillStyle="#2b0a0a";cx.beginPath();cx.roundRect(-r*.4,r*.28,r*.8,r*.3,r*.1);cx.fill();
  cx.fillStyle="#fff";[-1,1].forEach(function(k){cx.beginPath();cx.moveTo(k*r*.3,r*.28);cx.lineTo(k*r*.14,r*.28);cx.lineTo(k*r*.22,r*.46);cx.fill();});
  if(b){cx.fillStyle="#ffd43b";cx.fillRect(-r*.55,-r*.98,r*1.1,r*.18);}
  cx.restore();}
function drawCrystalMarks(e,t){
  if(!e.crystal&&!e.crystalBoss)return;
  var color=e.crystal?e.crystal.color:e.crystalBoss===2?"#d6a2ff":"#7df9ff";
  var size=e.r*(e.crystalBoss===2?1.55:e.boss?1.25:1.05);
  cx.save();cx.translate(e.x,e.y);
  cx.strokeStyle=color;cx.lineWidth=Math.max(2,e.r*.07);cx.globalAlpha*=.85;
  cx.beginPath();cx.ellipse(0,size*.62,size*1.06,size*.24,0,0,Math.PI*2);cx.stroke();
  for(var i=0;i<(e.crystalBoss===2?5:3);i++){
    var a=(i/(e.crystalBoss===2?5:3))*Math.PI*2, x=Math.cos(a)*size*1.05;
    var y=Math.sin(a)*size*.7+Math.sin(t*3+i)*size*.065;
    cx.fillStyle=color;cx.beginPath();cx.moveTo(x,y-size*.28);cx.lineTo(x+size*.13,y);
    cx.lineTo(x,y+size*.3);cx.lineTo(x-size*.13,y);cx.closePath();cx.fill();
  }
  cx.restore();
}
function drawBossBar(fill,y,width){
  var x=(W-width)/2;
  cx.fillStyle="#220f24";
  cx.beginPath();cx.roundRect(x,y,width,16,8);cx.fill();
  cx.save();cx.clip();
  var paint=cx.createLinearGradient(x,y,x+width,y);
  paint.addColorStop(0,"#e64980");paint.addColorStop(1,"#ff922b");
  cx.fillStyle=paint;cx.fillRect(x,y,width*bossBeat(fill),16);
  cx.restore();
  cx.strokeStyle="#ffd8a8";cx.lineWidth=2;cx.stroke();
}
