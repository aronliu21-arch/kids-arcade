function nearestEnemy(x,y){var B=S.bt,best=null,bd=1e9;B.en.forEach(function(e){if(e.hp<=0)return;var d=Math.hypot(e.x-x,e.y-y);if(d<bd){bd=d;best=e;}});return best;}
function okc(s,k){return S.bt.sl.length===1||S.bt.ph==="tut"||s.lc!==k;}
function chg(si,x,y){T.bt.chg[si]++;S.calls.push({txt:"✨ CHARGED +25%",x:x,y:y-80,t:1.2,c:"#ffe066",big:1});ring(x,y,"255,224,102",200,.55,16);fxp(x,y,"#ffe066",32,750,10,.7,0);fxp(x,y,"#fff3bf",18,500,6,.5,0);S.flash=Math.max(S.flash,.35);spSnd("crit");}
function bumpCombo(k,x,y){var B=S.bt;if(!B||B.ph==="tut")return 1;
  var now=B.t;if(now-B.lastCastT<2.2&&B.lastSpell&&B.lastSpell!==k){B.combo=(B.combo||0)+1;}else if(now-B.lastCastT>2.8){B.combo=1;}else{B.combo=Math.max(1,(B.combo||0));}
  B.lastSpell=k;B.lastCastT=now;B.comboT=2.4;if(B.combo>B.comboMax)B.comboMax=B.combo;
  var mult=1+(B.combo>=8?.6:B.combo>=5?.4:B.combo>=3?.25:0);
  if(B.combo>=3){S.calls.push({txt:(B.combo>=8?"🔥 MEGA ":"")+"COMBO x"+B.combo+"!",x:x||W/2,y:(y||H*.4)-30,t:1.1,c:B.combo>=5?"#ff6b6b":"#ffd43b",big:1});if(B.combo===3||B.combo===5||B.combo===8){sfx("ding");S.flash=Math.max(S.flash,.4);}}
  return mult;}
function teamSyn(k,x,y,si){var B=S.bt;if(!B||B.ph==="tut"||!B.sl[si])return;var now=B.t;B.tmS[si]=now;
  if(B.tmS.some(function(last,i){return i!==si&&now-last<.9;})&&now-B.synT>1.5){B.synT=now;T.bt.synergies++;S.score+=15;$("sc").textContent=S.score;S.calls.push({txt:"🤝 TEAM SYNERGY! +15",x:x||W/2,y:(y||H*.35),t:1.3,c:"#63e6be",big:1});ring(x||W/2,y||H*.4,"99,230,190",220,.5,14);fxp(x||W/2,y||H*.4,"#c3fae8",28,700,9,.7,0);S.flash=Math.max(S.flash,.45);sfx("win");}}
function setWaveGoal(w){var B=S.bt;if(!B)return;
  if(w===1)B.goal={txt:"🔥 Defeat 6 minions",need:6,got:0,kind:"kills"};
  else if(w===2)B.goal={txt:"🛡️ Break 2 armors or use Wind",need:2,got:0,kind:"armor"};
  else B.goal={txt:"⚡ Use 4 different spells",need:4,got:0,kind:"spells",used:{}};
  B.goalDone=false;}
function goalProg(kind,key){var B=S.bt;if(!B||!B.goal||B.goalDone||B.ph==="tut")return;
  var g=B.goal;if(g.kind==="kills"&&kind==="kill"){g.got++;}
  else if(g.kind==="armor"){if(kind==="armor"){g.got++;if(key==="wind")g.wc=B.wc;}else if(key==="wind"&&g.wc!==B.wc){g.wc=B.wc;g.got++;}}
  else if(g.kind==="spells"&&key){if(!g.used[key]){g.used[key]=1;g.got++;}}
  if(g.got>=g.need){B.goalDone=true;B.goalsN++;S.score+=40;$("sc").textContent=S.score;S.calls.push({txt:"⭐ WAVE GOAL! +40",x:W/2,y:H*.38,t:1.6,c:"#ffd43b",big:1});sfx("win");S.flash=Math.max(S.flash,.55);ring(W/2,H*.4,"255,212,59",260,.6,16);}}
function revive(pi,hp,by){var B=S.bt,o=B.sl[pi];if(!o||!o.ko)return;o.ko=false;o.hp=hp;o.inv=2;o.fh=o.lh=o.wh=0;T.bt.rev++;
  var x=o.x||W/2,y=o.y||H*.7;spellEffect("revive",x,y,.95,{slot:o});burst(x,y,"#ff8fab",30);ring(x,y,"255,143,171",190,.6,16);fxp(x,y,"#ffd6e0",24,700,8,.7,-20);sfx("win");say("💖 P"+(pi+1)+" is back!");S.calls.push({txt:"💖 P"+(pi+1)+" REVIVED",x:x,y:y-60,t:1.3,c:"#ff8fab"});B.hearts=[];}
function spawnHeart(){var B=S.bt;if(B.hearts.length||!B.sl.some(function(s){return s.ko;}))return;B.hearts.push({heart:true,hp:1,x:W*(.25+Math.random()*.5),y:-30,r:36,life:14});}
function hTarget(){var B=S.bt;return B.hearts.filter(function(h){return h.hp>0;})[0]||null;}
function heartHit(h,si){var B=S.bt;h.hp=0;burst(h.x,h.y,"#ff8fab",24);var k=-1;B.sl.forEach(function(s,i){if(s.ko)k=i;});if(k>=0)revive(k,2,si);}
function teamHandsNear(a,b,L,R,scale,overhead){
  var reach=scale*(L.sw+R.sw)/2,dx=a.x-b.x,dy=a.y-b.y;
  if(Math.hypot(dx,dy)<reach)return true;
  var leftAnchor=overhead?(L.ny||L.y):L.y-L.tor*.3;
  var rightAnchor=overhead?(R.ny||R.y):R.y-R.tor*.3;
  var adjustedY=dy-(leftAnchor-rightAnchor);
  return Math.abs(dx)<reach&&Math.abs(adjustedY)<.85*(L.tor+R.tor)/2;
}
function teamGesture(a,b){
  var det=false,sant=false;
    var L=a.x<b.x?a:b,R=L===a?b:a;
    // SANTA: inner hands reach toward each other above each player’s head.
    var hi=function(q,d){var best=null;[q.wl,q.wr].forEach(function(w){if(w&&w.y<(q.ny||q.y)-.1*q.tor&&d*(w.x-q.x)>.1*q.sw&&(!best||w.y<best.y))best=w;});return best;};
    var down=function(q,w){var o=(q.wl===w)?q.wr:q.wl;return !o||o.y>(q.y-q.tor*.3)+.35*q.tor;};
    var ha=hi(L,1),hb=hi(R,-1);
    sant=!!(ha&&hb&&teamHandsNear(ha,hb,L,R,1.5,true)&&down(L,ha)&&down(R,hb));
    if(!sant){
    // Summon: reach inward at each player’s shoulder height, outer hand up.
    var inn=function(q,d){var best=null;[q.wl,q.wr].forEach(function(w){if(w&&Math.abs(w.y-(q.y-q.tor*.3))<.8*q.tor&&d*(w.x-q.x)>.5*q.sw&&(!best||d*w.x>d*best.x))best=w;});return best;};
    var wa=inn(L,1),wb=inn(R,-1);
    var up2=function(q,w){var o=(q.wl===w)?q.wr:q.wl;return !!(o&&o.y<(q.y-q.tor*.3)-.15*q.tor);};
    det=!!(wa&&wb&&teamHandsNear(wa,wb,L,R,1.7,false)&&up2(L,wa)&&up2(R,wb));}
  return sant?"santa":det?"summon":"";
}
function teamSum(dt){
  var B=S.bt,pair=null,kind="";
  var players=S.camOK?B.sl.map(function(slot,i){return {slot:slot,i:i};}).filter(function(p){
    return p.slot.act&&!p.slot.ko&&isPres(p.slot);
  }).sort(function(a,b){return a.slot.x-b.slot.x;}):[];
  for(var i=0;i<players.length-1&&!pair;i++){
    for(var j=i+1;j<players.length;j++){
      kind=teamGesture(players[i].slot,players[j].slot);
      if(kind){pair=[players[i].i,players[j].i];break;}
    }
  }
  if(!pair){B.tm=B.sat=0;B.sumHint=0;B.teamPair=null;return;}
  if(!B.teamPair||B.teamPair[0]!==pair[0]||B.teamPair[1]!==pair[1])B.tm=B.sat=B.sumHint=0;
  B.teamPair=pair;
  var a=B.sl[pair[0]],b=B.sl[pair[1]];
  a.sup=b.sup=.35;a.pose=b.pose=kind;
  if(kind==="santa"){
    B.tm=0;B.sat+=dt;
    if(B.sat>=1&&B.santaCd<=0&&!B.santa)castSanta(pair[0]);
    return;
  }
  B.sat=0;B.tm+=dt;T.bt.sumF[pair[0]]++;T.bt.sumF[pair[1]]++;
  if(B.tm<.5)return;
  if(!okc(a,"summon")||!okc(b,"summon")){
    if(!B.sumHint){
      B.sumHint=1;
      S.calls.push({txt:"🔁 Cast another spell first!",x:W/2,y:H*.45,t:1.2,c:"#ffd43b"});
    }
    return;
  }
  if(a.cdS>0||b.cdS>0||summonBusy(B))return;
  B.tm=0;
  castSummon(pair[0],(a.x+b.x)/2,(a.y+b.y)/2-a.tor*.3);
  b.cdS=a.cdS;b.lc="summon";T.bt.castsS[pair[1]]++;
  S.calls.push({txt:"🐯 TEAM SUMMON!",x:W/2,y:H*.45,t:1.4,c:"#ffd43b"});
}
function castSanta(si){var B=S.bt;if(!B||B.ph==="over"||B.santa||B.santaCd>0)return;
  B.santaCd=40;B.sat=0;B.santa={t:0,T:3,x:W+140,y:Math.max(110,H*.2),dropped:false};T.bt.santas++;
  spSnd("santa");tint("255,80,80",.18);S.calls.push({txt:"🎅 HO HO HO! 聖誕老人來了",x:W/2,y:H*.4,t:1.8,c:"#ff8787"});}
function castFire(si,ch){var B=S.bt;if(!B||B.ph==="over")return;var s=B.sl[si];if(s.ko||s.cd>0||!okc(s,"fire"))return;
  s.cd=B.solo?.85:1.5;s.fh=0;s.lc="fire";T.bt.casts[si]++;if(B.ph==="tut")B.tut.done[si].fire=1;
  var sx=s.hx||s.x||W/2,sy=s.hy||s.y||H*.7;
  if(ch)chg(si,sx,sy);B.fb.push({x:sx,y:sy,tg:hTarget()||nearestEnemy(sx,sy),si:si,m:ch?1.25:1});spSnd("fire");fxp(sx,sy,"#ffd43b",26,520,12,.5,0);ring(sx,sy,"255,146,43",120,.35,12);tint("255,120,30",.18);
  S.calls.push({txt:"🔥 FIREBALL!",x:sx,y:sy-50,t:.9,c:COLORS[si]});}
function castLight(si,ch){var B=S.bt;if(!B||B.ph==="over")return;var s=B.sl[si];if(s.ko||s.cdL>0||!okc(s,"light"))return;
  s.cdL=B.solo?.9:5;s.lh=0;s.lc="light";if(ch)chg(si,s.x||W/2,s.y||H*.7);B.cloud=.55;T.bt.castsL[si]++;if(B.ph==="tut")B.tut.done[si].light=1;
  var tg=B.en.filter(function(e){return e.hp>0;});
  var hand=[s.wl,s.wr].filter(Boolean).sort(function(a,b){return a.y-b.y;})[0];
  var lx=hand?hand.x:s.x||W/2,ly=hand?hand.y:(s.y||H*.7)-(s.tor||72)*.9;
  tg.forEach(function(e,j){B.bolts.push({t:.40,x:lx,y:ly,tx:e.x,ty:e.y,seed:j*11+si*7});});
  tg.forEach(function(e){var n=e.boss?2:1;for(var k=0;k<n&&e.hp>0;k++)hitEnemy(e,si,"light",ch?1.25:1);});
  S.flash=1;S.shake=.55;spSnd("light");tint("255,240,140",.45);tg.forEach(function(e){fxp(e.x,e.y,"#fff59d",26,650,10,.55,0);ring(e.x,e.y,"255,236,102",170,.5,14);aart("lightning",e.x,e.y,.55,60,e.boss?210:140);});S.calls.push({txt:"⚡ LIGHTNING!",x:s.x||W/2,y:(s.y||H*.7)-70,t:1.1,c:"#ffd43b"});}
// Attack motion and effect only. Damage still lands once on first contact.
var AN_ATTACK={
  tiger:   {seconds:3.4, color:"#ffd174", soundAt:.30, motion:function(p){return [Math.sin(p*18)*.30,-Math.abs(Math.sin(p*12))*.42,Math.sin(p*12)*.13,1];}},
  wolf:    {seconds:3.8, color:"#dbc9ff", soundAt:.44, motion:function(p){return [-Math.sin(p*9)*.28,-Math.sin(p*Math.PI)*.29,-.12*Math.sin(p*8),1.05];}},
  panda:   {seconds:4.0, color:"#c3f4ae", soundAt:.41, motion:function(p){return [Math.sin(p*Math.PI)*.29,-Math.sin(p*Math.PI)*.44,p*Math.PI*2,1];}},
  eagle:   {seconds:3.6, color:"#fff49e", soundAt:.36, motion:function(p){return [Math.sin(p*8)*.53,-Math.abs(Math.sin(p*7))*.63,Math.cos(p*7)*.26,1];}},
  fox:     {seconds:3.3, color:"#ff9257", soundAt:.46, motion:function(p){return [Math.sin(p*26)*.43,-Math.abs(Math.sin(p*26))*.17,.08*Math.cos(p*26),.91];}},
  lion:    {seconds:4.2, color:"#ffe066", soundAt:.32, motion:function(p){return [Math.sin(p*7)*.12,0,-.08*Math.sin(p*10),1+.18*Math.sin(p*Math.PI)];}},
  dragon:  {seconds:4.5, color:"#ff815f", soundAt:.35, motion:function(p){return [-.21*Math.sin(p*7),-.38*Math.sin(p*Math.PI),-.16*Math.sin(p*8),1.10];}},
  bear:    {seconds:4.0, color:"#ffb782", soundAt:.42, motion:function(p){return [.26*Math.sin(p*9),-.30*Math.max(0,Math.sin(p*14)),-.15*Math.sin(p*10),1.12];}},
  owl:     {seconds:3.7, color:"#a7d8ff", soundAt:.40, motion:function(p){return [.36*Math.sin(p*11),-.28-.21*Math.cos(p*11),.18*Math.sin(p*11),.95];}},
  dolphin: {seconds:4.1, color:"#71e4ff", soundAt:.48, motion:function(p){return [.55*Math.sin(p*8),-.58*Math.abs(Math.sin(p*8)),.44*Math.cos(p*8),1];}}
};
function drawSummonImpact(a,profile,h,p){
  var origin=p<.19?0:profile.soundAt;
  var beat=(p-origin)/.20;
  if(beat<0||beat>=1)return;
  var size=h*(.35+beat*1.45),fade=1-beat;
  cx.save();cx.translate(a.hitX,a.hitY);cx.strokeStyle=profile.color;cx.fillStyle=profile.color;
  cx.globalAlpha=fade*.85;cx.lineWidth=Math.max(3,h*.055*fade);cx.lineCap="round";
  cx.beginPath();
  if(a.k===6){
    // Dragon fire fans outward from the strike.
    cx.moveTo(-a.fx*h*.32,0);cx.quadraticCurveTo(a.fx*size,-h*.42,a.fx*size,-h*.14);
    cx.quadraticCurveTo(a.fx*size*.76,h*.2,-a.fx*h*.32,0);
  }else if(a.k===0||a.k===4||a.k===7){
    for(var i=-1;i<=1;i++){
      cx.moveTo(-a.fx*size*.66,h*(.36+i*.14));
      cx.quadraticCurveTo(0,h*(.21+i*.14),a.fx*size*.66,h*(-.37+i*.14));
    }
  }else if(a.k===3||a.k===8){
    cx.ellipse(0,-h*.16,size,size*.44,-a.fx*.3,0,Math.PI*2);
    cx.moveTo(-a.fx*size*.8,h*.3);cx.lineTo(a.fx*size*.82,-h*.5);
  }else{
    cx.ellipse(0,h*.25,size,size*(a.k===1?.7:.3),0,0,Math.PI*2);
    cx.moveTo(size*.72,h*.25);cx.ellipse(0,h*.25,size*.72,size*.19,0,0,Math.PI*2);
  }
  cx.stroke();
  cx.globalAlpha=fade*.62;
  for(var j=0;j<9;j++){
    var angle=j*Math.PI*2/9,dx=Math.cos(angle)*size,dy=Math.sin(angle)*size*.62;
    cx.beginPath();cx.moveTo(dx,dy);cx.lineTo(dx*.8,dy*.8);cx.stroke();
  }
  cx.restore();
}
function drawAnimalAttack(a,profile,h,p){
  drawSummonImpact(a,profile,h,p);
  var fade=Math.min(1,(1-p)*5), x=a.hitX,y=a.hitY;
  cx.save();cx.translate(x,y);cx.strokeStyle=profile.color;cx.fillStyle=profile.color;
  for(var j=0;j<3;j++){
    var k=(p*3+j/3)%1,r=h*(.12+k*.62);
    cx.globalAlpha=(1-k)*fade*.68;cx.lineWidth=Math.max(2,h*.044*(1-k));cx.beginPath();
    if(a.k===0||a.k===4||a.k===7){
      cx.moveTo((j-1)*h*.15-r*.3,r*.39);cx.quadraticCurveTo((j-1)*h*.17,-r*.23,(j-1)*h*.15+r*.33,-r*.63);
    }else if(a.k===3||a.k===8){
      cx.arc(0,-h*.19,r,Math.PI*(.15+j*.52+p),Math.PI*(.55+j*.52+p));
    }else if(a.k===6){
      for(var m=0;m<10;m++){var bx=(m/10)*r*a.fx,by=Math.sin(m*1.8+j+p*20)*(h*.08+bx*.12);cx.moveTo(bx,by);cx.arc(bx,by,Math.abs(.035*h*(1-m/11)),0,Math.PI*2);}
    }else{
      var vertical=a.k===1?.85:a.k===9?.56:.30;
      cx.ellipse(0,a.k===9?h*.24:0,r,r*vertical,0,0,Math.PI*2);
    }
    cx.stroke();
  }
  cx.restore();
}
var ANIMAL_CHOICES=ANN.map(function(_,index){return index;});
function pickAnimal(B){
  if(!B.animalDeck)B.animalDeck=[];
  return B.lastAnimal=nextSpellChoice(ANIMAL_CHOICES,B.animalDeck,B.lastAnimal);
}
